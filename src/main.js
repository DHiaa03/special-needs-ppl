import replaceElement from 'lucide/dist/esm/replaceElement.js';
import Accessibility from 'lucide/dist/esm/icons/accessibility.js';
import Bell from 'lucide/dist/esm/icons/bell.js';
import CalendarCheck from 'lucide/dist/esm/icons/calendar-check.js';
import CirclePause from 'lucide/dist/esm/icons/circle-pause.js';
import Ellipsis from 'lucide/dist/esm/icons/ellipsis.js';
import GlassWater from 'lucide/dist/esm/icons/glass-water.js';
import HeartHandshake from 'lucide/dist/esm/icons/heart-handshake.js';
import LayoutDashboard from 'lucide/dist/esm/icons/layout-dashboard.js';
import MessageCircleHeart from 'lucide/dist/esm/icons/message-circle-heart.js';
import Mic from 'lucide/dist/esm/icons/mic.js';
import Pause from 'lucide/dist/esm/icons/pause.js';
import Play from 'lucide/dist/esm/icons/play.js';
import Route from 'lucide/dist/esm/icons/route.js';
import Search from 'lucide/dist/esm/icons/search.js';
import ShieldCheck from 'lucide/dist/esm/icons/shield-check.js';
import Siren from 'lucide/dist/esm/icons/siren.js';
import SmilePlus from 'lucide/dist/esm/icons/smile-plus.js';
import Sparkles from 'lucide/dist/esm/icons/sparkles.js';
import SquarePen from 'lucide/dist/esm/icons/square-pen.js';
import VolumeX from 'lucide/dist/esm/icons/volume-x.js';
import * as THREE from 'three';
import './styles.css';

const appIcons = {
  Accessibility,
  Bell,
  CalendarCheck,
  CirclePause,
  GlassWater,
  HeartHandshake,
  LayoutDashboard,
  MessageCircleHeart,
  Mic,
  MoreHorizontal: Ellipsis,
  Pause,
  PauseCircle: CirclePause,
  Play,
  Route,
  Search,
  ShieldCheck,
  Siren,
  SmilePlus,
  Sparkles,
  SquarePen,
  VolumeX,
};

function refreshIcons() {
  document.querySelectorAll('[data-lucide]').forEach((element) => {
    replaceElement(element, {
      nameAttr: 'data-lucide',
      icons: appIcons,
      attrs: { 'aria-hidden': 'true' },
    });
  });
}

refreshIcons();

const root = document.documentElement;
const sceneRoot = document.querySelector('#scene-root');
const motionToggle = document.querySelector('#motion-toggle');
const largeTextToggle = document.querySelector('#large-text-toggle');
const contrastToggle = document.querySelector('#contrast-toggle');
const sensorySlider = document.querySelector('#sensory-slider');
const sensoryLabel = document.querySelector('#sensory-label');
const segmentButtons = document.querySelectorAll('.segmented-control button');

let animationPaused = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let pointerX = 0;
let pointerY = 0;
let frameCount = 0;

const sensoryStates = {
  1: 'Quiet',
  2: 'Gentle',
  3: 'Balanced',
  4: 'Bright',
  5: 'Active',
};

largeTextToggle.addEventListener('change', () => {
  root.classList.toggle('large-text', largeTextToggle.checked);
});

contrastToggle.addEventListener('change', () => {
  root.classList.toggle('high-contrast', contrastToggle.checked);
});

sensorySlider.addEventListener('input', () => {
  const value = sensorySlider.value;
  sensoryLabel.textContent = sensoryStates[value];
  root.style.setProperty('--sensory-intensity', value);
});

segmentButtons.forEach((button) => {
  button.addEventListener('click', () => {
    segmentButtons.forEach((candidate) => {
      candidate.classList.toggle('active', candidate === button);
      candidate.setAttribute('aria-selected', candidate === button ? 'true' : 'false');
    });
  });
});

motionToggle.addEventListener('click', () => {
  animationPaused = !animationPaused;
  motionToggle.dataset.tooltip = animationPaused ? 'Resume 3D motion' : 'Pause 3D motion';
  motionToggle.innerHTML = `<i data-lucide="${animationPaused ? 'play' : 'pause'}"></i>`;
  refreshIcons();
});

window.addEventListener('pointermove', (event) => {
  pointerX = (event.clientX / window.innerWidth - 0.5) * 2;
  pointerY = (event.clientY / window.innerHeight - 0.5) * 2;
});

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(0, 0.8, 9.4);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  alpha: true,
  preserveDrawingBuffer: true,
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setClearColor(0x000000, 0);
sceneRoot.appendChild(renderer.domElement);

const ambient = new THREE.AmbientLight(0xffffff, 1.4);
const keyLight = new THREE.DirectionalLight(0xfff1d2, 2.5);
keyLight.position.set(4, 4, 5);
const rimLight = new THREE.DirectionalLight(0x74d4c4, 1.8);
rimLight.position.set(-5, -1, 2);
scene.add(ambient, keyLight, rimLight);

const careNetwork = new THREE.Group();
scene.add(careNetwork);

function createPathCurve(phase = 0, lift = 0) {
  const points = [];
  for (let i = 0; i < 120; i += 1) {
    const t = i / 119;
    const angle = t * Math.PI * 2.2 + phase;
    const radius = 2.2 + Math.sin(t * Math.PI * 3 + phase) * 0.38;
    points.push(
      new THREE.Vector3(
        Math.cos(angle) * radius,
        Math.sin(t * Math.PI * 2 + phase) * 0.9 + lift,
        Math.sin(angle) * 0.9 - t * 1.2
      )
    );
  }
  return new THREE.CatmullRomCurve3(points);
}

const ribbonMaterials = [
  new THREE.MeshStandardMaterial({
    color: 0x0f8f80,
    roughness: 0.34,
    metalness: 0.16,
    emissive: 0x073d39,
    emissiveIntensity: 0.24,
  }),
  new THREE.MeshStandardMaterial({
    color: 0xf0b84d,
    roughness: 0.42,
    metalness: 0.08,
    emissive: 0x3d2602,
    emissiveIntensity: 0.12,
  }),
  new THREE.MeshStandardMaterial({
    color: 0xe86557,
    roughness: 0.38,
    metalness: 0.1,
    emissive: 0x3c0f0a,
    emissiveIntensity: 0.12,
  }),
];

for (let i = 0; i < 3; i += 1) {
  const tube = new THREE.TubeGeometry(createPathCurve(i * 1.35, i * 0.08), 190, 0.035 + i * 0.008, 16, false);
  const mesh = new THREE.Mesh(tube, ribbonMaterials[i]);
  mesh.rotation.z = i * 0.5;
  mesh.position.set(i * 0.16 - 0.2, i * 0.05 - 0.25, -1.2);
  careNetwork.add(mesh);
}

const tileMaterial = new THREE.MeshStandardMaterial({
  color: 0xfaf7ee,
  roughness: 0.48,
  metalness: 0.04,
  emissive: 0x2d5d57,
  emissiveIntensity: 0.03,
});
const tileAccent = new THREE.MeshStandardMaterial({
  color: 0x3b6ca8,
  roughness: 0.36,
  metalness: 0.12,
  emissive: 0x091c2d,
  emissiveIntensity: 0.12,
});
const tileGeometry = new THREE.BoxGeometry(0.5, 0.32, 0.08, 4, 4, 1);
const accentGeometry = new THREE.BoxGeometry(0.18, 0.18, 0.1, 4, 4, 1);

for (let i = 0; i < 18; i += 1) {
  const angle = (i / 18) * Math.PI * 2;
  const radius = 2.75 + (i % 4) * 0.22;
  const tile = new THREE.Mesh(tileGeometry, i % 3 === 0 ? tileAccent : tileMaterial);
  tile.position.set(Math.cos(angle) * radius, Math.sin(angle * 1.7) * 0.8, Math.sin(angle) * 1.6 - 1.7);
  tile.rotation.set(Math.sin(angle) * 0.4, angle + Math.PI * 0.5, Math.cos(angle) * 0.2);
  tile.userData = { baseY: tile.position.y, speed: 0.7 + (i % 5) * 0.08, angle };
  careNetwork.add(tile);

  if (i % 4 === 0) {
    const accent = new THREE.Mesh(accentGeometry, ribbonMaterials[i % ribbonMaterials.length]);
    accent.position.copy(tile.position);
    accent.position.x += 0.34;
    accent.position.y += 0.08;
    accent.rotation.copy(tile.rotation);
    accent.userData = { baseY: accent.position.y, speed: 0.8, angle: angle + 0.6 };
    careNetwork.add(accent);
  }
}

const grid = new THREE.GridHelper(8, 14, 0x94d2c4, 0xf2d59b);
grid.material.opacity = 0.14;
grid.material.transparent = true;
grid.position.set(0, -2.35, -2.2);
grid.rotation.x = Math.PI * 0.02;
careNetwork.add(grid);

careNetwork.position.set(2.45, 0.45, -0.8);
careNetwork.rotation.set(-0.14, -0.35, -0.1);

const clock = new THREE.Clock();

function sampleCanvasPixels() {
  const gl = renderer.getContext();
  const width = gl.drawingBufferWidth;
  const height = gl.drawingBufferHeight;
  const pixels = new Uint8Array(4);
  let nonTransparentSamples = 0;
  let pixelHash = 0;
  let index = 0;

  for (let row = 1; row <= 7; row += 1) {
    for (let column = 3; column <= 11; column += 1) {
      const x = Math.min(width - 1, Math.max(0, Math.floor(width * (column / 12))));
      const y = Math.min(height - 1, Math.max(0, Math.floor(height * (row / 8))));
      gl.readPixels(x, y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
      if (pixels[3] > 0 || pixels[0] > 0 || pixels[1] > 0 || pixels[2] > 0) {
        nonTransparentSamples += 1;
      }
      pixelHash += (index + 1) * (pixels[0] + pixels[1] * 3 + pixels[2] * 5 + pixels[3] * 7);
      index += 1;
    }
  }

  return {
    nonTransparentSamples,
    pixelHash,
  };
}

function resizeScene() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  careNetwork.position.x = window.innerWidth < 860 ? 0.7 : 2.45;
  careNetwork.position.y = window.innerWidth < 860 ? -0.7 : 0.45;
  careNetwork.scale.setScalar(window.innerWidth < 700 ? 0.72 : 1);
}

window.addEventListener('resize', resizeScene);
resizeScene();

function animate() {
  requestAnimationFrame(animate);
  const elapsed = clock.getElapsedTime();
  const motionFactor = animationPaused ? 0 : 1;
  frameCount += 1;

  careNetwork.rotation.y += 0.0022 * motionFactor;
  careNetwork.rotation.x = -0.14 + pointerY * 0.035;
  careNetwork.rotation.z = -0.1 + pointerX * 0.025;

  careNetwork.children.forEach((child) => {
    if (!child.userData?.speed) return;
    child.position.y = child.userData.baseY + Math.sin(elapsed * child.userData.speed + child.userData.angle) * 0.08 * motionFactor;
    child.rotation.x += 0.0018 * motionFactor;
    child.rotation.z += 0.0012 * motionFactor;
  });

  renderer.render(scene, camera);
  window.__ableNestScene = {
    frameCount,
    animationPaused,
    rotationY: careNetwork.rotation.y,
    sampleCanvasPixels,
  };
}

animate();
