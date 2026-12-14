(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const hero = document.querySelector('#heroVisual');
  const first = hero.querySelector('img');
  first.classList.add('current');
  const photos = [first];
  const controls = document.createElement('div');
  controls.className = 'gallery-controls';
  const labels = ['朝の灯台','夕暮れの街','星空の天文台'];
  const scenes = ['coast','city','stars'];
  for (let i = 1; i < labels.length; i++) {
    const photo = new Image();
    photo.alt = '';
    photo.fetchPriority = 'low';
    photo.src = '/assets/gt/' + scenes[i] + '.webp';
    photos.push(photo);
    hero.append(photo);
  }
  let index = 0, stopped = reduce.matches, visible = true, timer;
  function button(name, label, click) {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = name;
    el.setAttribute('aria-label',label);
    el.onclick = click;
    controls.append(el);
    return el;
  }
  function icon(path) {
    return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+path+'"/></svg>';
  }
  const tabs = labels.map((label,i) => button('slide',label+'の風景を表示',()=>show(i,true)));
  const play = button('playback','自動再生',()=>{ stopped = !stopped; schedule(); });
  button('switch','前の風景',()=>show(index-1,true)).innerHTML = icon('M20 12H4m7-7-7 7 7 7');
  button('switch','次の風景',()=>show(index+1,true)).innerHTML = icon('M4 12h16m-7-7 7 7-7 7');
  hero.append(controls);
  const caption = document.createElement('span');
  caption.className = 'scene-name';
  controls.prepend(caption);
  function schedule() {
    clearTimeout(timer);
    const paused = stopped || !visible || document.hidden;
    hero.classList.toggle('paused', paused);
    play.setAttribute('aria-label', stopped ? '風景の自動再生' : '風景を一時停止');
    play.innerHTML = icon(stopped ? 'M6 4l13 8-13 8Z' : 'M9 5v14m6-14v14');
    if (!paused) timer = setTimeout(()=>show(index+1),6000);
  }
  function show(next,manual=false) {
    if (manual) stopped = true;
    const step = next < index ? -1 : 1;
    next = (next + photos.length) % photos.length;
    for (let i = 0; i < photos.length && photos[next].complete && !photos[next].naturalWidth; i++) {
      next = (next + step + photos.length) % photos.length;
    }
    if (photos[next].naturalWidth || next === index) {
      photos.forEach((photo,i)=>{
        photo.classList.toggle('leaving',i===index && next!==index);
        photo.classList.toggle('current',i===next);
        tabs[i].setAttribute('aria-pressed',String(i===next));
      });
      index = next;
      caption.textContent = '0' + (index + 1) + '　' + labels[index];
    }
    schedule();
  }
  show(0);
  document.addEventListener('visibilitychange',schedule);
  reduce.addEventListener('change',()=>{stopped = reduce.matches; schedule();});
  if (!('IntersectionObserver' in window)) return;
  new IntersectionObserver(([entry])=>{
    visible = entry.isIntersecting;
    schedule();
  }).observe(hero);
  const reveal = new IntersectionObserver(entries=>{
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const el = entry.target;
      reveal.unobserve(el);
      if (reduce.matches || el.matches(':focus-within')) continue;
      el.classList.add('arriving');
      setTimeout(()=>el.classList.remove('arriving'),1000);
    }
  }, {threshold:0.04});
  document.querySelectorAll('.offer,.journal,.sequence li,.eyebrow-rule,.section-title,.about-media,.company-photo,.cta-box,.service-card,.strength-card,.work-card,.story-card,.news-item').forEach(el=>{
    const siblings = Array.from(el.parentElement.children);
    if (siblings.length>1 && siblings[0].className === el.className) {
      el.style.setProperty('--delay',Math.min(3,siblings.indexOf(el))*75+'ms');
    }
    reveal.observe(el);
  });
})();

const header = document.querySelector('.site-header');
function updateHeader() {
  header.classList.toggle('solid', window.scrollY > 35);
}
updateHeader();
window.addEventListener('scroll',updateHeader,{passive:true});
