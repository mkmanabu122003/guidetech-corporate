/* Loaded on document and commerce walkthroughs; all counts come from the running app. */
window.fastbatch=function(host,lab,lang,key){
 const t=(ja,en,es)=>({ja,en,es})[lang];
 const docs=key==='docs', result=lab.quick();
 const {total,matched,held,counts,example}=result;
 const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
 const pct=v=>total?100*v/total:0;
 const largest=Math.max(1,...counts.map(([label,n])=>n));
 const prompt=docs?t('差額がある原本を見る','Inspect a mismatch','Revisar la diferencia'):t('同額の入金を見分ける','Compare payments','Comparar pagos');
 const label=t('要確認','To review','Por revisar');
 const sample=t('架空データでの照合結果','Sample data · check complete','Conciliación con datos ficticios');
 const totalTitle=docs?t('書類総数','Documents','Documentos'):t('注文総数','Orders','Pedidos');
 const title=t('確認する理由','Why these need review','Motivos de revisión');
 const caseText=example?(docs?t(
  '原本 '+example.source+' ／ 発注 '+example.order+'。承認は保留です。',
  'Original '+example.source+' vs order '+example.order+'. Approval on hold.',
  'Original '+example.source+' frente a pedido '+example.order+'. Aprobación en espera.'
 ):t(
  example.amount+'の入金候補が'+example.options+'件。注文番号で照合します。',
  example.options+' payments of '+example.amount+'. Match the order ID before linking.',
  example.options+' pagos de '+example.amount+'. Comprueba el pedido antes de asociar el pago.'
 )):'';
 const limits=docs?t(
  '一致した書類も承認前です。読み取りミスを含む練習用データで、1件につき最初の問題を表示します。',
  'Matched documents still need approval. Includes a simulated reading error. Only the first issue per document is counted.',
  'Los documentos coincidentes aún requieren aprobación. Se simula un error de lectura. Solo se cuenta la primera incidencia por documento.'
 ):t(
  '1件につき最初の問題を表示します。入金を確認しても、未発送なら確認対象に残ります。',
  'Only the first issue per order is counted. After matching payment, an overdue shipment still needs review.',
  'Solo se cuenta la primera incidencia por pedido. Tras conciliar el pago, se sigue revisando el envío atrasado.'
 );
 host.classList.add('fastbatch');
 host.innerHTML=`<div class="fbpanel">
 <div class="fbline"><span class="fbcheck" aria-hidden="true">✓</span>${sample}</div>
 <div class="fbbody">
 <div class="fbimpact">
  <div class="fbpair" role="status">
   <div>${totalTitle}<strong>${total}</strong></div>
   <svg width="40" height="28" viewBox="0 0 40 28" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M0 14h37M25 2l12 12-12 12"/></svg>
   <div>${label}<strong>${held}</strong></div>
  </div>
  <div class="fbmeter" aria-hidden="true"><i style="width:${pct(matched)}%"></i></div>
  <div class="fbkey"><div>${t('照合一致','Matched','Coinciden')} <b>${matched}</b></div><div>${label} <b>${held}</b></div></div>
 </div>
 <div class="fbcounts"><b>${title}</b>
 ${counts.map(([label,n],i)=>`<div><span>${escape(label)}</span><span aria-hidden="true"><i style="width:${100*n/largest}%;animation-delay:${i*55}ms"></i></span><b>${n}</b></div>`).join('')}
 </div></div>
 <div class="fbcase"><div>${example?'<b>'+escape(example.id)+'</b> '+escape(caseText):''}</div>
 <a href="#free">${example?prompt:t('一覧を見る','View results','Ver resultados')} <span aria-hidden="true">→</span></a></div>
 <div class="fbnote">${limits}</div></div>`;
 host.querySelector('.fbcase a').addEventListener('click',()=>result.open());
 window.track?.('demo_start');window.track?.('demo_complete');return result;
};
