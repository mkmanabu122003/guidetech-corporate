(()=>{
 const $=id=>document.getElementById(id);
 const machine=document.querySelector('.machine');
 const stages=['注文メールとPDFを受信','AIで注文番号・品名・数量を抽出','Excelに登録','Slackに確認依頼を通知'];
 let step=0, timer;
 function display(){
   const phase=step%4;
   $('runevent').textContent=step===20?'照合完了・要確認3件':(Math.floor(step/4)+1)+' / 5 組　'+stages[phase];
   $('runcount').textContent=Math.floor(step/4)*24+' / 120 件';
   $('flowmeter').value=step;
   machine.querySelectorAll('.station').forEach((node,i)=>node.classList.toggle('lit',step<20&&Math.max(0,i-1)===phase));
 }
 function play(active){
   clearInterval(timer);timer=null;
   machine.classList.toggle('stopped',!active);
   $('pauseflow').textContent=active?'Ⅱ　停止':'▷　再生';
   if(active) timer=setInterval(()=>{step=(step+1)%21;display()},1250);
 }
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 if(reduced.matches) step=20;
 display();play(!reduced.matches);
 reduced.onchange=()=>play(!reduced.matches);
 $('pauseflow').onclick=()=>play(!timer);

 const examples=[$('routine').value,'PDFの請求書を読み、金額と支払期日をスプレッドシートに転記したい。','問い合わせメールを分類して返信案を作り、Slackで担当に通知したい。','複数のCSVの重複を削除し、Excelで月別に売上を集計したい。','録音から議事録を作成し、Notionにタスクを登録したい。'];
 const plans=JSON.parse($('plans').textContent);
 const recipes=[
   [/議事録|録音|会議|文字起こし/,'議事録の作成',3,'会議の音声を文字に起こす','決定事項・担当者・期限を要約','参加者が内容を確認してから公開'],
   [/問い合わせ|問合せ|返信|問合わ|問合わせ|質問/,'問い合わせ対応',3,'問い合わせを受け付ける','用件を分類し、回答案を下書き','担当者が確認してから返信'],
   [/請求|領収|振込|経費/,'請求書の処理',3,'帳票を取り込む','取引先・金額・支払期日を抽出','重複や金額の不一致を経理が確認'],
   [/受注|注文|発注|出荷/,'受注の登録',3,'注文情報を受け取る','注文番号・品名・数量を抽出','重複を除き、数量漏れは担当者が確認'],
   [/集計|統合|売上|csv|重複/i,'データ集計',0,'ファイルを読み込む','表記を揃え、重複候補を分離','合計値と除外した行を担当者が確認'],
   [/連携|転記|登録|通知|入力|メール|excel|シート/i,'ツール間の転記',1,'元のデータを受け取る','必要な列を抽出して転記形式に変換','入力漏れを検出し、担当者に確認を依頼']
 ];
 const result=$('planresult'), form=$('planform');
 function diagnose(sample=false){
   const text=$('routine').value.trim();
   const recipe=recipes.find(r=>r[0].test(text));
   if(!recipe){
     result.textContent='この簡易診断では業務を特定できませんでした。受注、請求書、問い合わせ、集計、議事録、転記などの作業名を加えるか、例文を選んでください。';
     return;
   }
   const [,title,index,start,process,check]=recipe;
   const dest=/notion/i.test(text)?'Notion':/スプレッド|シート/.test(text)?'Google Sheets':/excel|エクセル/i.test(text)?'Excel':'';
   const notify=/slack/i.test(text)?'Slack':/line/i.test(text)?'LINE WORKS':'';
   const flow=[(/メール|gmail/i.test(text)?'メールで':'')+start,process,check];
   if(dest)flow.push(dest+' に結果を記録');
   if(notify)flow.push(notify+' で担当者に通知');
   const [model,cost,from,to]=plans[index===0&&(notify||dest==='Notion')?1:index];
   const [count,time,rate,percent]=['amount','minutes','rate','saving'].map(id=>$(id).valueAsNumber);
   const hours=count*time*percent/6000;
   const n=v=>v.toLocaleString('ja-JP',{maximumFractionDigits:2});
   const metrics=[['月の削減時間',hours<.01?'0.01時間未満':n(hours)+'時間'],['月の人件費換算',n(hours*rate)+'円'],['開発費の目安',cost+'万円〜'],['開発期間',from+'〜'+to+'日'],['最短の回収目安',n(Math.ceil(cost*100000/(hours*rate))/10)+'か月']];
   result.innerHTML='<h3>'+(sample?'診断例　':'')+title+'</h3><ol>'+flow.map(s=>'<li>'+s+'</li>').join('')+'</ol><div class="numbers">'+metrics.map(([k,v])=>'<div><small>'+k+'</small><b>'+v+'</b></div>').join('')+'</div><small>「'+model+'」の仮料金を使用。月の件数 × 作業時間 × 削減想定で試算し、開発費の下限を月の人件費換算額で割っています。運用費・税は含まず、効果を保証するものではありません。</small>';
   if(sample)return;
   const transfer=document.createElement('button');
   transfer.textContent='この内容で開発を相談する　→';
   transfer.className='planbtn';
   transfer.onclick=()=>{
     try{
       sessionStorage.setItem('gt-calculation-v1',['【業務自動化の簡易診断】',text,flow.join(' → '),'月'+count+'件、1件'+time+'分、時給換算'+rate+'円、削減想定'+percent+'%',...metrics.map(pair=>pair.join(' '))].join('\n'));
       location.assign('/contact?topic=automation#calculation');
     } catch {transfer.textContent='一時保存ができません。結果をコピーしてください。'}
   };
   result.append(transfer);
 }
 form.oninput=()=>{result.textContent='入力後に試算ボタンを押すと、ここに処理の流れと費用が表示されます。'};
 form.querySelectorAll('.presets button').forEach((b,i)=>b.onclick=()=>{
   $('routine').value=examples[i];form.oninput();
   if(form.checkValidity())diagnose(true);
 });
 form.onsubmit=e=>{e.preventDefault();diagnose();result.focus()};
 diagnose(true);
})();
