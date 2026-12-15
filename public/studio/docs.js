(()=>{
'use strict';
const app=document.getElementById('app'),L=['ja','en','es'].indexOf(document.documentElement.lang);
const t=s=>s.split('|')[L]||s.split('|')[0], T=(...str)=>str.map(t);
const nav=T('概要|Overview|Resumen','書類一覧|Documents|Documentos','処理キュー|Processing queue|Cola','要確認|Needs review|Revisión','承認済み|Approved|Aprobados','出力|Export|Exportar','処理履歴|Activity log|Historial','設定|Settings|Ajustes');
const labels=T('書類番号|Document ID|Referencia','発行日|Issue date|Emisión','期限|Due date|Vencimiento','発行元|Supplier|Proveedor','通貨|Currency|Moneda','商品|Item|Concepto','数量|Quantity|Cantidad','単価|Unit price|Precio','小計|Subtotal|Base','税率 %|Tax %|IVA %','税額|Tax|IVA','合計|Total|Total','注文番号|Order|Pedido');
const statuses=T('未処理|Queued|En cola','要確認|Check|Revisar','承認待ち|Pending|Pendiente','承認済み|Approved|Aprobado','差し戻し|Returned|Devuelto');
const types=['Invoice','Purchase order','Quotation','Receipt'], typeLabels=T('請求書|Invoice|Factura','注文書|Purchase order|Pedido','見積書|Quotation|Presupuesto','領収書|Receipt|Recibo');
const fields=['Document ID','Issued','Due','From','Currency','Item','Quantity','Price','Subtotal','Rate %','Tax','Total','Order'];
const esc=x=>String(x).replace(/[&<>"']/g,s=>'&#'+s.charCodeAt()+';');
const icons=['M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z','M5 2h9l5 5v15H5zM14 2v6h5M9 13h6M9 17h6','M3 7h18M3 12h14M3 17h8','M12 3L2 21h20zM12 10v4m0 3v.1','M3 13l6 6L21 5','M4 15v6h16v-6M12 2v14M7 11l5 5 5-5','M4 5v5h5M4 10a8.5 8.5 0 1 1 1 7M12 7v6l3 2','M3 6h6m4 0h8M3 18h10m4 0h4M9 3h4v6H9zM13 15h4v6h-4z'];
const ico=i=>'<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.7"><path d="'+icons[i]+'"/></svg>';
const btn=(action,label,cls='',extra='')=>'<button type="button" data-d="'+action+'" class="'+cls+'" '+extra+'>'+label+'</button>';
const badge=(x)=>'<span class="di-badge di-b'+x+'">'+statuses[x]+'</span>';
// This serializer only receives generated ASCII literals without PDF delimiters.
function makePdf(n,values){
 const layout=n%2, h=530, ink='0.09 0.17 0.31', accent=layout?'0.01 0.46 0.48':'0.13 0.33 0.92';
 let stream='';
 const box=(x,y,w,d,c)=>stream+=c+' rg '+[x,h-y-d,w,d].join(' ')+' re f\n';
 const txt=(x,y,s,z=11,c=ink)=>stream+=c+' rg BT /F1 '+z+' Tf '+x+' '+(h-y)+' Td ('+s+') Tj ET\n';
 box(0,0,420,7,accent);txt(28,50,types[n%4],24);txt(303,48,'SAMPLE / 01',10,accent);
 box(26,68,368,1,accent);
 for(let j=0;j<13;j++){
   let k=layout?[3,0,12,1,2,4,5,7,6,8,9,10,11][j]:[0,12,3,1,2,4,5,6,7,8,9,10,11][j];
   const y=95+j*30;
   if(j%2===0)box(26,y-19,368,28,'0.95 0.97 1');
   txt(36,y,fields[k],11,ink);txt(layout?181:203,y,values[k]||'-',13,k===11?accent:ink);
 }
 txt(28,509,'Fictional data   /   Not valid for payment',10,accent);
 const pg1=stream;stream='';
 box(0,0,420,7,accent);txt(28,50,'Notes',24);txt(303,48,'SAMPLE / 02',10,accent);
 txt(28,112,'Reference: '+values[0]);txt(28,155,'This sample is for local software testing only.');
 txt(28,185,'No funds are due. No order will be placed.');
 txt(28,215,'Review the document against the sample order.');
 const body=v=>'<< /Length '+v.length+' >>\nstream\n'+v+'endstream';
 const page=k=>'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 420 530] /Resources << /Font << /F1 3 0 R >> >> /Contents '+k+' 0 R >>';
 const objs=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids [4 0 R 5 0 R] /Count 2 >>','<< /Type /Font /BaseFont /Helvetica /Subtype /Type1 >>',page(6),page(7),body(pg1),body(stream)];
 let pdf='%PDF-1.4\n',idx='0000000000 65535 f \n';
 objs.forEach((s,i)=>{idx+=('0000000000'+pdf.length).slice(-10)+' 00000 n \n';pdf+=(i+1)+' 0 obj\n'+s+'\nendobj\n'});
 return new TextEncoder().encode(pdf+'xref\n0 8\n'+idx+'trailer\n<< /Size 8 /Root 1 0 R >>\nstartxref\n'+pdf.length+'\n%%EOF');
}
function decode(pdf){
 const data=Array(13).fill(''),raw=new TextDecoder().decode(pdf);
 const pages=[...raw.matchAll(/\nstream\n([\s\S]*?)endstream/g)].map(([_,stream],i)=>{
  let field=-1, svg='';
  for(const line of stream.trim().split('\n')){
   const [rgb,cmd]=line.split(' rg '),color='rgb('+rgb.split(' ').map(x=>Math.round(+x*255)).join(',')+')';
   if(cmd.endsWith(' re f')){
    const [x,y,w,h]=cmd.split(' ').map(Number);
    svg+='<rect x="'+x+'" y="'+(530-y-h)+'" width="'+w+'" height="'+h+'" fill="'+color+'"/>';continue;
   }
   const [,size,x,y,str]=cmd.match(/^BT \/F1 (\d+) Tf (\d+) (\d+) Td \((.*)\) Tj ET$/);
   const dy=530-y;
   if(i===0&&x==='36')field=fields.indexOf(str);
   const hit=field!==-1&&Number(x)>100;
   if(hit){data[field]=str==='-'?'':str;svg+='<g tabindex="0" role="button" aria-label="'+labels[field]+'" data-key="'+field+'"><rect x="'+(x-5)+'" y="'+(dy-17)+'" width="185" height="23" rx="3" fill="transparent"/>'}
   svg+='<text x="'+x+'" y="'+dy+'" fill="'+color+'" font-size="'+size+'">'+esc(str)+'</text>';
   if(hit){svg+='</g>';field=-1}
  }
  return '<svg viewBox="0 0 420 530" xmlns="http://www.w3.org/2000/svg" font-family="Arial, sans-serif">'+svg+'</svg>'
 });
 return {data,pages};
}
const kinds={0:'total',4:'currency',8:'total',16:'date',10:'tax',18:'subtotal',22:'duplicate',25:'order',28:'total',31:'missing',33:'duplicate'};
function build(i){
 const n=kinds[i]==='duplicate'?i-4:i, q=2+n%7,p=150+n%5*65,rate=[20,10,0][n%3],base=q*p,tax=base*rate/100;
 const order=[['INV','PO','QT','RC'][n%4]+'-'+(4100+n),'2026-06-'+(10+n%16),'2026-07-'+(10+n%16),['Slate 03','Sample & Co','Studio 07','Paper 18','Test 42','Field 09','Sample 17'][n%7],['GBP','EUR','USD'][n%3],['Paper stock','Display set','Table lamp','Packaging','Stand'][n%5],q,p,base,rate,tax,base+tax,'PO-'+(8000+n)].map(String);
 if(n===7)order[2]='';
 if(n===8||n===12){
  const food=n===12,price=food?4826:32728,pct=food?8:10,vat=Math.floor(price*pct/100);
  order.splice(3,9,food?'Demo Foods JP':'Demo Office JP','JPY',food?'Tea':'Office supplies','1',String(price),String(price),String(pct),String(vat),String(price+vat));
 }
 const raw=order.slice();
 switch(kinds[i]){
  case 'total':raw[11]=String(+order[11]+(i===8?2000:20));break;
  case 'currency':raw[4]='USD';break;
  case 'date':raw[1]='2026-02-30';break;
  case 'missing':raw[12]='';break;
  case 'tax':raw[10]='17';break;
  case 'subtotal':raw[8]='338';break;
  case 'order':raw[12]='PO-9999';break;
 }
 return {order:Object.freeze(order),raw:Object.freeze(raw),pdf:makePdf(n,raw),index:i,state:0};
}
const samples=Array.from({length:36},(_,i)=>build(i));
const errors={missing:t('必須項目|Required|Obligatorio'),duplicate:t('書類重複|Duplicate|Duplicado'),currency:t('通貨相違|Currency mismatch|Moneda distinta'),order:t('注文と不一致|Order mismatch|Pedido distinto'),subtotal:t('小計相違|Subtotal mismatch|Base incorrecta'),tax:t('税額相違|Tax mismatch|IVA incorrecto'),total:t('合計相違|Total mismatch|Total incorrecto')};
Object.assign(errors,{
 date:t('実在する日付を入力してください|Use a valid calendar date|Introduce una fecha válida'),
 number:t('数値を確認してください|Enter a valid number|Introduce un número válido'),
 qty:t('数量は正の整数です|Enter a positive whole quantity|Introduce una cantidad entera positiva'),
 reason:t('修正理由を記録してください|Record the reason|Registra el motivo'),
 read:t('原本と読み取り値が違います|Reading differs from source|La lectura difiere del original')
});
function validate(row,d){
 const receipt=row.index%4===3;
 const empty=d.findIndex((x,j)=>!(receipt&&j===2)&&!x.trim());if(empty>=0)return ['missing',empty];
 if(samples.slice(0,row.index).some(r=>r.raw[0]===d[0]&&r.raw[3]===d[3]))return ['duplicate',0];
 for(const j of [1,2]){
  if(!d[j]&&receipt&&j===2)continue;
  const date=new Date(d[j]+'T00:00:00Z');
  if(!Number.isFinite(+date)||date.toISOString().slice(0,10)!==d[j]||(j===2&&d[j]<d[1]))return ['date',j];
 }
 if(!/^[1-9]\d{0,5}$/.test(d[6]))return ['qty',6];
 for(let j=7;j<=11;j++){
  if(!/^\d{1,9}(\.\d{1,2})?$/.test(d[j])||(j===9&&+d[j]>100)||(d[4]==='JPY'&&j!==9&&!Number.isInteger(+d[j])))return ['number',j];
 }
 const changed=row.source?d.findIndex((v,j)=>v!==row.source[j]):-1;
 if(changed>=0)return ['read',changed];
 const cents=x=>Math.round(Number(x)*100);
 if(+d[6]*cents(d[7])!==cents(d[8]))return ['subtotal',8];
 if((d[4]==='JPY'?100*Math.floor(+d[8]*+d[9]/100):Math.round(cents(d[8])*Number(d[9])/100))!==cents(d[10]))return ['tax',10];
 if(cents(d[8])+cents(d[10])!==cents(d[11]))return ['total',11];
 const k=d.findIndex((x,j)=>!(receipt&&j===2&&!x)&&x!==row.order[j]);
 return k<0?[]:[k===4?'currency':'order',k];
}
function process(row){
 Object.assign(row,decode(row.pdf));
 row.source=Object.freeze(row.data.slice());row.approved=null;row.draft='';row.reason='';
 // Inject an explicitly labelled transcription error after extraction, for the review exercise only.
 if(row.index===12)row.data[11]='5218';
 row.extracted=Object.freeze(row.data.slice());row.correction=row.index===12?11:-1;row.issue=validate(row,row.data);
 row.state=row.issue.length?1:2;
}
function benchmark(){
 const started=performance.now(),perField=Array(13).fill(0);
 const details=samples.map(r=>{
   const data=decode(r.pdf).data;
   data.forEach((v,j)=>perField[j]+=Number(v===r.raw[j]));
   const actual=validate(r,data)[0]||'ok',expected=kinds[r.index]||'ok';
   return {id:r.index+1,expected,actual,extracted:Object.fromEntries(fields.map((field,j)=>[field,data[j]])),fieldsCorrect:data.filter((v,j)=>v===r.raw[j]).length};
 });
 const test=build(9),independent=test.order.slice();independent[11]='240.21';const parsed=decode(makePdf(9,independent)).data;
 details.push({id:'decimal-mismatch',expected:'total',actual:validate(test,parsed)[0]||'ok',fieldsCorrect:parsed.filter((v,j)=>v===independent[j]).length});
 const main=details.slice(0,samples.length),amountError=x=>['tax','subtotal','total'].includes(x);
 const metrics={pdf:'PDF 1.4 / uncompressed ASCII / 2 layouts / 2 pages',documents:main.length,fields:fields.length,
  amountIssues:main.filter(x=>amountError(x.expected)).length,
  detected:main.filter(x=>amountError(x.expected)&&amountError(x.actual)).length,
  falsePositives:main.filter(x=>!amountError(x.expected)&&amountError(x.actual)).length,
  misses:main.filter(x=>amountError(x.expected)&&!amountError(x.actual)).length};
 return {metrics,tests:details.length,passed:details.filter(x=>x.actual===x.expected&&x.fieldsCorrect===13).length,details,perField:Object.fromEntries(fields.map((x,j)=>[x,perField[j]])),ms:performance.now()-started}
}
let rows, tab, selected, query, filter, zoom, page, logs, batch, limit, show, message;
const count=n=>rows.filter(r=>r.state===n).length;
const current=()=>rows[selected];
const note=()=>t('架空PDFの既知書式からテキストを抽出。OCR・生成AIは使用しません。|Text extraction from known sample PDFs. No OCR or generative AI.|Extracción de texto de PDF de ejemplo conocidos, sin OCR ni IA generativa.');
const runLabel=t('サンプル書類を一括処理する|Process batch|Procesar lote');
function reset(){
 clearInterval(batch);batch=null;limit=6;logs=[];message='';
 rows=samples.map((r,i)=>{
  const copy={...r};
  if(i<20){process(copy);if(i>2&&i!==7&&copy.state===2){copy.state=3;copy.approved=Object.freeze(copy.data.slice())}}
  return copy;
 });
 go(0);
}
function go(k){
 tab=k;selected=-1;show=0;query='';filter=-1;message='';render()
}
function log(text){logs.unshift({text,time:new Date().toISOString()})}
function one(i){
 selected=i;page=0;zoom=1;message='';
 if(!current().state){process(current());log(current().raw[0]+' · '+statuses[current().state])}
 render()
}
const amounts=r=>r.source||r.raw;
const noteText=(r)=>r.issue?.length?errors[r.issue[0]]:typeLabels[r.index%4];
const orderTotal=r=>r.order[4]+' '+r.order[11];
function render(){
 app.innerHTML='<div class="di-wrap"><div class="di-rail"><div class="di-logo"><b>'+ico(1)+'</b>DocFlow</div><div class="di-links">'+nav.map((x,i)=>btn('nav'+i,ico(i)+esc(x)+(i===3&&count(1)?'<em>'+count(1)+'</em>':''),tab===i?'di-here':'')).join('')+'</div><small>'+t('検証環境|Test workspace|Pruebas')+'<br>GuideTech / 01</small></div>'+
 '<div class="di-body"><div class="di-head"><b>'+(selected<0?nav[tab]:btn('back','‹ '+nav[tab])+'　'+current().raw[0])+'</b><div><span class="di-indicator">'+t('架空データ|Sample data|Datos ficticios')+'</span>'+btn('reset',t('リセット|Reset|Reiniciar'))+'</div></div>'+
 '<div class="di-content">'+(selected>=0?detail():tab===0?summary():tab<6?table():tab===6?history():settings())+
 '<div class="di-foot" role="status">'+(message?esc(message)+'　':'')+note()+'</div></div></div></div>';
 if(selected>=0)update();
 const rail=app.querySelector(".di-links"),active=app.querySelector(".di-here");
 if(rail.scrollWidth>rail.clientWidth)rail.scrollLeft=active.offsetLeft-rail.offsetLeft-(rail.clientWidth-active.offsetWidth)/2;
}
function batchBtn(){
 return count(0)?btn('batch',(batch?t('処理中|Running|En curso'):runLabel)+'　'+count(0),'di-blue di-batch',batch?'disabled':''):btn('nav3',nav[3]+'　→','di-blue');
}
function summary(){
 const ready=rows.length-count(0);
 const totals=[rows.length,ready,count(2),count(1)];
 const summaryLabels=T('全書類|All files|Archivos','処理済み|Processed|Procesados','承認待ち|Awaiting approval|Por aprobar','要確認|Needs review|Por revisar');
 const prior=[...rows].filter(x=>x.state===1);
 const mismatch=prior.filter(r=>['total','subtotal','tax'].includes(r.issue?.[0])).length;
 return '<div class="di-row"><h2>'+t('書類の処理状況|Document activity|Actividad de documentos')+'</h2>'+batchBtn()+'</div><div class="di-totals">'+totals.map((n,i)=>'<div><small>'+summaryLabels[i]+'</small><strong>'+n+'</strong></div>').join('')+'</div>'+
 '<div class="di-panels"><section class="di-box di-trend"><h3>'+t('処理済み件数の推移|Processing progress|Evolución del lote')+'</h3><div class="di-bars">'+Array.from({length:9},(_,i)=>{
  const total=rows.slice(0,(i+1)*4).filter(r=>r.state>0).length;
  return '<div><div style="height:'+Math.round(total/36*90)+'%"><b>'+total+'</b></div><small>'+((i+1)*4)+'</small></div>'
 }).join('')+'</div><small>'+t('先頭から4件ごとの累計|Cumulative by file position|Acumulado por posición')+'</small></section>'+
 '<section class="di-box"><h3>'+t('照合結果|Validation|Validación')+'</h3><div class="di-stack">'+[3,2,1,4,0].map(i=>'<i class="di-bar'+i+'" style="width:'+count(i)/36*100+'%"></i>').join('')+'</div>'+
 [statuses[3],t('金額の不一致|Amount errors|Importes incorrectos'),errors.duplicate].map((x,i)=>'<div class="di-row"><span>'+x+'</span><b>'+[count(3),mismatch,prior.filter(r=>r.issue?.[0]==='duplicate').length][i]+'</b></div>').join('')+'</section></div>'+
 '<div class="di-row di-sub"><h3>'+nav[3]+'</h3>'+btn('nav3',nav[1]+' →')+'</div>'+list(prior.slice(0,3));
}
function list(records){
 return '<div class="di-list">'+(records.length?records.map(r=>{
 const d=amounts(r);
 return btn('open'+r.index,'<b>'+ico(1)+esc(d[0])+'</b><span>'+esc(d[3])+'</span><span>'+noteText(r)+'</span><strong>'+esc(d[4]+' '+d[11])+'</strong>'+badge(r.state)+'<i>›</i>','di-line','data-index="'+r.index+'"')
 }).join(''):'<p>'+t('該当する書類はありません|No documents found|No hay documentos')+'</p>')+'</div>';
}
function filtered(){
 const data=rows.filter(r=>(tab===2?r.state===0:tab===3?r.state===1:tab===4?r.state===3:tab===5?r.state>0:filter<0||filter===r.state)&&amounts(r).join(' ').toLowerCase().includes(query.toLowerCase()));
 return list(data.slice(show,show+limit))+'<div class="di-pagination">'+(data.length?show+1:0)+'–'+Math.min(show+limit,data.length)+' / '+data.length+btn('prev','‹','','aria-label="Previous" '+(show?'':'disabled'))+btn('next','›','','aria-label="Next" '+(show+limit<data.length?'':'disabled'))+'</div>'
}
function table(){
 return '<div class="di-row di-tools"><input id="di-find" type="search" aria-label="Search" placeholder="'+t('番号・発行元で検索|Search ID or supplier|Referencia o proveedor')+'" value="'+esc(query)+'">'+
 (tab===1?'<select id="di-filter" aria-label="Status"><option value="-1">'+t('全ての状態|All statuses|Todos')+'</option>'+statuses.map((x,i)=>'<option value="'+i+'" '+(i===filter?'selected':'')+'>'+x+'</option>').join('')+'</select>':'')+
 (tab===5?btn('csv',ico(5)+t('照合記録|Audit|Registro')+' CSV ('+(36-count(0))+')','di-blue')+btn('approved',nav[4]+' CSV ('+count(3)+')','',count(3)?'':'disabled'):batchBtn())+'</div>'+
 (tab===2?'<div class="di-box di-queue"><div class="di-row"><h3>'+nav[2]+'</h3><b>'+(36-count(0))+' / 36</b></div><progress max="36" value="'+(36-count(0))+'"></progress><small>'+t('進捗の表示時間は説明用です。|Animation time is illustrative.|Tiempo de animación ilustrativo.')+'</small></div>':'')+
 '<div id="di-records">'+filtered()+'</div>'
}
function settings(){
 return '<section class="di-box"><h3>'+t('一覧表示|Table view|Vista de tabla')+'</h3><label>'+t('ページごとの件数|Rows per page|Filas por página')+' <select id="di-limit">'+[6,10,18].map(v=>'<option '+(limit===v?'selected':'')+'>'+v+'</option>').join('')+'</select></label><p>'+note()+'</p><p>'+t('編集はこのページ内だけに反映されます。元のPDFは変更されません。|Edits stay on this page. The original PDFs never change.|Los cambios permanecen en esta página. Los PDF originales no cambian.')+'</p></section>'
}
function history(){
 return '<div class="di-box">'+(logs.map(x=>'<div class="di-row"><span>'+esc(x.text)+'</span><time>'+x.time+'</time></div>').join('')||t('操作履歴はありません|No activity yet|Sin actividad'))+'</div>';
}
function detail(){
 const r=current();
 return '<div class="di-detail"><div class="di-paper"><div class="di-row">'+btn('page','‹ '+(page+1)+' / 2 ›')+'<div>'+btn('out','−','','aria-label="Zoom out"')+' '+Math.round(zoom*100)+'% '+btn('in','+','','aria-label="Zoom in"')+'</div>'+btn('pdf',ico(5)+' PDF')+'</div><div class="di-scroll"><div class="di-page" style="width:'+zoom*100+'%;max-width:'+zoom*386+'px">'+r.pages[page]+'</div></div></div>'+
 '<section class="di-box di-edit"><div class="di-row"><h3>'+t('抽出結果の確認|Field review|Revisión de datos')+'</h3><span id="di-state"></span></div><div id="di-result" aria-live="polite"></div><div class="di-fields">'+r.data.map((x,j)=>'<label data-key="'+j+'">'+labels[j]+(j===2&&r.index%4===3?t('（任意）| (optional)| (opcional)'):'')+'<input data-j="'+j+'" value="'+esc(x)+'" maxlength="40" '+(r.state>=3?'readonly':'')+'></label>').join('')+'</div><div class="di-row di-controls">'+
 (r.state===3?btn('return',t('承認を取り消す|Undo approval|Anular aprobación')):r.state===4?btn('nav5',t('照合記録を見る|View audit|Ver registro')):btn('return',statuses[4])+btn('approve',t('承認する|Approve|Aprobar'),'di-blue'))+'</div></section></div>'
}
function highlight(j){
 app.querySelectorAll('[data-key]').forEach(x=>x.classList.toggle('di-match',+x.dataset.key===j))
}
const actor=t('経理担当 A（架空）|Reviewer A (sample)|Revisor A (ejemplo)');
const original=t('原本|Source|Original'),ordered=t('注文|Order|Pedido'),delta=t('差額|Difference|Diferencia');
const fixLabel=t('読み取りの誤りを直す|Correct reading|Corregir lectura');
const askLabel=t('発行元に修正を依頼する|Request a correction|Solicitar corrección');
const reasonLabel=t('修正理由（必須）|Reason (required)|Motivo obligatorio');
const fmt=(cur,n)=>cur==='JPY'?Number(n).toLocaleString('ja-JP')+(L===0?'円':' JPY'):cur+' '+n;
function compare(r){
 const d=r.source,o=r.order;
 const values=[[original,fmt(d[4],d[11])],[ordered,fmt(o[4],o[11])],[delta,d[4]===o[4]?fmt(d[4],Math.round((d[11]-o[11])*100)/100):'—']];
 return '<div class="di-compare">'+values.map(([k,v])=>'<div>'+k+'<strong>'+esc(v)+'</strong></div>').join('')+'</div>'
}
function request(r){
 const [,j]=validate(r,r.source),doc=r.source[0],reason=labels[j],from=j===11?fmt(r.source[4],r.source[j]):r.source[j]||'—',to=j===11?fmt(r.order[4],r.order[j]):r.order[j]||'—';
 return [
  doc+' の'+reason+'が、原本では「'+from+'」、注文書 '+r.order[12]+' では「'+to+'」となっています。内容をご確認のうえ、必要に応じて修正版をお送りください。',
  'Please check '+doc+' against '+r.order[12]+'. '+reason+' is “'+from+'” on the document and “'+to+'” on the order. Please provide a corrected copy if needed.',
  '¿Podrían revisar '+doc+' con el pedido '+r.order[12]+'? '+reason+' figura como «'+from+'» en el documento y «'+to+'» en el pedido. Si procede, envíen una versión corregida.'
 ][L]||doc;
}
function update(){
 const r=current(),[error,j]=r.issue,[sourceError,k]=validate(r,r.source),changed=r.data.findIndex((v,i)=>v!==r.source[i]);
 const locked=r.state>=3;
 app.querySelector('#di-state').innerHTML=badge(r.state);
 const approve=app.querySelector('[data-d=approve]');
 if(approve)approve.disabled=!canApprove(r);
 const causes=error?errors[error]+' · '+labels[j]:t('照合済み|Validated|Verificado');
 let panel=compare(r)+'<b>'+esc(causes)+'</b> · '+r.order[12];
 if(r.index===12&&r.correction>=0)panel+='<div>'+t('練習用に抽出後の合計を変更済み。|Simulated misread after extraction.|Error simulado tras la extracción.')+'</div>';
 if(r.source[4]==='JPY')panel+='<div>'+t('税額は1円未満を切り捨て|Tax rounded down to whole yen|Impuesto redondeado hacia abajo al yen')+'</div>';
 if((changed>=0||r.correction>=0)&&!locked){
  const key=changed>=0?changed:r.correction;
  panel+='<div>'+esc(labels[key])+' '+esc(r.data[key]||'—')+' → '+original+' '+esc(r.source[key]||'—')+'</div><div class="di-fix"><input id="di-reason" aria-label="'+reasonLabel+'" placeholder="'+reasonLabel+'" maxlength="120" required>'+btn('correct',fixLabel,'','disabled')+'</div>';
 }
 if(sourceError&&!locked&&changed<0&&r.correction<0){
  if(sourceError!=='duplicate')panel+='<div>'+original+' '+esc(r.source[k]||'—')+' / '+ordered+' '+esc(r.order[k]||'—')+' · '+t('原本と注文の不一致は承認できません。|Source conflict blocks approval.|El conflicto impide aprobar.')+'</div>';
  if(sourceError==='duplicate')panel+='<div>'+t('同一番号の書類が既にあります。二重処理を防ぐため差し戻してください。|Duplicate document. Return it to prevent double processing.|Documento duplicado. Devuélvelo para evitar un doble registro.')+'</div>';
  else panel+=btn('request',askLabel+' · '+t('下書き|Draft|Borrador'),'di-blue');
 }
 if(r.approved)panel+='<div>'+nav[4]+' · '+fmt(r.approved[4],r.approved[11])+'</div>';
 if(r.reason)panel+='<div>'+t('修正理由|Reason|Motivo')+' · '+esc(r.reason)+'</div>';
 if(r.draft)panel+='<div class="di-draft"><b>'+t('修正依頼の下書き・未送信|Correction draft · not sent|Borrador · sin enviar')+'</b><p>'+esc(r.draft)+'</p></div>';
 app.querySelector('#di-result').innerHTML='<div class="di-validation '+(error?'di-warn':'')+'">'+panel+'</div>';
 app.querySelectorAll('[data-key]').forEach(x=>x.classList.toggle('di-error',+x.dataset.key===j));
}
function canApprove(r){
 return r.correction<0&&r.state===2&&!validate(r,r.source).length&&!validate(r,r.data).length&&r.data.every((x,i)=>x===r.source[i])&&(!r.extracted.some((x,i)=>x!==r.source[i])||!!r.reason);
}
function audit(r,key,from,to,reason){
 log([actor,r.source[0],key,(from||'—')+' → '+(to||'—'),reason].join(' · '));
}
function revise(j,x){
 const r=current();if(r.state>=3)return;
 if(r.correction<0)r.correction=j;
 r.data[j]=x;r.issue=validate(r,r.data);r.state=1;
 if(!r.issue.length)r.issue=['reason',r.correction];
 update()
}
function csv(r){
 const d=r.source;
 return [...d,d[11],r.order[4],r.order[11],r.extracted[11],r.approved?.[11]||'',['queued','review','pending','approved','returned'][r.state],r.issue[0]||'',r.draft?'draft_unsent':''];
}
function exportCsv(approved){
 const header=[...fields,'Source total','Order currency','Order total','Extracted total','Approved total','Disposition','Issue','Request'];
 const records=rows.filter(x=>approved?x.state===3&&x.approved:x.state>0);
 const content=[header,...records.map(csv)].map(row=>row.map(v=>/[",\r\n]/.test(v)?'"'+v.replaceAll('"','""')+'"':v).join(',')).join('\r\n');
 download(approved?'approved.csv':'audit.csv','text/csv',content)
}
function batchRun(){
 if(batch)return;
 log(runLabel);
 batch=setInterval(()=>{
  const r=rows.find(x=>!x.state);
  if(r){process(r);log(r.raw[0]+' · '+statuses[r.state])}
  if(!count(0)){clearInterval(batch);batch=null;log(t('一括処理完了|Batch completed|Lote procesado'));if(tab===2&&selected<0){go(0);return}}
  if(selected<0&&[0,2].includes(tab))render()
 },matchMedia('(prefers-reduced-motion: reduce)').matches?5:190);
 render()
}
function download(name,type,data){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
 log(name)
}
function act(a){
 const r=current();
 if(a.startsWith('nav'))return go(+a.slice(3));
 if(a.startsWith('open'))return one(+a.slice(4));
 if(a==='reset')return reset();
 if(a==='back'){selected=-1;message='';render();return}
 if(a==='batch'){go(2);return batchRun()}
 if(a==='next'||a==='prev'){show+=a==='next'?limit:-limit;render();return}
 if(a==='pdf')return download(r.raw[0]+'.pdf','application/pdf',r.pdf);
 if(a==='csv'||a==='approved')return exportCsv(a==='approved');
 if(a==='in'||a==='out')zoom=Math.max(0.75,Math.min(2,zoom+(a==='in'?0.25:-0.25)));
 if(a==='page')page=1-page;
 if(a==='correct'){
  const reason=app.querySelector('#di-reason')?.value.trim();if(!reason||r.state>=3)return;
  r.reason=reason;
  if(r.data.every((x,i)=>x===r.source[i])){
   const k=r.correction;
   audit(r,labels[k],r.extracted[k],r.source[k],reason);
  }
  r.correction=-1;
  r.data.forEach((x,j)=>{if(x!==r.source[j])audit(r,labels[j],x,r.source[j],reason)});
  r.data=r.source.slice();r.issue=validate(r,r.data);r.state=r.issue.length?1:2;
 }
 if(a==='request'){
  if(r.state>=3||!validate(r,r.source).length)return;
  r.draft=request(r);audit(r,askLabel,statuses[r.state],statuses[4],r.draft);r.state=4;r.approved=null;
 }
 if(a==='return'||a==='approve'){
  if(a==='approve'&&!canApprove(r))return update();
  const previous=r.state;
  r.state=a==='return'?(previous===3?2:4):3;
  r.approved=r.state===3?Object.freeze(r.data.slice()):null;
  message=r.source[0]+' · '+statuses[r.state];
  audit(r,fmt(r.source[4],r.source[11]),statuses[previous],statuses[r.state],r.issue.length?errors[r.issue[0]]:a==='approve'?t('原本と注文が一致|Matched|Coincide'):t('再確認|Recheck|Revisar'));
 }
 render()
}
app.addEventListener('click',e=>{
 const button=e.target.closest('[data-d]'),g=e.target.closest('g[data-key]');
 if(button)act(button.dataset.d);
 if(g){const input=app.querySelector('[data-j="'+g.dataset.key+'"]');input.focus({preventScroll:true});highlight(+g.dataset.key)}
});
app.addEventListener('keydown',e=>{const g=e.target.closest('g[data-key]');if(g&&['Enter',' '].includes(e.key)){e.preventDefault();app.querySelector('[data-j="'+g.dataset.key+'"]').focus()}});
function pair(e){const row=e.target.closest('[data-key]');if(row)highlight(+row.dataset.key)}
app.addEventListener('mouseover',pair);app.addEventListener('focusin',pair);
app.addEventListener('input',e=>{
 const el=e.target;
 if(el.id==='di-reason')app.querySelector('[data-d=correct]').disabled=!el.value.trim();
 if(el.id==='di-find'||el.id==='di-filter'){
  if(el.id==='di-find')query=el.value;else filter=+el.value;
  show=0;app.querySelector('#di-records').innerHTML=filtered();
 }
 if(el.hasAttribute('data-j'))revise(+el.dataset.j,el.value);
 if(el.id==='di-limit')limit=+el.value
});
app.addEventListener('change',e=>{
 if(!e.target.hasAttribute('data-j'))return;
 const r=current(),j=+e.target.dataset.j;
 if(e.target.defaultValue!==r.data[j])audit(r,labels[j],e.target.defaultValue,r.data[j],t('入力検証|Input check|Comprobación'));
 e.target.defaultValue=r.data[j];
});
function tourBatch(){
 reset();
 rows.filter(r=>!r.state).forEach(process);log(runLabel);go(3)
}
const steps=[
 ['.di-trend','架空の36件を確認|Explore 36 sample documents|Consulta los 36 documentos ficticios',reset],
 ['.di-queue','未処理のPDFを確認|Inspect the queue|Comprueba la cola',()=>{reset();go(2)}],
 ['.di-line[data-index="0"]','一括処理後に例外を確認|Check exceptions after processing|Revisa las excepciones del lote',tourBatch],
 ['.di-page','原本と読み取り値を比較|Compare the original and reading|Compara original y lectura',()=>{tourBatch();one(12);highlight(11)}],
 ['.di-validation','原本380、注文360。差額20で承認を停止|380 vs 360. Difference of 20 blocks approval|380 frente a 360. Diferencia de 20, aprobación bloqueada',()=>{tourBatch();one(0);highlight(11)}],
 ['.di-draft','発行元への修正依頼を下書きし、差し戻し|Draft a correction request and return|Prepara un borrador y devuelve el documento',()=>{tourBatch();one(0);act('request')}],
 ['.di-line[data-index="0"]','原本のまま差し戻した記録を確認|Check the returned original in the audit|Consulta el original devuelto en el registro',()=>{tourBatch();one(0);act('request');go(5)}]
].map(([selector,text,run])=>({selector:'#app '+selector,text:t(text),run}));
// A new batch starts from the PDFs, never from corrected or approved fields.
function quick(){
 clearInterval(batch);batch=null;logs=[];limit=6;
 rows=samples.map(sample=>{const row={...sample};process(row);return row});
 log(runLabel);go(3);
 const exceptions=rows.filter(r=>r.issue.length);
 const groups=[
  [['subtotal','tax','total'],t('金額の違い|Amount mismatch|Importe distinto')],
  [['duplicate'],t('重複|Duplicates|Duplicados')],
  [['order','currency'],t('注文・通貨の違い|Order or currency|Pedido o divisa')],
  [['missing','date','number','qty'],t('記載不備|Invalid or missing fields|Datos no válidos')],
  [['read'],t('読み取りの確認|Reading check|Revisar lectura')]
 ];
 const counts=groups.map(([k,label])=>[label,exceptions.filter(x=>k.includes(x.issue[0])).length]);
 const other=exceptions.length-counts.reduce((n,[_,v])=>n+v,0);
 if(other)counts.push([t('その他|Other|Otros'),other]);
 const differences=exceptions.filter(x=>x.issue[0]==='total'&&x.source[4]===x.order[4]);
 const x=differences.find(x=>x.source[4]===(L===0?'JPY':'GBP'))||differences[0];
 return {total:rows.length,matched:rows.length-exceptions.length,held:exceptions.length,counts,
  example:x&&{id:x.source[0],source:fmt(x.source[4],x.source[11]),order:fmt(x.order[4],x.order[11])},
  open(){go(3);if(x){one(x.index);highlight(11)}}
 };
}
window.lab={reset,steps,benchmark,quick};reset();
})();
