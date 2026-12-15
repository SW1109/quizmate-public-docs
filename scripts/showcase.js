import {
  AmbientLight, CanvasTexture, Color, DirectionalLight, Fog, GridHelper, Group,
  Mesh, MeshBasicMaterial, MeshStandardMaterial, PerspectiveCamera,
  PlaneGeometry, Scene, SRGBColorSpace, WebGLRenderer,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { gsap } from 'gsap';

const stage = document.querySelector('[data-scene]');
const frontView = document.getElementById('front-view');
const motion = matchMedia('(prefers-reduced-motion: reduce)');

function screenTexture(image, browser) {
  const canvas = document.createElement('canvas');
  canvas.width = browser ? 1536 : 800;
  canvas.height = browser ? 976 : 1104;
  const { width, height } = canvas;
  const context = canvas.getContext('2d');
  const chromeHeight = browser ? 64 : 0;

  context.fillStyle = '#fff';
  context.beginPath();
  context.roundRect(0, 0, width, height, browser ? 26 : 18);
  context.clip();
  context.fill();

  const imageHeight = (height - chromeHeight) * image.naturalWidth / width;
  context.drawImage(image, 0, 0, image.naturalWidth, imageHeight, 0, chromeHeight, width, height - chromeHeight);
  if (browser) {
    context.fillStyle = '#e9eff1';
    context.fillRect(0, 0, width, chromeHeight);
    ['#ee7d7b', '#dfb063', '#73bfa4'].forEach((color, index) => {
      context.fillStyle = color;
      context.beginPath();
      context.arc(33 + index * 26, 32, 6, 0, 2 * Math.PI);
      context.fill();
    });
    context.font = '23px system-ui';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillStyle = '#40504e';
    context.fillText('JavaScript 基础练习', width / 2, 32);
  }

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function makeScreen(width, height, image, browser) {
  const frame = new Group();
  const depth = browser ? .31 : .23;
  const housing = new Mesh(
    new RoundedBoxGeometry(width + .16, height + .16, depth, 4, .07),
    new MeshStandardMaterial({ color: browser ? '#4e585e' : '#7fa99f', metalness: .35, roughness: .43 }),
  );
  const display = new Mesh(
    new PlaneGeometry(width, height),
    new MeshBasicMaterial({ map: screenTexture(image, browser), alphaTest: .5 }),
  );
  display.position.z = depth / 2 + .024;
  frame.add(housing, display);
  return frame;
}

async function mountShowcase() {
  const exercise = stage.querySelector('.exercise');
  const sidebarImage = stage.querySelector('.demo-sidebar');
  await Promise.all([exercise.decode(), sidebarImage.decode()]);
  if (motion.matches) return;

  const scene = new Scene();
  scene.fog = new Fog(new Color('#111419'), 12, 30);
  const camera = new PerspectiveCamera(33, 1, 1, 64);
  const renderer = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.domElement.setAttribute('aria-hidden', 'true');
  renderer.setClearColor(0x111419, 0);
  const grid = new GridHelper(41, 48, '#49746a', '#234039');
  grid.material.transparent = true;
  grid.material.opacity = .55;
  grid.position.set(0, -2.54, -1.5);
  scene.add(grid);
  scene.add(new AmbientLight(0xf1fffa, 2.4));
  const light = new DirectionalLight(0xc1ffe6, 2.1);
  light.position.set(-3, 6, 5);
  scene.add(light);

  const devices = new Group();
  const browser = makeScreen(7.22, 4.58, exercise, true);
  const sidebar = makeScreen(2.88, 3.98, sidebarImage, false);
  browser.position.set(-.72, .11, -.08);
  sidebar.position.set(2.62, -.18, .75);
  devices.add(browser, sidebar);
  scene.add(devices);

  const resting = { x: .105, y: -.19, z: -.036, depth: .75 };
  const pose = { ...resting, x: .17, y: -.33, depth: .21 };
  let frameRequest = 0;
  let lost = false;
  let compact = false;

  function paint() {
    frameRequest = 0;
    if (lost || motion.matches || document.hidden) return;
    devices.rotation.set(pose.x, pose.y, pose.z);
    sidebar.position.z = pose.depth;
    renderer.render(scene, camera);
  }

  function requestPaint() {
    if (!frameRequest && !lost && !motion.matches) frameRequest = requestAnimationFrame(paint);
  }

  function resize() {
    const { clientWidth: width, clientHeight: height } = stage;
    if (!width || !height || lost || motion.matches) return;
    compact = width <= 680;
    browser.scale.x = compact ? .78 : 1;
    browser.position.x = compact ? -.86 : -.72;
    sidebar.position.x = compact ? 1.9 : 2.62;
    camera.aspect = width / height;
    const viewHeight = Math.max(6.12, (compact ? 8.45 : 10.25) / camera.aspect);
    camera.position.set(0, .23, viewHeight / (2 * Math.tan(camera.fov * Math.PI / 360)));
    camera.lookAt(0, -.15, 0);
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.6, 2400 / width));
    renderer.setSize(width, height, false);
    requestPaint();
  }

  function moveTo(target, duration = .48) {
    gsap.to(pose, { ...target, duration, ease: 'power3.out', overwrite: true, onUpdate: requestPaint });
  }

  function showScene() {
    const active = !motion.matches && !lost;
    const restoreFocus = !active && document.activeElement === frontView;
    stage.classList.toggle('is-3d', active);
    renderer.domElement.hidden = !active;
    frontView.hidden = !active;
    if (restoreFocus) document.querySelector('.zoom').focus({ preventScroll: true });
    if (active) {
      resize();
      moveTo(frontView.ariaPressed === 'true' ? { x: 0, y: 0, z: 0, depth: .26 } : resting);
    } else {
      gsap.killTweensOf(pose);
      cancelAnimationFrame(frameRequest);
      frameRequest = 0;
    }
  }

  renderer.domElement.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    lost = true;
    showScene();
  });
  renderer.domElement.addEventListener('webglcontextrestored', () => {
    lost = false;
    showScene();
  });
  frontView.addEventListener('click', () => {
    frontView.ariaPressed = String(frontView.ariaPressed !== 'true');
    showScene();
  });
  stage.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch' || frontView.ariaPressed === 'true' || motion.matches || lost) return;
    const bounds = stage.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - .5;
    const y = (event.clientY - bounds.top) / bounds.height - .5;
    moveTo({ ...resting, x: resting.x + y * .25, y: resting.y + x * .42 }, .55);
  });
  stage.addEventListener('pointerleave', () => {
    if (frontView.ariaPressed !== 'true' && !motion.matches && !lost) moveTo(resting);
  });
  motion.addEventListener('change', showScene);
  document.addEventListener('visibilitychange', requestPaint);
  new ResizeObserver(resize).observe(stage);
  stage.append(renderer.domElement);

  // 首帧绘制后再切换，始终保留可读的静态演示图。
  resize();
  requestAnimationFrame(() => showScene());
}

void mountShowcase().catch(() => {
  // WebGL 或图片不可用时，保留 DOM 演示。
});
