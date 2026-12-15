(()=>{
 const $=(q,r=document)=>r.querySelector(q);
 const lang=document.documentElement.lang, t=s=>s.split('|')[['ja','en','es'].indexOf(lang)];
 const root=$('.studio');
 if(root){
 const frame=$('iframe',root), vid=$('video',root), guide=$('.coach',root), buttons=[...root.querySelectorAll('[data-mode]')], full=$('.expand');
 let index=0, current='',locked=false,controller=null;
 function unlight(){
 frame.contentDocument?.querySelectorAll('.lit-step').forEach(e=>e.classList.remove('lit-step'))
 }
 function height(){
 if(frame.hidden)return;
 let a=frame.contentDocument?.querySelector('#app');
 if(a)frame.style.height=Math.ceil(Math.max(520,a.getBoundingClientRect().height+4))+'px';
 }
 async function load(){
 if(controller)return controller;
 controller=new Promise((resolve,reject)=>{
 frame.addEventListener('load',()=>{
 const w=frame.contentWindow;
 if(!w.lab){reject(new Error('App failed'));return}
 w.track=window.track;
 w.document.addEventListener('keydown',e=>{if(e.key==='Escape'&&root.classList.contains('expanded'))full.click()});
 new ResizeObserver(height).observe(w.document.querySelector('#app'));height();resolve(w.lab);
 },{once:true});
 frame.src=frame.dataset.src;
 });
 return controller
 }
 const key=document.body.dataset.outcome, host=$('#tryit');
 const path={docs:[0,2,4,5],travel:[2,3,4,6],inbox:[1,2,4,5],shop:[1,2,4,5],roi:[0,2,3,5]}[key];
 const start=$('#runbatch'), original=start?.parentNode.parentNode;
 async function fast(){
  if(start)start.disabled=true;
  try{
   const app=await load();
   if(start){window.fastbatch(host,app,lang,key);const again=document.createElement('button');again.type='button';again.className='againbatch';again.textContent=t('初期状態に戻す|Start over|Volver al inicio');again.onclick=()=>{host.classList.remove('fastbatch');host.replaceChildren(original);start.disabled=false;start.focus();app.reset();};host.append(again);host.tabIndex=-1;host.focus({preventScroll:true});host.scrollIntoView({block:'start'});}
   else window['fast'+key](host,app,lang)
  }catch(err){if(start)start.disabled=false; console.error(err)}
 }
 if(start)start.onclick=fast;
 else if(host)new IntersectionObserver(([e],o)=>{if(e.isIntersecting){o.disconnect();fast()}}).observe(host);
 async function go(i,restore=false){
 if(locked)return;locked=true;
 try{
 const lab=await load();unlight();index=i; const target=path[i];
 if(restore)await lab.reset();for(let j=restore?0:path[i-1]+1;j<target;j++)await lab.steps[j].run()
 const st=lab.steps[target];await st.run();height();
 $('.coach b').textContent=(i+1)+' / '+path.length;
 $('.coach span').textContent=st.text;
 $('.back').disabled=i===0;
 $('.next').textContent=i===path.length-1?t('自由に操作する|Explore freely|Explorar'):t('次へ →|Next →|Siguiente →');
 let el=frame.contentDocument.querySelector(st.selector);
 if(el){el.classList.add('lit-step');const w=frame.contentWindow;const rect=el.getBoundingClientRect();w.scrollTo({top:Math.max(0,w.scrollY+rect.top-Math.max(55,(w.innerHeight-rect.height)*.45)),behavior:'instant'});}
 if(i===path.length-1)window.track?.('demo_complete')
 }finally{locked=false}
 }
 async function mode(which){
 if(locked)return;
 current=which;buttons.forEach(x=>x.setAttribute('aria-pressed',x.dataset.mode===which));
 vid.pause();vid.hidden=which!=='quick';frame.hidden=which==='quick';guide.hidden=which!=='guide';$('.restart').hidden=which==='quick';
 if(which==='quick'){root.classList.remove('guiding');vid.currentTime=0;vid.play().catch(()=>{});return}
 root.classList.toggle('guiding',which==='guide');if(root.classList.contains('expanded'))root.scrollTop=0;else root.scrollIntoView({block:'start',behavior:'instant'}); const a=await load();unlight();height();window.track?.('demo_start');
 if(which==='guide')await go(0,true);
 else if(location.hash==='#model'){frame.contentDocument.querySelector('[data-op="nav:9"]')?.click();height();frame.contentWindow.scrollTo(0,0)}
 }
 buttons.forEach(x=>x.onclick=()=>mode(x.dataset.mode));
 $('.restart').onclick=async()=>{if(locked)return;if(current==='guide')await go(0,true);else (await load()).reset()};
 $('.next').onclick=async()=>{if(index===path.length-1)mode('free');else go(index+1)};
 $('.back').onclick=()=>{if(index>0)go(index-1,true)};
 $('.exit-tour').onclick=()=>mode('free');
 full.onclick=()=>{const on=root.classList.toggle('expanded');document.documentElement.style.overflow=on?'hidden':'';full.setAttribute('aria-pressed',on);full.textContent=on?t('縮小|Exit|Salir'):t('全画面|Full screen|Ampliar');root.scrollTop=0;setTimeout(height,60)};
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&root.classList.contains('expanded'))full.click()});
 vid.addEventListener('ended',()=>window.track?.('demo_complete'));
 function openHash(){let h=location.hash.slice(1);if(['guide','free','quick','model'].includes(h))mode(h==='model'?'free':h)}
 addEventListener('hashchange',openHash);
 document.addEventListener('click',e=>{let a=e.target.closest('a[href]');if(a&&a.pathname===location.pathname&&a.hash&&a.hash===location.hash)openHash()});
 if(['#guide','#free','#model'].includes(location.hash))openHash();
 else if(!matchMedia('(prefers-reduced-motion: reduce)').matches)new IntersectionObserver(([e],o)=>{if(e.isIntersecting){o.disconnect();if(!current)vid.play().catch(()=>{})}}).observe(vid);
 }
 const modal=$('#zoom');
 if(modal){
 document.querySelectorAll('.magnify').forEach(b=>b.onclick=()=>{let img=$('img',b);$('img',modal).src=img.currentSrc;$('img',modal).alt=img.alt;modal.showModal()});
 modal.onclick=e=>{if(e.target.tagName!=='IMG')modal.close()}
 }
 const heads=[...document.querySelectorAll('.story h2')], links=[...document.querySelectorAll('.readnav a')];
 if(heads.length){
 function progress(){let i=0;heads.forEach((e,k)=>{if(e.getBoundingClientRect().top<190)i=k});links.forEach((e,j)=>e.toggleAttribute('aria-current',j===i));$('.progressbar').style.width=Math.min(100,100*scrollY/Math.max(1,$('.story').getBoundingClientRect().bottom+scrollY-innerHeight))+'%'}
 addEventListener('scroll',progress,{passive:true});progress()
 }
 document.querySelectorAll('.clip').forEach(b=>b.onclick=async()=>{
 const s=b.nextElementSibling.innerText;
 try{await navigator.clipboard.writeText(s);b.textContent='✓'}
 catch{const r=new Range();r.selectNodeContents(b.nextElementSibling);getSelection().removeAllRanges();getSelection().addRange(r);b.textContent=t('選択済み|Selected|Seleccionado')}
 });
 for(let v of document.querySelectorAll('.auto-film')){
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)new IntersectionObserver(([e],o)=>{if(e.isIntersecting){v.play().catch(()=>{});o.disconnect()}}).observe(v)
 }
})();