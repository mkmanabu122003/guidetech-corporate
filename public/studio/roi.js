(() => {
  'use strict';
  const app = document.querySelector('#app');
  if (!app) return;
  const lang = document.documentElement.lang.split('-')[0];
  const t = (ja, en, es) => ({ja, en, es}[lang] || en);
  const locale = t('ja-JP','en-GB','es-ES');
  const scenarios = [t('保守的','Cautious','Prudente'), t('標準','Base','Base'), t('楽観的','Optimistic','Optimista')];
  const colors = ['#be580e','#195aff','#00806f'];
  const jobs = [
    [t('請求書処理','Invoices','Facturas'),300,10,3,2,'M5 3h14v18l-3-2-4 2-4-2-3 2z M9 8h6M9 12h4'],
    [t('メール対応','Email triage','Correo'),900,7,2,2,'M3 5h18v14H3z M3 6l9 7 9-7'],
    [t('旅行見積もり','Travel quotes','Presupuestos de viaje'),120,35,12,6,'M3 7h18v13H3zM8 7V4h8v3M8 10v7m8-7v7'],
    [t('EC受注処理','Online orders','Pedidos web'),1800,4,1,1,'M3 3h3l3 12h10l2-8H7 M10 19a1 1 0 1 0 0 .1M18 19a1 1 0 1 0 0 .1'],
    [t('データ入力','Data entry','Registro de datos'),1100,5,1,1.5,'M3 4h18v16H3zM3 10h18M3 15h18M10 10v10'],
    [t('営業事務','Sales admin','Gestión comercial'),220,18,5,3,'M3 8h18v12H3z M8 8V4h8v4 M3 12l9 3 9-3'],
    [t('レポート作成','Reports','Informes'),12,160,42,22,'M4 20V4 M4 20h17 M9 16v-4m5 4V6m5 10V9']
  ];
  const defaults = {JPY:[5000,1000000,20000,5000,100,0,5,15,5,0],GBP:[30,5000,100,25,100,0,5,.1,.03,0],EUR:[35,6000,120,30,100,0,5,.12,.04,0]};
  const labels = [t('月間処理件数','Cases per month','Casos al mes'),t('現在の作業','Current work','Trabajo actual'),
    t('改善後の作業','New work','Trabajo nuevo'),t('追加の確認','Extra review','Revisión extra'),
    t('時間単価','Hourly cost','Coste por hora'),t('初期開発費','Upfront build','Desarrollo inicial'),
    t('月額運用費','Monthly operations','Operación mensual'),t('月額API費','API base','API mensual'),
    t('自動化対象率 (%)','Automated (%)','Automatizado (%)'),t('例外率 (%)','Exceptions (%)','Excepciones (%)'),
    t('例外対応 (分/件)','Extra min/exception','Min extra/excepción'),
    t('超過運用費/件','Ops per extra case','Operación por extra'),t('超過API費/件','API per extra case','API por extra'),t('月額保守費','Monthly upkeep','Soporte mensual')];
  const amounts = [1e7,1440,1440,1440,1e7,1e10,1e9,1e9,100,100,1440,1e6,1e6,1e9];
  const icon = d => '<svg width="18" height="18" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>';
  const resetLabel = t('初期化','Reset','Reiniciar');
  const mo = t('か月',' mo',' meses');
  const perMin=t('分/件','min/case','min/caso');
  const h = new Intl.NumberFormat(locale,{maximumFractionDigits:2});
  const text = n => h.format(n);
  const inputs = (start,end) => labels.slice(start,end).map((label,i)=>{
    const n=start+i;
    return `<label for="rv${n}">${label}<input type="number" id="rv${n}" min="0" max="${amounts[n]}" step="${n?'.01':1}" required inputmode="${n?'decimal':'numeric'}"></label>`;
  }).join('');
  app.innerHTML=`<div class="rc">
    <aside><div class="rlogo">${icon('M2 18l6-7 5 4 8-10 M14 5h7v7')} ROI Studio</div>
    <div class="rgroup">${t('業務プリセット','Workflows','Procesos')}</div>
    <div id="rjobs">${jobs.map(([title,,,,,path],i)=>`<button data-job="${i}">${icon(path)}${title}</button>`).join('')}</div>
    <div class="rhint">${t('選択した業務の件数と時間を読み込みます。通貨の変更で費用の例を入れ替えます。為替換算は行いません。','Workflows replace time and volume. Currency changes load sample costs, without FX conversion.','Cada proceso cambia el volumen y el tiempo. La moneda carga costes de ejemplo sin conversión.')}</div></aside>
    <div class="rbody">
    <div class="rhead"><strong id="rtitle"></strong><small>${t('試算','Estimate','Simulación')}</small>
      <select aria-label="${t('通貨','Currency','Moneda')}" id="rcurrency">${Object.keys(defaults).map(k=>'<option>'+k+'</option>').join('')}</select>
      <button id="rreset">${icon('M4 11a8 8 0 1 1 1 5M4 5v7h7')}${resetLabel}</button>
    </div>
    <div class="rwork">
    <div class="rinputs rcard">
     <div class="rheading">${t('業務量と時間','Workload','Carga de trabajo')}<span>${perMin}</span></div>
     <div class="rgrid">${inputs(0,4)}${inputs(8,11)}</div>
     <p>${t('例外率は自動化対象に占める割合です。例外対応は通常の確認に追加される時間です。','Exceptions are a share of automated cases. Add only the extra minutes beyond normal review.','La tasa de excepciones se aplica a los casos automatizados. Indica solo el tiempo adicional.')}</p>
     <div class="rheading">${t('コスト','Costs','Costes')}<span id="runit"></span></div>
     <div class="rgrid">${inputs(4,8)}${inputs(13,14)}</div>
     <p>${t('月300件を超えた分に以下の単価を加算します。','The rates below apply to each case over 300 per month.','Se aplican estas tarifas por cada caso que supere los 300 al mes.')}</p>
     <div class="rgrid">${inputs(11,13)}</div>
     <div role="alert" id="rerror"></div>
     <p>${t('金額は仮の条件に基づく時間価値で、実際の現金支出の削減額とは異なります。','The figures estimate the value of time freed up, not guaranteed cash savings.','Las cifras representan el valor estimado del tiempo, no un ahorro garantizado de dinero.')}</p>
    </div>
    <div class="rresults">
     <div class="rkpis" aria-live="polite"></div>
     <div id="rplot" class="rcard">
      <div class="rheading">${t('累積純便益','Cumulative net benefit','Beneficio neto acumulado')}
       <div class="rseg">${[12,24].map(n=>`<button data-months="${n}">${n+mo}</button>`).join('')}</div></div>
      <div id="rchart"></div>
      <div id="rlegend">${scenarios.map((v,i)=>`<button data-kind="${i}"><span style="background:${colors[i]}"></span>${v}</button>`).join('')}</div>
     </div>
     <div class="rcard" id="rsummary"></div>
    </div></div>
    <div class="rmath">
     <strong>${t('試算の前提と計算式','How the estimate works','Cómo se calcula')}</strong>
     <p>${t('月間削減時間 = 件数 × 自動化対象率 ×（現在 − 改善後 − 確認 − 例外率 × 例外対応）÷ 60。改善後の作業時間を保守的125%、標準100%、楽観的75%で比較。時間価値から運用・API・保守費を引いた額が月間純便益。累積額は初期費を一度引き、回収月数は0.1か月単位で切り上げます。大量処理では実際の料金体系と人員上限を別途確認してください。','Hours saved monthly = cases × automated share × (current − new − review − exception rate × extra minutes) ÷ 60. New work takes 125%, 100% or 75% of the estimate. Monthly net deducts operations, API and upkeep. Cumulative net also deducts the build once. Payback rounds up to 0.1 months. Check capacity and actual tariffs at scale.','Horas liberadas al mes = casos × proporción automatizada × (actual − nuevo − revisión − tasa de excepciones × tiempo extra) ÷ 60. La tarea nueva tarda el 125 %, 100 % o 75 % del tiempo previsto. El neto mensual descuenta operación, API y soporte. El acumulado resta el desarrollo una vez. El plazo se redondea al alza a décimas de mes. Comprueba tarifas y capacidad si aumenta el volumen.')}</p>
     <label><input type="checkbox" id="rcarry">${t('相談フォームにこの試算の条件と結果を引き継ぐ（このタブで一時利用）','Include the assumptions and results in my enquiry (temporary, this tab only)','Incluir condiciones y resultados en mi consulta (temporal, solo esta pestaña)')}</label>
     <a id="rnext" target="_top" href="${t('/contact/','/en/contact/','/es/contacto/')}?topic=roi">${t('試算について相談する','Discuss this estimate','Consultar esta estimación')} →</a>
     <span id="rcarryerror" role="alert"></span>
    </div>
    </div></div>`;
  const root = app.querySelector('.rc');
  const q = selector => root.querySelector(selector);
  const all = selector => Array.from(root.querySelectorAll(selector));
  const fields = labels.map((_,i)=>q('#rv'+i));
  let handoff='';
  const currency = q('#rcurrency');
  let job,kind,horizon;
  // Hundredths of a minute * 4 and hundredths of a currency unit avoid fractional comparisons.
  function compute(values,level=1){
    const [cases,...rest]=values;
    const [before,after,review,wage,setup,ops,api,automation=10000n,exceptions=0n,extra=0n,overOps=0n,overAPI=0n,maintenance=0n]=rest.map(v=>BigInt(Math.round(v*100)));
    const mins4 = (4n*(before-review)-after*BigInt(5-level))*10000n-4n*exceptions*extra;
    const denominator = 4n*100n*60n*10000n*10000n;
    const benefit = mins4*automation*wage;
    const fixed = (ops+api+maintenance)*denominator;
    const marginal = (overOps+overAPI)*denominator;
    const over = BigInt(Math.max(0,cases-300))*marginal;
    const balance = BigInt(cases)*benefit - fixed - over;
    const monthly = Number(balance)/Number(denominator)/100;
    const ceil = (a,b) => Number((a+b-1n)/b);
    function limit(need,months) {
      if (benefit<=0n) return null;
      if (need<=300n*benefit*months) return ceil(need,benefit*months);
      if (benefit<=marginal) return null;
      return 300+ceil(need-300n*benefit*months,(benefit-marginal)*months);
    }
    const hours = cases*Number(mins4*automation)/Number(denominator);
    const gross = hours*Number(wage)/100;
    const upfront = Number(setup)/100;
    return {
      hours,gross,upfront,monthly,
      net12:monthly*12-upfront,net24:monthly*24-upfront,
      payback: balance>0n ? ceil(setup*denominator*10n,balance)/10 : null,
      cost:Number(fixed+over)/Number(denominator)/100,
      minimum:limit(fixed,1n),
      target:limit(12n*fixed+setup*denominator,12n)
    };
  }
  function chart(rows,money){
    const low=Math.min(0,...rows.flatMap(r=>[-r.upfront,horizon*r.monthly-r.upfront]));
    const top=Math.max(0,...rows.map(r=>horizon*r.monthly-r.upfront));
    const max=top||(!low?1:0);
    const y=v=>13+132*(max-v)/(max-low);
    const x=m=>100+470*m/horizon;
    const short=new Intl.NumberFormat(locale,{notation:'compact',maximumSignificantDigits:3});
    const pts=[0,.25,.5,.75,1].map(v=>horizon*v);
    const axis=[...new Set([low,0,max])].filter(v=>v===0||Math.abs(y(v)-y(0))>14);
    const path=(r,m)=>x(m)+','+y(r.monthly*m-r.upfront);
    const title=rows.map((r,i)=>scenarios[i]+' '+money(horizon*r.monthly-r.upfront)).join(' / ');
    return `<svg width="100%" viewBox="0 0 602 175" role="img" aria-label="${title}"><defs>
      <linearGradient id="roi-tint" x2="0" y2="1"><stop stop-color="${colors[kind]}" stop-opacity=".18"/><stop offset="1" stop-color="${colors[kind]}" stop-opacity=".02"/></linearGradient>
      </defs>
      ${pts.map(m=>`<path d="M${x(m)},13v132" stroke="#eef2fa"/><text x="${x(m)}" y="168" text-anchor="middle">${m}</text>`).join('')}
      <text x="5" y="168">${currency.value} · ${t('月','Mo','Mes')}</text>
      ${axis.map(a=>`<path stroke="${a?'#e0e7f0':'#94a9c1'}" stroke-dasharray="4 3" d="M100,${y(a)}h470"/><text x="91" y="${y(a)+4}" text-anchor="end">${short.format(a)}</text>`).join('')}
      <path d="M${path(rows[kind],0)} L${path(rows[kind],horizon)} V145 H100Z" fill="url(#roi-tint)"/>
      ${[0,1,2].sort((a,b)=>Number(a===kind)-Number(b===kind)).map(i=>`<g stroke="${colors[i]}" stroke-width="${i===kind?3.3:1.8}"><path d="M${path(rows[i],0)} L${path(rows[i],horizon)}" stroke-dasharray="${i===kind?'none':'6 5'}"/>${pts.map(m=>`<circle cx="${x(m)}" cy="${y(rows[i].monthly*m-rows[i].upfront)}" fill="#fff" r="${i===kind?4:2.5}"><title>${scenarios[i]} · ${m+mo} · ${money(rows[i].monthly*m-rows[i].upfront)}</title></circle>`).join('')}</g>`).join('')}
      </svg>`;
  }
  function render(){
    handoff="";
    q('#rtitle').textContent=jobs[job][0];
    q('#runit').textContent=currency.value;
    all('[data-job]').forEach((b,i)=>b.setAttribute('aria-pressed',job===i));
    all('[data-months]').forEach(b=>b.setAttribute('aria-pressed',horizon===+b.dataset.months));
    all('[data-kind]').forEach((b,i)=>b.setAttribute('aria-pressed',kind===i));
    fields.forEach(f=>f.setAttribute('aria-invalid',!f.validity.valid));
    if(fields.some(f=>!f.validity.valid)){
      q('#rerror').textContent=t('件数は整数、時間と費用は0以上で小数2桁以内。入力範囲をご確認ください。','Check limits. Use whole cases and non-negative values with up to two decimals.','Comprueba los límites. Usa casos enteros y valores no negativos con dos decimales como máximo.');
      q('#rsummary').innerHTML=q('.rkpis').innerHTML=q('#rchart').innerHTML='';
      return;
    }
    q('#rerror').textContent='';
    const rows=scenarios.map((_,i)=>compute(fields.map(f=>f.valueAsNumber),i));
    const r=rows[kind];
    const cash=new Intl.NumberFormat(locale,{style:'currency',currency:currency.value,minimumFractionDigits:0,maximumFractionDigits:currency.value==="JPY"?0:2});
    const money=n=>cash.format(Math.abs(n)<0.005?0:n);
    const none=t('回収不可','No payback','No se recupera');
    const noSetup=t('初期費用なし','No upfront fee','Sin coste inicial');
    const pay=r=>r.payback===null ? none : r.payback===0 ? noSetup : text(r.payback)+mo;
    const threshold=n=>n===null?t('対象外','N/A','N/D'):text(n);
    const kpi=(label,val,negative)=>`<div class="rcard"><span>${label}</span><strong class="${negative?'rloss':''}">${val}</strong></div>`;
    q('.rkpis').innerHTML=kpi(t('月間削減時間','Hours saved / mo','Tiempo al mes'),text(r.hours)+' h',r.hours<0)+
      kpi(t('月間純便益','Monthly net','Neto mensual'),money(r.monthly),r.monthly<0)+kpi(t('投資回収期間','Payback','Recuperación'),pay(r),r.payback===null);
    handoff=[jobs[job][0]+' · '+scenarios[kind]+' · '+currency.value,...fields.map((f,i)=>labels[i]+' '+f.value+(i>0&&i<4?' '+perMin:'')),q('.rkpis').innerText].join('\n');
    q('#rchart').innerHTML=chart(rows,money);
    const line=(title,val)=>`<div><span>${title}</span><b>${val}</b></div>`;
    q('#rsummary').innerHTML=`<div class="rheading">${scenarios[kind]}<span>${jobs[job][0]}</span></div><div class="rgrid">
    ${line(t('年間削減時間','Hours saved / yr','Tiempo al año'),text(12*r.hours)+' h')}
    ${line(t('年間純便益','Annual net','Neto anual'),money(12*r.monthly))}
    ${line(t('月間時間価値','Value / mo','Valor al mes'),money(r.gross))}
    ${line(t('年間時間価値','Value / yr','Valor al año'),money(r.gross*12))}
    ${line(t('12か月累積','12 mo total','Acum. 12 meses'),money(r.net12))}
    ${line(t('24か月累積','24 mo total','Acum. 24 meses'),money(r.net24))}
    ${line(t('月次損益分岐件数','Break-even qty / mo','Umbral mensual'),threshold(r.minimum))}
    ${line(t('1年回収の月間件数','1 yr target qty / mo','Meta anual, casos/mes'),threshold(r.target))}
    ${line(t('月額費用合計','All monthly costs','Coste mensual total'),money(r.cost))}
    ${line(t('うち超過料金','Of which overage','De ello, exceso'),money(Math.max(0,fields[0].value-300)*(fields[11].valueAsNumber+fields[12].valueAsNumber)))}
    </div>`;
  }
  function loadJob(i){job=i;jobs[i].slice(1,5).forEach((v,j)=>fields[j].value=v)}
  function loadMoney(all=false){
    defaults[currency.value].forEach((v,j)=>{
      if(all||j<4||j>6)fields[j+4].value=v;
    });
  }
  function reset(){
    q('#rcarry').checked=false;q('#rcarryerror').textContent='';kind=1;horizon=24;loadJob(0);
    currency.value=t('JPY','GBP','EUR');
    loadMoney(true);render();
  }
  reset();
  root.addEventListener('input',e=>{
    if(e.target===currency)loadMoney();
    render();
  });
  root.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.id==='rreset'){reset();return}
    if('job' in b.dataset)loadJob(+b.dataset.job);
    if('kind' in b.dataset)kind=+b.dataset.kind;
    if('months' in b.dataset)horizon=+b.dataset.months;
    render();
  });
  document.addEventListener('click',e=>{
    if (!e.target.closest('a[href*="?topic=roi"]') || e.ctrlKey || e.metaKey || e.shiftKey)return;
    try{
      sessionStorage.removeItem('gt-roi');
      if (!q('#rcarry').checked)return;
      if(!handoff){e.preventDefault();fields.find(f=>!f.validity.valid)?.reportValidity();return}
      sessionStorage.setItem('gt-roi', JSON.stringify({at:Date.now(),message:handoff}));
    }catch{
      if(q('#rcarry').checked){e.preventDefault();q('#rcarryerror').textContent=t('一時保存できません。チェックを外して続けてください。','Storage unavailable. Untick to continue.','Sin almacenamiento. Desmarca para continuar.')}
    }
  },true);
  function benchmark(){
    const example=[300,10,3,2,5000,1000000,20000,5000];
    const checks=[
      [example,1,'hours',25],[example,1,'gross',125000],[example,1,'monthly',100000],
      [example,1,'payback',10],[example,1,'minimum',60],[example,1,'target',260],
      [example,1,'net12',200000],[example,1,'net24',1400000],
      [example,0,'monthly',81250],[example,2,'monthly',118750],
      [[0,7,2,2,35,6000,120,30],1,'monthly',-150],
      [[100,1,2,2,30,0,0,0],1,'hours',-5],
      [[20,6,4,2,30,200,0,0],1,'payback',null],
      [[1,0.3,0.1,0.2,15,100,0,0],1,'minimum',null],
      [[60,9,4,1,30,500,60,60],1,'payback',null],
      [[100,9,4,1,30,500,60,60],1,'payback',6.3],
      [[100,9,4,1,30,0,60,60],1,'payback',0]
    ];
    const start=performance.now();
    const details=checks.map(([input,scenario,field,expected])=>{
      const actual=compute(input,scenario)[field];return {input,scenario,field,expected,actual,pass:expected===actual};
    });
    return {tests:details.length,passed:details.filter(r=>r.pass).length,details,ms:performance.now()-start};
  }
  const step=(selector,text,run)=>({selector:'#app '+selector,text,run});
  const edit=(i,v)=>{fields[i].value=v;fields[i].dispatchEvent(new Event('input',{bubbles:true}))};
  function readQuick(){
    const slot='gt-fast-estimate';
    let row;
    try {
      row=JSON.parse(sessionStorage.getItem(slot));
      sessionStorage.removeItem(slot);
    } catch {return}
    if(!row || row.lang!==lang || !Number.isFinite(row.at) || Math.abs(Date.now()-row.at)>120000 || !Number.isInteger(row.job) || row.job<0 || row.job>3)return;
    const v=row.values;
    if (!Array.isArray(v)||v.length!==4||!Number.isInteger(v[0])||
        v.some((x,i)=>!Number.isFinite(x)||x<0||x>amounts[[0,1,2,4][i]]||Math.abs(x*100-Math.round(x*100))>.000001))return;
    reset();loadJob(row.job);
    [0,1,2,4].forEach((n,i)=>fields[n].value=v[i]);
    // Quick mode includes review in expected time. Add only incremental review here.
    fields[3].value=0;
    render();
  }
  readQuick();
  window.lab={reset,benchmark,readQuick,steps:[
    step('[data-job="0"]',t('請求書を月300件処理する例から始めます。','Start with 300 invoices a month.','Partimos de 300 facturas al mes.'),reset),
    step('[data-job="2"]',t('見積もりに切り替えると、件数と作業時間が変わります。','Switch to travel quotes to load new volumes and times.','Al elegir presupuestos se actualizan tiempos y volumen.'),()=>q('[data-job="2"]').click()),
    step('#rv3',t('確認が毎回21分に延びると回収は難しくなります。','A 21-minute review can wipe out the benefit.','Una revisión de 21 minutos puede anular el beneficio.'),()=>edit(3,21)),
    step('#rv3',t('確認が4分で済む場合を試します。','Now try four minutes of human review.','Ahora prueba con cuatro minutos de revisión.'),()=>edit(3,4)),
    step('#rplot',t('保守的な条件で1年後の累積額を確認します。','Check first-year results under cautious assumptions.','Comprueba el primer año en el escenario prudente.'),()=>{q('[data-months="12"]').click();q('[data-kind="0"]').click()}),
    step('#rsummary',t('楽観的な条件に替えて、2年後の累積額と必要件数を確認します。','Compare two years and the break-even volume in the optimistic case.','Compara el acumulado a dos años y el umbral del escenario optimista.'),()=>{q('[data-months="24"]').click();q('[data-kind="2"]').click()})
  ]};
})();
