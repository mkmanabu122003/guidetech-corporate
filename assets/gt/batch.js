import {download,zip} from './files.js';
const panel=document.querySelector('.batch');
const get=s=>panel.querySelector(s);
const prices={ノート:300,ペン:120,封筒:40,ファイル:450};
const items=Object.keys(prices);
const clients=['青葉商店','湊文具','日の出企画','白波書店','みなと印刷','西山商事','大空商会','北野工業'];
const samples=Array.from({length:114},(_,i)=>{
 const item=items[i%4],qty=i===13?'':(i===76?520:8+i*7%69)+['冊','本','枚','冊'][i%4];
 const unit=i===35?410:prices[item];
 return 'A'+(5001+i)+'｜'+clients[(i*3+Math.floor(i/4))%8]+'｜'+item+'を'+qty+'、単価'+unit+'円でお願いします。';
});
for(let i=0;i<6;i++) samples.splice(17+i*18,0,samples[i*6]);
const yen=n=>'¥'+n.toLocaleString('ja-JP');
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const labels=['受信','確定','要確認','重複','除外'];
const editor=get('textarea'),start=get('[data-start]'),box=get('.mailbox');
let rows=[],selected,filter=0,done=false;
function parse(line,seen){
 const [id,name,body]=line.split('｜').map(s=>s.trim());
 const msg=body.normalize('NFKC');
 const item=items.find(k=>msg.includes(k));
 const qty=Number(msg.match(/(\d+)[冊枚本個]/)?.[1]||0);
 const price=Number(msg.match(/単価\s*(\d+)円/)?.[1]??prices[item]);
 const key=id.toUpperCase();
 const prev=seen.get(key);
 const duplicate=prev?.line===line;
 if(prev&&!duplicate&&prev.state===1){
   prev.state=2;
   prev.action=prev.reason='同じ注文番号で内容が異なります';
 }
 const reason=duplicate?'再送のため除外':prev?'同じ注文番号で内容が異なります':!qty?'数量の記載なし':price!==prices[item]?'単価表と不一致':qty>200?'大量注文（200超）':'';
 const row={line,id,name,body,item,qty,price,reason,state:duplicate?3:reason?2:1,action:reason||'自動確定'};
 if(!prev)seen.set(key,row);
 return row;
}
const subset=k=>rows.filter(r=>!k||r.state===k);
const sum=list=>list.reduce((s,r)=>s+r.price*r.qty,0);
function stats(){
 get('.tiles').innerHTML=['受信メール','台帳に登録','要確認','重複除外'].map((name,k)=>
 '<div><span>'+name+'</span><b>'+(!k?rows.length:subset(k).length)+'</b></div>').join('');
 get('.pixels').innerHTML=rows.map(r=>'<i class="s'+r.state+'"></i>').join('');
 get('[data-total]').textContent='確定金額（税別）　'+yen(sum(subset(1)));
}
function render(){
 stats();
 const pending=subset(2).length;
 get('[data-status]').textContent=done?(pending?'あと'+pending+'件を確認してください':'照合完了　'+subset(1).length+'件を台帳に登録'):'注文メールをまとめて台帳へ';
 get('[data-hint]').textContent=done?(subset(4).length?'別途 '+subset(4).length+'件を手動除外。処理履歴に記録しました。':'注文を選ぶと、原文と判定理由を確認できます。'):'注文番号・数量・単価を読み取り、重複と異常値を検出します。';
 get('.savebar').hidden=!done;
 get('.editmail').hidden=done;
 start.hidden=done;
 get('.pickers').innerHTML=(done?[0,2,3,1,...(subset(4).length?[4]:[])]:[0]).map(k=>'<button aria-pressed="'+(filter===k)+'" data-filter="'+k+'">'+(k?labels[k]:'すべて')+' '+subset(k).length+'</button>').join('');
 const list=subset(filter);
 if(!list.includes(selected))selected=list[0];
 box.innerHTML=list.map(r=>'<button data-idx="'+rows.indexOf(r)+'" aria-pressed="'+(selected===r)+'"><span><b>'+esc(r.name)+'</b>　'+esc(r.id)+'<small>'+esc(done?r.item+' × '+(r.qty||'未記入')+'　'+(r.qty?yen(r.qty*r.price):''):r.body)+'</small></span><em class="s'+r.state+'">'+labels[r.state]+'</em></button>').join('')||'該当する注文はありません。';
 inspect();
}
function inspect(){
 const r=selected,side=get('.inspect');
 if(!r){side.textContent='左の一覧から別の条件を選べます。';return}
 side.innerHTML='<small>受信メール　／　'+esc(r.id)+'</small><strong>'+esc(r.name)+'</strong><blockquote>'+esc(r.body)+'</blockquote>';
 if(!done){
   side.innerHTML+='<b>処理の流れ</b><p>01　メールから注文内容を抽出<br>02　注文番号と単価表を照合<br>03　確認が必要な注文だけを分離</p>';
   return;
 }
 side.innerHTML+='<b>'+esc(r.action)+'</b><p>'+r.item+'　／　標準単価 '+yen(prices[r.item])+'　／　注文単価 '+yen(r.price)+'</p>';
 if(r.state===2){
   side.innerHTML+='<form><label>確認した数量<input name="qty" type="number" min="1" max="9999" required placeholder="数量" value="'+(r.qty||'')+'"></label><label>採用単価（円）<input name="price" type="number" min="1" max="999999" required value="'+prices[r.item]+'"></label><button class="primary">確認して登録　→</button></form><button data-skip>この注文を除外する</button>';
   const question=!r.qty?'ご希望の数量をお知らせいただけますか。':r.price!==prices[r.item]?'弊社の登録単価は'+yen(prices[r.item])+'です。ご注文の単価をご確認いただけますか。':'記載の内容でお間違いないでしょうか。';
   side.innerHTML+='<details class="reply"><summary>取引先への確認メール案を見る</summary><p>'+esc(r.name)+' ご担当者様<br>ご注文ありがとうございます。注文番号 '+esc(r.id)+' の'+r.item+(r.qty?'（数量 '+r.qty+'）':'')+'について、'+question+'</p></details>';
   if(!r.qty&&r.line===samples[13]){
     side.innerHTML+='<button data-answer>返信例を反映「40本でお願いします」</button>';
     get('[data-answer]').onclick=()=>{side.querySelector('[name=qty]').value=40};
   }
   const conflict=rows.find(o=>o!==r&&o.id.toUpperCase()===r.id.toUpperCase()&&[1,2].includes(o.state));
   if(conflict){
     side.querySelector('form button').textContent='こちらを採用し、同番号の他の注文を除外';
     side.querySelector('form').insertAdjacentHTML('beforebegin','<p>同番号の注文　'+esc(conflict.name)+' ／ '+esc(conflict.body)+'</p>');
   }
   side.querySelector('form').onsubmit=e=>{
     e.preventDefault();
     for(const other of rows){
       if(other!==r&&other.id.toUpperCase()===r.id.toUpperCase()&&[1,2].includes(other.state)){
         other.state=4;other.action='同番号の別注文を採用';
       }
     }
     const fields=e.currentTarget.elements;
     r.qty=fields.qty.valueAsNumber;r.price=fields.price.valueAsNumber;
     r.action='確認済み ／ '+r.reason;r.state=1;advance();
   };
   get('[data-skip]').onclick=()=>{r.state=4;r.action='手動除外 ／ '+r.reason;advance()};
 }else if(r.state===1){
   side.innerHTML+='<strong>'+r.qty+' × '+yen(r.price)+' ＝ '+yen(r.qty*r.price)+'</strong>';
 }
}
function advance(){
 filter=subset(2).length?2:0;
 selected=subset(2)[0]||selected;
 render();
}
function lines(){return editor.value.split(/\r?\n/).map(s=>s.trim()).filter(Boolean)}
function reset(){
 done=false;filter=0;editor.value=samples.join('\n');
 rows=samples.map(line=>{const [id,name,body]=line.split('｜');return {id,name,body,state:0}});
 selected=rows[0];get('.editmail').open=false;
 start.textContent='120通を一括処理　→';render();box.scrollTop=0;
}
editor.oninput=()=>{start.textContent=lines().length+'通を一括処理　→';get('[data-status]').textContent='編集中　処理時に一覧へ反映します'};
get('[data-reset]').onclick=reset;
get('.pickers').onclick=e=>{
 const btn=e.target.closest('button');if(!btn)return;
 filter=Number(btn.dataset.filter);selected=null;render();box.scrollTop=0;
};
box.onclick=e=>{
 const btn=e.target.closest('button');if(!btn)return;
 selected=rows[Number(btn.dataset.idx)];
 box.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b===btn));
 inspect();
};
start.onclick=async()=>{
 const input=lines();
 const invalid=input.findIndex(line=>{
   const [id,name,msg,...extra]=line.split('｜');
   const body=msg?.normalize('NFKC')||'';
   return !/^[a-zA-Z0-9-]{1,20}$/.test(id.trim())||!name?.trim()||name.length>40||!body||extra.length||body.length>300||
    items.filter(k=>body.includes(k)).length!==1||/\d{5,}[冊枚本個]|\d{7,}円|[-.,]\d+[冊枚本個円]/.test(body)||
    (body.match(/\d+[冊枚本個]/g)||[]).length>1||(/円|単価/.test(body)&&!/単価\s*\d+円/.test(body));
 });
 if(invalid!==-1||!input.length||input.length>300){
   get('.editmail').open=true;
   get('[data-status]').textContent=invalid!==-1?(invalid+1)+'行目の書式を確認してください（1通1商品）':'1〜300通で入力してください';return;
 }
 start.disabled=editor.disabled=get('[data-reset]').disabled=true;
 get('.editmail').open=false;
 const seen=new Map();
 rows=input.map(line=>({line,state:0}));
 const size=Math.ceil(rows.length/24);
 for(let i=0;i<rows.length;i+=size){
   const end=Math.min(i+size,rows.length);
   for(let j=i;j<end;j++)rows[j]=parse(input[j],seen);
   stats();get('[data-status]').textContent='単価・数量・重複を照合中　'+end+' / '+rows.length;
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches)await new Promise(resolve=>setTimeout(resolve,65));
 }
 done=true;filter=subset(2).length?2:0;selected=null;
 start.disabled=editor.disabled=get('[data-reset]').disabled=false;
 render();box.scrollTop=0;
};
function ledger(){
 return [['注文番号','取引先','品名','数量','単価（円）','税別金額（円）'],...subset(1).map(r=>[r.id,r.name,r.item,r.qty,r.price,r.qty*r.price])];
}
get('[data-csv]').onclick=()=>{
 const body=ledger().map(line=>line.map(v=>typeof v==='number'?v:'"'+(/^[=+@＝＋－＠-]/.test(v)?"'":'')+v.replaceAll('"','""')+'"').join(',')).join('\r\n');
 download('GuideTech-orders.csv',new Blob(['\uFEFF',body],{type:'text/csv;charset=utf-8'}));
};
reset();
get('[data-excel]').onclick=()=>{
 const summary=[['品名','注文件数','合計数量','税別金額（円）']];
 for(const item of items){
   const orders=subset(1).filter(r=>r.item===item);
   summary.push([item,orders.length,orders.reduce((s,r)=>s+r.qty,0),sum(orders)]);
 }
 summary.push(['合計',subset(1).length,'',sum(subset(1))]);
 const audit=[['注文番号','取引先','状態','判定・対応','注文原文'],...rows.map(r=>[r.id,r.name,labels[r.state],r.action,r.body])];
 const sheets={'受注台帳':ledger(),'商品別集計':summary,'処理履歴':audit};
 const ns='http://schemas.openxmlformats.org/',main=ns+'spreadsheetml/2006/main',rel=ns+'officeDocument/2006/relationships';
 const mime='application/vnd.openxmlformats-officedocument.spreadsheetml.';
 const relations=body=>'<Relationships xmlns="'+ns+'package/2006/relationships">'+body+'</Relationships>';
 const files={'_rels/.rels':relations('<Relationship Id="rId1" Type="'+rel+'/officeDocument" Target="xl/workbook.xml"/>')};
 let refs='',links='',types='';
 Object.entries(sheets).forEach(([name,data],i)=>{
   const id=i+1,path='worksheets/sheet'+id+'.xml';
   refs+='<sheet name="'+name+'" sheetId="'+id+'" r:id="rId'+id+'"/>';
   links+='<Relationship Id="rId'+id+'" Type="'+rel+'/worksheet" Target="'+path+'"/>';
   types+='<Override PartName="/xl/'+path+'" ContentType="'+mime+'worksheet+xml"/>';
   const cells=data.map((row,j)=>'<row r="'+(j+1)+'">'+row.map(v=>typeof v==='number'?'<c><v>'+v+'</v></c>':'<c t="inlineStr"><is><t>'+esc(v).replace(/[\x00-\x1f]/g,'')+'</t></is></c>').join('')+'</row>').join('');
   const columns=data[0].map((_,k)=>'<col min="'+(k+1)+'" max="'+(k+1)+'" width="'+(i===2&&k>=3?56:23)+'" customWidth="1"/>').join('');
   files['xl/'+path]='<worksheet xmlns="'+main+'"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>'+columns+'</cols><sheetData>'+cells+'</sheetData><autoFilter ref="A1:'+String.fromCharCode(64+data[0].length)+data.length+'"/></worksheet>';
 });
 files['xl/workbook.xml']='<workbook xmlns="'+main+'" xmlns:r="'+rel+'"><sheets>'+refs+'</sheets></workbook>';
 files['xl/_rels/workbook.xml.rels']=relations(links);
 files['[Content_Types].xml']='<Types xmlns="'+ns+'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/xl/workbook.xml" ContentType="'+mime+'sheet.main+xml"/>'+types+'</Types>';
 download('GuideTech-orders.xlsx',zip(files));
};
