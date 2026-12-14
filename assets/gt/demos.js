(() => {
 const root = document.querySelector('.gt-demo');
 const el = selector => root.querySelector(selector);
 const save = el('[data-save]');
 function download(name,blob){
   const a=document.createElement('a');
   a.href=URL.createObjectURL(blob);
   a.download=name;
   a.click();
   setTimeout(()=>URL.revokeObjectURL(a.href),30000);
 }

 // OOXML package, stored ZIP entries (no external scripts or network).
 function zip(files){
   const parts=[], directory=[];
   const le=(n,size=4)=>Uint8Array.from({length:size},(_,i)=>n>>>(8*i));
   const u16=n=>le(n,2);
   const bytes=s=>new TextEncoder().encode(s);
   let offset=0;
   for(const [path,content] of Object.entries(files)){
     const name=bytes(path), data=bytes(content);
     let crc=-1;
     for(const byte of data){
       crc ^= byte;
       for(let i=0;i<8;i++) crc=(crc>>>1)^((crc&1)?0xedb88320:0);
     }
     const info=[u16(20),u16(0),u16(0),u16(0),u16(33),le(~crc),le(data.length),le(data.length),u16(name.length),u16(0)];
     parts.push(le(0x04034b50),...info,name,data);
     directory.push(le(0x02014b50),u16(20),...info,u16(0),u16(0),u16(0),le(0),le(offset),name);
     offset+=30+name.length+data.length;
   }
   const count=Object.keys(files).length;
   return new Blob([...parts,...directory,le(0x06054b50),le(0),u16(count),u16(count),le(directory.reduce((s,b)=>s+b.length,0)),le(offset),u16(0)],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
 }
 function excel(values){
   const rows=[['請求書（見本）'],...['取引先','品目','数量','税抜単価（円）','小計（円）','消費税（10%）','合計（円）'].map((label,i)=>[label,values[i]])];
   const escape=s=>s.replace(/[\x00-\x08\x0B-\x1F]/g,'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
   const cells=rows.map((r,i)=>'<row r="'+(i+1)+'">'+r.map(v=>typeof v==='number'?'<c><v>'+v+'</v></c>':'<c t="inlineStr"><is><t>'+escape(v)+'</t></is></c>').join('')+'</row>').join('');
   const ns='http://schemas.openxmlformats.org/';
   const main=ns+'spreadsheetml/2006/main', rel=ns+'officeDocument/2006/relationships';
   const relationships=(type,target)=>`<Relationships xmlns="${ns}package/2006/relationships"><Relationship Id="rId1" Type="${rel}/${type}" Target="${target}"/></Relationships>`;
   const mime='application/vnd.openxmlformats-officedocument.spreadsheetml.';
   return zip({
     '[Content_Types].xml':`<Types xmlns="${ns}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/xl/workbook.xml" ContentType="${mime}sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="${mime}worksheet+xml"/></Types>`,
     '_rels/.rels':relationships('officeDocument','xl/workbook.xml'),
     'xl/workbook.xml':`<workbook xmlns="${main}" xmlns:r="${rel}"><sheets><sheet name="請求書" sheetId="1" r:id="rId1"/></sheets></workbook>`,
     'xl/_rels/workbook.xml.rels':relationships('worksheet','worksheets/sheet1.xml'),
     'xl/worksheets/sheet1.xml':`<worksheet xmlns="${main}"><cols><col min="1" max="1" width="24" customWidth="1"/><col min="2" max="2" width="48" customWidth="1"/></cols><sheetData>${cells}</sheetData></worksheet>`
   });
 }
 if(root.dataset.demo==='invoice'){
   const fields=Array.from(root.querySelectorAll('input'));
   const print=el('[data-print]');
   function update(){
     const [customer,item,q,u]=fields.map(f=>f.value.trim());
     const valid=fields.every(f=>f.validity.valid && f.value.trim());
     el('.gd-error').textContent=valid?'':'取引先・品目、数量（1～9,999）、単価（0～99,999,999円）を確認してください。';
     save.disabled=print.disabled=!valid;
     const total=q*u, tax=Math.floor(total/10);
     const values=[customer,item,+q,+u,total,tax,total+tax];
     values.forEach((v,i)=>{
       el('[data-box="'+i+'"]').textContent=valid?(i<3?v:'¥'+v.toLocaleString('ja-JP')):'—';
     });
     return values;
   }
   root.addEventListener('input',update);
   update();
   print.onclick=()=>window.print();
   save.onclick=()=>download('invoice-sample.xlsx',excel(update()));
 }

 // Quoted fields can contain commas, escaped quotes and line breaks.
 function parse(text){
   const rows=[];
   let row=[],value='',quoted=false,closed=false;
   if(text.length>1000000) throw Error('入力は100万文字までです。');
   for(let i=0;i<=text.length;i++){
     const c=text[i];
     if(quoted){
       if(c==='"'){
         if(text[i+1]==='"'){value+='"'; i++;}
         else {quoted=false;closed=true;}
       } else value+=c;
     } else if(c===',' || c==='\n' || c==='\r' || i===text.length){
       row.push(value.trim()); value=''; closed=false;
       if(row.length>512) throw Error('512列以内でお試しください。');
       if(c!==','){
         if(row.some(Boolean)) rows.push(row);
         if(rows.length>10000) throw Error('1万行以内でお試しください。');
         row=[];
         if(c==='\r' && text[i+1]==='\n') i++;
       }
     } else if(c==='"' && !closed && !value.trim()) quoted=true;
     else if(c==='"' || (closed && c.trim())) throw Error('引用符の位置を確認してください。');
     else value+=c;
   }
   if(quoted) throw Error('閉じていない引用符があります。');
   if(!rows.length) throw Error('見出しとデータを入力してください。');
   if(rows.some(r=>r.length!==rows[0].length)) throw Error('各行と見出しの列数をそろえてください。');
   return rows;
 }
 if(root.dataset.demo==='csv'){
   const [source,target]=root.querySelectorAll('textarea');
   const file=el('input'),status=el('.gd-status');
   const fail=message=>{target.value='';save.disabled=true;status.textContent=message;};
   function update(){
     try{
       const [header,...rows]=parse(source.value);
       const seen=new Set();
       const unique=rows.filter(r=>{
         const key=JSON.stringify(r);
         if(seen.has(key)) return false;
         seen.add(key);
         return true;
       });
       target.value=[header,...unique].map(r=>r.map(v=>{
         const safe=/^[=+@＝＋－＠\-]/.test(v)?"'"+v:v;
         return /[",\r\n]/.test(safe)?'"'+safe.replaceAll('"','""')+'"':safe;
       }).join(',')).join('\n');
       status.textContent='データ '+rows.length+'件 → '+unique.length+'件（重複 '+(rows.length-unique.length)+'件を削除）';
       save.disabled=false;
     }catch(e){fail(e.message);}
   }
   source.oninput=update;
   file.onchange=async()=>{
     const f=file.files[0];
     if(!f) return;
     if(f.size>1000000) return fail('1MB以内のファイルを選択してください。');
     try{
       source.value=new TextDecoder('utf-8',{fatal:true}).decode(await f.arrayBuffer());
       update();
     }catch{fail('UTF-8のCSVを選択してください。');}
   };
   save.onclick=()=>download('clean.csv',new Blob(['\uFEFF',target.value.replaceAll('\n','\r\n')],{type:'text/csv;charset=utf-8'}));
   update();
 }
 if(root.dataset.demo==='workflow'){
   const rules=[
     [/自動化|転記|開発|効率化|導入/, '開発相談','自動化したい作業と、毎月のおおよその処理件数をお知らせください。','開発担当'],
     [/注文|配送|納期|キャンセル/, '注文・配送','ご注文内容と対応状況を確認します。注文番号をお知らせください。','受注担当'],
     [/ログイン|エラー|パスワード|不具合/, '操作サポート','ご利用の端末と表示されたエラーを教えてください。パスワードは不要です。','サポート担当'],
     [/請求書|振込|領収書|支払/, '請求・支払い','対象のお取引を確認します。請求番号または取引日をお知らせください。','経理担当']
   ];
   const run=el('[data-run]'),select=el('select'),input=el('textarea'),steps=Array.from(root.querySelectorAll('li'));
   let timer;
   function reset(){
     clearTimeout(timer);
     run.disabled=!input.value.trim();
     steps.forEach(li=>{li.classList.remove('ready');li.lastElementChild.textContent='待機中';});
   }
   input.oninput=reset;
   el('[data-reset]').onclick=select.onchange=()=>{input.value=select.value;reset();};
   select.onchange();
   run.onclick=()=>{
     reset();
     if(run.disabled) return;
     run.disabled=true;
     const msg=input.value.trim();
     const hits=rules.filter(([pattern])=>pattern.test(msg));
     if(hits[0]===rules[0] && !/支払|振込|領収書/.test(msg) && hits.includes(rules[3])) hits.pop();
     const priority=/至急|急ぎ|緊急|本日中/.test(msg)?'優先':'通常';
     const single=hits.length===1;
     const kind=hits.map(r=>r[1]).join(' ＋ ')||'分類できません';
     const reply=single?hits[0][2]:'文案の作成を保留。'+(hits.length?'複数の用件があります。':'担当者が内容を確認します。');
     const team=single?hits[0][3]+'に返信前の確認を依頼':'受付担当が内容を確認して振り分け';
     const flow=[msg,kind,'受付番号 DEMO-001 ／ '+priority,reply,team];
     function advance(i){
       steps[i].classList.add('ready');
       steps[i].lastElementChild.textContent=flow[i];
       if(i+1<steps.length) timer=setTimeout(()=>advance(i+1),matchMedia('(prefers-reduced-motion: reduce)').matches?0:420);
       else run.disabled=false;
     }
     advance(0);
   };
 }
})();
