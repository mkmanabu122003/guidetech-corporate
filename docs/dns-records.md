# DNS: guidetech.jp

- Registrar: お名前.com (renewal 2027-01-31, auto-renew on, DNSSEC off)
- DNS: Cloudflare, free plan, since 2027-01-01
- Incoming mail: お名前メール (confirmed from the headers of received mail), which forwards to Gmail

Nameservers: `natasha.ns.cloudflare.com`, `tony.ns.cloudflare.com`

| Type | Name | Value | Purpose |
| --- | --- | --- | --- |
| MX | `@` | `mail1009.onamae.ne.jp` (priority 10) | お名前メール |
| TXT | `@` | `v=spf1 include:_spf.onamae.ne.jp ~all` | SPF |
| TXT | `default._domainkey` | copy from the お名前メール control panel → ドメイン → DNS | DKIM |
| TXT | `_dmarc` | `v=DMARC1; p=none` | DMARC, monitoring only |
| A | `mail`, `ml-cp` | `160.251.148.75`, DNS only (not proxied) | お名前メール server and control panel |
| (Worker) | `@`, `www` | custom domains of the Worker `guidetech` | Website |
| MX, TXT | `cf-bounce`, `cf-bounce._domainkey` | managed by Cloudflare Email Sending | Owner notification |

Do not enable Cloudflare **Email Routing** here: it would replace the MX record and stop
mail to `info@guidetech.jp`.

Update this table whenever a record changes. The previous records were lost when the Netlify
account was suspended, because they existed only there.

## Going back

1. Website only: in Cloudflare → Workers → `guidetech` → Deployments, roll back to an earlier
   version, or revert the pull request.
2. DNS: set the nameservers at お名前.com to another provider **after** recreating every record
   above there. The former Netlify nameservers were `dns1`–`dns4.p05.nsone.net`; they returned no
   mail records when the domain was moved.
