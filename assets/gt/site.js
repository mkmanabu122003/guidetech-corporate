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
if (form && (location.hostname.endsWith('.preview.chatgpt.site') || location.hostname.endsWith('--preview.chatgpt.site') || ['localhost','127.0.0.1'].includes(location.hostname))) {
  const submit = form.querySelector('[type=submit]');
  submit.textContent = 'プレビューでは送信できません';
  submit.disabled = true;
  form.addEventListener('submit', event => event.preventDefault());
}
