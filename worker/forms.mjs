/** The enquiry forms: store in D1 first, then notify the owner. Never logs what a visitor typed. */

/** Fields each form sends, in the order the notification lists them. */
const FORMS = {
  // /contact/, /en/contact/, /es/contacto/: public/ui/forms.js posts to "/"
  "guidetech-contact": { fields: ["name", "email", "company", "topic", "message"], required: ["name", "email", "message"] },
  // /japan-partner/: plain HTML forms that post to the thank-you page
  "japan-partner-contact": {
    fields: ["organization", "website", "name", "email", "inquiry_type", "project_size", "timeline", "message"],
    required: ["name", "email", "inquiry_type", "message"],
  },
};

const THANKS = ["/japan-partner/en/thanks", "/japan-partner/es/thanks"];
export const FORM_PATHS = new Set(["/", ...THANKS, ...THANKS.map((p) => `${p}.html`)]);

const MAX_BODY = 64 * 1024;
const MAX_SHORT = 300;
const MAX_MESSAGE = 10_000;
const RETRY_WINDOW = 24 * 3600_000;

const reply = (status, text) =>
  new Response(text, { status, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });

const failed = (status) =>
  reply(
    status,
    "送信できませんでした。info@guidetech.jp までメールでご連絡ください。\n" +
      "Your message could not be sent. Please email info@guidetech.jp.\n" +
      "No se pudo enviar el mensaje. Escribe a info@guidetech.jp.\n",
  );

const errorCode = (e) => String(e?.code ?? e?.name ?? "unknown").slice(0, 80);

function readFields(form, data) {
  const fields = {};
  let tooLong = false;
  for (const key of form.fields) {
    const raw = data.get(key);
    if (typeof raw !== "string") continue;
    const long = key === "message";
    // Single-line values must stay single-line: they reach mail headers.
    const value = (long ? raw : raw.replace(/[\u0000-\u001f\u007f\u2028\u2029]+/g, " ")).trim();
    const max = long ? MAX_MESSAGE : MAX_SHORT;
    if (value.length > max) tooLong = true;
    fields[key] = value.slice(0, max);
  }
  return { fields, tooLong };
}

function rejectReason(form, data, { fields, tooLong }) {
  if (String(data.get("bot-field") ?? "").trim()) return "honeypot";
  const missing = form.required.find((key) => !fields[key]);
  if (missing) return `missing_${missing}`;
  if (!/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(fields.email)) return "invalid_email";
  return tooLong ? "too_long" : null;
}

async function notify(env, q) {
  await env.EMAIL.send({
    to: env.NOTIFY_TO,
    from: { email: env.NOTIFY_FROM, name: "guidetech.jp" },
    replyTo: q.fields.email,
    subject: `New form submission: ${q.form_name} | ${q.id}`,
    // Plain text only, so nothing a visitor types can become markup.
    text: FORMS[q.form_name].fields.map((key) => `${key}: ${q.fields[key] ?? ""}`).join("\n"),
  });
}

/** Sends the notification and records the outcome. */
async function deliver(env, q) {
  let error = null;
  try {
    await notify(env, q);
  } catch (e) {
    error = errorCode(e);
    console.error("enquiry notification failed", { id: q.id, error });
  }
  try {
    await env.DB.prepare(
      "UPDATE inquiries SET notify_status = ?, last_error = ?, updated_at = ?, attempts = attempts + 1 WHERE id = ?",
    )
      .bind(error ? "failed" : "sent", error, new Date().toISOString(), q.id)
      .run();
  } catch (e) {
    console.error("enquiry status update failed", { id: q.id, error: errorCode(e) });
  }
}

export async function handleForm(request, env, ctx, url) {
  // Browsers send Origin on POST; anything posted from another site is refused.
  const origin = request.headers.get("Origin");
  if (origin && origin !== url.origin) return failed(403);

  try {
    const { success } = await env.FORM_LIMITER.limit({ key: request.headers.get("CF-Connecting-IP") ?? "unknown" });
    if (!success) return failed(429);
  } catch {
    // A limiter outage must not cost us an enquiry.
  }

  let data;
  try {
    const body = await request.arrayBuffer();
    if (body.byteLength > MAX_BODY) return failed(413);
    data = await new Response(body, { headers: { "Content-Type": request.headers.get("Content-Type") ?? "" } }).formData();
  } catch {
    return failed(400);
  }

  const formName = data.get("form-name");
  if (typeof formName !== "string" || !Object.hasOwn(FORMS, formName)) return failed(400);
  const form = FORMS[formName];
  const input = readFields(form, data);
  const reason = rejectReason(form, data, input);
  const q = { id: crypto.randomUUID(), form_name: formName, fields: input.fields };

  try {
    // Store first: whatever happens to the mail, the enquiry is not lost.
    await env.DB.prepare(
      "INSERT INTO inquiries (id, created_at, form_name, fields, reject_reason, notify_status) VALUES (?, ?, ?, ?, ?, ?)",
    )
      .bind(q.id, new Date().toISOString(), q.form_name, JSON.stringify(q.fields), reason, reason ? "off" : "pending")
      .run();
    if (!reason) ctx.waitUntil(deliver(env, q));
  } catch (e) {
    console.error("enquiry storage failed", { id: q.id, error: errorCode(e) });
    // Last resort: if the database is down, the email alone must carry it.
    if (!reason) {
      try {
        await notify(env, q);
      } catch {
        return failed(503);
      }
    }
  }
  // A bot learns nothing from the honeypot; a person must learn that it failed.
  if (reason && reason !== "honeypot") return failed(422);
  if (url.pathname === "/") return reply(200, "OK");
  return new Response(null, { status: 303, headers: { Location: url.pathname.replace(/\.html$/, "") } });
}

/** Cron: retry what failed in the last day. Skips rows younger than 5 minutes (still in flight). */
export async function retryFailed(env, now = Date.now()) {
  const { results } = await env.DB.prepare(
    "SELECT id, form_name, fields FROM inquiries WHERE notify_status IN ('pending','failed') AND created_at > ? AND created_at < ? ORDER BY created_at LIMIT 20",
  )
    .bind(new Date(now - RETRY_WINDOW).toISOString(), new Date(now - 5 * 60_000).toISOString())
    .all();
  for (const row of results) await deliver(env, { ...row, fields: JSON.parse(row.fields) });
}
