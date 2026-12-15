(()=>{
'use strict';
const app=document.querySelector('#app'), lang=['ja','en','es'], L=Math.max(0,lang.indexOf(document.documentElement.lang));
const t=s=>s.split('|')[L], arr=(...v)=>v.map(t),safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const nav=arr('概要|Dashboard|Resumen','受信トレイ|Unified inbox|Bandeja','自分の担当|Assigned to me|Mis casos','要確認|Pending review|Por revisar','返信下書き|Draft replies|Borradores','顧客情報|Customer records|Clientes','処理フロー|Workflow|Flujo','操作履歴|Activity log|Historial','集計|Analytics|Análisis');
const icons=['M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z','M2 13l4-9h12l4 9v7H2z M2 13h6l2 3h4l2-3h6','M5 21a7 7 0 0114 0 M8 8a4 4 0 108 0a4 4 0 10-8 0','M12 3L2 20h20z M12 9v4m0 3v.4','M4 20l5-1L21 7l-4-4L5 15z M14 6l4 4','M3 4h18v16H3z M7 10h10 M7 14h6','M3 3h6v6H3zM15 15h6v6h-6zM6 9v9h9','M12 3a9 9 0 100 18 9 9 0 100-18 M12 7v6l4 2','M4 4v16h17M9 16v-4m5 4V5m5 11V9'];
const ico=i=>'<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="'+icons[i]+'"/></svg>';
const cats=arr('配送|Delivery|Entrega','見積|Quote|Presupuesto','商品|Product|Producto','契約|Contract|Contrato','請求書|Invoice|Factura','日程|Schedule|Fechas','注文変更|Amendment|Cambio','キャンセル|Cancellation|Cancelación','返金|Refund|Reembolso','苦情|Complaint|Queja','緊急|Urgent|Urgente','判断保留|Unclear|Sin clasificar');
const examples=[
'配送状況を確認できますか？|Could you check my delivery status?|¿Podéis comprobar el estado del envío?',
'追加分の見積をお願いします。|Could you quote for an additional batch?|¿Podéis enviarme un presupuesto para otro lote?',
'商品の素材を教えてください。|What materials does the product contain?|¿De qué material es el producto?',
'契約の更新条件を変更したいです。|Can we change the renewal terms of the contract?|Quiero cambiar las condiciones del contrato.',
'請求書を再発行してください。|Please reissue the invoice.|Necesito un duplicado de la factura.',
'日程を来週に変更できますか？|Can we reschedule for next week?|¿Podemos cambiar la fecha a la semana que viene?',
'注文数量を2点に変更したいです。|Please change the quantity to two units.|Quiero cambiar la cantidad a dos unidades.',
'注文をキャンセルしたいです。|Can I cancel this order?|Quiero cancelar el pedido.',
'重複請求分の返金をお願いします。|Could you refund the duplicate charge?|¿Podéis tramitar el reembolso del cobro duplicado?',
'商品が破損しています。責任者の確認をお願いします。|The product arrived damaged. Please investigate.|El producto llegó dañado. Solicito una revisión.',
'緊急です。システムが使えません。|Urgent, our system is down.|Urgente, el sistema no funciona.',
'前にお願いした件、どうなりましたか？|Any news on the matter we discussed?|¿Hay novedades sobre lo que hablamos?'
];
const rules=[/配送|delivery|envío/i,/見積|quote|presupuesto/i,/商品|product/i,/契約|contract|contrato/i,/請求書|invoice|factura/i,/日程|reschedule|fecha/i,/注文数量|quantity|cantidad/i,/キャンセル|cancel/i,/返金|refund|reembolso/i,/破損|damaged|dañado/i,/緊急|urgent/i];
function classify(body){
 const category=[10,8,9,3,7,6,4,5,0,1,2].find(i=>rules[i].test(body))??11;
 const order=body.match(/GT-\d{4}/)?.[0]||'';
 return {category,order,risk:[3,6,7,8,9,10,11].includes(category)||!order,priority:category>=8&&category<=10?2:category===11||!order?1:0};
}
const unknown=t('未記載|Missing|Falta'),owners=arr('未割当|Unassigned|Sin asignar','自分|Me|Yo','管理者|Supervisor|Responsable','担当 B|Agent B|Agente B'),status=arr('未処理|New|Nuevo','下書き|Draft|Borrador','要確認|Review|Revisar','差戻し|Returned|Devuelto','上位確認|Escalated|Derivado','承認済み|Approved|Aprobado'),pri=arr('通常|Normal|Normal','重要|Important|Importante','最優先|Critical|Crítica'),owner=t('担当|Owner|Agente'),pr=t('優先度|Priority|Prioridad'),missing=t('注文番号を確認|Ask for order ID|Pedir referencia'),draft=t('返信案|Draft reply|Respuesta'),approve=t('承認|Approve|Aprobar'),escalate=t('管理者へ|Escalate|Derivar'),back=t('差し戻す|Return|Devolver'),scan=t('未処理を一括分類|Classify new mail|Clasificar nuevos'),edit=t('下書きを保存|Save draft|Guardar'),review=t('要確認として送る|Request review|Pedir revisión');
const companies=['Blue Vale','Orbit Finch','Cobalt Bay','North Elm','Loft Forty','Pine Atlas','Luna Field','Harbor Ink','Birch Crest','Lake Grey','Aster Isle','Oak Delta'];
function dataset(){
 return Array.from({length:108},(_,i)=>{
  const expected=i%12,l=(L+i+Math.floor(i/12))%3,company=companies[3*((i+Math.floor(i/12))%4)+l],ref='GT-'+(6100+i);
  const subject=examples[expected].split('|')[l];
  return {i,company,ref,l,expected,subject,body:subject+'\n\n'+['よろしくお願いします。','Thank you for your help.','Muchas gracias.'][l]+'\n'+company+(i%7===2?'':' · '+ref),state:0,owner:0,answer:'',priority:0};
 })
}
const orders=Object.fromEntries(dataset().map(x=>[x.ref,{item:'SKU-'+(200+x.i%24),qty:1+x.i%5,shipment:'collected'}]));
function process(x){
 if(x.state)return;
 Object.assign(x,classify(x.body));
 x.state=x.risk?2:1;
 x.owner=x.risk?2:1;
 const response=!x.order?'ご注文番号をお知らせいただけますか。|Could you share your order reference?|¿Podrías indicarnos el número de pedido?':x.risk?'担当者が内容を確認してからご連絡します。|A specialist will review your request and follow up.|Un especialista revisará tu consulta y te responderá.':x.category===0&&orders[x.order]?.shipment==='collected'?'出荷済みです。配送会社での集荷を確認しました。|Your order was dispatched and collected by the carrier.|Tu pedido ha salido y el transportista ya lo ha recogido.':x.category===1?'追加分のご希望数量をお知らせください。|How many additional units do you need?|¿Cuántas unidades más necesitas?':'詳細を確認のうえご連絡します。|We will verify the details and get back to you.|Revisaremos los detalles y te responderemos.';
 x.answer=['お問い合わせありがとうございます。','Thank you for getting in touch.','Gracias por escribirnos.'][x.l]+'\n\n'+response.split('|')[x.l]+(x.order?'\n\nRef. '+x.order:'');
}
let rows,selected,view,tab,node,q,filters,log,notice,sort;
function init(){
 rows=dataset();rows.slice(24).forEach(x=>{process(x);if(x.i%4===0&&!x.risk)x.state=5});
 role=0;sample=example;selected=0;view=1;tab=0;node=0;q='';sort=0;filters={};log=[];notice='';
}
function event(a,x){notice=a;log.unshift([new Date().toLocaleTimeString(),x?'#'+(1001+x.i)+' · '+x.company:'—',a])}
function batch(){const count=rows.filter(x=>!x.state).length;rows.forEach(process);event(scan+' · '+count)}
const button=(a,label,c='',dis=false)=>'<button type="button" class="'+c+'" data-op="'+a+'" '+(dis?'disabled':'')+'>'+label+'</button>';
const choose=(k,opts,index,label)=>'<select aria-label="'+label+'" data-select="'+k+'">'+opts.map((o,i)=>'<option value="'+i+'" '+(index===i?'selected':'')+'>'+o+'</option>').join('')+'</select>';
const badge=x=>'<span class="ibadge is'+x.state+'">'+status[x.state]+'</span>';
const counters=()=>[rows.length,rows.filter(x=>!x.state).length,rows.filter(x=>[2,4].includes(x.state)).length,rows.filter(x=>x.state===5).length];
function list(){
 let subset=rows.filter(x=>(view===2?x.owner===1:view===3?[2,4].includes(x.state):view===4?x.state===1:true)&&(!filters.cat||x.category===filters.cat-1)&&(!filters.l||x.l===filters.l-1)&&(!filters.state||x.state===filters.state-1)&&[x.body,x.company,x.answer,1001+x.i].join(' ').toLowerCase().includes(q.toLowerCase()));
 if(sort)subset.sort((a,b)=>b.priority-a.priority);
 return '<div class="imatch">'+subset.length+' / '+rows.length+' '+button('sort',pr+(sort?' ↓':' ↕'))+'</div>'+ (subset.map(x=>button('open:'+x.i,'<span class="ih"><b>'+x.company+'</b><small>'+lang[x.l].toUpperCase()+' · '+(1001+x.i)+'</small></span><span class="isub">'+x.subject+'</span>'+badge(x)+' '+(x.state?cats[x.category]:'')+(x.priority===2?' <strong>!!</strong>':''),x.i===selected?'imail current':'imail')).join('')||'<p>'+t('該当なし|No matches|Sin resultados')+'</p>');
}
function thread(x){
 const idx=rows.filter(y=>x.company===y.company&&y.i>x.i).slice(0,2);
 return '<div class="imessage"><small>#'+(1001+x.i)+' / '+lang[x.l].toUpperCase()+'</small><h3>'+x.subject+'</h3><div class="ifrom"><b>'+x.company[0]+'</b>'+x.company+ '　'+badge(x)+'</div><p>'+x.body+'</p><div class="ipair">'+choose('owner',owners,x.owner,owner)+choose('priority',pri,x.priority,pr)+'</div><h4>'+t('同じ顧客の過去の連絡|Earlier messages|Mensajes anteriores')+'</h4>'+idx.map(y=>button('open:'+y.i,'#'+(1001+y.i)+'　'+y.subject,'ipast')).join('')+button('flow',ico(6)+nav[6],'iwide')+'</div>';
}
function analysis(x){
 const o=orders[x.order],done=x.state===5;
 return '<h4>'+t('ルール判定|Rule check|Clasificación por reglas')+'</h4>'+(x.state?'<div class="iresult"><b>'+cats[x.category]+' · '+pri[x.priority]+'</b><p>'+x.subject+'</p><div>'+(o?x.order+'　'+o.item+' × '+o.qty:missing)+'</div>'+(x.risk||x.supervised?'<strong>'+(x.order?t('管理者のみ承認可|Supervisor approval only|Solo aprueba el responsable'):missing)+'</strong>':'')+'</div><h4>'+draft+' · '+lang[x.l].toUpperCase()+'</h4><textarea aria-label="'+draft+'" maxlength="900" '+(done?'readonly':'')+'>'+safe(x.answer)+'</textarea><div class="iacts">'+(done?badge(x)+button('reopen',t('承認を解除して編集|Reopen to edit|Reabrir para editar')):button('save',edit)+button('approve',approve,'iblue')+button('review',review)+button('return',back)+button('escalate',escalate))+'</div>':'<p>'+t('件名と本文から分類し、注文番号を照合します。|Match keywords and check the order reference.|Clasifica por palabras clave y cruza la referencia.')+'</p>'+button('one',t('このメールを分類|Classify message|Clasificar mensaje'),'iblue'));
}
function flow(x){
 const names=arr('受信|Receive|Recibir','分類|Classify|Clasificar','番号抽出|Extract ID|Extraer ID','注文照合|Look up|Buscar','例外判定|Risk check|Validar','定型文|Template|Plantilla','人の確認|Human check|Revisión','完了|Complete|Finalizar');
 const rules=arr('言語別に受付|Identify locale|Identificar idioma','本文の語句を照合|Match keywords|Buscar palabras clave','GTと数字4桁|GT and four digits|GT y cuatro cifras','注文台帳を検索|Find order|Consultar pedidos','要注意の分類と番号欠落を検出|Sensitive topic or missing ID|Tema sensible o sin referencia','言語と分類から文案を準備|Select localised template|Elegir plantilla local','人が承認または差し戻し|Review before approval|Revisión manual','承認の記録のみ。送信なし|Log approval only|Registrar sin enviar');
 const o=orders[x.order],values=[x.company,x.subject,cats[x.category],x.order||unknown,o?o.item:unknown,x.risk?escalate:owners[1],x.answer,status[x.state],status[x.state]];
 const n=x.state?x.state===5?8:6:1;
 return '<div class="iflow"><div class="ih">'+button('open:'+x.i,'← '+x.company+' #'+(1001+x.i))+(x.state?badge(x):button('one',t('分類する|Classify|Clasificar'),'iblue'))+'</div><div class="inodes">'+names.map((a,i)=>button('node:'+i,ico([1,5,4,0,3,4,2,7][i])+'<b>0'+(i+1)+' '+a+'</b><small>'+(i<n?'✓':i===n?'●':'—')+' '+(i===4&&x.state&&x.risk?escalate:'')+'</small>',(node===i?'isel ':'')+(i<n?'ipass ':'')+(i===4&&x.risk?'ialert':''))).join('')+'</div>'+(x.state?'<div class="iways"><b class="'+(x.risk?'iflag':'')+'">'+t('例外あり|Exception|Excepción')+' → '+owners[2]+'</b><b class="'+(!x.risk?'igood':'')+'">'+t('通常処理|Routine|Normal')+' → '+owners[1]+'</b></div>':'')+'<div class="idet">'+[t('入力|Input|Entrada'),names[node],t('出力|Output|Salida')].map((a,i)=>'<div><b>'+a+'</b><p>'+safe([node<=n?values[node]:'—',rules[node],node<n?values[node+1]:node===n?status[x.state]:'—'][i])+'</p></div>').join('')+'</div></div>';
}
function report(){
 const counts=counters(), sections=view===8?[owners.map((k,i)=>[k,rows.filter(x=>x.owner===i).length]),lang.map((k,i)=>[k.toUpperCase(),rows.filter(x=>x.l===i).length])]:[cats.map((k,i)=>[k,rows.filter(x=>x.category===i).length]).slice(0,6),status.map((k,i)=>[k,rows.filter(x=>x.state===i).length])];
 return '<div class="idash"><div class="icount">'+counts.map((a,i)=>'<div>'+[nav[1],status[0],nav[3],status[5]][i]+'<b>'+a+'</b></div>').join('')+'</div><div class="icharts">'+sections.map((pairs,i)=>'<div><h4>'+[view===8?owner:t('分類別・抜粋|Selected topics|Temas destacados'),view===8?t('言語|Language|Idioma'):t('状態|Status|Estado')][i]+'</h4>'+pairs.map(([k,v])=>'<div>'+k+'<b>'+v+'</b><progress max="'+Math.max(1,...pairs.map(x=>x[1]))+'" value="'+v+'"></progress></div>').join('')+'</div>').join('')+'</div></div>';
}
function show(){
 const x=rows[selected],search=t('メールを検索|Search mail|Buscar correos');
 let body='';
 if(view===9)body=sandbox();
 else if(view===0||view===8)body=report();
 else if(view===6)body=flow(x);
 else if(view===7)body='<div class="ilog">'+(log.map(r=>'<div>'+r.map(safe).join('　')+'</div>').join('')||t('操作履歴はありません。|No activity yet.|Sin actividad.'))+'</div>';
 else if(view===5)body='<div class="icustomers">'+companies.map(c=>{const rr=rows.filter(x=>x.company===c);return '<details><summary>'+c+' · '+rr.length+'</summary>'+rr.map(x=>button('open:'+x.i,x.ref+' · '+x.subject)).join('')+'</details>'}).join('')+'</div>';
 else body='<div class="ifilters"><input type="search" aria-label="'+search+'" placeholder="'+search+'" value="'+safe(q)+'">'+[['cat',t('全分類|All topics|Temas'),cats],['l',t('全言語|Languages|Idiomas'),['JA','EN','ES']],['state',t('全状態|All states|Estados'),status]].map(([key,title,options])=>choose(key,[title,...options],filters[key]||0,title)).join('')+'</div><div class="itabs">'+[nav[1],t('本文|Message|Mensaje'),draft].map((v,i)=>button('tab:'+i,v,tab===i?'iblue':'')).join('')+'</div><div class="ipanels it'+tab+'"><div class="ilist">'+list()+'</div>'+thread(x)+'<div class="iassist">'+analysis(x)+'</div></div>';
 const count=counters()[1];
 app.innerHTML='<div class="ibox"><div class="inav"><div class="ibrand">'+ico(1)+' Workspace</div>'+nav.map((v,i)=>button('nav:'+i,ico(i)+v+(i===3?' <small>'+counters()[2]+'</small>':''),view===i?'iactive':'')).join('')+'</div><div class="ibody"><div class="ibar"><h3>'+nav[view]+'</h3><div class="itools">'+(view===9?button('nav:1',nav[1]):'<label>'+roleText+' '+choose('role',roles,role,roleText)+'</label>'+button('nav:9',testTitle)+button('batch',scan+' · '+count,'iblue',!count))+'</div>'+'</div><div class="inote" role="status">'+(safe(notice)||(view===9?t('端末内で分類 • 生成AI・外部送信なし|Local classification • No generative model or external requests|Clasificación local • Sin IA generativa ni conexión externa'):t('架空のメール • ルールと定型文を使用 • 外部送信なし|Fictional messages • Rules and templates • No sending|Mensajes ficticios • Reglas y plantillas • Sin envío')))+'</div>'+body+'</div></div>';
 const active=app.querySelector('.iactive');if(active)active.parentElement.scrollLeft=Math.max(0,active.offsetLeft-active.parentElement.offsetLeft-22);
 const cur=app.querySelector('.current');if(cur)cur.parentElement.scrollTop=Math.max(0,cur.offsetTop-cur.parentElement.offsetTop-90);
}
const roles=arr('担当者|Agent|Agente','管理者|Supervisor|Responsable'),roleText=t('操作ロール（模擬）|Simulated role|Rol simulado');
let role=0;
const sensitive=t('個人情報の可能性があります。架空の文のみ使用してください。|Possible personal data. Use fictional text only.|Posibles datos personales. Usa solo texto ficticio.');
function pii(a){return /@|(?:\d[\s.()+-]*){8}|〒\d|(?:住所|電話番号|氏名|パスポート|passport|phone number|domicilio|teléfono|pasaporte)\s*[:：]/iu.test(a.normalize('NFKC'))}
function approvalBlock(x,a){
 if(!a.trim())return t('返信案を入力してください|Enter a reply|Escribe una respuesta');
 if(pii(a))return sensitive;
 const normalized=a.normalize('NFKC').toUpperCase().replace(/[‐‑–—]/g,'-');
 const ids=normalized.match(/GT\s*[-#:]?\s*\d+/g)||[];
 if(ids.length!==1||!x.order||ids[0]!==x.order){
  return t('注文番号の不一致・不足・重複。承認できません。|Exactly one matching order reference required.|Solo se admite una referencia coincidente.')+' '+t('返信|Reply|Respuesta')+' '+(ids.join(', ')||unknown)+' / '+t('注文|Order|Pedido')+' '+(x.order||unknown);
 }
 if(/返金|払い戻|払戻|補償|返済|refund|reimburse|money back|reembols|devolvere|devolvemos|devolveremos|devolución|abono|dinero|chargeback|[$€£¥]|\d+\s*円/iu.test(normalized))return t('返金・金額の確約は承認できません。金額や支払いの記述を外してください。|Refund or amount detected. Remove financial commitments.|Se detectó un importe o compromiso de reembolso. Retíralo.');
 if(/必ず|保証|確約|届きます|到着し|本日中|明日|納期|発送します|到着予定|翌日|\d+月\d+日|\d+日以内|\d+時まで|guarantee|will (?:deliver|ship|arrive)|deliver(?:y|ed)? (?:on|by|within)|tomorrow|today|next week|by (?:mon|tue|wed|thu|fri|sat|sun)|arrives? (?:on|by)|\d+\s*(?:days|hours|días|horas)|mañana|garantiz|llegar[áa]|se entrega|entregaremos|hoy|antes del|entrega el|recibirás|\d{1,4}[\/.\-]\d{1,2}[\/.\-]\d{1,4}/iu.test(normalized))return t('納期や保証を約束する表現のため保留しました。|Delivery or guarantee language detected. Review the wording.|Revisa la promesa de entrega o garantía.');
 if(!a.replace(/GT-\d+/ig,'').trim())return t('返信の本文がありません。|Reply text required.|Falta el texto de respuesta.');
 if((x.risk||x.supervised)&&!role)return t('管理者の承認が必要です。担当の変更では権限は変わりません。|Supervisor approval required. Reassigning does not grant permission.|Debe aprobar un responsable. Reasignar no otorga permisos.');
 return '';
}
function recordEdit(x,a){
 const original=x.saved??x.answer;
 if(original!==a){
  const item=t('変更履歴|Revision|Revisión')+' · '+roles[role];
  log.unshift([new Date().toLocaleTimeString(),'#'+(1001+x.i)+' · '+x.company,item,t('変更前|Before|Antes')+'\n'+(pii(original)?'['+sensitive+']':original),t('変更後|After|Después')+'\n'+(pii(a)?'['+sensitive+']':a)]);
 }
 x.saved=x.answer=a;
}
function update(key){
 const x=rows[selected],a=app.querySelector('textarea')?.value.trim()||'';
 if(x.state===5&&key!=='reopen')return;
 if(key==='reopen'){
  x.state=3;event(t('承認を解除・再承認が必要|Reopened, approval required again|Reabierto, requiere nueva aprobación'),x);return
 }
 recordEdit(x,a);
 const error=key==='approve'?approvalBlock(x,a):!a?t('空欄です|No draft|Falta texto'):pii(a)?sensitive:'';
 if(error){
  x.state=2;event(error,x);return;
 }
 if(key==='escalate'||key==='review')x.supervised=true;
 x.state={approve:5,save:x.risk||x.supervised?2:1,return:3,review:2,escalate:4}[key];
 if(x.state===4)x.owner=2;
 event(status[x.state]+' · '+roles[role],x)
}
function assist(text){
 const m=predict(text), r=classify(text);
 const caution=[3,6,7,8,9,10,11,13].includes(m.id)||m.id!==r.category;
 const task=m.id===12?t('取消処理は行わず、継続の意思を確認|Do not cancel. Confirm intent to continue.|No cancelar. Confirma la intención.'):caution?t('複合依頼・判定差・重要案件は担当者が精査|Review discrepancies, mixed or sensitive requests manually.|Revisión manual para diferencias, mezclas o temas sensibles.'):t('台帳と注文内容を照合|Cross-check the order|Contrastar el pedido');
 const response=m.id===12?t('ご注文をそのまま維持するご希望でしょうか。|Would you like to keep your order unchanged?|¿Quieres mantener tu pedido sin cambios?'):!r.order?t('注文番号をお知らせいただけますか。|Could you share your order reference?|¿Puedes indicar el número de pedido?'):t('担当者が確認します。|A specialist will review your message.|Un especialista revisará tu consulta.');
 return '<p>'+pr+' · '+pri[[8,9,10].includes(m.id)?2:caution?1:0]+' / '+(r.order||missing)+'<br>'+task+'<br>'+draft+' ('+t('定型文|Template|Plantilla')+') · '+response+'</p>';
}
// Training samples are authored independently of the displayed mailbox and the 30 evaluation cases.
// Each label has three examples in each language. No customer data or input persistence.
const labels=cats.concat(arr('取消し不要|Keep order|Mantener pedido','複数の依頼|Multiple requests|Varias solicitudes'));
const training=[
'配送はどこまで進んでいますか/追跡番号が知りたい/いつ届きますか/Where is my parcel/Check shipping and tracking/When will the delivery arrive/Estado del envío de mi pedido/Seguimiento del paquete/Cuándo llegará mi compra',
'商品の見積書をください/料金の見積もりを希望/費用の概算は/Price estimate please/Request for a quote/What is your quotation/Presupuesto para diez unidades/Quiero una cotización/Estimación del coste',
'商品の仕様を知りたい/材質は何ですか/色とサイズを教えてください/Which sizes are available/Product specifications/What is this made of/Qué tallas hay disponibles/Características del producto/De qué está hecho',
'契約を更新する/契約を変更したい/利用条件を確認/Confirm contract terms/Renewal of our agreement/Contract change request/Renovar el contrato/Modificar las condiciones contractuales/Consulta sobre el contrato',
'請求書を再発行希望/請求書の控えが必要/請求書を送信してください/Please send an invoice copy/Reissue the invoice/Need an invoice for accounting/Reenviar la factura/Quiero copia de la factura/Necesito la factura original',
'日程を変更したい/日にちをずらしたい/日付を変更できますか/Reschedule my booking/Change the date/Move the appointment/Posponer la cita/Cambiar la fecha de la reserva/Modificar el día',
'数量を変更したい/注文数量の修正/個数を増やす/Change order quantity/Increase the number of units/Reduce quantity/Modificar la cantidad/Aumentar las unidades/Pedir menos unidades',
'注文をキャンセルします/取り消してください/予約をキャンセルしたい/Cancel this booking please/Please cancel my order/Request a cancellation/Quiero cancelar mi compra/Cancelar mi pedido por favor/Solicito la cancelación',
'代金を返してください/返金してください/二重請求の返金/Please give me my money back/Request for refund/Refund the charge/Necesito un reembolso/Devuélvanme el dinero/Devolución del importe',
'荷物が破損/届いた商品が壊れていた/苦情を申し立てます/Damaged goods/Item arrived broken/File a complaint/Mercancía dañada/Ha llegado roto/Presentar una queja',
'緊急対応が必要/システムが停止しました/至急助けてください/Urgent support needed/Service is down/Emergency assistance/Es urgente/El sistema no responde/Emergencia',
'この前の話です/あれはどうですか/こんにちは/Hello there/What about that/As discussed/Hola/Buenos días/Lo de ayer',
'注文をキャンセルしないでください/取り消さないでください/キャンセルは不要です/Please do not cancel my order/Do not cancel this booking/Don’t cancel, keep my order/No canceles mi reserva/No quiero cancelar mi pedido/No cancelar por favor',
'返金と請求書の両方が必要/配送状況と請求書の再発行/見積もりと日程変更を同時に/Need both a refund and an invoice/Tracking and invoice needed/Please reschedule and quote/Factura y reembolso a la vez/Envío y factura/Presupuesto y cambio de fecha'
];
const validation=[
 ['キャンセルしないでください',12],['2台の見積もりを出せますか',1],['配送状況と請求書を教えて',13],['請求書の写しを送って',4],['品物が壊れて届きました',9],['注文をキャンセル希望',7],['契約内容を変更したいです',3],['発送後の追跡番号は？',0],['返金を申し込みます',8],['予定を後ろ倒しにしたい',5],
 ['Do not cancel it',12],['Where is the parcel now?',0],['Can you send both an invoice and a refund?',13],['Email me the invoice',4],['My laptop arrived broken',9],['Cancel my reservation now',7],['Please issue a refund',8],['How can I renew our contract?',3],['Is it available in other sizes?',2],['Push it back a week',5],
 ['No quiero cancelar la reserva',12],['¿Cuándo llegará el paquete?',0],['Necesito la factura y el reembolso',13],['Envíame una copia de la factura',4],['El aparato está roto',9],['Me gustaría cancelar mi pedido',7],['Quiero un reembolso',8],['¿Podemos renovar este contrato?',3],['¿Qué tallas están disponibles?',2],['Aplázalo una semana',5]
];
function features(input){
 const tokens=input.normalize('NFKC').toLocaleLowerCase().replace(/[.,，、。？！!?¿]/g,' ').replace(/\s+/g,' ').trim();
 const out=new Set();
 for(const width of [2,3,4,5])for(let i=0;i<=tokens.length-width;i++)out.add(tokens.slice(i,i+width));
 return [...out]
}
function fit(samples){
 const docs=samples.flatMap((s,id)=>s.split('/').map(text=>({id,text,grams:features(text)})));
 const count=new Map();
 for(const doc of docs)for(const g of doc.grams)count.set(g,1+(count.get(g)||0));
 const weight=g=>Math.log((docs.length+1)/(1+(count.get(g)||0)))+1;
 function normalize(grams){
  const norm=Math.hypot(...grams.map(weight))||1;
  return new Map(grams.map(g=>[g,weight(g)/norm]))
 }
 for(const d of docs)d.vector=normalize(d.grams);
 return input=>{
  const vector=normalize(features(input));
  const ranking=docs.map(d=>({id:d.id,text:d.text,score:d.grams.reduce((a,g)=>a+d.vector.get(g)*(vector.get(g)||0),0)})).sort((a,b)=>b.score-a.score);
  const top=ranking[0],second=ranking.find(d=>d.id!==top.id);
  const weak=top.score<.19||top.score-second.score<.025;
  return {id:weak?11:top.id,near:top.text,score:top.score,weak};
 }
}
const predict=fit(training);
const trials=validation.map(([text,expected],i)=>({language:lang[Math.floor(i/10)],text,expected,rule:classify(text).category,model:predict(text).id}));
const hits=key=>trials.filter(r=>r[key]===r.expected).length;
const example=validation[L*10][0], testTitle=t('AIと比較|Compare AI|Comparar IA');
let sample=example;
function quota(consume){
 const key='gt.inbox.usage',day=new Date().toISOString().slice(0,10);
 try{
  const previous=JSON.parse(localStorage.getItem(key)||'{}');
  const used=previous.day===day?Number(previous.used)||0:0;
  if(consume&&used<30)localStorage.setItem(key,JSON.stringify({day,used:used+1}));
  return used;
 }catch{if(consume)quota.inMemory=(quota.inMemory||0)+1;return quota.inMemory||0}
}
function result(text){
 const r=classify(text),m=predict(text);
 const match=rules[r.category]?.exec(text)?.[0];
 const caution=r.category!==m.id?t('判定が異なるため保留|Disagreement — review required|Discrepancia, revisar'):m.id===11||m.id===13?t('曖昧または複合のため保留|Unclear or mixed — review required|Duda o varias solicitudes, revisar'):t('参考判定のみ。対応前に人が確認|Suggestion only. Review before acting.|Sugerencia sujeta a revisión.');
 return '<div class="ipred"><div>'+t('キーワード規則|Keyword rule|Reglas')+'<b>'+labels[r.category]+'</b>'+t('一致語|Matched text|Coincidencia')+' · '+safe(match||'—')+'</div><div>'+t('ローカルAI|Local AI|IA local')+'<b>'+labels[m.id]+'</b>'+t('近い学習例|Nearest example|Ejemplo similar')+' · '+(m.score?safe(m.near):'—')+'</div></div><strong>'+caution+'</strong>'+assist(text);
}
function sandbox(){
 return '<div class="isandbox"><h3>'+t('自分の文章で試す|Try your own text|Prueba tu propio texto')+'</h3><p>'+t('架空の短文のみ。個人情報や実際のメールは入力しないでください。300文字・1日30回まで。端末に回数と日付だけを保存します。|Use fictional examples only. No personal details or real messages. Up to 300 characters, 30 checks per day. Only the date and counter are saved locally.|Solo ejemplos ficticios, sin datos personales ni mensajes reales. Hasta 300 caracteres y 30 pruebas al día. Solo se guardan la fecha y el contador en el dispositivo.')+'</p><div class="iline"><input id="imodel" aria-label="'+testTitle+'" maxlength="300" autocomplete="off" spellcheck="false" value="'+safe(sample)+'">'+button('predict',testTitle,'iblue')+'</div><div id="ianswer" aria-live="polite">'+result(sample)+'</div><p>'+t('架空の126文からブラウザで学習。文字2〜5字のまとまりをTF-IDFで重み付けし、最も近い例から分類します。類似度や候補差が小さい場合は保留します。生成AIではありません。受信一覧の処理は引き続きルール方式です。|Trained locally on 126 fictional examples. Nearest neighbour with TF-IDF character groups of 2–5. Low similarity or a narrow margin defers to review. No generative model. Inbox routing still uses rules.|Entrenamiento local con 126 frases ficticias. Vecino más cercano con TF-IDF de grupos de 2 a 5 caracteres. Si hay poca similitud o margen, se deriva a revisión. Sin IA generativa. La bandeja utiliza reglas.')+'</p><details><summary>'+t('別途作成した30文の正誤表|30 separate evaluation cases|30 casos de evaluación independientes')+' · '+t('ルール|Rules|Reglas')+' '+hits('rule')+'/30 · '+t('AI|AI|IA')+' '+hits('model')+'/30</summary><p>'+t('自作の少数例での一致件数です。実運用の正解率ではありません。× は不一致です。|Small synthetic test, not production accuracy. × marks errors.|Prueba sintética limitada, no indica precisión real. × marca errores.')+'</p><table><thead><tr>'+arr('入力|Input|Entrada','正解|Expected|Esperado','規則|Rules|Reglas','AI|AI|IA').map(s=>'<th>'+s+'</th>').join('')+'</tr></thead><tbody>'+trials.map(r=>'<tr><td>'+safe(r.text)+'</td><td>'+labels[r.expected]+'</td>'+[r.rule,r.model].map(i=>'<td>'+(r.expected===i?'✓ ':'× ')+labels[i]+'</td>').join('')+'</tr>').join('')+'</tbody></table></details></div>'
}
nav.push(testTitle);
icons.push('M12 1l3 8 8 3-8 3-3 8-3-8-8-3 8-3z');
function goto(v){view=v;filters={};q='';tab=0;node=0;sort=0}
app.addEventListener('click',e=>{
 const b=e.target.closest('[data-op]');if(!b)return;
 const [op,id]=b.dataset.op.split(':'),x=rows[selected];notice='';
 if(op==='predict'){
 const v=app.querySelector('#imodel').value.trim();
 const dest=app.querySelector('#ianswer');
 if(!v||v.length>300||pii(v)){dest.textContent=pii(v)?sensitive:t('1〜300文字で入力|Use 1–300 characters|Usa entre 1 y 300 caracteres');return}
 if(quota(true)>=30){dest.textContent=t('本日の上限です|Daily limit reached|Límite diario alcanzado');return}
 sample=v;dest.innerHTML=result(v);return
 }
 if(op==='nav')goto(+id);
 else if(op==='open'){if(view>4)goto(1);selected=+id;tab=1}
 else if(op==='batch')batch();
 else if(op==='tab')tab=+id;
 else if(op==='one'){process(x);event(cats[x.category],x);tab=2}
 else if(op==='flow')goto(6);
 else if(op==='node')node=+id;
 else if(op==='sort')sort=1-sort;
 else update(op);
 show();
});
app.addEventListener('change',e=>{
 if(e.target.tagName==='TEXTAREA'&&rows[selected].state!==5)recordEdit(rows[selected],e.target.value.trim());
 const key=e.target.dataset.select;if(!key)return;
 const x=rows[selected],i=+e.target.value;
 if(key==='role'){role=i;event(roleText+' · '+roles[i])}
 else if(key==='priority'||key==='owner'){x[key]=i;event((key==='owner'?owner+' · '+owners[i]:pr+' · '+pri[i]),x)}
 else {filters[key]=i;tab=0}
 show()
});
app.addEventListener('input',e=>{
 if(e.target.type==='search'){q=e.target.value;app.querySelector('.ilist').innerHTML=list()}
 if(e.target.tagName==='TEXTAREA'&&rows[selected].state!==5){
 const x=rows[selected];x.saved??=x.answer;x.answer=e.target.value;
 }
});
function reset(){init();show()}
function benchmark(){
 const extra=[['I need my money back. GT-7777',8],['The shipment arrived broken. GT-8888',9],['Necesito cancelar. GT-1234',7],['配送を確認してください。',0],['Change my contract. GT-4400',3],['返金を希望します。GT-2026',8]];
 const records=dataset().map(x=>[x.body,x.expected,[3,6,7,8,9,10,11].includes(x.expected)||x.i%7===2]).concat(extra.map(([body,id])=>[body,id,true]));
 const details=records.map(([body,expected,risk],i)=>{
 const r=classify(body);return {body,group:i<108?'fixture':'extra',expected,risk,actual:r.category,flag:r.risk,pass:r.category===expected&&risk===r.risk}
 });
 return {tests:details.length,passed:details.filter(x=>x.pass).length,details};
}
const steps=[
 ['.ibar',t('未処理のメールを選別します。|Find new mail.|Localiza mensajes nuevos.')],
 ['.icount',t('未処理分をまとめて分類します。|Classify the new batch.|Clasifica el lote nuevo.')],
 ['.imessage',t('返金依頼を開きます。|Read a refund request.|Abre una solicitud de reembolso.')],
 ['.idet',t('判断を人に引き継ぐ分岐を確認します。|Inspect the manual review rule.|Examina la regla de revisión.')],
 ['.iassist',t('注文番号を照合し、返信案を確認します。|Review the draft and order ID.|Revisa la respuesta y el pedido.')],
 ['.ilog',t('管理者へ引き継ぎ、承認を記録します。|Record supervisor review and approval.|Registra la revisión y la aprobación.')],
 ['.icharts',t('担当者ごとの件数を確認します。|See the workload by owner.|Consulta la carga por agente.')]
].map(([selector,text],i)=>({selector:'#app '+selector,text,run(){
 init();if(i>=1)batch();selected=i>=2?8:0;
 if(i===1)goto(0);
 if(i===2)tab=1;
 if(i===3){goto(6);node=4}
 if(i>=4){
  rows[selected].saved=rows[selected].answer;
  tab=2;
  rows[selected].answer+='\n\n'+['重複分の有無を確認するまで、追加のお支払いはお控えください。','Please wait before paying again while we check the charge.','No vuelvas a pagar mientras comprobamos el cargo.'][rows[selected].l];
  recordEdit(rows[selected],rows[selected].answer);event(edit,rows[selected]);filters.cat=9
 }
 if(i>=5){tab=2;show();update('escalate');role=1;event(roleText+' · '+roles[role]);update('approve');goto(i===5?7:8)}
 show()
}}));
// The public short experience shares the classifier, limits and privacy checks
// with the full workspace. Inputs stay transient, outside the demo ledger.
function quick(text,preview=false){
 const v=String(text).trim();
 if(!v||v.length>300)return {error:t('1〜300文字で入力してください。|Use 1–300 characters.|Escribe entre 1 y 300 caracteres.')};
 if(pii(v))return {error:sensitive};
 if(!preview&&quota(true)>=30)return {error:t('本日の上限です。|Daily limit reached.|Límite diario alcanzado.')};
 const r=classify(v),m=predict(v),different=r.category!==m.id;
 const check=(...words)=>words.some(re=>re.test(v));
 const returns=check(/返品|return\b|devolver (?:el |la |un |una )?(?:producto|artículo|pedido)|devolución del pedido/iu);
 const when=check(/至急|緊急|本日|今日|明日|今週|urgent|today|tomorrow|this week|esta semana|hoy|mañana/iu);
 const conditional=check(/場合|なければ|ならば|もし|\b(?:if|unless|si)\b/iu);
 const money=check(/返金|二重請求|refund|money back|reembols|cobro duplicado/iu);
 const cancel=check(/取消|取り消|キャンセル|cancel/iu);
 const high=when||money||[8,9,10].includes(m.id)||r.priority===2;
 const hold=conditional||different||r.risk||returns||money||cancel||[3,6,7,8,9,10,11,12,13].includes(m.id);
 const next=conditional?t('条件と期限を確認。変更や取消しは保留。|Check the condition and deadline before making any changes.|Comprueba la condición y el plazo antes de hacer cambios.'):
 cancel?t('取消しを実行せず、注文を継続するか本人に確認。|Keep the order on hold for review. Check the customer’s intent before cancelling.|No canceles nada. Confirma si el cliente quiere mantener el pedido.'):
 returns?t('対象商品・受取日・返品条件を確認。|Check the item, delivery date and returns policy.|Verifica el artículo, la fecha de entrega y la política de devoluciones.'):
 money?t('決済記録と返金権限を確認。返金は確約しない。|Verify the payment and refund authority. Do not promise a refund.|Verifica el cobro y los permisos. No prometas un reembolso.'):
 m.id===0?t('追跡履歴と最終更新日時を確認。納期は確約しない。|Check the latest tracking event. Avoid promising a delivery date.|Comprueba el último evento del envío. No prometas una fecha.'):
 m.id===4?t('宛先と発行履歴を確認。二重発行に注意。|Check the recipient and invoice history to avoid duplicates.|Verifica el destinatario y el historial para evitar duplicados.'):
 m.id===5?t('変更希望日と空き状況、変更料を確認。|Check requested dates, availability and change fees.|Verifica las fechas, la disponibilidad y los gastos de cambio.'):
 t('元の依頼内容を確認し、対応先を決める。|Read the original request and verify the right team.|Revisa la solicitud original y decide quién debe atenderla.');
 const reply=conditional?t('ご希望の期限と、それを過ぎた場合の対応について確認させてください。|Could you confirm your deadline and preferred action if it passes?|¿Qué plazo necesitas y qué prefieres que hagamos si se supera?'):
 cancel?t('ご注文をそのまま維持するご希望でしょうか。|Would you like to keep your order unchanged?|¿Quieres mantener tu pedido sin cambios?'):
 returns?t('返品をご希望の商品と、お受け取り日をお知らせいただけますか。|Which item would you like to return, and when did it arrive?|¿Qué artículo quieres devolver y cuándo llegó?'):
 money?t('お支払い状況を担当者が確認します。|A specialist will check the payment record.|Un especialista revisará el cobro.'):
 m.id===5?t('変更をご希望の日付をお知らせいただけますか。|Which dates would you prefer instead?|¿Qué fechas prefieres para el cambio?'):
 m.id===4?t('請求書の発行履歴を確認します。|We will check your invoice history.|Revisaremos el historial de facturas.'):
 m.id===0?t('配送状況を確認します。|We will check the latest delivery status.|Revisaremos el estado del envío.'):
 t('お問い合わせの内容を担当者が確認します。|A specialist will review your request.|Un especialista revisará tu consulta.');
 return {model:labels[m.id],rule:labels[r.category],different,near:m.weak?'':m.near,match:rules[r.category]?.exec(v)?.[0]||'',priority:pri[high?2:hold?1:0],high,next,reply,ref:r.order||t('記載なし・要確認|Missing — verify first|Falta la referencia'),
 route:money?t('返金管理者|Refund supervisor|Supervisor de reembolsos'):cancel||conditional||different||m.weak?t('責任者による確認|Supervisor review|Revisión del responsable'):returns?t('返品担当|Returns team|Devoluciones'):m.id===4?t('経理担当|Billing team|Facturación'):m.id===5?t('手配担当|Reservations team|Reservas'):m.id===0?t('配送担当|Shipping team|Envíos'):t('受付担当|Support team|Atención al cliente')};
}
window.lab={quick,steps,reset,benchmark,compare:()=>trials,training:()=>training.flatMap(row=>row.split('/')),predict};reset()
})();
