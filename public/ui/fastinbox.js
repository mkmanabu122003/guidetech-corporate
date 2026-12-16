(()=>{
'use strict';
const cases=[
 ['配送遅延|Delayed parcel|Retraso','商品がまだ届いていません。来週から海外に行くので、今週中に届かない場合はキャンセルしたいです。|My parcel has not arrived. I leave next week and want to cancel if it does not arrive this week.|Mi paquete no ha llegado. Viajo la próxima semana y quiero cancelar si no llega esta semana.'],
 ['返品希望|Return|Devolución','商品が破損しています。返品をお願いできますか？|The item arrived broken. Can I return it?|Ha llegado roto. Quiero devolver el producto.'],
 ['返金依頼|Refund|Reembolso','二重請求の返金をお願いします。GT-6108|Please refund the duplicate charge. GT-6108|Necesito un reembolso por un cobro duplicado. GT-6108'],
 ['予約変更|Reschedule|Cambio de fecha','予約の日程を変更したいです。|Can I reschedule my booking?|Quiero cambiar la fecha de la reserva.'],
 ['請求書の再発行|Invoice copy|Copia de factura','請求書を再発行してもらえますか？|Please reissue the invoice.|Necesito una copia de la factura.'],
 ['取消し不要|Keep order|Mantener pedido','キャンセルしないでください。|Do not cancel this booking.|No quiero cancelar la reserva.']
];
window.fastinbox=(host,lab,lang)=>{
 const l=['ja','en','es'].indexOf(lang),t=s=>s.split('|')[l];
 const el=q=>host.querySelector(q);
 host.classList.add('fastinbox');
 const icon=d=>'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>';
 const mail=icon('M3 5h18v14H3z M3 6l9 7 9-7');
 const branch=icon('M6 3v11c0 4 3 6 7 6h7m-4-4 4 4-4 4M6 5c0 4 3 5 7 5h7m-4-4 4 4-4 4');
 const lock=icon('M5 10h14v11H5z M8 10V7a4 4 0 018 0v3m-4 4v3');
 host.innerHTML='<div class="fi-shell"><div class="fi-compose"><div class="fi-title">'+mail+'<label for="fi-message">'+t('問い合わせを入力して試す|Try a sample enquiry|Prueba una consulta')+'</label></div>'+
 '<div id="fi-help">'+t('例文を選ぶか、架空の短文を入力。実際のメールや個人情報は入力しないでください。|Choose an example or type a fictional enquiry. Keep real messages and personal details out.|Elige un ejemplo o escribe un mensaje ficticio. No introduzcas consultas reales ni datos personales.')+'</div>'+
 '<div class="fi-samples">'+cases.map(([label],i)=>'<button type="button" aria-pressed="false" data-fi-example="'+i+'">'+t(label)+'</button>').join('')+'</div>'+
 '<textarea rows="4" id="fi-message" maxlength="300" spellcheck="false" autocomplete="off" aria-describedby="fi-help fi-count"></textarea>'+
 '<div class="fi-cta"><button type="button" class="doit">'+t('問い合わせを分類する|Classify enquiry|Clasificar consulta')+' <span aria-hidden="true">→</span></button><span id="fi-count"></span></div>'+
 '<div class="fi-error" role="alert"></div><div class="fi-foot">'+lock+'<span>'+t('端末内で処理。入力内容は保存・送信しません。1日30回まで。利用日と回数のみ端末に記録します。|Runs on this device. Text is neither stored nor sent. Up to 30 checks per day. Only date and usage count are saved locally.|Se procesa en el dispositivo. El texto no se guarda ni se envía. Hasta 30 pruebas diarias. Solo se registran localmente la fecha y el contador.')+'</span></div></div>'+
 '<div class="fi-review"><div class="fi-title">'+branch+t('対応の準備|Suggested handoff|Propuesta de atención')+'</div><div class="fi-output" role="status" aria-live="polite" aria-atomic="true"></div>'+
 '<a href="#free">'+t('受信箱で承認の流れを試す|Try approval in the sample inbox|Probar la aprobación en la bandeja')+' →</a></div></div>';
 const input=el('#fi-message'),output=el('.fi-output'),error=el('.fi-error'),buttons=host.querySelectorAll('[data-fi-example]');
 const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
 function changed(){
  el('#fi-count').textContent=input.value.length+' / 300';
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(input.value===t(cases[i][1]))));
  error.textContent='';input.removeAttribute('aria-invalid');
  output.textContent=t('「問い合わせを分類する」で新しい文を確認できます。|Select “Classify enquiry” to check the new text.|Pulsa «Clasificar consulta» para analizar el nuevo texto.');
 }
 function classify(preview=false){
  const x=lab.quick(input.value,preview);error.textContent=x.error||'';
  if(x.error){input.setAttribute('aria-invalid','true');output.textContent='';input.focus();return}
  input.removeAttribute('aria-invalid');
  if(!preview){window.track?.('demo_start'); window.track?.('demo_complete')}
  const key=esc(x.rule),label=esc(x.model);
  const compare=x.different?t('判定が異なるため保留。原文を確認してください。|Different predictions. Pause and check the original.|Hay discrepancias. Revisa el mensaje antes de actuar.'):t('判定は参考です。対応前に人が確認します。|Predictions only. Review before acting.|Resultado orientativo. Revisa antes de actuar.');
  const line=(caption,value)=>'<div class="fi-line"><span>'+t(caption)+'</span><strong>'+esc(value)+'</strong></div>';
  output.innerHTML='<div class="fi-status">'+(preview?t('例文の判定結果|Example result|Resultado de ejemplo'):t('✓ 分類しました|✓ Classification complete|✓ Clasificación completada'))+'</div><div class="fi-compare"><div><small>'+t('キーワード|Keyword rule|Regla')+'</small><strong>'+key+'</strong></div><div><small>'+t('機械学習|Local ML|Modelo local')+'</small><strong>'+label+'</strong></div></div>'+
   '<div class="fi-warn'+(x.different?' fi-hold':'')+'">'+compare+'</div>'+
   line('優先度|Priority|Prioridad',x.priority)+line('引き継ぎ先|Route to|Derivar a',x.route)+line('注文番号|Order ID|Pedido',x.ref)+line('確認事項|Check|Verificar',x.next)+
   '<div class="fi-draft"><small>'+t('返信案（定型文・未送信）|Draft · template only, unsent|Borrador · plantilla sin enviar')+'</small>'+esc(x.reply)+'</div>';
  if(!preview && (output.getBoundingClientRect().top>window.innerHeight-130 || output.getBoundingClientRect().top<70))el('.fi-review').scrollIntoView({block:'start',behavior:'instant'});
 }
 function pick(i,preview=false){input.value=t(cases[i][1]);changed();classify(preview)}
 buttons.forEach((b,i)=>b.onclick=()=>pick(i));
 el('.doit').onclick=()=>classify();
 input.oninput=changed;
 pick(5,true);
};
})();
