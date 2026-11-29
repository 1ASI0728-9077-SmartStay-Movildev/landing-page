import { routes, webOrigin } from './config.js';
import './translator.js';

const local = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
const origin = webOrigin || (local ? 'http://localhost:5173' : '');
const pending = document.querySelector('#acceso');
let web = null;
try {
  const url = origin && new URL(origin);
  if (url && ['http:', 'https:'].includes(url.protocol)) web = url;
} catch {
  // A missing or invalid configuration leaves the access information visible.
}
if (web) {
  for (const link of document.querySelectorAll('[data-app]')) {
    link.href = new URL(routes[link.dataset.app], web).href;
  }
} else {
  pending.hidden = false;
  for (const link of document.querySelectorAll('[data-app]')) link.href = '#acceso';
}

const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('#site-navigation');
const narrow = matchMedia('(max-width: 68rem)');
function toggleMenu(open) {
  toggle.setAttribute('aria-expanded', String(open));
  nav.hidden = narrow.matches && !open;
}
function syncMenu() {
  toggle.hidden = !narrow.matches;
  toggleMenu(false);
}
syncMenu();
narrow.addEventListener('change', syncMenu);
toggle.addEventListener('click', () => toggleMenu(toggle.getAttribute('aria-expanded') !== 'true'));
nav.addEventListener('click', event => {
  if (event.target.closest('a') && narrow.matches) toggleMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || toggle.getAttribute('aria-expanded') !== 'true') return;
  toggleMenu(false);
  toggle.focus();
});

if ('IntersectionObserver' in window && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  const observe = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      target.classList.add('enter');
      observe.unobserve(target);
    }
  }, { threshold: .1 });
  document.querySelectorAll('[data-reveal]').forEach(section => observe.observe(section));
}
