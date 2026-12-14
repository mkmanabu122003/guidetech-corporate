const menu = document.querySelector('.menu');
function toggleMenu(open) {
  document.querySelector('#navigation').classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.textContent = open ? '×' : '☰';
}
document.addEventListener('click', event => toggleMenu(menu.contains(event.target) && menu.getAttribute('aria-expanded') === 'false'));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    toggleMenu(false);
    menu.focus();
  }
});
const root = document.documentElement;
try { root.dataset.theme = localStorage.getItem('theme') || 'light'; } catch {}
document.querySelector('#themeToggleBtn').onclick = () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('theme',root.dataset.theme); } catch {}
};
const topic = new URLSearchParams(location.search).get('topic');
if (topic) for (const option of document.querySelectorAll('#topic option[data-topic]')) {
  if (option.dataset.topic === topic) option.selected = true;
}

const form = document.querySelector('#contactForm');
if (form && !['guidetech.jp','www.guidetech.jp'].includes(location.hostname)) {
  const submit = form.querySelector('[type=submit]');
  submit.textContent = 'プレビューでは送信できません';
  submit.disabled = true;
  form.addEventListener('submit', event => event.preventDefault());
}

const eventIfAllowed = name => {
  try {
    if(localStorage.getItem('gt-consent')==='granted') window.gtag?.('event',name);
  } catch {}
};
document.addEventListener('click',e=>{
  if(e.target.closest('a[href^="/contact"]')) {
    eventIfAllowed('contact_click');
    if(location.pathname.startsWith('/service/')) eventIfAllowed('service_contact');
  }
});
const demo = document.querySelector('.gt-demo');
if (demo) demo.addEventListener('click',()=>eventIfAllowed('demo_used'),{once:true});
form?.addEventListener('submit',e=>{
  if(!e.defaultPrevented) try {sessionStorage.setItem('gt-submit',Date.now())} catch {}
});
if(/^\/thanks(\.html)?\/?$/.test(location.pathname)) try {
  const when=Number(sessionStorage.getItem('gt-submit'));
  if(when && Date.now()-when < 180000) eventIfAllowed('contact_complete');
  sessionStorage.removeItem('gt-submit');
} catch {}
