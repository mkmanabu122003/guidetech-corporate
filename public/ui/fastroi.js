(() => {
  for (const root of document.querySelectorAll('.fastroi')) {
    const lang = root.dataset.lang;
    const t = (ja,en,es) => ({ja,en,es}[lang]);
    const num = new Intl.NumberFormat(t('ja-JP','en-GB','es-ES'),{maximumFractionDigits:2});
    const cash = new Intl.NumberFormat(t('ja-JP','en-GB','es-ES'),{style:'currency',currency:root.dataset.unit,minimumFractionDigits:0,maximumFractionDigits:lang==='ja'?0:2});
    const fields = [...root.querySelectorAll('input')];
    const metrics = [...root.querySelectorAll('dd')];
    const q = sel => root.querySelector(sel);
    const handoff = q('.fr-transfer');
    const problem = q('#fr-error');
    const slot = 'gt-fast-estimate';
    function update(){
      const valid=fields.every(f=>f.validity.valid);
      fields.forEach(f=>f.setAttribute('aria-invalid',!f.validity.valid));
      handoff.setAttribute('aria-disabled',!valid);
      problem.textContent=valid?'':t('件数は0〜1,000万の整数、時間は0〜1,440分、単価は0〜1,000万。小数は2桁までです。','Use whole cases (0–10 million), minutes (0–1,440) and cost (0–10 million). Up to two decimal places.','Usa casos enteros (0–10 millones), minutos (0–1440) y coste (0–10 millones). Hasta dos decimales.');
      const [count,old,next,rate]=fields.map(f=>f.valueAsNumber);
      const saved=count*(Math.round(old*100)-Math.round(next*100))/6000;
      const monthly=rate*saved;
      const hours=x=>num.format(x||0)+t(' 時間',' h',' h');
      const results=valid?[hours(saved),hours(saved*12),cash.format(monthly||0),cash.format(monthly*12||0)]:['—','—','—','—'];
      metrics.forEach((el,i)=>{el.textContent=results[i];el.classList.toggle('fr-long',results[i].length>10)});
      const share=count && old ? Math.max(0,100*(old-next)/old):0;
      q('.fr-track div').style.width=(valid?share:0)+'%';
      q('.fr-hours').textContent=!valid?'':saved<0?t('作業時間が増えます。','More work under these assumptions.','El tiempo de trabajo aumenta.'):t('月間の作業時間 ','Work per month ','Trabajo mensual ')+hours(count*old/60)+' → '+hours(count*next/60)+t('（削減率 ',' (reduction ',' (reducción ')+num.format(share)+t('%）','%)','%)');
      return valid;
    }
    root.addEventListener('input',update);
    q('.fr-reset').onclick=()=>{fields.forEach(f=>f.value=f.defaultValue);update()};
    handoff.addEventListener('click',e=>{
      if(!update()){e.preventDefault();fields.find(f=>!f.validity.valid)?.reportValidity();return}
      if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey){e.preventDefault();problem.textContent=t('同じタブでお試しください。','Use the same tab.','Usa la misma pestaña.');return}
      try{
        sessionStorage.setItem(slot,JSON.stringify({lang,at:Date.now(),job:+root.dataset.job,values:fields.map(f=>f.valueAsNumber)}));
        if(handoff.pathname===location.pathname){
          const frame=document.querySelector('.studio iframe');
          frame?.contentWindow.lab?.readQuick?.();
        }
      }catch{
        e.preventDefault();problem.textContent=t('ブラウザの一時保存が使えないため、詳細試算に手動で入力してください。','Tab storage unavailable. Enter the figures manually in the detailed calculator.','Almacenamiento no disponible. Introduce las cifras manualmente en el cálculo detallado.');
      }
    });
    window.addEventListener('pageshow',update);
    update();
  }
})();
