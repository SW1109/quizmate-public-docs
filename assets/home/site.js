async function loadChromeDownload() {
  const link = document.getElementById('chrome-download');
  if (!link) return;

  try {
    const response = await fetch('https://api.github.com/repos/SW1109/quizmate-public-docs/releases/latest', {
      cache: 'no-store',
      signal: AbortSignal.timeout(4000),
    });
    if (!response.ok) return;

    const release = await response.json();
    const version = /^v?(\d+\.\d+\.\d+(?:\.\d+)?)$/.exec(release.tag_name);
    if (!version || !Array.isArray(release.assets)) return;

    const fileName = `quizmate-protected-v${version[1]}.zip`;
    const downloadUrl = `${link.href}/download/${release.tag_name}/${fileName}`;
    const asset = release.assets.find(item =>
      item.name === fileName && item.state === 'uploaded' && item.browser_download_url === downloadUrl
    );
    if (!asset) return;

    link.href = downloadUrl;
    link.querySelector('span').textContent = `下载 ZIP · v${version[1]}`;
  } catch {
    // 超时、限流或网络异常时，保留 Releases 链接。
  }
}

void loadChromeDownload();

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

const stage = document.querySelector('[data-scene]');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const showcaseScript = new URL('showcase.js?v=signal', document.currentScript.src);
let showcaseRequested = false;

function loadShowcase() {
  if (reducedMotion.matches || showcaseRequested || location.protocol === 'file:') return;
  showcaseRequested = true;
  const script = document.createElement('script');
  script.src = showcaseScript.href;
  document.head.append(script);
}

if ('IntersectionObserver' in window) {
  const hero = document.querySelector('.hero');
  const visibility = new IntersectionObserver(([entry]) => {
    hero.classList.toggle('paused', !entry.isIntersecting);
  });
  visibility.observe(hero);

  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      reveal.unobserve(entry.target);
      if (reducedMotion.matches) continue;
      entry.target.classList.add('entered');
      entry.target.addEventListener('animationend', () => entry.target.classList.remove('entered'), { once: true });
    }
  });
  document.querySelectorAll('.section h2, .section article').forEach(item => reveal.observe(item));

  const observer = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) loadShowcase();
  });
  observer.observe(stage);
  reducedMotion.addEventListener('change', () => {
    const { top, bottom } = stage.getBoundingClientRect();
    if (top < innerHeight && bottom > 0) loadShowcase();
  });
}
