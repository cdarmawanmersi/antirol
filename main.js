import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import Lenis from 'lenis';
import content from './content.js';
// Imported (not fetched by path) so Bun's dev server and build know to serve them.
import frontUrl from './assets/front.jpg';
import packshotUrl from './assets/antirol-box.webp'; // official box render, from the reference deck

// Theme backgrounds, painted by the WebGL background. Keep in sync with the CSS in index.html.
const THEMES = { paper: '#FAF6F5', wine: '#4A0711', gold: '#F0B54A', red: '#C8102E' };
// ponytail: proportions estimated from the packshot (W:H ≈ 1.69:1), depth is a guess. Put real mm ratios here.
const BOX = { w: 3.38, h: 2, d: 0.68 };
const BOX_RED = '#B5161B'; // sampled from the official render's side panel
const BOX_FONT = '"Segoe UI", "Open Sans", Arial, sans-serif';
// Box rotation (x, y, z) while it rests in each [data-slot], in page order: hero, about, proses, kemasan.
const POSES = [[0.16, -0.45, 0.05], [0.3, 0.55, -0.12], [0.08, -0.35, 0.02], [0.05, -0.12, 0]];

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smoother = (t) => t * t * t * (t * (t * 6 - 15) + 10);
const backOut = (t, s = 1.4) => 1 + (s + 1) * (t - 1) ** 3 + s * (t - 1) ** 2;
const damp = (k, dt) => 1 - Math.exp(-k * dt);
const root = document.documentElement;

// ---------- Page: smooth scroll, scrubbed words, pinned steps, theme ----------

const lenis = reduced ? null : new Lenis({ lerp: 0.11 });
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  const target = a && document.querySelector(a.getAttribute('href'));
  if (!lenis || !target) return;
  e.preventDefault();
  lenis.scrollTo(target, { duration: 1.4 });
  target.setAttribute('tabindex', '-1');
  target.focus({ preventScroll: true });
});

// ---------- Language: all copy lives in content.js ----------

const LANGS = Object.keys(content);
const pick = (l, key) => key.split('.').reduce((o, k) => o?.[k], content[l]);
const t = (key) => pick(lang, key) ?? pick(LANGS[0], key) ?? '';
const saved = {
  get: () => { try { return localStorage.getItem('lang'); } catch { return null; } },
  set: (v) => { try { localStorage.setItem('lang', v); } catch { /* private mode: just don't remember */ } },
};
// ?lang=en in the URL wins, then the visitor's last choice, then the first language in content.js.
let lang = [new URLSearchParams(location.search).get('lang'), saved.get()].find((l) => content[l]) ?? LANGS[0];

const scrub = document.querySelector('[data-scrub]');
let words = [];
const el = (tag, text) => Object.assign(document.createElement(tag), { textContent: text });
function applyLang(next) {
  lang = next;
  root.lang = lang;
  document.title = t('meta.title');
  document.querySelector('meta[name="description"]').content = t('meta.description');
  document.querySelectorAll('[data-i18n]').forEach((n) => (n.textContent = t(n.dataset.i18n)));
  document.querySelectorAll('[data-i18n-label]').forEach((n) => n.setAttribute('aria-label', t(n.dataset.i18nLabel)));
  document.querySelectorAll('[data-rows]').forEach((dl) => dl.replaceChildren(
    ...(t(dl.dataset.rows) || []).map(({ label, value }) => {
      const row = document.createElement('div');
      row.append(el('dt', label), el('dd', value));
      return row;
    })));
  words = t('about.text').split(/\s+/).map((w) => el('span', w));
  scrub.replaceChildren(...words.flatMap((w, i) => (i ? [' ', w] : [w])));
  document.querySelector('.fallback')?.setAttribute('alt', t('fallbackAlt'));
}
applyLang(lang);
document.querySelector('[data-lang-toggle]').addEventListener('click', () => {
  applyLang(LANGS[(LANGS.indexOf(lang) + 1) % LANGS.length]);
  saved.set(lang);
});

// Pinned sections ([data-pin]) hold still while you scroll through them; progress(pin) runs 0..1.
const pins = [...document.querySelectorAll('[data-pin]')].map((el) => ({ el, start: 0, end: 1 }));
const pinOf = (node) => pins.find((p) => p.el.contains(node));
const progress = (pin) => clamp((scrollY - pin.start) / Math.max(1, pin.end - pin.start));
const panels = [...document.querySelectorAll('.panel')];
const pills = [...document.querySelectorAll('.pills span')];
const stepsPin = pinOf(panels[0]);
const packSlot = document.querySelector('[data-slot="kemasan"]');
const packPin = pinOf(packSlot);
const themed = [...document.querySelectorAll('main > section, footer')];
const slots = [...document.querySelectorAll('[data-slot]')];

// Scroll ranges where the box rests in each slot; between them it tumbles to the next one.
let holds = [];
function measure() {
  const vh = innerHeight, max = Math.max(0, root.scrollHeight - vh);
  const top = (el) => el.getBoundingClientRect().top + scrollY;
  pins.forEach((p) => {
    p.start = top(p.el);
    p.end = p.start + p.el.offsetHeight - vh;
  });
  holds = slots.map((el, i) => {
    if (i === 0) return [0, vh * 0.05];
    const pin = pinOf(el);
    if (pin) return [pin.start, pin.end];
    const c = clamp(top(el) + el.offsetHeight / 2 - vh / 2, 0, max);
    return [c - vh * 0.1, c + vh * 0.1];
  });
}
measure();
new ResizeObserver(measure).observe(document.body);
addEventListener('resize', measure);

let gl = null;
let themeFrom = 'paper', themeTo = 'paper', wipe = 1, step = -1;
function setTheme(name) {
  if (name === themeTo) return;
  if (wipe >= 0.5) themeFrom = themeTo; // whichever colour fills most of the screen now
  themeTo = name;
  wipe = reduced || !gl ? 1 : 0;
}

function updatePage(dt) {
  const y = scrollY, vh = innerHeight;
  const s = Math.min(2, Math.floor(progress(stepsPin) * 3));
  if (s !== step) {
    step = s;
    panels.forEach((p, i) => p.classList.toggle('on', i === s));
    pills.forEach((p, i) => p.classList.toggle('on', i === s));
  }
  const r = scrub.getBoundingClientRect();
  if (r.bottom > 0 && r.top < vh) {
    const p = reduced ? 1 : clamp((vh * 0.85 - r.top) / (r.height + vh * 0.35));
    words.forEach((w, i) => (w.style.opacity = 0.18 + 0.82 * clamp(p * words.length - i)));
  }
  const sec = themed.find((el) => {
    const b = el.getBoundingClientRect();
    return b.top <= vh / 2 && b.bottom > vh / 2;
  });
  if (sec) setTheme(sec.dataset.bg ?? panels[step].dataset.bg); // the steps section takes its step's colour
  wipe = Math.min(1, wipe + dt / 1.2);
  const shown = wipe < 0.5 ? themeFrom : themeTo;
  if (root.dataset.theme !== shown) root.dataset.theme = shown;
}

// ---------- WebGL: box, orbiting soft capsules, liquid background ----------

const BG_FRAG = /* glsl */ `
uniform vec2 uRes;     // drawing buffer, px
uniform float uTime;
uniform float uWipe;   // 0: all old colour, 1: all new colour
uniform vec3 uFrom;
uniform vec3 uTo;
uniform vec2 uCenter;  // box centre on screen, 0..1
uniform float uRays;
float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}
void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  float asp = uRes.x / uRes.y;
  vec2 p = vec2(uv.x * asp, uv.y);
  // liquid rising from the bottom, its waves strongest mid-wipe
  float level = mix(-0.3, 1.3, uWipe);
  float d = uv.y - level - sin(3.14159 * uWipe) * (
      0.045 * sin(p.x * 3.0 + uTime * 2.2)
    + 0.020 * sin(p.x * 7.3 - uTime * 3.1)
    + 0.008 * sin(p.x * 15.0 + uTime * 5.0));
  // droplets thrown ahead of the surface, melted into it
  for (int i = 0; i < 4; i++) {
    float f = float(i);
    vec2 c = vec2(fract(0.13 + f * 0.277) * asp, level + 0.07 + 0.05 * sin(uTime * 2.6 + f * 2.1) + 0.012 * f);
    d = smin(d, length(p - c) - (0.02 + 0.012 * fract(f * 0.618)), 0.07);
  }
  float aa = 1.5 / uRes.y;
  vec3 col = mix(uFrom, uTo, 1.0 - smoothstep(-aa, aa, d));
  col = mix(col, vec3(1.0), 0.45 * (1.0 - smoothstep(0.004, 0.008, abs(d + 0.012)))); // foam line
  // fourteen soft rays behind the box
  vec2 q = vec2((uv.x - uCenter.x) * asp, uv.y - uCenter.y);
  float r = length(q);
  float w = abs(fract(atan(q.y, q.x) * 2.2282 + uTime * 0.015) - 0.5);
  float ra = 3.0 / (uRes.y * max(r, 0.02));
  float ray = smoothstep(0.25 - ra, 0.25 + ra, w) * smoothstep(0.1, 0.3, r) * (1.0 - smoothstep(0.5, 1.3, r)) * uRays;
  float lum = dot(col, vec3(0.299, 0.587, 0.114));
  col = mix(col, lum > 0.5 ? col * 0.93 : mix(col, vec3(1.0), 0.1), ray);
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`;

function initGL() {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  // Phones report 3×; past 1.5× the GPU cost grows faster than anyone can see on a small screen.
  renderer.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 768 ? 1.5 : 1.75));
  renderer.setSize(innerWidth, innerHeight);
  renderer.toneMapping = THREE.NeutralToneMapping;
  document.querySelector('.scene').append(renderer.domElement);

  const FOV = 30, DIST = 10, VIEW_H = 2 * Math.tan((FOV * Math.PI) / 360) * DIST;
  const camera = new THREE.PerspectiveCamera(FOV, innerWidth / innerHeight, 1, 40);
  camera.position.z = DIST;
  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  addEventListener('resize', () => {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
  });

  const bgU = {
    uRes: { value: new THREE.Vector2() }, uTime: { value: 0 }, uWipe: { value: 1 },
    uFrom: { value: new THREE.Color() }, uTo: { value: new THREE.Color() },
    uCenter: { value: new THREE.Vector2(0.5, 0.5) }, uRays: { value: 0 },
  };
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: bgU, fragmentShader: BG_FRAG, depthTest: false, depthWrite: false,
    vertexShader: 'void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }',
  }));
  bg.frustumCulled = false;
  bg.renderOrder = -1;
  scene.add(bg);

  // The box: the front print is unwarped from the official render; the narrow sides are redrawn here to match it.
  const aniso = renderer.capabilities.getMaxAnisotropy();
  const tex = (t) => Object.assign(t, { colorSpace: THREE.SRGBColorSpace, anisotropy: aniso });
  const face = (w, h, draw) => {
    const c = Object.assign(document.createElement('canvas'), { width: w, height: h });
    const g = c.getContext('2d');
    g.fillStyle = BOX_RED; g.fillRect(0, 0, w, h);
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    draw?.(g, w, h);
    return tex(new THREE.CanvasTexture(c));
  };
  const side = face(400, 1176, (g, w, h) => {
    g.translate(w / 2, h / 2); g.rotate(Math.PI / 2); // reads top to bottom, like the real box
    g.font = `italic 700 64px ${BOX_FONT}`; g.fillText('ANTIROL Soft Capsule', 0, -44);
    g.font = `italic 400 46px ${BOX_FONT}`; g.fillText('12 capsules x 2 Sheets', 0, 44);
  });
  const lid = face(2048, 412, (g, w, h) => {
    g.translate(w * 0.72, h / 2); g.rotate(Math.PI); // the real box prints this to read from the back
    g.font = `600 72px ${BOX_FONT}`; g.fillText('ANTIROL Soft Capsule', 0, 0);
  });
  let clock = 0, start = Infinity; // the intro waits for the front print
  const front = tex(new THREE.TextureLoader().load(frontUrl, () => (start = clock), undefined, () => (start = clock)));
  const mat = (map) => new THREE.MeshStandardMaterial({ map, roughness: 0.45 });
  const card = new THREE.MeshStandardMaterial({ color: '#D9CFC2', roughness: 0.9 });
  // BoxGeometry face order: +x, -x, +y, -y, +z (front), -z (back). The +x end is drawn by the flap below.
  // ponytail: the back repeats the front print; draw a real back panel once its content is known.
  const box = new THREE.Mesh(new THREE.BoxGeometry(BOX.w, BOX.h, BOX.d),
    [new THREE.MeshBasicMaterial({ visible: false }), mat(side), mat(lid), mat(face(4, 4)), mat(front), mat(front)]);
  scene.add(box);
  // Inside of the carton: BackSide shows only the far walls, so it's seen through the open end and nowhere else.
  box.add(new THREE.Mesh(new THREE.BoxGeometry(BOX.w - 0.02, BOX.h - 0.02, BOX.d - 0.02), card.clone().setValues({ side: THREE.BackSide })));
  // The +x end is a tuck flap hinged on its back edge; rotating the hinge about y swings it open like a door.
  const hinge = new THREE.Object3D();
  hinge.position.set(BOX.w / 2 - 0.01, 0, -BOX.d / 2);
  hinge.add(new THREE.Mesh(new THREE.BoxGeometry(0.01, BOX.h, BOX.d).translate(0.005, 0, BOX.d / 2), [mat(side), card, card, card, card, card]));
  box.add(hinge);

  // One blister of 12 soft capsules, matching the real pack (reference photos): 4 × 3 pockets on rose-pink
  // embossed foil, rounded corners, about 1.9 : 1. It waits inside the carton, empty, until the box is opened.
  const BL = { w: 2.5, h: 1.3 };
  const POCKETS = Array.from({ length: 12 }, (_, k) => new THREE.Vector3(((k % 4) - 1.5) * 0.6, (1 - Math.floor(k / 4)) * 0.41, 0.112));
  const foil = (() => {
    const W = 1000, H = 520, c = Object.assign(document.createElement('canvas'), { width: W, height: H });
    const g = c.getContext('2d');
    g.fillStyle = '#D898AD'; g.fillRect(0, 0, W, H);
    g.lineWidth = 2;
    for (let i = -H; i < W; i += 9) { // diagonal knurl, like the embossed foil in the photos
      g.strokeStyle = 'rgba(255,255,255,.22)'; g.beginPath(); g.moveTo(i, 0); g.lineTo(i + H, H); g.stroke();
      g.strokeStyle = 'rgba(110,40,70,.16)'; g.beginPath(); g.moveTo(i + H, 0); g.lineTo(i, H); g.stroke();
    }
    for (const p of POCKETS) { // the pale flattened ring where each pocket is formed
      const x = (p.x / BL.w + 0.5) * W, y = (0.5 - p.y / BL.h) * H;
      g.lineWidth = 12; g.strokeStyle = 'rgba(255,240,245,.5)'; // on the dome's base, so the two read as one ring
      g.beginPath(); g.ellipse(x, y, (0.24 / BL.w) * W, (0.17 / BL.h) * H, 0, 0, Math.PI * 2); g.stroke();
    }
    const t = tex(new THREE.CanvasTexture(c));
    t.repeat.set(1 / BL.w, 1 / BL.h); t.offset.set(0.5, 0.5); // ExtrudeGeometry UVs are shape coordinates
    return t;
  })();
  const r = 0.12, hw = BL.w / 2, hh = BL.h / 2;
  const outline = new THREE.Shape().moveTo(-hw + r, -hh).lineTo(hw - r, -hh).quadraticCurveTo(hw, -hh, hw, -hh + r)
    .lineTo(hw, hh - r).quadraticCurveTo(hw, hh, hw - r, hh).lineTo(-hw + r, hh).quadraticCurveTo(-hw, hh, -hw, hh - r)
    .lineTo(-hw, -hh + r).quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  const blister = new THREE.Group();
  blister.add(new THREE.Mesh(
    new THREE.ExtrudeGeometry(outline, { depth: 0.02, bevelEnabled: false }).translate(0, 0, -0.01),
    [new THREE.MeshStandardMaterial({ map: foil, metalness: 0.45, roughness: 0.32 }), // faces
      new THREE.MeshStandardMaterial({ color: '#E6E8EC', metalness: 0.6, roughness: 0.3 })])); // edges
  const domes = new THREE.InstancedMesh(
    new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2).scale(0.235, 0.165, 0.23),
    new THREE.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: 0.22, roughness: 0.04, clearcoat: 1, depthWrite: false }),
    POCKETS.length);
  POCKETS.forEach((p, k) => domes.setMatrixAt(k, new THREE.Matrix4().makeTranslation(p.x, p.y, 0.01)));
  blister.add(domes);
  box.add(blister);

  // Soft capsules: one instanced ellipsoid, orbiting outside the box's bounding sphere (r ≈ 2).
  // There are exactly as many as blister pockets, because at the end they all land in it.
  const N = POCKETS.length;
  const caps = new THREE.InstancedMesh(
    new THREE.SphereGeometry(1, 32, 16).scale(1, 0.66, 0.55), // short oval softgel, as in the photos
    // Clear golden gelatin, glossy. No transmission: it re-renders the whole scene every frame, too costly on phones.
    Object.assign(new THREE.MeshPhysicalMaterial({
      color: '#B38A16', roughness: 0.03, clearcoat: 1, clearcoatRoughness: 0.02, ior: 1.5, envMapIntensity: 1.6,
      emissive: new THREE.Color('#C9A21E'),
    }), {
      // Fake translucency: a narrow glow through the middle, edges falling off to deep amber.
      onBeforeCompile: (sh) => {
        sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', `
          float facing = abs(dot(normal, normalize(vViewPosition)));
          diffuseColor.rgb *= mix(0.3, 0.85, facing);
          totalEmissiveRadiance *= 0.05 + 0.95 * pow(facing, 4.0);`);
      },
    }), N);
  caps.frustumCulled = false;
  scene.add(caps);
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const orbit = Array.from({ length: N }, (_, k) => ({
    r: 2.1 + rnd() * 0.55, y: (rnd() - 0.5) * 2.4, inc: (rnd() - 0.5) * 0.5, a: rnd() * Math.PI * 2,
    w: (0.22 + rnd() * 0.25) * (k % 2 ? -1 : 1), size: 0.17 + rnd() * 0.08, sx: rnd() - 0.5, sy: rnd() - 0.5,
  }));

  // Pointer: the box leans toward the mouse; clicking it gives it a spin.
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  let px = 0.5, py = 0.5, hover = false, yaw = 0, flick = 0, pulse = 0, leanX = 0, leanZ = 0;
  const hitsBox = (e) => {
    ndc.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2);
    ray.setFromCamera(ndc, camera);
    return ray.intersectObject(box, false).length > 0;
  };
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    px = e.clientX / innerWidth; py = e.clientY / innerHeight;
    const h = hitsBox(e);
    if (h !== hover) document.body.classList.toggle('over-box', (hover = h));
  }, { passive: true });
  addEventListener('click', (e) => {
    if (!e.target.closest('a, button') && hitsBox(e)) { flick += 8; pulse = 1; }
  });

  const POSE_Q = POSES.map(([x, y, z]) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z)));
  const q = new THREE.Quaternion(), tq = new THREE.Quaternion(), bq = new THREE.Quaternion(), e = new THREE.Euler();
  const v = new THREE.Vector3(), v2 = new THREE.Vector3(), sc = new THREE.Vector3(), m = new THREE.Matrix4();
  const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1);
  // The opened box and its blister sit side by side on wide screens, stacked on tall ones.
  const isWide = (r) => r.width > r.height * 1.6;
  // A DOM slot's centre and size, in world units at z = 0. The pack slot must fit box + blister.
  const slotWorld = (el) => {
    const r = el.getBoundingClientRect(), f = VIEW_H / innerHeight;
    // Stacked (phones): leave room right of the box for the open flap, which swings out about 0.6 units.
    const [fw, fh] = el !== packSlot ? [3.9, 2.6] : isWide(r) ? [6.6, 2.7] : [4.6, 4.0];
    return {
      x: (r.left + r.width / 2 - innerWidth / 2) * f,
      y: (innerHeight / 2 - r.top - r.height / 2) * f,
      s: Math.min((r.width * f) / fw, (r.height * f) / fh),
    };
  };

  return {
    render(dt) {
      if (!reduced) clock += dt;
      const T = clock - start;
      const drop = reduced ? 1 : backOut(clamp((T - 0.15) / 1.0));
      const spin = reduced ? 1 : 1 - (1 - clamp((T - 0.15) / 1.8)) ** 3;
      const burst = reduced ? 1 : backOut(clamp((T - 1.1) / 1.0), 1.6);

      // Which slot pair are we between, and how far along?
      const y = scrollY, n = slots.length;
      let i = 0;
      while (i < n - 1 && y >= holds[i + 1][0]) i++;
      const j = Math.min(i + 1, n - 1);
      const t = i < n - 1 && y > holds[i][1] ? smoother(clamp((y - holds[i][1]) / Math.max(1, holds[j][0] - holds[i][1]))) : 0;
      const A = slotWorld(slots[i]), B = slotWorld(slots[j]);
      const settle = i === n - 1 ? 1 : i === n - 2 ? t : 0; // face the front in the last slot

      flick *= Math.exp(-1.5 * dt);
      pulse *= Math.exp(-5 * dt);
      yaw += ((reduced ? 0 : 0.3) * (1 - settle) + flick) * dt;
      if (flick < 0.5) yaw += (Math.round(yaw / (Math.PI * 2)) * Math.PI * 2 - yaw) * damp(4, dt) * settle;
      leanX += ((py - 0.5) * 0.3 * (1 - settle) - leanX) * damp(4, dt);
      leanZ += ((0.5 - px) * 0.3 * (1 - settle) - leanZ) * damp(4, dt);

      q.slerpQuaternions(POSE_Q[i], POSE_Q[j], t);
      if (!reduced) { // the tumble: a full flip plus a sway, peaking mid-way
        const dir = i % 2 ? -1 : 1;
        q.multiply(tq.setFromAxisAngle(Z, Math.sin(Math.PI * t) * 0.4 * dir));
        q.multiply(tq.setFromAxisAngle(X, dir * Math.PI * 2 * t));
      }
      // Opening sequence, scrubbed by scrolling through the pack section:
      // turn to show the end, flap up, blister slides out, blister moves beside the box, capsules land one by one.
      const op = reduced ? 1 : progress(packPin);
      const seg = (a, b) => smoother(clamp((op - a) / (b - a)));
      const turn = seg(0.04, 0.18) * (1 - seg(0.42, 0.58));
      const present = seg(0.42, 0.58);
      const wide = isWide(packSlot.getBoundingClientRect());
      hinge.rotation.y = seg(0.12, 0.26) * 2;
      v.set(seg(0.24, 0.44) * (BOX.w / 2 + BL.w / 2 + 0.15), 0, -0.1);
      v2.set(wide ? BOX.w / 2 + 0.3 + BL.w / 2 : 0, wide ? 0 : -(BOX.h / 2 + 0.3 + BL.h / 2), 0.25);
      blister.position.lerpVectors(v, v2, present).z += Math.sin(Math.PI * present) * 0.9; // pass in front of the box
      blister.rotation.set(-0.38 * present, -0.12 * present, 0); // tilt back so the pockets show their depth, as in the photos

      q.multiply(tq.setFromAxisAngle(Y, yaw - (1 - spin) * 9 - 0.75 * turn));
      q.premultiply(tq.setFromEuler(e.set(leanX, 0, leanZ)));
      box.quaternion.copy(q);
      const s = lerp(A.s, B.s, t);
      box.position.set(lerp(A.x, B.x, t), lerp(A.y, B.y, t) + (1 - drop) * VIEW_H * 1.1, Math.sin(Math.PI * t) * 1.2);
      box.position.x -= (wide ? (BL.w + 0.3) / 2 : 0.31) * present * s; // centre the pair; on phones, the box + open flap
      box.position.y += wide ? 0 : present * (BL.h + 0.3) / 2 * s;
      box.scale.setScalar(s * (1 + 0.06 * pulse));
      box.updateMatrixWorld(true);
      blister.getWorldQuaternion(bq);

      for (let k = 0; k < N; k++) {
        const o = orbit[k];
        if (!reduced) o.a += dt * o.w * (1 + flick * 0.12);
        const R = o.r * (0.3 + 0.7 * burst);
        v.set(Math.cos(o.a) * R, o.y * burst + Math.sin(o.a) * R * o.inc, Math.sin(o.a) * R).multiplyScalar(s).add(box.position);
        tq.setFromEuler(e.set(clock * o.sx + k, clock * o.sy + k * 2, k));
        let size = o.size * s * burst;
        const land = seg(0.58 + k * 0.026, 0.68 + k * 0.026); // the assembly: each capsule arcs into its pocket
        if (land > 0) {
          v.lerp(v2.copy(POCKETS[k]).applyMatrix4(blister.matrixWorld), land).z += Math.sin(Math.PI * land) * 1.2 * s;
          tq.slerp(bq, land);
          size = lerp(size, 0.185 * s, land);
        }
        caps.setMatrixAt(k, m.compose(v, tq, sc.setScalar(size)));
      }
      caps.instanceMatrix.needsUpdate = true;

      renderer.getDrawingBufferSize(bgU.uRes.value);
      bgU.uTime.value = clock;
      bgU.uFrom.value.set(THEMES[themeFrom]);
      bgU.uTo.value.set(THEMES[themeTo]);
      bgU.uWipe.value = smoother(wipe);
      v.copy(box.position).project(camera);
      bgU.uCenter.value.set(v.x * 0.5 + 0.5, v.y * 0.5 + 0.5);
      bgU.uRays.value = drop * clamp(1 - y / (innerHeight * 0.6));
      renderer.render(scene, camera);
    },
  };
}

try { gl = initGL(); } catch (err) { console.warn('WebGL unavailable, showing the packshot instead.', err); }
if (!gl) {
  root.classList.add('no-gl');
  slots[0].append(Object.assign(new Image(), { src: packshotUrl, alt: t('fallbackAlt'), className: 'fallback' }));
}

let last = performance.now();
requestAnimationFrame(function loop(now) {
  const dt = Math.min((now - last) / 1000, 0.1);
  last = now;
  lenis?.raf(now);
  updatePage(dt);
  gl?.render(dt);
  requestAnimationFrame(loop);
});
