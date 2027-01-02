'use strict';
// Only display preferences travel between documents. Never include user content.
(() => {
  const root = document.documentElement;
  const page = document.body;
  const params = new URLSearchParams(location.search);
  const menu = document.getElementById('menu');
  const header = document.querySelector('.header');
  const navigation = document.getElementById('navigation');
  const language = document.getElementById('language');
  const theme = document.getElementById('theme');
  const strings = Array.from(document.querySelectorAll('[data-en]'), node => [node, node.textContent]);
  const labels = Array.from(document.querySelectorAll('[data-label]'), node => [node, node.ariaLabel || node.getAttribute('aria-label')]);
  const localLinks = Array.from(document.links).filter(a => /^(index|privacy|terms)\.html(?:#|$)/.test(a.getAttribute('href')));
  let light = params.get('theme') === 'light';
  language.value = params.get('lang') === 'en' ? 'en' : 'id';

  function appearance() {
    const en = language.value === 'en';
    root.lang = en ? 'en' : 'id';
    root.dataset.tone = light ? 'light' : 'dark';
    document.querySelector('meta[name="theme-color"]').content = light ? '#f3f7ff' : '#050913';
    for (const [node, id] of strings) node.textContent = en ? node.dataset.en : id;
    for (const [node, id] of labels) node.setAttribute('aria-label', en ? node.dataset.label : id);
    document.getElementById('locale').textContent = root.lang.toUpperCase();
    const themeTitle = en ? (light ? 'Dark theme' : 'Light theme') : (light ? 'Tema gelap' : 'Tema terang');
    theme.setAttribute('aria-label', themeTitle);
    theme.title = themeTitle;
    const title = document.querySelector('main.legal h1');
    if (title) document.title = title.textContent + ' — NeXa';
    const preferences = new URLSearchParams();
    if (en) preferences.set('lang', 'en');
    if (light) preferences.set('theme', 'light');
    for (const link of localLinks) link.search = preferences.toString();
    page.dispatchEvent(new Event('appearance'));
  }

  function expand(open) {
    page.classList.toggle('expanded', open);
    menu.setAttribute('aria-expanded', String(open));
    if (open) navigation.querySelector('a').focus({preventScroll:true});
  }
  language.addEventListener('change', appearance);
  theme.addEventListener('click', () => { light = !light; appearance(); });
  menu.addEventListener('click', () => expand(!page.classList.contains('expanded')));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && page.classList.contains('expanded')) {
      expand(false);
      menu.focus();
    }
  });
  document.addEventListener('click', event => {
    if (!event.target.closest('#menu') && (!header.contains(event.target) || event.target.closest('a'))) expand(false);
  });
  document.addEventListener('focusin', event => {
    if (!header.contains(event.target)) expand(false);
  });
  matchMedia('(max-width:740px)').addEventListener('change', () => expand(false));
  const pin = () => page.classList.toggle('scrolled', scrollY > 20);
  window.addEventListener('scroll', pin, {passive:true});
  appearance();
  pin();
})();
