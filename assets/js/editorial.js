(() => {
  const button = document.querySelector('.menu-switch, #burger');
  const menu = document.querySelector('#sections, #mobile-nav');
  if (!menu || !button) return;
  const toggle = open => {
    button.setAttribute('aria-expanded', String(open));
    menu.classList.toggle('open',open);
  };
  if (button.matches('.menu-switch')) button.addEventListener('click', () => toggle(!menu.classList.contains('open')));
  document.addEventListener('click', event => {
    if (!button.contains(event.target) && (!menu.contains(event.target) || event.target.closest('a'))) toggle(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.classList.contains('open')) { toggle(false); button.focus() }
  });
  document.querySelectorAll('.contents a').forEach(link => link.addEventListener('click', () => {
    link.closest('details').open = false;
  }));
})();
