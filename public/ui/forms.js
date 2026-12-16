(() => {
  const locale = document.documentElement.lang.split('-')[0];
  const index = { ja: 0, en: 1, es: 2 }[locale] ?? 1;
  const t = (ja, en, es) => [ja, en, es][index];
  const lang = t('ja-JP', 'en-GB', 'es-ES');
  const roi = document.getElementById('roi');
  const contact = document.getElementById('contact');
  const options = (items) => items.map((s,i) => `<option value="${i}">${s}</option>`).join('');
  const field = (key, title, body) => `<label for="gt-${key}"><span>${title}</span>${body}</label>`;
  const examples = [
    t('データ入力','Data entry','Entrada de datos'),
    t('書類処理','Document processing','Gestión documental'),
    t('見積もり作成','Quoting','Preparación de presupuestos'),
    t('問い合わせ対応','Enquiry handling','Atención de consultas'),
    t('請求書処理','Invoice processing','Gestión de facturas'),
    t('レポート作成','Reporting','Elaboración de informes'),
    t('EC受注処理','E-commerce orders','Gestión de pedidos')
  ];

  if (roi) {
    const defaults = {
      GBP: [30,5000,650], EUR: [35,5985,778], JPY: [5000,1040000,135000]
    };
    const samples = [[400,8,3],[300,12,6],[120,35,15],[500,9,6],[240,12,4],[12,150,50],[1500,4,2]];
    const labels = [
      t('月間処理件数','Cases per month','Casos al mes'),
      t('現在の時間（分／件）','Current minutes per case','Minutos por caso, antes'),
      t('改善後の時間（分／件）','New minutes per case','Minutos por caso, después'),
      t('担当者の時間単価','Hourly staff cost','Coste por hora'),
      t('初期費用','Upfront cost','Coste inicial'),
      t('月額運用費用','Monthly running cost','Coste mensual')
    ];
    const outputs = [
      t('投資回収期間','Payback period','Plazo de recuperación'),
      t('12か月後の累積純便益','Net benefit after 12 months','Beneficio neto acumulado a los 12 meses'),
      t('月間削減時間','Hours saved per month','Horas ahorradas al mes'),
      t('年間削減時間','Hours saved per year','Horas ahorradas al año'),
      t('月間の時間価値','Monthly time value','Valor mensual del tiempo'),
      t('年間の時間価値','Annual time value','Valor anual del tiempo'),
      t('月間純便益','Monthly net benefit','Beneficio neto mensual'),
      t('年間純便益（初期費用を除く）','Annual net benefit before upfront cost','Beneficio neto anual sin coste inicial')
    ];
    const base = `<label for="gt-job"><span>${t('業務例','Sample workflow','Proceso de ejemplo')}</span><select id="gt-job">${options(examples)}</select></label>
    <label for="gt-cur"><span>${t('通貨','Currency','Moneda')}</span><select id="gt-cur">${Object.keys(defaults).map(k=>`<option>${k}</option>`).join('')}</select></label>`;
    roi.innerHTML = `<div class="gt-wrap">
      <section class="gt-edit">
        <h2>${t('試算条件','Your assumptions','Datos de partida')}</h2>
        <p>${t('本実装と月額支援を想定した例です。試作や外部サービスの費用があれば加算してください。業務を変えると件数と時間、通貨を変えると費用の例が切り替わります。為替換算はしません。','Example costs cover implementation and monthly support. Add any pilot or third-party fees. Changing the workflow replaces time and volume. Changing currency loads example costs without converting your entries.','Ejemplo con implantación y soporte mensual. Añade los gastos de la prueba y de terceros si procede. Cambiar el proceso sustituye los tiempos y el volumen. Cambiar la moneda carga costes de ejemplo sin convertir los importes.')}</p>
        <div class="gt-grid">${base}${labels.map((title,i) => field(i,title,`<input id="gt-${i}" type="number" inputmode="${i===0?'numeric':'decimal'}" min="0" max="${[1e7,1e5,1e5,1e7,1e11,1e11][i]}" step="${i===0?'1':'any'}" required>`)).join('')}</div>
        <p class="gt-error" role="alert"></p>
        <button type="button" class="gt-reset">${t('初期値に戻す','Reset example','Restablecer ejemplo')}</button>
      </section>
      <section class="gt-result">
        <h2>${t('試算結果','Estimated impact','Impacto estimado')}</h2>
        <dl aria-live="polite" aria-atomic="true">${outputs.slice(0,2).map(label=>`<div><dt>${label}</dt><dd>–</dd></div>`).join('')}</dl>
        <figure><figcaption>${t('初期費用を含む累積純便益','Cumulative benefit net of upfront cost','Beneficio neto acumulado con inversión inicial')}</figcaption><svg role="img" viewBox="0 0 340 148"></svg></figure>
        <dl>${outputs.slice(2).map(label=>`<div><dt>${label}</dt><dd>–</dd></div>`).join('')}</dl>
      </section>
      </div>
      <div class="gt-foot">
        <p>${t('月間純便益は、件数 × 1件あたりの削減時間（時間）× 時間単価から月額運用費用を引いた概算です。12か月の累積額は月間純便益の12倍から初期費用を引いています。削減時間がそのまま支出削減になるとは限りません。','Monthly net benefit equals volume × hours saved per case × hourly cost, less monthly running costs. The 12-month total also deducts the upfront cost once. Time saved may not translate into cash savings.','El beneficio neto mensual equivale al volumen por las horas ahorradas por caso y el coste por hora, menos el coste mensual. El acumulado de 12 meses descuenta también la inversión inicial una sola vez. Ahorrar tiempo no implica necesariamente ahorrar dinero.')}</p>
        <p>${t('入力内容はこの画面だけで計算し、相談フォームにも引き継ぎません。','All calculations run on this page. Your figures stay here, even if you open the enquiry form.','Los cálculos se realizan en esta página. Tus cifras tampoco se transfieren al formulario.')}</p>
      </div>`;
    if (roi.dataset.link) {
      const destination = new URL(roi.dataset.link,location.href);
      if (destination.origin===location.origin) {
        destination.searchParams.set('topic','roi');
        const link=document.createElement('a');
        link.href=destination.href; link.className='gt-review';
        link.textContent=t('試算条件について相談する','Discuss my assumptions','Consultar mi estimación');
        roi.querySelector('.gt-foot').append(link);
      }
    }
    const cur = roi.querySelector('#gt-cur');
    const job = roi.querySelector('#gt-job');
    const inputs = [...roi.querySelectorAll('input')];
    const results = [...roi.querySelectorAll('dd')];
    const graph = roi.querySelector('svg');
    const error = roi.querySelector('.gt-error');
    const human = new Intl.NumberFormat(lang,{maximumFractionDigits:2});
    const setTime = () => samples[+job.value].forEach((n,i)=>inputs[i].value=n);
    const setPrices = () => defaults[cur.value].forEach((n,i)=>inputs[i+3].value=n);
    function render() {
      const valid=inputs.every(input=>input.validity.valid);
      inputs.forEach(input=>input.setAttribute('aria-invalid',String(!input.validity.valid)));
      error.textContent=valid?'':t('赤枠の値を見直してください。件数は整数、時間と費用は0以上の数値で入力してください。','Check the highlighted values. Use a whole number of cases and non-negative times and costs within range.','Revisa los valores marcados. Indica un número entero de casos y tiempos y costes no negativos dentro del rango.');
      if (!valid) {
        results.forEach(el=>el.textContent='–');
        graph.innerHTML=''; graph.removeAttribute('aria-label'); return;
      }
      const cash = new Intl.NumberFormat(lang,{style:'currency',currency:cur.value,minimumFractionDigits:0,maximumFractionDigits:2});
      const [volume,before,after,wage,upfront,monthly] = inputs.map(el=>el.valueAsNumber);
      const hours = volume*(before-after)/60;
      const value = hours*wage;
      const net = Math.round((value-monthly)*100)/100;
      const annual = net*12;
      const total = annual-upfront;
      const payback = net<=0 ? t('回収困難','No payback','Sin recuperación') :
        !upfront ? t('初期投資なし','No upfront cost','Sin coste inicial') :
        human.format(Math.max(1,Math.ceil(upfront/net*10-1e-9))/10)+t('か月',' months',' meses');
      const display=[payback,cash.format(total),human.format(hours)+' h',human.format(hours*12)+' h',cash.format(value),cash.format(value*12),cash.format(net),cash.format(annual)];
      display.forEach((val,i)=>results[i].textContent=val);
      results[0].classList.toggle('gt-neg',net<=0);
      results[1].classList.toggle('gt-neg',total<0);
      const low=Math.min(-upfront,total,0), high=Math.max(total,0);
      const y=n=>Math.round(high===low?64:15+94*(high-n)/(high-low));
      const x=m=>82+m*20;
      const point=m=>`${x(m)},${y(net*m-upfront)}`;
      const zero=y(0);
      const color=total<0?'#a94621':'#195aff';
      const short = new Intl.NumberFormat(lang,{notation:'compact',maximumFractionDigits:1});
      graph.setAttribute('aria-label',t('初月から12か月後まで','Start to month 12','Del inicio al mes 12')+' '+cash.format(-upfront)+' → '+cash.format(total));
      graph.innerHTML=`<g font-size="11" fill="#52647a">
        ${[...new Set([high,0,low])].filter(v=>!v||Math.abs(y(v)-zero)>12).map(v=>`<path stroke="${v?'#d6e0ed':'#859ab1'}" stroke-dasharray="${v?'2 3':'4 2'}" d="M82 ${y(v)}h240"/><text text-anchor="end" x="74" y="${y(v)+4}">${short.format(v)}</text>`).join('')}
        <path fill="${color}" opacity=".08" d="M82,${zero} L${point(0)} ${point(12)} 322,${zero} Z"/>
        <path fill="none" stroke="${color}" stroke-width="2.5" d="M${point(0)} L${point(12)}"/>
        ${[0,3,6,9,12].map(m=>`<circle cx="${x(m)}" cy="${y(net*m-upfront)}" r="3.6" fill="white" stroke="${color}" stroke-width="2"><title>${cash.format(net*m-upfront)}</title></circle><text text-anchor="middle" x="${x(m)}" y="134">${m}</text>`).join('')}
        <text x="4" y="134">${t('月','Month','Mes')} · ${cur.value}</text></g>`;
    }
    const reset=()=>{job.value='2';cur.value=t('JPY','GBP','EUR');setTime();setPrices();render()};
    reset();
    roi.querySelector('.gt-reset').addEventListener('click',reset);
    roi.addEventListener('input',e=>{
      if(e.target===job)setTime();
      if(e.target===cur)setPrices();
      render();
    });
    roi.addEventListener('input',()=>window.track?.('roi_use'),{once:true});
  }
  if (contact) {
    const topics={
      roi:t('費用対効果の試算','Return on investment','Retorno de la inversión'),
      demo1:t('請求書の転記・照合と差額確認','Invoice transcription and matching','Registro y conciliación de facturas'),
      demo2:t('問い合わせの分類・返信支援','Enquiry routing and reply assistance','Clasificación de consultas y ayuda con respuestas'),
      demo3:t('注文・入金・発送・返金の照合','Order, payment, shipment and refund checks','Conciliación de pedidos, pagos, envíos y reembolsos'),
      demo4:t('旅行の見積もり管理','Travel quotes','Presupuestos de viajes'),
      demo5:t('仕入先情報の管理','Supplier information','Información de proveedores')
    };
    const topic=new URLSearchParams(location.search).get('topic');
    const context=Object.hasOwn(topics,topic)?topics[topic]:'';
    const note=t('顧客情報や機密情報は入力しないでください。','Please omit client data and confidential details.','No incluyas datos de clientes ni información confidencial.');
    const row=(id,title,type='text',required=false,example='')=>field(id,title,`<input type="${type}" id="gt-${id}" maxlength="120" placeholder="${example}" ${required?'required':''}>`);
    const choose=(id,title,values)=>field(id,title,`<select id="gt-${id}">${values.map(v=>'<option>'+v+'</option>').join('')}</select>`);
    const budget=t(['未定','10万円未満','10万〜50万円未満','50万〜100万円未満','100万円以上'],['Not sure yet','Under £500','£500 to £1,499','£1,500 to £4,999','£5,000 or more'],['Por definir','Menos de 500 €','500–1.999 €','2.000–5.999 €','Desde 6.000 €']);
    const timing=t(['未定','1か月以内','1〜3か月後','3か月より先'],['Not sure yet','Within a month','1–3 months','Later than 3 months'],['Por definir','En menos de un mes','En 1–3 meses','En más de 3 meses']);
    const preferred=t(['メール','オンライン通話を希望'],['Email','I would like a video call'],['Correo electrónico','Me interesa una videollamada']);
    const privacy=t('/privacy/','/en/privacy/','/es/privacidad/');
    const trial=t('小規模な試作を検討したい','I would like to discuss a small trial','Me interesa una prueba a pequeña escala');
    const flow=t(['担当エンジニアからメールで確認','必要に応じて、相談言語とオンライン面談の日程を調整','試作の範囲と概算を確認してから、依頼するか判断'],['The engineer reviews your request by email','Agree on the language and time for an optional video call','Review the scope and estimate before deciding on a trial'],['El responsable técnico revisa la solicitud por correo','Acuerda el idioma y la hora de una videollamada opcional','Revisa el alcance y el coste estimado antes de decidir si quieres una prueba']);
    contact.innerHTML=`<div class="gt-columns"><div class="gt-edit"><h2>${t('相談内容の入力','Your enquiry','Tu consulta')}</h2>
      <p class="gt-notice">${note}</p>
      <form autocomplete="off">
       <div id="gt-inputs">
        <p>${t('担当者名・メール・改善したい業務は必須です。','Please enter your name, email and task.','Indica tu nombre, correo y tarea.')}</p>
        <div class="gt-grid">
          ${row('name',t('担当者名','Your name','Nombre'),'text',true)}
          ${row('company',t('会社名・屋号（任意）','Organisation (optional)','Empresa (opcional)'))}
        </div>
        ${row('email',t('業務用メールアドレス','Business email','Correo profesional'),'email',true,'team@example.com')}
        ${field('message',t('改善したい業務','Which task would you like to improve?','¿Qué tarea te gustaría mejorar?'),`<textarea id="gt-message" required rows="4" maxlength="2000" placeholder="${t('例：2つの表を毎週照合しています。','For example, we compare two spreadsheets every week.','Por ejemplo, comparamos dos hojas de cálculo cada semana.')}"></textarea>`)}
        <label class="gt-tick"><input id="gt-trial" type="checkbox">${trial}</label>
        <details><summary>${t('補足情報を追加（任意）','Add more context (optional)','Añadir información (opcional)')}</summary>
        <div class="gt-grid">
          ${row('sector',t('業種','Industry','Sector'))}
          ${row('tools',t('現在のツール','Current tools','Herramientas actuales'))}
          ${row('volume',t('月間処理件数','Monthly volume','Volumen mensual'))}
          ${choose('budget',t('ご予算','Budget','Presupuesto'),budget)}
          ${choose('date',t('希望開始時期','Preferred start','Fecha de inicio prevista'),timing)}
          ${choose('channel',t('相談方法','Preferred format','Formato'),preferred)}
        </div></details>
        <label class="gt-tick"><input type="checkbox" id="gt-consent" required><span><a href="${privacy}" target="_blank" rel="noopener">${t('個人情報の取り扱い','Privacy notice','Aviso de privacidad')}</a> ${t('を確認し、相談内容の取り扱いに同意します。','— I have read this and agree to the handling of my enquiry.','— He leído el aviso y acepto el tratamiento de la consulta.')}</span></label>
        <div hidden><label>Website<input tabindex="-1" id="gt-site" autocomplete="off"></label></div>
        <button type="submit" class="gt-review">${t('入力を確認する','Review my details','Revisar mis datos')}</button>
       </div>
       <div hidden id="gt-check"><h3>${t('入力内容の確認','Review your details','Confirma tus datos')}</h3><dl></dl>
        <button id="gt-edit" type="button">${t('編集に戻る','Edit','Editar')}</button>
        <button id="gt-finish" class="gt-review" type="button">${t('相談内容を送信する','Send enquiry','Enviar consulta')}</button>
       </div><p role="status" tabindex="-1"></p>
       <button type="button" id="gt-again" hidden>${t('別の相談をする','Start again','Volver a empezar')}</button>
      </form></div><aside class="gt-steps"><h2>${t('相談の流れ','How it works','Cómo funciona')}</h2><ol>${flow.map(x=>'<li>'+x+'</li>').join('')}</ol><p>${t('ご相談の例です。返信時期、対応言語、費用は個別確認となります。ご希望の言語もお書き添えください。','This is an example process. Mention your preferred language. Timing, language availability and fees require separate confirmation.','Este proceso es orientativo. Indica tu idioma preferido. Los plazos, el idioma disponible y las tarifas se confirman en cada caso.')}</p></aside></div>`;
    const form=contact.querySelector('form');
    const q=id=>form.querySelector('#gt-'+id);
    const status=form.querySelector('[role=status]');
    q('message').value=context;
    if(['pilot','trial','sample','proof'].includes(topic)||new URLSearchParams(location.search).get('trial')==='1'){
      q('trial').checked=true;
      q('message').value=context||trial;
    }
    try{
      const data=JSON.parse(sessionStorage.getItem('gt-roi')||'null');
      sessionStorage.removeItem('gt-roi');
      if(topic==='roi'&&data&&Date.now()-data.at<120000&&typeof data.message==='string'){
        q('message').value=context+'\n'+data.message.slice(0,1500);
        q('message').rows=10;
      }
    }catch{}
    form.addEventListener('input',()=>{status.textContent=''});
    form.addEventListener('input',()=>window.track?.('contact_start'),{once:true});
    for(const el of form.querySelectorAll('[required]:not([type=checkbox])'))el.addEventListener('input',()=>{
      el.setCustomValidity(el.value.trim()?'':t('空白以外の文字を入力してください。','Please enter a value.','Introduce un valor.'));
    });
    form.addEventListener('submit', e=>{
      e.preventDefault();
      if(q('site').value || q('inputs').hidden || !form.reportValidity())return;
      const list=q('check').querySelector('dl');list.replaceChildren();
      for(const el of form.querySelectorAll('input:not([type=checkbox]),textarea,select')){
        if(!el.value.trim()||el===q('site')||el.tagName==='SELECT'&&!el.selectedIndex&&el!==q('channel'))continue;
        const dt=document.createElement('dt'),dd=document.createElement('dd');
        dt.textContent=el.closest('label').querySelector('span').textContent;
        dd.textContent=el.value.trim();list.append(dt,dd);
      }
      if(q('trial').checked){const extra=document.createElement('dd');extra.textContent=trial;list.append(extra)}
      q('inputs').hidden=true;q('check').hidden=false;
      status.textContent=t('まだ送信されていません。','Nothing has been sent.','No se ha enviado nada.');
      q('check').querySelector('h3').tabIndex=-1;q('check').querySelector('h3').focus();
      window.track?.('contact_validated');
    });
    q('edit').onclick=()=>{q('check').hidden=true;q('inputs').hidden=false;status.textContent='';q('message').focus()};
    q('finish').onclick=async()=>{
      if(q('finish').disabled || q('check').hidden || q('site').value || !q('consent').checked || !form.checkValidity())return;
      q('finish').disabled=q('edit').disabled=true;
      status.textContent=t('送信中…','Sending…','Enviando…');
      const controller=new AbortController();
      const timeout=setTimeout(()=>controller.abort(),20000);
      try{
        const body=new URLSearchParams({'form-name':'guidetech-contact','bot-field':q('site').value,
          name:q('name').value.trim(),email:q('email').value.trim(),company:q('company').value.trim(),
          topic:document.documentElement.lang+' / '+(Object.hasOwn(topics,topic)?topic:'general'),
          message:q('message').value.trim()+'\n\n'+Array.from(q('check').querySelectorAll('dd')).slice(q('company').value.trim()?4:3).map(el=>(el.previousElementSibling?.tagName==='DT'?el.previousElementSibling.textContent+' — ':'')+el.textContent).join('\n')});
        const response=await fetch('/',{method:'POST',body,signal:controller.signal});
        if(!response.ok)throw Error('submission');
        window.track?.('generate_lead');
        q('check').hidden=true;q('check').querySelector('dl').replaceChildren();form.reset();
        q('again').hidden=false;
        status.textContent=t('ご相談を送信しました。ありがとうございます。','Thank you. Your enquiry has been sent.','Gracias. Tu consulta se ha enviado.');
      }catch{
        status.textContent=t('送信を確認できませんでした。接続を確認して再度お試しください。','Could not confirm delivery. Check your connection and try again.','No se pudo confirmar el envío. Comprueba la conexión e inténtalo de nuevo.');
      }finally{
        clearTimeout(timeout);q('finish').disabled=q('edit').disabled=false;status.focus();
      }
    };
    q('again').onclick=()=>{q('again').hidden=true;q('inputs').hidden=false;status.textContent='';q('name').focus()};
  }
})();
