(() => {
  const key = 'gt-calculation-v1';
  const track = name => {
    try {
      if (localStorage.getItem('gt-consent') === 'granted') window.gtag?.('event', name);
    } catch {}
  };
  const message = document.querySelector('#message');
  if (message && location.hash === '#calculation') {
    try {
      const value = sessionStorage.getItem(key);
      sessionStorage.removeItem(key);
      if (value) message.value = (message.value + '\n' + value).trim();
    } catch {}
    return;
  }
  if (document.querySelector('#gtc-pricing')) track('pricing_view');
  const panel = document.querySelector('#gtc-roi, #gtc-estimate');
  if (!panel) return;
  const result = panel.querySelector('.gtc-result');
  const actions = panel.querySelector('[data-actions]');
  let summary = '';
  panel.querySelector('[data-transfer]').onclick = () => {
    if (!summary) return;
    try {
      sessionStorage.setItem(key, summary);
      location.assign('/contact#calculation');
    } catch {
      panel.querySelector('[data-warning]').textContent = '一時保存が使えません。試算結果をコピーして、お問い合わせ欄に貼り付けてください。';
    }
  };

  const n = x => x.toLocaleString('ja-JP',{maximumFractionDigits:2});
  const yen = x => Math.round(x).toLocaleString('ja-JP')+'円';
  const row = (label,value) => '<div class="gtc-line"><span>'+label+'</span><b>'+value+'</b></div>';
  const meter = percent => '<div class="gtc-meter" aria-hidden="true"><span style="width:'+percent+'%"></span></div>';
  if (actions) {
    const form = panel.querySelector('form');
    function update() {
      const invalid = Array.from(form.querySelectorAll('input')).find(e=>!e.validity.valid);
      actions.hidden = !!invalid;
      summary = '';
      if (invalid) {
        result.textContent = invalid.parentElement.parentElement.firstChild.textContent+'は0〜'+n(+invalid.max)+'の整数で入力してください。';
        return;
      }
      const {minutes,people,days,rate,percent,initial,running} = Object.fromEntries(
        Array.from(new FormData(form),([k,v])=>[k,Number(v)]));
      const hours = minutes*people*days/60;
      const saved = hours*percent/100;
      const gross = minutes*people*days*percent*rate/6000;
      const net = gross-running;
      const cost = initial+running*12;
      const roi = cost ? n((12*gross-cost)/cost*100)+'％' : '費用ゼロのため算出不可';
      const payback = !initial ? '初期費用なし' : net <= 0 ? '回収できません' : initial/net<0.01 ? '0.01か月未満' : '約'+n(initial/net)+'か月';
      const remaining = hours-saved;
      result.innerHTML = '<span>月間削減時間</span><strong>'+n(saved)+'時間</strong>'+
        row('導入前／月',n(hours)+'時間')+meter(hours?100:0)+row('導入後／月',n(remaining)+'時間')+meter(hours?100-percent:0)+
        row('年間削減時間',n(saved*12)+'時間')+row('月間削減相当額',yen(gross))+row('年間削減相当額',yen(12*gross))+
        row('運用費控除後／月',yen(net))+row('投資回収期間',payback)+row('初年度ROI',roi);
      summary = ['【自動化の試算】',minutes+'分／人・日 × '+people+'人 × '+days+'日／月、時間単価'+yen(rate)+'、自動化率'+percent+'％',
        '初期費用'+yen(initial)+'、月額運用費'+yen(running),'月間削減時間 '+n(saved)+'時間、年間削減相当額 '+yen(12*gross),
        '運用費控除後 '+yen(net)+'／月、回収期間 '+payback+'、初年度ROI '+roi].join('\n');
    }
    form.onsubmit = e=>e.preventDefault();
    form.oninput = update;
    form.onreset = () => setTimeout(update);
    let tracked = false;
    form.onchange = () => {
      if (summary && !tracked) { track('roi_complete'); tracked = true; }
    };
    update();
    return;
  }

  const terms = JSON.parse(panel.dataset.terms);
  const steps = Array.from(panel.querySelectorAll(':scope > fieldset, .gtc-requirements, .gtc-output'));
  const [back,next] = panel.querySelectorAll('.gtc-nav button');
  const alert = panel.querySelector('[role=alert]');
  const marker = panel.querySelector('.gtc-step');
  const values = name => Array.from(panel.querySelectorAll('input[name="'+name+'"]:checked'),e=>e.value);
  let index = 0, started = false;
  panel.onchange = e => {
    if (!started) {track('estimate_start'); started = true;}
    const field = e.target;
    if (field.name === 'features' && field.checked) {
      for (const box of panel.querySelectorAll('[name=features]')) {
        if ((field.value==='none') !== (box.value==='none')) box.checked = false;
      }
    }
    alert.textContent = '';
  };
  function calculate() {
    const [name,base,min,max] = terms.projects[values('project')[0]];
    const [group,fee,days] = terms.groups[values('team')[0]];
    const time = Number(values('time')[0]);
    const features = values('features').filter(x=>x!=='none').map(x=>terms.features[x]);
    const tools = values('tools').map(x=>terms.tools[x]).join('、');
    const extras = features.map(x=>x[0]).join('、') || '追加なし・未定';
    const extraDays = days + features.reduce((s,x)=>s+x[2],0);
    const extraFee = fee + features.reduce((s,x)=>s+x[1],0);
    const price = Math.ceil((base+extraFee)*(time===1 ? terms.urgentFactor : 1));
    const range = price+'〜'+Math.ceil(price*terms.markup)+'万円';
    const duration = (min+extraDays)+'〜'+(max+extraDays)+'日';
    const warning = (time===1 && max+extraDays>terms.urgentDays) || (time===2 && max+extraDays>90);
    result.innerHTML = '<span>概算費用</span><strong>'+range+'</strong>'+row('開発期間の目安',duration)+
      row('開発内容',name)+row('利用ツール',tools)+row('追加機能',extras)+row('利用人数',group)+row('希望納期',terms.times[time])+
      '<small>基本'+base+'万円 ＋ 機能・人数による加算'+extraFee+'万円'+(time===1?'、短納期係数 × '+terms.urgentFactor:'')+'。下限を万円単位で切り上げ、その'+terms.markup+'倍を切り上げた額が上限です。ツールの種類は試算額に含めず、個別に確認します。</small>'+
      (warning?'<strong class="gtc-limit">ご希望の納期を超える場合があります。</strong>':'');
    summary = ['【概算見積もりの相談】',name,tools,extras,group,terms.times[time],range+'、'+duration+'（概算）'].join('\n');
    track('estimate_complete');
  }
  function render() {
    alert.textContent = '';
    steps.forEach((step,i)=>step.hidden = i!==index);
    back.hidden = index===0;
    next.hidden = index===4;
    next.textContent = index===3 ? '概算を見る　→' : '次へ　→';
    marker.textContent = index===4 ? '05 / 05　試算結果' : '0'+(index+1)+' / 05';
    panel.querySelector('.gtc-meter span').style.width = (index+1)*20+'%';
    if (index===4) calculate();
  }
  next.onclick = () => {
    const missing = Array.from(steps[index].querySelectorAll('input')).find(i=>!values(i.name).length);
    if (missing) {
      alert.textContent = '各質問で選択肢を一つ以上お選びください。';
      missing.focus(); return;
    }
    index++; render(); marker.focus();
  };
  back.onclick = () => { index--; render(); marker.focus(); };
  render();
})();
