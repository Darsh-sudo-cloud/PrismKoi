import * as THREE from "three";

// Shown before any photo is uploaded.
const DEFAULT_HEX = ["#ff7a59", "#ffb347", "#7ec8e3", "#b388eb", "#6ee7b7", "#f472b6"];

const canvas = document.getElementById("bg-canvas");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Boosts saturation and keeps lightness in a glowing range, so colors stand out against space.
function vivid(hex) {
  const c = new THREE.Color(hex);
  const hsl = { h: 0, s: 0, l: 0 };
  c.getHSL(hsl);
  c.setHSL(hsl.h, Math.min(1, hsl.s * 1.25 + 0.1), Math.min(0.68, Math.max(0.52, hsl.l)));
  return c;
}

let palette = DEFAULT_HEX.map(vivid);
const WHITE = new THREE.Color(0xffffff);

// Returns a color between palette entries, for t from 0 to 1.
function paletteColorAt(t) {
  const n = palette.length;
  const f = Math.min(Math.max(t, 0), 1) * (n - 1);
  const i0 = Math.floor(f);
  const i1 = Math.min(n - 1, i0 + 1);
  return palette[i0].clone().lerp(palette[i1], f - i0);
}

// Moves each array value a little closer to its target each frame.
function easeArray(current, target, k) {
  for (let i = 0; i < current.length; i++) {
    current[i] += (target[i] - current[i]) * k;
  }
}

/* ---------- Renderer, scene, camera ---------- */

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x06051a);

const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 300);
camera.position.set(0, 4, 26);

scene.add(new THREE.AmbientLight(0xffffff, 0.3));
const coreLight = new THREE.PointLight(0xffe2b8, 90, 80);
scene.add(coreLight);

// A soft round glow, used by stars, nebulae, and the galaxy core.
function makeGlowTexture() {
  const size = 128;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, "rgba(255, 255, 255, 1)");
  g.addColorStop(0.35, "rgba(255, 255, 255, 0.35)");
  g.addColorStop(1, "rgba(255, 255, 255, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(c);
}
const glowTex = makeGlowTexture();

/* ---------- 1. Starfield ---------- */

const STAR_COUNT = 1600;
const starPos = new Float32Array(STAR_COUNT * 3);
const starTint = new Float32Array(STAR_COUNT * 3);
const starCol = new Float32Array(STAR_COUNT * 3);
const starBright = new Float32Array(STAR_COUNT);
const starSpeed = new Float32Array(STAR_COUNT);
const starPhase = new Float32Array(STAR_COUNT);

// Most stars are white, some are blue-tinted or gold.
const TINTS = [
  [1, 1, 1],
  [0.75, 0.85, 1],
  [1, 0.9, 0.7],
];

for (let i = 0; i < STAR_COUNT; i++) {
  starPos[i * 3] = (Math.random() - 0.5) * 170;
  starPos[i * 3 + 1] = (Math.random() - 0.5) * 110;
  starPos[i * 3 + 2] = -10 - Math.random() * 130;
  starTint.set(TINTS[Math.floor(Math.random() * TINTS.length)], i * 3);
  starBright[i] = 0.35 + Math.random() * 0.65;
  starSpeed[i] = 0.5 + Math.random() * 2;
  starPhase[i] = Math.random() * Math.PI * 2;
}

const starGeo = new THREE.BufferGeometry();
starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
starGeo.setAttribute("color", new THREE.BufferAttribute(starCol, 3));

scene.add(
  new THREE.Points(
    starGeo,
    new THREE.PointsMaterial({
      size: 0.5,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  )
);

/* ---------- 2. Spiral galaxy ---------- */

const GAL_COUNT = 3600;
const GAL_RADIUS = 13;
const galPos = new Float32Array(GAL_COUNT * 3);
const galCol = new Float32Array(GAL_COUNT * 3);
const galTarget = new Float32Array(GAL_COUNT * 3);
const galT = new Float32Array(GAL_COUNT);

// Points sit on three curved arms, thin at the edges and dense near the center.
for (let i = 0; i < GAL_COUNT; i++) {
  const arm = i % 3;
  const r = Math.pow(Math.random(), 0.6) * GAL_RADIUS + 0.6;
  const angle = arm * ((Math.PI * 2) / 3) + r * 0.6 + (Math.random() - 0.5) * 0.9;

  galPos[i * 3] = Math.cos(angle) * r + (Math.random() - 0.5) * 0.8;
  galPos[i * 3 + 1] = (Math.random() - 0.5) * 0.5 * (1 - r / GAL_RADIUS);
  galPos[i * 3 + 2] = Math.sin(angle) * r + (Math.random() - 0.5) * 0.8;
  galT[i] = r / GAL_RADIUS;
}

const galGeo = new THREE.BufferGeometry();
galGeo.setAttribute("position", new THREE.BufferAttribute(galPos, 3));
galGeo.setAttribute("color", new THREE.BufferAttribute(galCol, 3));

const galaxyPoints = new THREE.Points(
  galGeo,
  new THREE.PointsMaterial({
    size: 0.16,
    vertexColors: true,
    transparent: true,
    opacity: 0.95,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
);

// The group tilts the disc so it's seen at an angle.
const galaxyGroup = new THREE.Group();
galaxyGroup.add(galaxyPoints);
galaxyGroup.rotation.set(-0.9, 0, 0.3);
scene.add(galaxyGroup);

// Bright core glow at the center.
const core = new THREE.Sprite(
  new THREE.SpriteMaterial({
    map: glowTex,
    color: 0xffe2b8,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
);
core.scale.set(9, 9, 1);
scene.add(core);

function recolorGalaxy() {
  for (let i = 0; i < GAL_COUNT; i++) {
    const t = galT[i];
    const c = paletteColorAt(t);
    // Blend toward white near the center, so the core glows.
    c.lerp(WHITE, Math.max(0, 1 - t / 0.2) * 0.8);
    galTarget[i * 3] = c.r;
    galTarget[i * 3 + 1] = c.g;
    galTarget[i * 3 + 2] = c.b;
  }
}

/* ---------- 3. Nebula clouds ---------- */

const nebulae = [];
for (let i = 0; i < 6; i++) {
  const material = new THREE.SpriteMaterial({
    map: glowTex,
    transparent: true,
    opacity: 0.35,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    rotation: Math.random() * Math.PI * 2,
  });
  const sprite = new THREE.Sprite(material);
  const size = 22 + Math.random() * 22;
  sprite.scale.set(size, size, 1);
  sprite.position.set(
    (Math.random() - 0.5) * 90,
    (Math.random() - 0.5) * 50,
    -30 - Math.random() * 50
  );
  scene.add(sprite);
  nebulae.push({ material, spin: (Math.random() - 0.5) * 0.003, target: new THREE.Color() });
}

/* ---------- 3b. Lower-right nebula ---------- */

// Two layers: a large soft cloud and a smaller, brighter core.
// Each layer is placed by its screen position (ndc), so it stays in the lower-right corner
// at any window size. z = -20 keeps it behind the galaxy and planets.
const LOWER_PLANE_Z = -20;
const lowerNebulae = [
  { ndc: { x: 0.62, y: -0.58 }, size: 44, opacity: 0.45 },
  { ndc: { x: 0.7, y: -0.5 }, size: 20, opacity: 0.6 },
].map((layer, i) => {
  const material = new THREE.SpriteMaterial({
    map: glowTex,
    transparent: true,
    opacity: layer.opacity,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    rotation: i * 0.7,
  });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(layer.size, layer.size, 1);
  scene.add(sprite);
  return { ...layer, sprite, material, target: new THREE.Color(), spin: 0.002 + i * 0.001 };
});

// Finds the world point on the back plane that appears at the layer's screen position.
function placeLowerNebulae() {
  camera.updateMatrixWorld();
  for (const layer of lowerNebulae) {
    const point = new THREE.Vector3(layer.ndc.x, layer.ndc.y, 0.5).unproject(camera);
    const dir = point.sub(camera.position).normalize();
    const dist = (LOWER_PLANE_Z - camera.position.z) / dir.z;
    layer.sprite.position.copy(camera.position).addScaledVector(dir, dist);
  }
}

/* ---------- 4. Orbiting planets ---------- */

const planets = [];
for (let i = 0; i < 4; i++) {
  const material = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.5,
    metalness: 0.1,
  });
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.5 + Math.random() * 0.7, 32, 24),
    material
  );
  scene.add(mesh);
  planets.push({
    mesh,
    material,
    orbit: 6 + i * 3 + Math.random() * 1.5,
    speed: 0.08 + Math.random() * 0.08 - i * 0.01,
    phase: Math.random() * Math.PI * 2,
    target: new THREE.Color(),
  });
}

/* ---------- Palette handling ---------- */

function assignTargets() {
  recolorGalaxy();
  nebulae.forEach((n, i) => n.target.copy(palette[i % palette.length]));
  lowerNebulae.forEach((n, i) => n.target.copy(palette[(i + 1) % palette.length]));
  planets.forEach((p, i) => p.target.copy(palette[(i + 2) % palette.length]));
}

// Jumps straight to target colors, used when motion is reduced.
function snapColors() {
  galCol.set(galTarget);
  galGeo.attributes.color.needsUpdate = true;
  nebulae.forEach((n) => n.material.color.copy(n.target));
  lowerNebulae.forEach((n) => n.material.color.copy(n.target));
  planets.forEach((p) => p.material.color.copy(p.target));
}

assignTargets();
snapColors();

// The app fires this event after it extracts a palette from a photo.
window.addEventListener("palette-change", (event) => {
  const hexes = event.detail && event.detail.length ? event.detail : DEFAULT_HEX;
  palette = hexes.map(vivid);
  assignTargets();
  if (reduceMotion) {
    snapColors();
    render();
  }
});

/* ---------- Setup and animation ---------- */

const pointer = { x: 0, y: 0 };
window.addEventListener("pointermove", (event) => {
  pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
  pointer.y = (event.clientY / window.innerHeight) * 2 - 1;
});

function resize() {
  const width = window.innerWidth;
  const height = window.innerHeight;
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  placeLowerNebulae();
}
window.addEventListener("resize", resize);
resize();

const clock = new THREE.Clock();

function render() {
  renderer.render(scene, camera);
}

function animate() {
  const t = clock.getElapsedTime();

  // Stars twinkle.
  for (let i = 0; i < STAR_COUNT; i++) {
    const b = starBright[i] * (0.7 + 0.3 * Math.sin(t * starSpeed[i] + starPhase[i]));
    starCol[i * 3] = starTint[i * 3] * b;
    starCol[i * 3 + 1] = starTint[i * 3 + 1] * b;
    starCol[i * 3 + 2] = starTint[i * 3 + 2] * b;
  }
  starGeo.attributes.color.needsUpdate = true;

  // The galaxy spins, and its colors ease toward the palette.
  galaxyPoints.rotation.y = t * 0.06;
  easeArray(galCol, galTarget, 0.02);
  galGeo.attributes.color.needsUpdate = true;

  // Nebulae rotate and ease toward their new colors.
  for (const n of nebulae) {
    n.material.rotation += n.spin;
    n.material.color.lerp(n.target, 0.02);
  }

  // Planets orbit the core and turn on their axes.
  for (const p of planets) {
    const a = p.phase + t * p.speed;
    p.mesh.position.set(Math.cos(a) * p.orbit, Math.sin(a * 2) * 0.3, Math.sin(a) * p.orbit * 0.45);
    p.mesh.rotation.y += 0.01;
    p.material.color.lerp(p.target, 0.03);
  }

  // The camera drifts slightly toward the mouse.
  camera.position.x += (pointer.x * 2 - camera.position.x) * 0.02;
  camera.position.y += (4 - pointer.y * 1.5 - camera.position.y) * 0.02;
  camera.lookAt(0, 0, 0);

  // Lower-right nebula: follow the corner as the camera drifts, slowly turn, and ease colors.
  placeLowerNebulae();
  for (const n of lowerNebulae) {
    n.material.rotation += n.spin;
    n.material.color.lerp(n.target, 0.02);
  }

  render();
  requestAnimationFrame(animate);
}

if (reduceMotion) {
  placeLowerNebulae();
  render();
} else {
  animate();
}