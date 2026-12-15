(()=>{
'use strict';
const app=document.querySelector('#app');
const lang=['ja','en','es'].indexOf(document.documentElement.lang);
const t=(s)=>s.split('|')[lang]||s.split('|')[1];
const l=(...r)=>r.map(t);
const tabs=l('注文管理|Orders|Pedidos','例外管理|Exceptions|Incidencias','商品・在庫|Inventory|Inventario','返品|Returns|Devoluciones','処理履歴|Activity|Historial');
const issues=l('照合済み|Matched|Conciliado','金額不一致|Amount gap|Importe distinto','未入金|Unpaid|Sin pago','在庫不足|Short stock|Sin existencias','重複注文|Duplicate|Duplicado','発送漏れ|Overdue|Con retraso','返金待ち|Refund due|Reembolso pendiente');
const actions=l('','訂正伝票を照合|Match credit note|Conciliar abono','明細を消し込む|Match payment|Conciliar pago','予備在庫を割り当て|Allocate reserve|Asignar reserva','重複行を除外|Exclude copy|Excluir copia','追跡番号を照合|Match tracking|Verificar seguimiento','返金明細を照合|Match refund|Conciliar reembolso');
const headers=l('注文番号|Order|Pedido','商品|Product|Producto','数量|Qty|Uds.','請求|Invoice|Factura','入金|Payment|Pago','発送|Dispatch|Envío','照合|Result|Resultado');
const products=['Folio 13','Frame Silica','Pen Set','Canvas Tote','Stand Mini','Grid A5','Slate Case','Oak Tray'];
const prices=[48,64,32,54,95,16,29,45];
const sku=i=>'ST-'+(100+i);
const stock=i=>[112,31,91,46,58,76,120,90][i];
const money=n=>'£'+n.toLocaleString('en-GB');
const paths=['M3 6h18v14H3zM8 6V3h8v3M8 11h8','M12 2l10 18H2zM12 9v4m0 3v1','M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5m-9 5v10','M10 6L4 12l6 6M4 12h11q5 0 5 6','M4 8a9 9 0 1 1 0 8M4 3v6h6m2-3v6l4 2','M3 12h18M12 3v18'];
const icon=i=>'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true" stroke-linejoin="round"><path d="'+paths[i]+'"/></svg>';
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
const btn=(key,label,extra='')=>'<button type="button" data-shop="'+key+'" '+extra+'>'+label+'</button>';
// Fixture classifications are held separately from reconciliation inputs.
function fixtures(){
 const expected=[],rows=[],events={orders:[],billing:[],payments:[],stock:[],shipping:[],returns:[],refunds:[],corrections:[],cancellations:[]};
 for(let i=0;i<240;i++){
  const p=i%8,qty=i%4+1,due=prices[p]*qty;
  const x={i,id:'GT-'+(8401+i),p,qty,invoice:due,paid:due,allocated:qty,shipped:true,age:i%4+1,excluded:false,returned:false};
  let code=0;
  if(i%19===1){x.invoice+=8;code=1}
  else if(i%23===3){x.paid=0;x.shipped=false;code=2}
  else if(i%27===6){x.allocated=0;x.shipped=false;code=3}
  else if(i%37===10){Object.assign(x,rows[i-1],{i});code=4}
  else if(i%21===8){x.shipped=false;x.age=4;code=5}
  else if(i%16===11){x.returned=true;code=6}
  if(i===26)x.paid=36;
  if(i===20){x.invoice=due;x.paid=due*2}
  if(i===4){x.cancelled=true;x.shipped=false;x.allocated=0}
  x.store=i%2?'Market B':'Store A';
  const id=x.id,amt=prices[x.p]*x.qty;
  events.orders.push({row:i,id,qty:x.qty,unit:prices[x.p],store:x.store});
  if(code!==4){
   events.billing.push({id,amount:x.invoice,ref:'IV-'+i});
   if(code===1&&i!==20)events.corrections.push({id,amount:amt,ref:'CN-'+i});
   if(i===4)events.cancellations.push({id,ref:'CXL-'+i});
   const pay=(amount,suffix,linked)=>events.payments.push({id,ref:'TX-'+(21000+i)+suffix,date:'2026-06-'+String(i%27+1).padStart(2,'0'),amount,fee:Math.round(amount*2)/100,linked});
   if(i===20){pay(amt,'A',true);pay(amt,'B',true)}
   else if(x.paid)pay(x.paid,'A',true);
   if(code===2&&i!==233)pay(amt-x.paid,'C',false);
   events.stock.push({id,qty:x.allocated,ref:'SKU-'+i,linked:true});
   if(code===3)events.stock.push({id,qty:x.qty,ref:'RES-'+i,linked:false});
   if(i!==4){
    const split=x.qty>1&&(i===3||i===29||i===7);
    if(split)events.shipping.push({id,tracking:'LAB'+(710000+i)+'A',qty:1,linked:true});
    if(i!==239)events.shipping.push({id,tracking:'LAB'+(710000+i)+'B',qty:x.qty-Number(split),linked:x.shipped});
   }
   const returned=i%32===11?1:x.qty;
   if(x.returned)events.returns.push({id,qty:returned,ref:'RMA-'+i});
   if((x.returned&&i!==235)||i===4)events.refunds.push({id,amount:x.returned?returned*prices[x.p]:amt,ref:'RF-'+(1000+i),linked:i===4});
  }
  rows.push(x);expected.push(code)
 }
 return {expected,rows,events}
}
function snapshot(x,ev){
 const byId=key=>ev[key].filter(r=>r.id===x.id);
 const sum=(key,field)=>byId(key).reduce((n,r)=>n+(r.linked?r[field]:0),0);
 const paid=sum('payments','amount'),allocated=sum('stock','qty'),sent=sum('shipping','qty');
 const returned=byId('returns')[0]?.qty||0,cancelled=byId('cancellations').length>0;
 const refunded=sum('refunds','amount'),refundDue=(cancelled?x.qty:returned)*prices[x.p];
 const invoice=byId('corrections').find(r=>r.linked)?.amount??byId('billing')[0].amount;
 Object.assign(x,{invoice,paid,allocated,sent,shipped:sent===x.qty,returned,cancelled,refunded,refundDue,fee:sum('payments','fee')})
}
function classify(rows,ev){
 const seen=new Set();
 return rows.map(x=>{
  snapshot(x,ev);
  if(x.excluded)return -1;
  if(seen.has(x.id))return 4;
  seen.add(x.id);
  if(x.qty*prices[x.p]!==x.invoice||x.paid>x.invoice)return 1;
  if(x.refunded!==x.refundDue)return 6;
  if(x.cancelled)return 0;
  if(x.paid<x.invoice)return 2;
  if(x.allocated<x.qty)return 3;
  if(!x.shipped)return 5;
  return 0
 })
}
function benchmark(){
 const {expected,rows,events}=fixtures(),start=performance.now(),actual=classify(rows,events),durationMs=performance.now()-start;
 const details=expected.map((e,i)=>({row:i+1,expected:e,actual:actual[i]}));
 return {tests:rows.length,passed:details.filter(x=>x.expected===x.actual).length,durationMs,details}
}
let ev,rows,codes,tab,log,selected,q,filter,sort,page,timer,busy;
function reset(){
 clearTimeout(timer);busy=false;const f=fixtures();rows=f.rows;ev=f.events;rows.forEach(x=>snapshot(x,ev));codes=null;log=[];selected=null;switchTab(0)
}
const text=(x)=>!codes?t('未照合|Unchecked|Pendiente'):codes[x.i]===-1?t('除外|Excluded|Excluido'):issues[codes[x.i]];
const ship=x=>x.cancelled?t('取消済み|Cancelled|Cancelado'):x.returned?tabs[3]:x.shipped?t('発送済|Sent|Enviado'):x.sent?x.sent+'/'+x.qty:t('未発送|Pending|Pendiente');
function visible(){
 return rows.filter(x=>(tab!==1||codes[x.i]>0)&&(tab!==3||x.returned)
 &&(filter===''||codes[x.i]===Number(filter))
 &&(x.id+' '+products[x.p]+' '+sku(x.p)).toLowerCase().includes(q.toLowerCase()))
 .sort((a,b)=>[a.i-b.i,b.i-a.i,b.invoice-a.invoice,a.invoice-b.invoice][sort])
}
function switchTab(n){
 if(n===1&&!codes)return reconcile();if(n===3&&!codes)codes=classify(rows,ev);
 tab=n;q='';filter='';sort=page=0;selected=null;draw()
}
function reconcile(){
 clearTimeout(timer);busy=true;draw();timer=setTimeout(finish,500)
}
function finish(){
 busy=false;codes=classify(rows,ev);log.unshift(t('一括照合|Batch check|Comprobación')+' · '+rows.length+' → '+codes.filter(i=>i>0).length);switchTab(1)
}
function choices(x,k){
 const kind=['','corrections','payments','stock','','shipping','refunds'][k];
 if(!kind)return [];
 return ev[kind].filter(r=>!r.linked&&(k===2?r.amount===x.invoice-x.paid:r.id===x.id))
}
function valid(x,k,r){
 if(k===4)return rows.some(a=>a.id===x.id&&a.i<x.i);
 if(!r||r.linked||r.id!==x.id)return false;
 switch(k){
  case 1:return r.amount===prices[x.p]*x.qty&&x.paid===r.amount;
  case 2:return r.amount===x.invoice-x.paid;
  case 3:return r.qty===x.qty-x.allocated;
  case 5:return r.qty===x.qty-x.sent&&r.tracking===app.querySelector('#strack')?.value.trim().toUpperCase();
  case 6:return r.amount===x.refundDue-x.refunded;
  default:return false;
 }
}
function current(x,k){
 const list=choices(x,k);
 return k===5?list[0]:list.find(r=>r.ref===app.querySelector('[name=sref]:checked')?.value)
}
function verify(){
 const x=rows[selected],k=codes[x.i],r=current(x,k),ok=valid(x,k,r);
 const btn=app.querySelector('[data-shop=fix]');
 if(btn)btn.disabled=!ok;
 const status=app.querySelector('.sproof small');
 if(status)status.textContent=ok?t('根拠を確認しました|Evidence matches|Referencia verificada'):t('対象の注文と明細を照合してください|Match the record to this order|Comprueba la referencia del pedido');
 return ok
}
function fix(){
 if(selected===null||!verify())return;
 const x=rows[selected],k=codes[x.i],record=current(x,k);
 if(k===4)x.excluded=true;
 else record.linked=true;
 if(k===3)x.fromReserve=true;
 const before=[0,x.invoice,x.paid,x.allocated,x.i+1,x.sent,x.refunded][k];
 codes=classify(rows,ev);
 const after=[0,x.invoice,x.paid,x.allocated,'×',x.sent,x.refunded][k];
 log.unshift([new Date().toISOString().slice(0,19)+'Z','Demo',x.id,issues[k],record?.ref||record?.tracking||x.id,before+' → '+after,text(x)].join(' · '));
 if(k===2){tab=1;filter='5';q=x.id;page=0;draw();return}
 selected=null;draw()
}
function proof(x,k){
 const list=choices(x,k);
 if(k!==4&&!list.length)return '<div class="snote">'+t('照合できる明細なし。確認を保留します。|No evidence available. Keep on hold.|Sin justificante. Queda pendiente.')+'</div>';
 const fields=k===4?'':k===5?'<label>'+t('架空の発送台帳|Sample manifest|Manifiesto de prueba')+' · '+list[0].tracking+' × '+list[0].qty+'<input id="strack" autocomplete="off" placeholder="'+t('上記の追跡番号を入力|Enter the tracking code above|Introduce el código de seguimiento')+'"></label>':
 list.map(r=>'<label><input type="radio" name="sref" value="'+r.ref+'"> '+r.id+' · '+r.ref+' · '+(r.amount?money(r.amount):sku(x.p)+' × '+r.qty)+(r.date?'<br>'+r.date+' · '+t('手数料|Fee|Comisión')+' £'+r.fee.toFixed(2):'')+'</label>').join('');
 return '<div class="sproof">'+fields+'<small role="status"></small>'+btn('fix',actions[k],'class="sprimary" '+(k===4?'':'disabled'))+'</div>'
}
function dashboard(){
 const count=n=>codes?.filter(v=>v===n).length??0;
 const open=codes?.filter(v=>v>0).length;
 const metrics=[tabs[0],issues[0],tabs[1],t('除外|Excluded|Excluidos')];
 return '<div class="scards">'+metrics.map((m,i)=>'<div><span>'+m+'</span><strong>'+[rows.length,count(0),open??'—',count(-1)][i]+'</strong></div>').join('')+'</div>'+
 '<div class="sbars">'+(codes?issues.slice(1).map((m,j)=>btn('issue'+(j+1),'<span>'+m+'</span><b>'+count(j+1)+'</b><progress value="'+count(j+1)+'" max="'+Math.max(1,open)+'"></progress>',filter==j+1?'aria-pressed="true"':'')).join(''):
 '<span>'+t('注文・請求・入金・在庫・発送を一度に確認できます。|Compare orders, invoices, payments, stock and dispatches together.|Comprueba pedidos, facturas, pagos, existencias y envíos.')+'</span>')+'</div>'
}
function listing(){
 const opts=l('番号 ↑|Order ↑|Pedido ↑','番号 ↓|Order ↓|Pedido ↓','請求額 ↓|Invoice ↓|Factura ↓','請求額 ↑|Invoice ↑|Factura ↑');
 const search=t('注文番号・商品名|Order or product|Pedido o producto');
 return '<div class="sfilters"><input aria-label="'+search+'" placeholder="'+search+'" value="'+esc(q)+'" type="search">'+
 (codes?'<select aria-label="'+headers[6]+'" class="sfilter"><option value="">'+t('すべて|All results|Todos')+'</option>'+issues.map((x,i)=>tab===1&&!i?'':'<option value="'+i+'" '+(filter===String(i)?'selected':'')+'>'+x+'</option>').join('')+'</select>':'')+
 '<select aria-label="'+t('並び順|Sort|Orden')+'" class="ssort">'+opts.map((x,i)=>'<option '+(sort===i?'selected':'')+'>'+x+'</option>').join('')+'</select>'+btn('csv','↓ CSV')+'</div><div class="sresults"></div>'
}
function results(){
 const box=app.querySelector('.sresults');if(!box)return;
 const items=visible(),max=Math.max(1,Math.ceil(items.length/6));page=Math.min(max-1,page);
 box.innerHTML='<div class="stable"><div class="srow sh">'+headers.map(x=>'<span>'+x+'</span>').join('')+'</div>'+
 (items.length?items.slice(page*6,page*6+6).map(x=>btn('open'+x.i,'<strong>'+x.id+'</strong><span>'+products[x.p]+'</span><span>× '+x.qty+'</span><span>'+money(x.invoice)+'</span><span>'+money(x.paid)+'</span><span>'+ship(x)+'</span><span><em class="'+(!codes?'':codes[x.i]>0?'warn':'good')+'">'+text(x)+'</em></span>','class="srow"')).join(''):'<p>'+t('対象データなし|No results|Sin resultados')+'</p>')+
 '</div><div class="spages"><b>'+items.length+' '+t('件|rows|filas')+'</b>'+btn('prev','←',page?'':'disabled')+' '+(page+1)+' / '+max+' '+btn('next','→',page+1<max?'':'disabled')+'</div>'
}
function drawer(){
 const x=rows[selected],k=codes?.[selected],due=x.qty*prices[x.p];
 const messages=l('','過払い・請求差額|Excess or invoice gap|Exceso o diferencia','入金候補|Payment candidates|Candidatos de pago','引当不足|Missing units|Unidades pendientes','同じ注文番号の2行目|Repeated order reference|Referencia repetida','未発送数|Units pending|Unidades pendientes','返金待ち|Refund due|Reembolso pendiente');
 const difference=['',money(x.paid>due?x.paid-due:x.invoice-due),money(x.invoice-x.paid)+' × '+choices(x,2).length,x.qty-x.allocated,x.id,x.qty-x.sent,money(x.refundDue-x.refunded)];
 return '<div class="sshade"><div class="sdrawer" role="dialog" aria-label="'+x.id+'"><div class="sflex"><strong>'+x.id+'</strong>'+btn('close','×','aria-label="'+t('閉じる|Close|Cerrar')+'"')+'</div><p>'+x.store+' · '+sku(x.p)+' / '+products[x.p]+'</p><h3>'+money(prices[x.p])+' × '+x.qty+' = '+money(due)+'</h3>'+
 [[headers[3],money(x.invoice)],[headers[4],money(x.paid)+' · '+t('手数料|Fee|Comisión')+' £'+x.fee.toFixed(2)],...(x.refundDue?[[t('返品数 / 返金済|Returned / refunded|Devuelto / reembolsado'),x.returned+' / '+money(x.refunded)]]:[]),[t('引当済|Allocated|Asignado'),x.allocated+' / '+x.qty],[headers[5],ship(x)],[headers[6],text(x)]].map(([a,b])=>'<div class="spair">'+a+'<b>'+b+'</b></div>').join('')+
 (k>0?'<div class="snote">'+messages[k]+' · '+difference[k]+'</div>'+proof(x,k):'')+
 '<p>'+t('架空の記録のみ。送金・発送は行いません。|Sample records only. No money or goods move.|Solo simulación. Sin pagos ni envíos.')+'</p>'+
 log.filter(x1=>x1.includes(x.id)).map(m=>'<p>'+m+'</p>').join('')+'</div></div>'
}
function draw(){
 app.innerHTML='<div class="sshell"><div class="srail"><strong>'+icon(2)+' Store Ops</strong>'+tabs.map((m,i)=>btn('tab'+i,icon(i)+m,'aria-pressed="'+(tab===i)+'"')).join('')+'</div><div class="sdesk"><div class="sflex"><h2>'+tabs[tab]+'</h2><div>'+btn('reset','↺ '+t('初期化|Reset|Reiniciar'))+btn('batch',busy?t('照合中…|Checking…|Comprobando…'):t('一括照合|Reconcile all|Conciliar todo'),'class="sprimary"')+'</div></div>'+dashboard()+
 (tab===2?'<div class="stable">'+products.map((p,i)=>'<div class="spair"><b>'+sku(i)+'</b><span>'+p+'</span><span>'+money(prices[i])+'</span><span>'+t('予備在庫|Reserve|Reserva')+' '+(stock(i)-rows.filter(x=>x.p===i&&x.fromReserve).reduce((a,b)=>a+b.qty,0))+'</span></div>').join('')+'</div>':tab===4?'<div class="stable slog">'+(log.map((x,i)=>'<div class="spair"><b>#'+(log.length-i)+'</b>'+x+'</div>').join('')||'<p>'+t('履歴はありません|No activity yet|Sin actividad')+'</p>')+'</div>':listing())+
 (selected===null?'':drawer())+'</div></div>';
 results();
 if(busy)app.querySelector('.sshell').inert=true;
 if(selected!==null){
  app.querySelectorAll('.srail,.sdesk > :not(.sshade)').forEach(n=>n.inert=true);
  app.querySelector('[data-shop=close]').focus({preventScroll:true})
 }
}
function issue(n){selected=null;tab=1;filter=String(n);q='';sort=page=0;draw()}
function exportCSV(){
 const csv=['Row,Order,SKU,Quantity,Invoice_GBP,Payment_GBP,Dispatch,Check,Store,RefundDue_GBP,Refunded_GBP,Fee_GBP,Net_GBP,Tracking',...visible().map(x=>[x.i+1,x.id,sku(x.p),x.qty,x.invoice,x.paid,ship(x),text(x),x.store,x.refundDue-x.refunded,x.refunded,x.fee.toFixed(2),(x.paid-x.fee-x.refunded).toFixed(2),ev.shipping.filter(r=>r.id===x.id&&r.linked).map(r=>r.tracking).join(' ')].join(','))].join('\r\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv'}));a.download='sample-orders.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
app.addEventListener('click',e=>{
 const key=e.target.closest('[data-shop]')?.dataset.shop;if(!key||busy)return;
 if(key.startsWith('tab'))return switchTab(+key.slice(3));
 if(key.startsWith('issue'))return issue(+key.slice(5));
 if(key.startsWith('open')){selected=+key.slice(4);draw();if(innerWidth<=740)app.querySelector('.sdrawer').scrollIntoView({block:'nearest'});return}
 if(key==='reset')return reset();
 if(key==='batch')return reconcile();
 if(key==='fix'){fix();app.querySelector('.sresults button:not([disabled])')?.focus({preventScroll:true});return}
 if(key==='csv')return exportCSV();
 if(key==='close'){const id=selected;selected=null;draw();app.querySelector('[data-shop=open'+id+']')?.focus({preventScroll:true});return}
 if(key==='next'||key==='prev'){page+=key==='next'?1:-1;results()}
});
app.addEventListener('input',e=>{if(e.target.matches('#strack,[name=sref]'))verify();if(e.target.type==='search'){q=e.target.value;page=0;results()}});
app.addEventListener('change',e=>{
 if(e.target.matches('.sfilter')){filter=e.target.value;page=0;draw()}
 if(e.target.matches('.ssort')){sort=e.target.selectedIndex;page=0;results()}
});
app.addEventListener('keydown',e=>{if(e.key==='Escape')app.querySelector('[data-shop=close]')?.click()});
reset();
const step=(sel,msg,run)=>({selector:'#app '+sel,text:t(msg),run});
// Reuse the ledger and matcher from the full app. Find a teachable collision by amount.
function quick(){
 reset();finish();
 const counts=issues.slice(1).map((label,i)=>[label,codes.filter(v=>v===i+1).length]);
 const x=rows.find(x=>codes[x.i]===2&&choices(x,2).length>1&&choices(x,2).some(r=>valid(x,2,r)));
 return {total:rows.length,matched:codes.filter(v=>v===0).length,held:codes.filter(v=>v>0).length,counts,
  example:x&&{id:x.id,amount:money(x.invoice-x.paid),options:choices(x,2).length},
  open(){switchTab(1);if(x){issue(2);selected=x.i;draw()}}
 };
}
window.lab={reset,benchmark,fixtures,quick,steps:[
 step('[data-shop=batch]','架空の注文240件を照合します。|Reconcile 240 fictional order records.|Conciliamos 240 registros ficticios.',reset),
 step('.sbars','返品を含む61件を確認します。|Review 61 exceptions, including refunds.|Revisa 61 incidencias, incluidos los reembolsos.',()=>{reset();finish()}),
 step('.sproof','同額の入金候補が2件。注文番号を比較します。|Two £216 payments. Compare order references.|Dos pagos de 216 £. Compara sus referencias.',()=>{issue(2);selected=3;draw()}),
 step('.sproof','GT-8404の入金明細を選択します。|Select the record for GT-8404.|Selecciona el pago de GT-8404.',()=>app.querySelector('[value="TX-21003C"]').click()),
 step('.sproof','一部発送済み。残り3点は追跡番号が必要です。|One sent. The remaining three need tracking.|Se envió una unidad. Faltan tres por verificar.',fix),
 step('.sresults','返品13件は返金明細の確認待ちです。|13 returns await refund evidence.|13 devoluciones pendientes de conciliación.',()=>switchTab(3))
]}
})();
