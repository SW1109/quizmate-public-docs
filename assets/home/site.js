const menu = document.querySelector('.menu');
const header = document.querySelector('header');

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? '收起导航' : '展开导航');
}

menu.hidden = false;
menu.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') !== 'true';
  setMenu(open);
  if (open) header.querySelector('nav a').focus({ preventScroll: true });
});
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});
header.addEventListener('focusout', event => {
  if (event.relatedTarget && !header.contains(event.relatedTarget)) setMenu(false);
});

const zoom = document.querySelector('.zoom');
const dialog = document.querySelector('dialog');
if (typeof dialog.showModal === 'function') {
  zoom.hidden = false;
  zoom.addEventListener('click', () => {
    if (!dialog.querySelector('.demo')) dialog.append(document.querySelector('.demo').cloneNode(true));
    dialog.showModal();
  });
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
}

// 宽屏复用当前步骤的截图，窄屏将图片留在对应说明下方。
const steps = document.querySelector('.steps');
const preview = document.querySelector('.tutorial-image');
const narrow = matchMedia('(max-width: 680px)');
function showStep() {
  const current = steps.querySelector('details[open] img');
  if (narrow.matches) return;
  if (!current) {
    preview.hidden = true;
    return;
  }
  const image = current.cloneNode();
  image.loading = 'eager';
  preview.replaceChildren(image);
  preview.hidden = false;
}
if (CSS.supports('selector(:has(*))')) {
  showStep();
  narrow.addEventListener('change', showStep);
  steps.addEventListener('toggle', event => {
    showStep();
    if (event.target.open && narrow.matches && event.target.getBoundingClientRect().top < header.offsetHeight) {
      event.target.scrollIntoView({ block: 'start' });
    }
  }, true);
}
