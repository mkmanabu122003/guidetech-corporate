const lang=document.documentElement.lang;
window.track=()=>{};
(()=>{
const id='G-3S3JEC00N4', key='gt-measure-v1', lang=document.documentElement.lang;
const [label,note,ok,no,privacy,path]=({
ja:['アクセス解析の設定','利用状況を改善するため、同意いただいた場合のみGoogle Analyticsで閲覧、デモ利用、相談の送信完了を計測します。','許可する','拒否する','詳細','/privacy/'],
en:['Analytics settings','With your permission, we use Google Analytics to measure page views, demo use and successful enquiries.','Accept','Decline','Privacy','/en/privacy/'],
es:['Preferencias de análisis','Con tu permiso, usamos Google Analytics para medir visitas, uso de demos y consultas enviadas.','Aceptar','Rechazar','Privacidad','/es/privacidad/']
})[lang];
let enabled=false,loaded=false;
const footer=document.querySelector('footer .legal');
if(!footer)return;
const settings=document.createElement('button');
settings.className='gt-settings';settings.textContent=label;
footer.append(settings);
const panel=document.createElement('aside');
panel.className='gt-consent-box';panel.setAttribute('aria-label',label);panel.hidden=true;
panel.innerHTML='<p>'+note+' <a href="'+path+'">'+privacy+'</a></p><div><button>'+no+'</button><button>'+ok+'</button></div>';
document.body.append(panel);
const [reject,accept]=panel.querySelectorAll('button');
settings.onclick=()=>{panel.hidden=false;reject.focus()};
function apply(allow){
 enabled=allow;
 window['ga-disable-'+id]=!allow;
 if(!allow){
  if(loaded)window.gtag('consent','update',{analytics_storage:'denied'});
  for(const item of document.cookie.split(';')){
   const name=item.trim().split('=')[0];
   if(name==='_ga'||name==='_ga_'+id.slice(2))for(const domain of ['',';domain=guidetech.jp'])document.cookie=name+'=;Max-Age=0;path=/'+domain;
  }
  return;
 }
 if(loaded){window.gtag('consent','update',{analytics_storage:'granted'});return}
 loaded=true;
 window.dataLayer=window.dataLayer||[];
 window.gtag=function(){window.dataLayer.push(arguments)};
 gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'granted'});
 gtag('js',new Date());
 gtag('config',id,{allow_google_signals:false,allow_ad_personalization_signals:false,page_location:location.origin+location.pathname,page_referrer:document.referrer?new URL(document.referrer).origin:'',cookie_expires:15552000});
 const tag=document.createElement('script');tag.async=true;tag.src='https://www.googletagmanager.com/gtag/js?id='+id;document.head.append(tag);
}
function save(allow){
 panel.hidden=true;
 try{localStorage.setItem(key,JSON.stringify({allow,until:Date.now()+15552000000}))}catch{}
 apply(allow);
}
reject.onclick=()=>save(false);accept.onclick=()=>save(true);
function sync(){
 let pref;
 try{pref=JSON.parse(localStorage.getItem(key))}catch{}
 const valid=pref?.until>Date.now();
 panel.hidden=valid||navigator.globalPrivacyControl===true;
 accept.disabled=navigator.globalPrivacyControl===true;
 apply(valid&&pref.allow===true&&!navigator.globalPrivacyControl);
}
addEventListener('storage',e=>{if(e.key===key)sync()});
sync();
window.track=event=>{
 if(!enabled||!['contact_click','contact_start','contact_validated','generate_lead','demo_start','demo_complete','roi_use','quote_change','language_switch','pricing_view'].includes(event))return;
 gtag('event',event,{site_language:lang,content_path:location.pathname});
};

const seen=new Set();
document.addEventListener('input',e=>{
 if(e.target.closest('.fastroi')&&!seen.has('roi')){seen.add('roi');window.track('roi_use')}
});
})();

const toggle=document.querySelector('.toggle'),nav=document.querySelector('.nav'),locale=document.querySelector('.lang');
function menu(show){toggle.setAttribute('aria-expanded',String(show));nav.classList.toggle('open',show)}
toggle.onclick=()=>menu(!nav.classList.contains('open'));
document.addEventListener('click',e=>{
 if(!toggle.contains(e.target))menu(false);
 if(!locale.contains(e.target))locale.open=false;
 if(e.target.closest('.lang a'))track('language_switch');
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(locale.open){locale.open=false;locale.querySelector('summary').focus()}if(nav.classList.contains('open')){menu(false);toggle.focus()}}});
const view=document.body.dataset.view;
track(view+'_view');
const run=document.querySelector('.run');
if(run){
 const steps=run.dataset.steps.split('|'), visual=run.closest('.visual');
 const signal=document.createElement('div');
 signal.className='signal';
 visual.append(signal);
 const fields=['invoice-104.pdf','4 × £30','£120 ↔ £100','Δ £20','£100 → £120','✓  INV-104'];
 let i=0;
 run.onclick=()=>{
  track('demo_start');run.disabled=true;signal.replaceChildren();visual.classList.add('active');
  function next(){
    run.querySelector('b').textContent=String(++i).padStart(2,'0')+' / 06';
    run.querySelector('span').textContent=steps[i-1];
    const note=document.createElement('small');
    note.textContent='DEMO  /  0'+i;
    signal.replaceChildren(note,document.createTextNode(fields[i-1]));
    visual.querySelectorAll('.node').forEach((n,j)=>n.style.opacity=(j===i-1||i===6)?1:.4);
    if(i<6)setTimeout(next,1100);else{
     setTimeout(()=>{if(!i)signal.replaceChildren()},3500);
     i=0;visual.classList.remove('active');run.disabled=false;track('demo_complete');
    }
  }next()
 }
}
document.querySelector('#demo[data-id="4"]')?.addEventListener('change',()=>track('quote_change'));
document.addEventListener('click',e=>{if(e.target.closest('a[href*="contact"]'))track('contact_click')});
