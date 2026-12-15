window.previewEvents=[];
const lang=document.documentElement.lang;
window.track=event=>{if(/^[a-z_]{2,36}$/.test(event)) window.previewEvents.push({event,lang})};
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
