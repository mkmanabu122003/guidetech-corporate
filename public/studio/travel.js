(() => {
'use strict'
const app=document.getElementById('app')
const lang=document.documentElement.lang, idx={ja:0,en:1,es:2}[lang]??1
const T=(s)=>s.split('|')[idx], money=n=>(n<0?'−':'')+'£'+Math.abs(n).toLocaleString('en-GB',{maximumFractionDigits:2})
const labels=['概要|Dashboard|Resumen','問い合わせ|Enquiries|Consultas','旅行案件|Trips|Viajes','旅程|Itinerary|Itinerario','見積もり|Quotations|Presupuestos','仕入先|Suppliers|Proveedores','料金表|Rate sheets|Tarifas','承認|Approvals|Aprobaciones','書類|Documents|Documentos','操作履歴|Activity log|Historial'].map(T)
const paths=['M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z','M2 5h20v14H2zM2 6l10 8L22 6','M3 7h18v14H3zM8 7V3h8v4M8 7v14m8 0V7','M7 3H3v4h4zM7 10H3v4h4zM7 17H3v4h4zM12 5h9M12 12h9M12 19h9','M4 2h16v20H4zM8 6h8M8 10h8M8 16h3m4 0h1','M2 21h20M5 21V4h10v17m0-13h5v13M9 9h2m-2 4h2','M3 4h18v16H3zM3 10h18M3 15h18M10 10v10','M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M8 12l3 3 5-6','M3 4h7l2 3h9v13H3z','M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v6l3 2']
const icon=i=>'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><path d="'+paths[i]+'"/></svg>'
const scene=`<svg aria-hidden="true" viewBox="0 0 580 180" preserveAspectRatio="xMaxYMax slice"><defs><linearGradient id="tSky" x2="0" y2="1"><stop stop-color="#79bcff"/><stop offset="1" stop-color="#ffd3be"/></linearGradient><linearGradient id="tFog"><stop stop-color="#113561"/><stop offset="1" stop-color="#113561" stop-opacity="0"/></linearGradient></defs><path fill="url(#tSky)" d="M0 0h580v180H0z"/><circle fill="#fff4bd" cx="394" cy="65" r="36"/><path fill="#859ec9" d="M0 110Q170 26 300 83T580 49V180H0"/><path fill="#517eb8" d="M0 98Q199 33 372 113Q549 70 580 55v125H0"/>`+
 Array.from({length:36},(_,i)=>{let x=184+i*12,y=98+Math.floor(Math.sin(i/10)*19)-i%4*5;return `<g transform="translate(${x} ${y})"><path fill="${['#ebae7d','#fff4df','#d87058','#ffe7ab'][i%4]}" d="M0 0h12v42H0z"/><path fill="#9e515c" d="M-1 0L6-6l7 6"/><path stroke="#536d92" stroke-width="2" d="M3 4v5M8 4v5m-5 6v5m5-5v5"/></g>`}).join('')+
 `<path fill="#2978ab" d="M0 134h580v46H0z"/><path stroke="#83cceb" d="M329 150h93m-102 7h50m40 9h105m-174 5h80m63-24h40"/><g stroke="#153666" fill="none"><path stroke-width="5" d="M210 72h370M294 139Q405-4 518 139M214 128h366"/><path stroke-width="3" d="M305 139Q405 12 508 139M270 73v65m12 0V73m242 0v65m15 0V73M463 73v14m23 20V73m-142 0v16m-23 18V73"/></g><path fill="url(#tFog)" d="M0 0h415v180H0z"/></svg>`
const city=i=>i<3?'Lisbon':'Porto'
const hotels=['Alba 01','Vista 02'], transfer='Cais 04', rail='Ponte 06'
const experiences=['食べ歩き|Food walk|Ruta gastronómica','旧市街ツアー|Old town tour|Visita al casco antiguo','ワイナリー|Winery visit|Visita a bodega'].map(T)
const rates=[85,45,160],days=[1,2,4],unit=T('名|guest|persona'),room=T('室|room|habitación')
const ok=T('確認済み|Confirmed|Confirmado'),wait=T('回答待ち|Awaiting reply|Pendiente'),expired=T('有効期間外|Rate expired|Tarifa caducada'),hold=T('保留|On hold|En espera'),draft=T('下書き|Draft|Borrador'),approved=T('承認済み|Approved|Aprobado')
const budget=T('予算|Budget|Presupuesto'), guests=T('人数|Guests|Personas'),nights=T('泊数|Nights|Noches'),stay=T('宿泊|Hotels|Hoteles'), ride=T('往復送迎|Return transfers|Traslados de ida y vuelta'),eventLabel=T('体験|Activities|Actividades'),sumLabel=T('合計|Total|Total')
const moneyFmt=new Intl.NumberFormat(lang==='es'?'es-ES':'en-GB',{maximumFractionDigits:2})
const offsetDate=(i=0)=>new Date(Date.UTC(2027,4,28+i))
const iso=i=>offsetDate(i).toISOString().slice(0,10)
const displayDate=i=>offsetDate(i).toLocaleDateString(lang==='en'?'en-GB':lang,{month:'short',day:'numeric',timeZone:'UTC'})
const date=i=>displayDate(i+state.start)
const child=T('子供|Children|Menores'),adults=T('大人|Adults|Adultos'),depart=T('出発日|Departure|Salida')
const markup=T('上乗せ率|Markup|Recargo'),margin=T('粗利率|Margin|Margen'),profit=T('粗利|Gross profit|Beneficio bruto'),sales=T('販売価格|Selling price|Venta'),net=T('仕入値|Net cost|Coste')
const countLabel=T('部屋数|Rooms|Habitaciones'),supp=T('1名利用追加／泊|Single supplement per night|Suplemento individual por noche'),fixed=T('固定費|Fixed cost|Coste fijo'),perHead=T('1人あたり|Per person|Por persona')
const rooms=s=>s.rooms||Math.ceil((s.g+s.kids)/2)
const round=n=>Math.round(n*100)/100
const seed=()=>({start:0,n:6,g:2,kids:0,rooms:0,single:0,overhead:0,markup:25,eur:115,h:0,car:true,events:[true,true,true],valid:true,missing:false,fx:false})
const cost=s=>{
 const people=s.g+s.kids, r=rooms(s), h=s.h, qty=h?people:r
 const may=Math.max(0,Math.min(s.n,4-s.start)),june=s.n-may
 const issues=[]
 if(!Number.isInteger(s.start)||s.start < -7 ||s.start>3)issues.push(T('出発日は5月21〜31日です|Choose 21–31 May|Elige del 21 al 31 de mayo'))
 if(s.start+s.n>8)issues.push(expired)
 if(r>people||r*2<people)issues.push(T('1室1〜2名で設定|Allow 1–2 per room|Admite 1–2 por habitación'))
 if(!s.valid)issues.push(T('料金の重複|Overlapping rates|Tarifas solapadas'))
 if(s.fx)issues.push(T('通貨混在|Mixed currencies|Varias monedas'))
 if(s.missing)issues.push(T('料金未設定|Rate missing|Falta tarifa'))
 const lines=[]
 function line(name,count,price,factor=1){
  if(!count)return
  const costPence=Math.round(count*price*factor*100)
  const salePence=Math.round(costPence*(100+s.markup)/100)
  lines.push([name,count+' × '+money(price)+(factor!==1?' × '+factor:''),costPence/100,salePence/100,(salePence-costPence)/100])
 }
 if(may)line(hotels[h]+' · 05',qty,h?84:144,may)
 if(june)line(hotels[h]+' · 06',qty,h?100:172,june)
 if(s.single)line(supp,Math.max(0,2*r-people),s.single,s.n)
 line(rail,s.g+s.kids/2,60)
 if(s.car)line(transfer,2,76)
 s.events.forEach((v,j)=>{if(v)line('EXP 0'+(j+1),s.g+s.kids/2,rates[j]*0.8)})
 if(s.overhead)line(fixed,1,s.overhead)
 const sum=i=>issues.length?null:round(lines.reduce((a,b)=>a+b[i],0))
 const total=sum(3),buy=sum(2),gross=sum(4)
 return {lines,issues,total,buy,gross,ratio:total?round(100*gross/total):null}
}
let state
function reset(){state={...seed(),view:0,pending:[],approved:false,parsed:false,logs:[],previous:2070,rev:1};draw()}
const providers=()=>[hotels[state.h],rail,...(state.car?[transfer]:[]),...state.events.flatMap((x,i)=>x?['EXP 0'+(i+1)]:[])]
const action=(key,text,primary=false,disabled=false)=>`<button type="button" data-tr="${key}" class="${primary?'tprimary':''}" ${disabled?'disabled':''}>${text}</button>`
const nav=(i,text=labels[i],primary=false)=>action('v'+i,text,primary)
const tag=(label,warn=false)=>'<span class="ttag '+(warn?'twarn':'')+'">'+label+'</span>'
const row=(a,b)=>'<div class="trow"><span>'+a+'</span><strong>'+b+'</strong></div>'
const box=(a,b,id='')=>'<section class="tbox" id="tr'+id+'"><h3>'+a+'</h3>'+b+'</section>'
const split=(a,b)=>'<div class="tsplit"><div>'+a+'</div><div>'+b+'</div></div>'
const check=(key,label,on)=>`<label><input type="checkbox" data-change="${key}" ${on?'checked':''}>${label}</label>`
const pick=(k,label,n,arr)=>`<label>${label}<select data-change="${k}">${arr.map(([v,t])=>'<option value="'+v+'" '+(n===v?'selected':'')+'>'+t+'</option>').join('')}</select></label>`
const log=x=>state.logs.unshift('R'+state.rev+'　'+x)
const change=(key,val)=>{
 let s=state
 s.previous=cost(s).total;s.rev++;s.approved=false
 if(/^e[012]$/.test(key))s.events[+key[1]]=val
 else s[key]=val
 const all=providers()
 s.pending=all.filter(x=>s.pending.includes(x)|| ['g','kids','start'].includes(key)||['h','rooms'].includes(key)&&x===all[0]||key==='n'&&[all[0],transfer].includes(x)||key==='car'&&x===transfer||/^e[012]$/.test(key)&&x==='EXP 0'+(+key[1]+1))
 log(({n:nights,g:adults,h:stay,car:ride,rooms:countLabel,kids:child,start:depart,markup,single:supp,overhead:fixed,eur:'FX'}[key]|| (/^e[012]$/.test(key)?experiences[key[1]]:labels[6]))+' · '+(typeof val==='boolean'?(val?'ON':'OFF'):key==='h'?hotels[val]:key==='start'?displayDate(val):val))
}
function draw(){
 const scroll=app.querySelector('.trail')?.scrollLeft || 0
 const s=state,{total,lines,issues}=cost(s)
 const blocked=issues.length||s.pending.length||total>4500
 const status=s.approved?approved:blocked?hold:draft
 const delta=total===null||s.previous===null?'—':(total>s.previous?'+':'')+money(total-s.previous)
 const title='Lisbon → Porto',period=date(0)+' – '+date(s.n)+' · 2027'
 const panel=()=>box('PT-007 · '+labels[4],row(nights,s.n)+row(guests,s.g+s.kids)+row(stay,hotels[s.h])+summary+row(T('前回との差額|Last change|Último cambio'),'<b style="color:#195aff">'+delta+'</b>')+row(budget,'£4,500')+tag(status,blocked)+warn()+nav(4,T('内訳を確認|View breakdown|Ver desglose'),true),'status')
 function warn(){return '<div class="talerts">'+(s.pending.length?nav(5,wait+' · '+s.pending.length):'')+(issues.length?nav(6,issues.join(' / ')):'')+(total>4500?nav(3,T('予算超過|Over budget|Supera el presupuesto')):'')+'</div>'}
 const preview=cost(s)
 const m=n=>n===null?'—':money(n)
 const people=s.g+s.kids
 const choices=a=>a.map(v=>[v,String(v)])
 const setup='<div class="tinputs">'+pick('start',depart,s.start,Array.from({length:11},(_,j)=>[j-7,displayDate(j-7)]))+pick('n',nights,s.n,choices([5,6,7,8,9]))+pick('g',adults,s.g,choices([1,2,3,4]))+pick('kids',child+' (6–11)',s.kids,choices([0,1,2]))+pick('rooms',countLabel,s.rooms,[[0,T('自動|Auto|Auto')+' · '+Math.ceil(people/2)],...choices([1,2,3,4,5,6])])+pick('h',stay,s.h,hotels.map((x,i)=>[i,x+' / '+(i?unit:room)]))+'</div>'
 const pricing='<div class="tinputs">'+pick('markup',markup+' (%)',s.markup,choices([0,5,10,15,20,25,30,35,40,50]))+pick('overhead',fixed+' (£)',s.overhead,choices([0,25,50,100,150]))+pick('single',supp+' (£)',s.single,choices([0,10,15,20,25,30,40,50]))+pick('eur','£1 → EUR',s.eur,[100,105,110,115,120,125,130].map(x=>[x,(x/100).toFixed(2)]))+'</div>'
 const summary='<div class="tprofit">'+[[net,m(preview.buy)],[sales,m(total)],[profit,m(preview.gross)],[margin,preview.ratio===null?'—':preview.ratio+'%']].map(([k,v])=>'<span>'+k+'<strong>'+v+'</strong></span>').join('')+'</div>'+(total&&preview.ratio<15?tag(T('粗利率が15%未満です|Margin below 15%|Margen inferior al 15 %'),true):'')
 const business=T('内部用・見積検算|Internal pricing|Cálculo interno')
 const editor=()=>box(T('旅行条件|Trip settings|Condiciones'),setup+(s.view===4?pricing:'')+check('car',ride,s.car)+experiences.map((x,i)=>check('e'+i,x,s.events[i])).join('')+(s.view===4?'':summary)+row('Δ',delta)+warn()+(s.view===4?nav(7,labels[7],true):nav(4,labels[4],true)),'edit')
 const route=()=>box(title+' · '+net,Array.from({length:s.n+1},(_,i)=>{
 const j=days.indexOf(i),last=i===s.n,leg=last||i===0
 const texts=[i===3?rail+' · '+T('列車|Rail|Tren'):'',leg&&s.car?transfer+' · '+T('送迎|Transfer|Traslado'):'',j>=0&&s.events[j]?experiences[j]+' · EXP 0'+(j+1):'',last?T('帰国|Departure|Salida'):hotels[s.h]+' · '+T('朝食付|Breakfast|Desayuno')].filter(Boolean)
 return '<div class="tday '+(s.rev>1&&i>=6?'tchanged':'')+'"><b>'+date(i)+'</b><span><strong>'+city(i)+'</strong><br>'+texts.join(' / ')+'</span><small>'+(last?'':(i+s.start>=8?expired:money(s.h?(i+s.start<4?84:100):(i+s.start<4?144:172))+' / '+(s.h?unit:room)))+'</small></div>'
 }).join('')+tag(s.pending.length?wait:ok,s.pending.length),'route')
 const comparison=()=>'<details><summary>'+T('比較例：6泊2名 → 7泊3名|Compare 6 nights for 2 with 7 for 3|Comparar 6 noches para 2 y 7 para 3')+'</summary>'+
 '<p>'+T('初期料金・上乗せ25%で固定した比較例です。|Reference scenarios use the initial rates and 25% markup.|Ejemplos con tarifas iniciales y recargo del 25 %.')+'</p>'+
 [[6,2],[7,2],[7,3]].map(([n,g])=>{
  const result=cost({...seed(),n,g})
  return row(n+' × '+nights+' · '+g+' × '+adults,money(result.total)+' · '+profit+' '+money(result.gross))
 }).join('')+'</details>'
 const quotes=()=>box(business+' · R'+s.rev+'　'+status,summary+'<p>'+period+' · '+people+' × '+unit+' · '+countLabel+' '+rooms(s)+'</p>'+
 (issues.length?'':'<div class="tpricetable"><div><b>GBP</b><b>'+net+'</b><b>'+markup+'</b><b>'+sales+'</b><b>'+profit+'</b></div>'+lines.map(([a,b,c,d,e])=>'<div><span>'+a+'<small>'+b+'</small></span><span>'+money(c)+'</span><span>'+s.markup+'%</span><b>'+money(d)+'</b><span>'+money(e)+'</span></div>').join('')+'</div>')+
 row(perHead,total?money(total/people):hold)+row('Δ',delta)+row(T('参考換算|Indicative FX|Cambio orientativo')+' · £1 → €'+s.eur/100,total?'€'+moneyFmt.format(round(total*s.eur/100)):hold)+warn()+
 '<details><summary>'+T('条件と計算方法|Terms and calculation|Condiciones y cálculo')+'</summary><p>'+T('税込の検証値。上乗せ率は仕入値基準、粗利率は販売価格基準。固定費を含む各行でペンス単位に四捨五入。子供の列車と体験は半額。宿泊は大人と同額。換算は仮の参考値です。|Illustrative tax-inclusive costs. Markup divides profit by cost, margin by sales. Round each line including fixed fees to the nearest penny. Children pay half for rail and activities and full room rates. FX is illustrative.|Costes ficticios con impuestos. El recargo se calcula sobre el coste y el margen sobre la venta. Cada línea se redondea a peniques, incluidos los gastos fijos. Los menores pagan la mitad por tren y visitas, y tarifa completa en el hotel. Cambio orientativo.')+'</p></details>'+comparison(),'calc')
 const overview='<div class="tview">'+scene+'<div><small>PT-007　 /　 PORTUGAL</small><h2>'+title+'</h2><p>'+period+'</p></div></div>'
 const replies=()=>box(labels[5],providers().map((p,i)=>row(p+ (p===transfer?' · '+date(0)+' / '+date(s.n):i===0?' · '+s.n+' × '+nights:''),s.pending.includes(p)?action('reply'+i,T('空き回答を再現|Simulate reply|Simular respuesta')):tag(ok))).join('')+'<p>'+T('架空の回答のみ。外部には連絡しません。|Simulated availability only. No messages are sent.|Solo se simula la disponibilidad. No se envía nada.')+'</p>'+nav(7,labels[7],true),'respond')
 const activity=()=>box(labels[9],s.logs.length?s.logs.map((x,i)=>row('#'+(s.logs.length-i),x)).join(''):'—','history')
 const supplier=()=>box(labels[6]+' · '+net,hotels.map((x,i)=>row(x+' · '+(i?unit:room)+(s.h===i?' ✓':''),(i?'£84 → £100':'£144 → £172')+'<br><small>'+sales+' '+[i?84:144,i?100:172].map(v=>money(round(v*(100+s.markup)/100))).join(' → ')+'</small>')).join('')+'<p>'+T('5月 → 6月4日泊まで。1室2名まで。|May → up to night of 4 June. Two guests per room max.|Mayo → hasta la noche del 4 de junio. Máximo dos por habitación.')+'</p>'+row(rail,'£60 / '+unit)+row(transfer,'£76 / '+T('台|car|coche'))+experiences.map((x,i)=>row('EXP 0'+(i+1)+' · '+x,money(rates[i]*0.8)+' / '+unit)).join('')+'<p>'+T('税込・出発7日前まで取消無料、以降100%。|Tax included. Free cancellation until seven days before departure, then 100% charge.|Impuestos incluidos. Cancelación gratuita hasta siete días antes de la salida, después se cobra el 100 %.')+'</p>'+nav(3),'rates')
 const screens=[
 ()=>split(overview+box(T('案件の状況|Trip progress|Progreso del viaje'),row(labels[5],providers().length-s.pending.length+' / '+providers().length)+row(labels[7],tag(status,blocked))+'<div class="tbar"><i style="width:'+((providers().length-s.pending.length)*100/providers().length)+'%"></i></div>'+nav(1,labels[1],true)+nav(3),'summary'),panel()),
 ()=>split(box(labels[1],'<small>UK / EN　 ·　 PT-007</small><h2>Portugal in seven days</h2><p>We’re two adults from the UK looking for a seven-day trip from 28 May 2027. Could you arrange four-star hotels in Lisbon and Porto, a food walk, a historic district tour and a winery visit?</p><p>Our budget is £4,500 excluding flights. Please include station transfers.</p>'+action('extract',T('条件整理を再現|Simulate extraction|Simular extracción'),true)+'<p>'+T('固定サンプルを使用。現在の旅程は変更しません。|Fixed sample. Your itinerary stays unchanged.|Ejemplo fijo. El itinerario actual no cambia.')+'</p>','mail'),box(T('抽出例|Sample fields|Ejemplo de campos'),s.parsed?row(guests,2)+row(nights,6)+row(stay,'4★')+row(budget,'£4,500')+row(eventLabel,experiences.join(' · '))+nav(3,labels[3],true):'—','fields')),
 ()=>overview+box(labels[2],row('PT-007　 ·　 '+period,nav(3,title,true))+row('R'+s.rev,tag(status,blocked)),'cases'),
 ()=>split(route(),editor()),
 ()=>split(quotes()+nav(7,labels[7],true)+nav(8),editor()),
 ()=>split(replies(),panel()),
 ()=>split(supplier(),box(T('例外を試す|Test exceptions|Probar incidencias'),check('fx',T('通貨違い|Mixed currencies|Monedas distintas'),s.fx)+check('missing',T('料金なし|Missing rate|Sin tarifa'),s.missing)+check('valid',T('重複なし|No overlap|Sin solapamiento'),s.valid),'conditions')+panel()),
 ()=>split(quotes(),box(labels[7],'<p>'+T('総額・空室・予算を確認してから承認します。実際の予約は行いません。|Review rates, availability and budget. This does not book any services.|Verifica las tarifas, la disponibilidad y el presupuesto. No se reserva nada.')+'</p>'+action('approve',s.approved?approved:T('承認する|Approve quote|Aprobar'),true,blocked||s.approved)+nav(3,T('修正|Revise|Modificar'))+nav(8),'authorize')),
 ()=>split(customerPreview(s),box(labels[8],tag(status,blocked)+'<p>'+T('承認後にお客様向けの旅程と見積書を保存できます。|Download the client itinerary and quote after approval.|Descarga el itinerario y el presupuesto para el cliente tras aprobarlos.')+'</p>'+action('pdf','PDF ↓',true,!s.approved)+nav(7),'output')),
 ()=>activity()]
 app.innerHTML='<div class="travel"><div class="trail"><div><b>Azul / 07</b><small>TRAVEL OPS</small></div>'+labels.map((x,i)=>nav(i,icon(i)+x,s.view===i)).join('')+'</div><div class="tmain"><div class="thead"><h2>'+labels[s.view]+'</h2><small>'+T('架空データ|Fictional data|Datos ficticios')+'</small>'+action('reset',T('リセット|Reset|Reiniciar'))+'</div>'+screens[s.view]()+'</div></div>'
 const railNode=app.querySelector('.trail'),selected=railNode.querySelector('.tprimary')
 railNode.scrollLeft=scroll
 if(railNode.scrollWidth>railNode.clientWidth){const rect=selected.getBoundingClientRect(),box=railNode.getBoundingClientRect();if(rect.left<box.left||rect.right>box.right)railNode.scrollLeft+=rect.left-box.left-8}
}
// Customer-facing document: build strictly from a whitelist, never from internal rows.
function offer(s){
 const dayRows=Array.from({length:s.n+1},(_,i)=>{
  const last=i===s.n,j=days.indexOf(i)
  const parts=[]
  if(i===0)parts.push(T('到着|Arrival|Llegada'))
  if(i===3)parts.push(T('リスボンから列車で移動|Train from Lisbon|Tren desde Lisboa'))
  if(j>=0&&s.events[j])parts.push(experiences[j])
  if(!parts.length&&!last)parts.push(T('自由散策|Free day|Día libre'))
  if(s.car&&(i===0||last))parts.push(T('専用送迎|Private transfer|Traslado privado'))
  if(last)parts.push(T('帰国|Departure|Salida'))
  return [displayDate(i+s.start),i<3?T('リスボン|Lisbon|Lisboa'):T('ポルト|Porto|Oporto'),parts.join(' · ')]
 })
 const d=new Date()
 const today=d.toISOString().slice(0,10)
 const expiry=new Date(Date.parse(today+'T00:00:00Z')+86400000*14).toISOString().slice(0,10)
 return {
  ref:'PT-007-R'+s.rev,
  total:cost(s).total,
  heading:T('ポルトガルの旅　お見積書|Your Portugal itinerary|Tu viaje a Portugal'),
  meta:T('発行日|Issued|Emisión')+'  '+today+'     /     '+T('有効期限|Valid until|Válido hasta')+'  '+expiry,
  dates:iso(s.start)+'  —  '+iso(s.start+s.n),
  stay:[adults+' '+s.g,child+' '+s.kids,countLabel+' '+rooms(s),nights+' '+s.n].join('   ·   '),
  days:dayRows,
  terms:[
   [T('含まれるもの|Included|Incluye'),T('4つ星相当の宿泊、朝食、記載の列車・体験・送迎、税金|4-star accommodation, breakfast, listed rail, tours and transfers, taxes|Hotel de 4 estrellas, desayuno, tren, visitas y traslados indicados e impuestos')],
   [T('含まれないもの|Excluded|No incluye'),T('航空券、旅行保険、記載のない食事・移動|Flights, insurance, meals and transport not listed|Vuelos, seguro, comidas y transporte no indicados')],
   [T('支払条件|Payment|Pago'),T('申込時に25%、残額は出発30日前まで。送金不要。|25% on acceptance, balance 30 days before departure. Do not pay.|25 % al aceptar, resto 30 días antes de salir. No realizar pagos.')],
   [T('取消条件|Cancellation|Cancelación'),T('出発7日前まで無料、以降100%。|Free up to 7 days before departure, then 100%.|Sin coste hasta 7 días antes de salir. Después se aplica el 100 %.')]
  ],
  note:T('架空の旅行見積書です。予約・決済は行われていません。|Sample quote only. No booking or payment has been made.|Presupuesto ficticio. No se ha reservado ni cobrado nada.')
 }
}
function customerPreview(s){
 const q=offer(s)
 return '<div class="tview">'+scene+'<div><small>'+q.ref+'</small><h2>'+q.heading+'</h2><p>'+q.dates+'</p></div></div>'+box(q.stay,
 q.days.map(day=>'<div class="tday"><b>'+day[0]+'</b><span><strong>'+day[1]+'</strong><br>'+day[2]+'</span></div>').join('')+row(sumLabel,q.total===null?hold:money(q.total)),'customer')
}
function pdf(){
 if(!state.approved)return
 const q=offer(state)
 if(q.total===null)return
 // One A4 page rasterised at 216 dpi with searchable text overlays.
 const page=document.createElement('canvas');page.width=595*3;page.height=842*3
 const c=page.getContext('2d');c.scale(3,3)
 const ink='#112b50',blue='#1757e7',white='#fff'
 const fill=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
 let hidden=''
 const text=(value,x,y,size=11,color=ink,width=530,bold=false)=>{
  c.font=(bold?'bold ':'')+size+'px Arial, "Noto Sans CJK JP",sans-serif'
  c.fillStyle=color;c.fillText(value,x,y,width)
  const utf=String(value).split('').map(ch=>ch.charCodeAt(0).toString(16).padStart(4,'0')).join('')
  hidden+='/Span << /ActualText <FEFF'+utf+'> >> BDC BT /F '+size+' Tf 3 Tr '+x+' '+(842-y)+' Td (X) Tj ET EMC\n'
 }
 fill(0,0,595,842,white)
 fill(0,0,595,144,ink)
 text('PORTUGAL    /    '+q.ref,34,40,11,'#a8d4ff')
 text(q.heading,34,79,24,white,310,true)
 text(q.dates,34,110,12,white)
 // Original illustration panel
 c.save();c.beginPath();c.rect(351,0,244,144);c.clip()
 const sky=c.createLinearGradient(0,0,0,140)
 sky.addColorStop(0,'#579cdd');sky.addColorStop(1,'#ffdfab')
 fill(351,0,244,144,sky)
 c.fillStyle='#ffe799';c.beginPath();c.arc(506,53,27,0,Math.PI*2);c.fill()
 for(let i=0;i<22;i++){
  const x=350+12*i,y=80+Math.sin(i/3)*16
  fill(x,y,13,64,['#f4ad8e','#e48b56','#ffdbab','#eea963'][i%4])
  fill(x+3,y+4,3,6,ink);fill(x+9,y+4,3,6,ink)
 }
 fill(351,111,244,40,'#2876a4')
 c.strokeStyle=ink
 for(const h of [0,6]){c.lineWidth=3;c.beginPath();c.moveTo(385,119);c.quadraticCurveTo(480,8+h,575,119);c.stroke()}
 fill(351,59,244,4,ink);fill(351,103,244,3,ink)
 for(let j of [369,376,579,586])fill(j,59,4,60,ink)
 c.restore()
 text(q.meta,34,167,10,'#526884')
 text(q.stay,34,192,12,ink,360,true)
 text(labels[3],34,226,15,blue,340,true)
 q.days.forEach(([day,city,detail],i)=>{
  const y=241+i*34
  fill(34,y,527,33,i%2?'#f8faff':'#eff5ff')
  text(day,45,y+21,10,blue,68,true);text(city,122,y+21,11,ink,84,true)
  text(detail,212,y+21,11,ink,331)
 })
 fill(34,596,527,52,blue)
 text(sumLabel+'   /   GBP',47,627,12,white)
 text(money(q.total),409,631,21,white,139,true)
 q.terms.forEach(([k,v],i)=>{text(k,34,681+i*29,10,ink,98,true);text(v,141,681+i*29,10,ink,420)})
 text(q.note,34,812,10,'#4d6180')
 const bytes=atob(page.toDataURL('image/jpeg',0.94).split(',')[1])
 const stream='q 595 0 0 842 0 0 cm /PageImage Do Q\n'+hidden
 let data='%PDF-1.4\n',xref='0000000000 65535 f \n'
 const objects=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Count 1 /Kids [3 0 R] >>','<< /Type /Page /Parent 2 0 R /Resources << /Font << /F 4 0 R >> /XObject << /PageImage 6 0 R >> >> /Contents 5 0 R /MediaBox [0 0 595 842] >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>','<< /Length '+stream.length+' >>\nstream\n'+stream+'endstream','<< /Type /XObject /Subtype /Image /Width '+page.width+' /Height '+page.height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+bytes.length+' >>\nstream\n'+bytes+'\nendstream']
 objects.forEach((x,i)=>{xref+=String(data.length).padStart(10,'0')+' 00000 n \n';data+=(i+1)+' 0 obj\n'+x+'\nendobj\n'})
 data+='xref\n0 7\n'+xref+'trailer\n<< /Root 1 0 R /Size 7 >>\nstartxref\n'+data.length+'\n%%EOF'
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([Uint8Array.from(data,ch=>ch.charCodeAt(0))],{type:'application/pdf'}));a.download=q.ref+'-'+lang+'.pdf';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
function reply(i){
 const x=providers()[i];state.pending=state.pending.filter(y=>y!==x);log(x+' · '+ok)
}
function approve(){
 const r=cost(state);if(r.total!==null&&r.total<=4500&&!state.pending.length){state.approved=true;log(approved)}
}
app.addEventListener('click',e=>{
 const key=e.target.closest('[data-tr]')?.dataset.tr
 if(!key)return
 if(key==='reset')return reset()
 if(key.startsWith('v'))state.view=+key.slice(1)
 if(key.startsWith('reply'))reply(+key.slice(5))
 if(key==='approve')approve()
 if(key==='pdf'){pdf();log('PDF')}
 if(key==='extract'){state.parsed=true;log(labels[1])}
 draw();app.querySelector('[data-tr="'+key+'"]')?.focus({preventScroll:true})
})
app.addEventListener('change',e=>{
 const key=e.target.dataset.change
 if(!key)return
 change(key,e.target.type==='checkbox'?e.target.checked:+e.target.value);draw();app.querySelector('[data-change="'+key+'"]').focus({preventScroll:true})
})
const steps=[
 [0,'summary','7日間の旅行案件を開く|Review the seven-day trip|Revisa el viaje de siete días'],
 [1,'fields','英国からの依頼を条件に整理|Inspect the sample enquiry fields|Revisa los requisitos del cliente',()=>state.parsed=true],
 [3,'edit','旅程と宿泊条件を確認|Check the hotel and activities|Revisa el hotel y las actividades'],
 [3,'status','1泊延長すると送迎日も変わります|An extra night also moves the transfer|Una noche más cambia el traslado',()=>change('n',7)],
 [5,'respond','ホテルと送迎の回答待ち|Check the two pending replies|Consulta las dos respuestas pendientes'],
 [7,'authorize','空き回答を再現し、承認へ|Simulate replies and review the new price|Simula las respuestas y verifica el precio',()=>providers().forEach((x,i)=>{if(state.pending.includes(x))reply(i)})],
 [8,'output','承認済みの見積書をPDFで保存できます|Approved quote ready to download|Presupuesto aprobado y listo para descargar',approve]
].map(([view,id,text,fn])=>({selector:'#app #tr'+(id==='status'?'edit':id),text:T(text),run:()=>{state.view=view;fn?.();draw()}}))
function benchmark(){
 const tests=[['baseline',{},2070],['extra night',{n:7},2285],['paired rooms',{g:3},3585],['per guest',{h:1},2260],['transfers off',{car:false},1880],['one activity',{events:[false,true,false]},1580],['out of season',{n:9},null],['currency',{fx:true},null],['missing',{missing:true},null],['overlap',{valid:false},null],['single',{g:1},1705],['boundary',{n:8},2500],['7 nights 3 adults',{n:7,g:3},4015],['single room supplement',{g:1,single:20},1855],['under capacity',{g:3,rooms:1},null],['empty rooms',{g:1,rooms:2},null],['two rooms',{rooms:2},3220],['child rail and tours',{g:1,kids:1},1887.5],['fixed fee',{overhead:50},2132.5],['markup',{markup:10},1821.60],['departure +1',{start:1},2105],['expiry after move',{start:3},null],['invalid departure',{start:-8},null]]
 const details=tests.map(([name,input,expected])=>{let actual=cost({...seed(),...input}).total;return {name,input,expected,actual,pass:actual===expected}})
 return {tests:details.length,passed:details.filter(d=>d.pass).length,details}
}
// Keep the compact quote independent of exploratory edits until a visitor tries a scenario.
function quick({n=6,g=2,h=0,markup=25}={},view=null){
 const original=seed()
 const s={...original,n,g,h,markup}
 const result=cost(s)
 const pending=[]
 if(n!==original.n||g!==original.g||h!==original.h)pending.push(hotels[h])
 if(g!==original.g)pending.push(rail,...s.events.flatMap((v,i)=>v?['EXP 0'+(i+1)]:[]))
 if(n!==original.n||g!==original.g)pending.push(transfer)
 if(view!==null){
   state={...original,view,pending:[],approved:false,parsed:false,logs:[],previous:cost(original).total,rev:1}
   for(const k of ['n','g','h','markup']) if(state[k]!==s[k])change(k,s[k])
   state.previous=cost(original).total
   draw()
 }
 return {...result,scene,rooms:rooms(s),hotel:hotels[h],pending,roomNet:result.total===null?null:round(result.lines.filter(([name])=>name.startsWith(hotels[h])).reduce((a,b)=>a+b[2],0)),calendar:Array.from({length:n+1},(_,i)=>({date:displayDate(i),num:offsetDate(i).getUTCDate(),city:city(i)}))}
}
window.lab={reset,steps,benchmark,quick}
reset()
})()
