// Live 3D scenes (three.js). Loaded only on pages that contain a .scene3d element, and only when it comes near the screen.
// Text never lives here: every label is in the chapter HTML, so both languages come from the build.
import * as T from './vendor/three-0.187.min.js';

const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
const COL = { navy: 0x20264A, floor: 0x2B3260, teal: 0x2EC4B6, dark: 0x1B8F86, gold: 0xFFC83D, ink: 0x17324D, white: 0xFFFFFF, cyan: 0x5FFBF1, green: 0x5DBB63 };
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));

/* One stage per .scene3d: renderer, camera, lights, floor, finger orbit. It draws only while visible and only when something changed. */
class Stage {
  constructor(host, opt = {}) {
    this.host = host;
    const r = this.renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'low-power' });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    r.shadowMap.enabled = true;
    r.shadowMap.type = T.PCFShadowMap;
    this.scene = new T.Scene();
    this.scene.background = new T.Color(opt.bg === undefined ? COL.navy : opt.bg);
    this.camera = new T.PerspectiveCamera(32, 4 / 3, 0.1, 60);
    this.camera.position.set(3.4, 2.5, 4.9);
    this.hemi = new T.HemisphereLight(0xffffff, 0x4A5196, 1.7);
    this.scene.add(this.hemi);
    const sun = this.sun = new T.DirectionalLight(0xffffff, 2.4);
    sun.position.set(3.5, 6, 4);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -3, right: 3, top: 3.5, bottom: -1, near: 1, far: 16 });
    this.scene.add(sun);
    if (opt.floor !== false) {
      const floor = this.floor = new T.Mesh(new T.CircleGeometry(3.1, 48), new T.MeshStandardMaterial({ color: COL.floor, roughness: 1 }));
      floor.rotation.x = -Math.PI / 2;
      floor.receiveShadow = true;
      this.scene.add(floor);
    }
    host.appendChild(r.domElement);
    this.visible = false; this.dirty = true; this.tick = null;
    new ResizeObserver(() => this.resize()).observe(host);
    new IntersectionObserver(es => { this.visible = es[0].isIntersecting; if (this.visible) this.loop(); }, { rootMargin: '80px' }).observe(host);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) this.loop(); });
    host.classList.add('s3-on');
    if (opt.orbit === false) {                      // a scripted camera: nothing to drag
      this.controls = { autoRotate: false, update: () => false };
      host.classList.add('s3-fixed');
      this.resize();
      return;
    }
    const c = this.controls = new T.OrbitControls(this.camera, r.domElement);
    c.target.set(0, 1.15, 0);
    c.enablePan = false;
    c.enableDamping = true;
    c.minDistance = 3.4; c.maxDistance = 9;
    c.minPolarAngle = 0.5; c.maxPolarAngle = 1.5;
    c.autoRotate = !REDUCE; c.autoRotateSpeed = 1.4;
    r.domElement.style.touchAction = 'pan-y';            // a vertical swipe still scrolls the page
    c.addEventListener('start', () => { c.autoRotate = false; host.classList.add('s3-touched'); });
    c.addEventListener('change', () => { this.dirty = true; });
    this.resize();
  }
  resize() {
    const w = this.host.clientWidth, h = this.host.clientHeight;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.dirty = true; this.loop();
  }
  loop() {
    if (this.raf) return;
    const step = () => {
      this.raf = 0;
      if (!this.visible || document.hidden) return;
      const moving = this.controls.update() || this.controls.autoRotate;
      if (this.tick && this.tick()) this.dirty = true;
      if (this.dirty || moving) { this.renderer.render(this.scene, this.camera); this.dirty = false; if (this.after) this.after(); }
      this.raf = requestAnimationFrame(step);
    };
    this.raf = requestAnimationFrame(step);
  }
}

/* The mascot in 3D, built from simple shapes. detail 0..2 = how many segments each round part gets (LOD0 .. LOD2). */
function robot(detail) {
  const seg = [28, 12, 6][detail], g = new T.Group();
  const mat = c => new T.MeshStandardMaterial({ color: c, roughness: 0.55, metalness: 0.05, flatShading: detail === 2 });
  const add = (geo, color, x, y, z, fn) => { const m = new T.Mesh(geo, mat(color)); m.position.set(x, y, z); m.castShadow = true; if (fn) fn(m); g.add(m); return m; };
  const half = Math.max(4, Math.round(seg * 0.66));
  for (const s of [-1, 1]) {
    add(new T.CylinderGeometry(0.16, 0.17, 0.36, seg), COL.dark, 0.22 * s, 0.18, 0);                                   // legs
    add(new T.CapsuleGeometry(0.11, 0.36, Math.max(2, seg / 4 | 0), seg), COL.dark, 0.66 * s, 0.76, 0);                 // arms
    add(new T.CylinderGeometry(0.13, 0.13, 0.12, seg), COL.dark, 0.72 * s, 1.62, 0, m => { m.rotation.z = Math.PI / 2; }); // ears
    add(new T.SphereGeometry(0.15, seg, half), COL.white, 0.24 * s, 1.66, 0.5, m => { m.scale.z = 0.5; });               // eyes
    add(new T.SphereGeometry(0.07, Math.max(6, seg / 2 | 0), Math.max(4, half / 2 | 0)), COL.ink, 0.25 * s, 1.65, 0.58);
  }
  add(new T.CylinderGeometry(0.5, 0.46, 0.78, seg), COL.teal, 0, 0.75, 0);                                               // body
  add(new T.CylinderGeometry(0.12, 0.12, 0.05, seg), COL.gold, 0, 0.8, 0.49, m => { m.rotation.x = Math.PI / 2; });      // chest light
  add(new T.SphereGeometry(0.62, seg, half), COL.teal, 0, 1.62, 0, m => { m.scale.set(1.12, 0.82, 0.95); });             // head
  add(new T.BoxGeometry(0.3, 0.06, 0.05), COL.ink, 0, 1.42, 0.55);                                                       // mouth
  add(new T.CylinderGeometry(0.025, 0.025, 0.32, 6), COL.ink, 0, 2.26, 0);                                               // antenna
  add(new T.SphereGeometry(0.09, Math.max(6, seg / 2 | 0), Math.max(4, half / 2 | 0)), COL.gold, 0, 2.46, 0);
  return g;
}
/* The same robot with joints: every limb hangs from a pivot, so it can be posed and its skeleton can be shown. */
function rigBot() {
  const seg = 22, half = 14, root = new T.Group(), mats = [];
  const mat = c => { const m = new T.MeshStandardMaterial({ color: c, roughness: 0.55, metalness: 0.05 }); mats.push(m); return m; };
  const mesh = (parent, geo, color, x, y, z, fn) => { const m = new T.Mesh(geo, mat(color)); m.position.set(x, y, z); m.castShadow = true; if (fn) fn(m); parent.add(m); return m; };
  const pivot = (parent, x, y, z) => { const g = new T.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const mark = (parent, x, y, z) => { const o = new T.Object3D(); o.position.set(x, y, z); parent.add(o); return o; };
  const hips = pivot(root, 0, 0.36, 0), torso = pivot(hips, 0, 0, 0), head = pivot(torso, 0, 0.8, 0);
  mesh(torso, new T.CylinderGeometry(0.5, 0.46, 0.78, seg), COL.teal, 0, 0.39, 0);
  mesh(torso, new T.CylinderGeometry(0.12, 0.12, 0.05, seg), COL.gold, 0, 0.44, 0.49, m => { m.rotation.x = Math.PI / 2; });
  mesh(head, new T.SphereGeometry(0.62, seg, half), COL.teal, 0, 0.46, 0, m => { m.scale.set(1.12, 0.82, 0.95); });
  mesh(head, new T.BoxGeometry(0.3, 0.06, 0.05), COL.ink, 0, 0.26, 0.55);
  mesh(head, new T.CylinderGeometry(0.025, 0.025, 0.32, 6), COL.ink, 0, 1.1, 0);
  mesh(head, new T.SphereGeometry(0.09, 12, 8), COL.gold, 0, 1.3, 0);
  const J = { root: mark(root, 0, 0, 0), hips: mark(hips, 0, 0, 0), chest: mark(torso, 0, 0.72, 0), head: mark(head, 0, 0.46, 0), top: mark(head, 0, 1.3, 0) };
  const arms = [], legs = [];
  for (const s of [-1, 1]) {
    mesh(head, new T.CylinderGeometry(0.13, 0.13, 0.12, seg), COL.dark, 0.72 * s, 0.46, 0, m => { m.rotation.z = Math.PI / 2; });
    mesh(head, new T.SphereGeometry(0.15, seg, half), COL.white, 0.24 * s, 0.5, 0.5, m => { m.scale.z = 0.5; });
    mesh(head, new T.SphereGeometry(0.07, 12, 8), COL.ink, 0.25 * s, 0.49, 0.58);
    const arm = pivot(torso, 0.66 * s, 0.66, 0); arms.push(arm);
    mesh(arm, new T.CapsuleGeometry(0.11, 0.36, 5, seg), COL.dark, 0, -0.24, 0);
    const leg = pivot(hips, 0.22 * s, 0, 0); legs.push(leg);
    mesh(leg, new T.CylinderGeometry(0.16, 0.17, 0.36, seg), COL.dark, 0, -0.18, 0);
    const k = s < 0 ? 'L' : 'R';
    J['sh' + k] = mark(arm, 0, 0, 0); J['hand' + k] = mark(arm, 0, -0.5, 0); J['hip' + k] = mark(leg, 0, 0, 0); J['foot' + k] = mark(leg, 0, -0.36, 0);
  }
  const pairs = [['root', 'hips'], ['hips', 'chest'], ['chest', 'head'], ['head', 'top'], ['chest', 'shL'], ['shL', 'handL'], ['chest', 'shR'], ['shR', 'handR'], ['hips', 'hipL'], ['hipL', 'footL'], ['hips', 'hipR'], ['hipR', 'footR']];
  return { root, hips, torso, head, arms, legs, J, pairs, mats };
}
const triangles = g => { let n = 0; g.traverse(o => { if (o.isMesh) n += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; }); return Math.round(n); };

const ease = x => x * x * (3 - 2 * x), clamp = (x, a, b) => Math.min(b, Math.max(a, x));

/* One pose of the jointed robot: the named state at time t. It bends the joints only; where the robot stands belongs to its parent. */
function poseRig(R, state, t) {
  const { root, torso, head, arms, legs } = R;
  root.position.set(0, 0, 0); root.rotation.set(0, 0, 0); torso.rotation.set(0, 0, 0); torso.scale.set(1, 1, 1); head.rotation.set(0, 0, 0);
  arms.forEach((a, i) => a.rotation.set(0, 0, (i ? 1 : -1) * 0.12)); legs.forEach(l => l.rotation.set(0, 0, 0));
  if (state === 'idle') {
    const b = Math.sin(t * 2.2); torso.scale.y = 1 + b * 0.025; head.rotation.z = Math.sin(t * 1.1) * 0.05;
    arms.forEach((a, i) => { a.rotation.z = (i ? 1 : -1) * (0.14 + b * 0.04); });
  } else if (state === 'run') {
    const s = Math.sin(t * 11); root.position.y = Math.abs(Math.cos(t * 11)) * 0.1; torso.rotation.x = 0.2;
    legs[0].rotation.x = s * 0.95; legs[1].rotation.x = -s * 0.95; arms[0].rotation.x = -s * 1.1; arms[1].rotation.x = s * 1.1; head.rotation.x = -0.1;
  } else if (state === 'jump') {
    const u = (t % 1.5) / 1.5;
    if (u < 0.18) { const k = ease(u / 0.18); torso.scale.y = 1 - 0.2 * k; arms.forEach(a => { a.rotation.x = 0.7 * k; }); }
    else if (u < 0.78) { const k = (u - 0.18) / 0.6; root.position.y = Math.sin(k * Math.PI) * 0.95; torso.scale.y = 1.06; arms.forEach(a => { a.rotation.x = -2.5; }); legs.forEach(l => { l.rotation.x = -0.5 * Math.sin(k * Math.PI); }); }
    else { const k = 1 - ease((u - 0.78) / 0.22); torso.scale.y = 1 - 0.16 * k; }
  } else if (state === 'attack') {
    const u = (t % 1.0) / 1.0, w = u < 0.3 ? -ease(u / 0.3) * 2.4 : u < 0.45 ? -2.4 + ease((u - 0.3) / 0.15) * 3.2 : 0.8 * (1 - ease((u - 0.45) / 0.55));
    arms[1].rotation.x = w; torso.rotation.y = -w * 0.18; torso.rotation.x = u > 0.3 && u < 0.6 ? 0.18 : 0; root.position.z = u > 0.3 && u < 0.6 ? 0.18 : 0;
  } else if (state === 'hit') {
    const u = (t % 1.1) / 1.1, k = u < 0.15 ? ease(u / 0.15) : 1 - ease(clamp((u - 0.15) / 0.5, 0, 1));
    torso.rotation.x = -0.4 * k; head.rotation.x = -0.35 * k; root.position.z = -0.35 * k; arms.forEach((a, i) => { a.rotation.z = (i ? 1 : -1) * (0.12 + 0.9 * k); });
    R.mats.forEach(m => { m.emissive.setHex(k > 0.6 && u < 0.2 ? 0xffffff : 0); m.emissiveIntensity = 0.7; });
  } else if (state === 'death') {
    const u = (t % 2.6) / 2.6, k = u < 0.28 ? ease(u / 0.28) : u < 0.85 ? 1 : 1 - ease((u - 0.85) / 0.15);
    root.rotation.x = -Math.PI / 2 * k; root.position.y = 0.45 * k; root.position.z = -0.5 * k; arms.forEach((a, i) => { a.rotation.z = (i ? 1 : -1) * (0.12 + 1.1 * k); });
  }
  else if (state === 'air') { torso.scale.y = 1.06; arms.forEach(a => { a.rotation.x = -2.5; }); legs.forEach(l => { l.rotation.x = -0.4; }); }
  if (state !== 'hit') R.mats.forEach(m => m.emissive.setHex(0));
}

/* A robot the reader walks around: the outer group holds the place and the heading, the rig inside plays the pose. */
function Actor(scene, scale) {
  const R = rigBot(), g = new T.Group(); g.add(R.root); if (scale) g.scale.setScalar(scale); scene.add(g);
  return { R, g, yaw: 0 };
}
const turn = (A, dx, dz, dt) => { const d = Math.atan2(dx, dz) - A.yaw; A.yaw += Math.atan2(Math.sin(d), Math.cos(d)) * Math.min(1, dt * 12); A.g.rotation.y = A.yaw; };
const FWD = new T.Vector3();
/* Stick to world: "up" on the stick is away from the camera, so the robot always goes where the thumb points. */
const steer = (camera, pad, out) => { camera.getWorldDirection(FWD); FWD.y = 0; FWD.normalize(); out.x = FWD.x * pad.y - FWD.z * pad.x; out.z = FWD.z * pad.y + FWD.x * pad.x; return Math.hypot(out.x, out.z) > 0.05; };

/* The orbit camera keeps the robot in the picture: its target and the camera slide together, so the reader's own angle stays. */
const follow = (stage, at, part, dt) => {
  const t = stage.controls.target, k = Math.min(1, dt * 4), dx = (at.x * part - t.x) * k, dz = (at.z * part - t.z) * k;
  if (Math.abs(dx) + Math.abs(dz) < 1e-4) return;
  t.x += dx; t.z += dz; stage.camera.position.x += dx; stage.camera.position.z += dz; stage.dirty = true;
};

/* The reader's hands: a stick and buttons drawn over the stage (their words live in the chapter's HTML), and the keyboard while the stage has focus. */
function Pad(stage, act) {
  const host = stage.host, box = host.querySelector('.s3-pad'), pad = { x: 0, y: 0 };
  if (!box) return pad;
  const stick = box.querySelector('.s3-stick'), knob = stick.firstElementChild, keys = {};
  let sx = 0, sy = 0, held = null;
  const wake = () => { host.classList.add('s3-touched'); stage.controls.autoRotate = false; stage.loop(); };
  const sync = () => {
    const x = sx + (keys.r ? 1 : 0) - (keys.l ? 1 : 0), y = sy + (keys.u ? 1 : 0) - (keys.d ? 1 : 0), m = Math.max(1, Math.hypot(x, y));
    pad.x = x / m; pad.y = y / m; wake();
  };
  const drag = e => {
    const r = stick.getBoundingClientRect(), R = r.width / 2; let x = (e.clientX - r.left - R) / R, y = (e.clientY - r.top - R) / R;
    const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; }
    sx = x; sy = -y; knob.style.transform = 'translate(' + (x * R * 0.5).toFixed(1) + 'px,' + (y * R * 0.5).toFixed(1) + 'px)'; sync();
  };
  const drop = e => { if (e.pointerId !== held) return; held = null; sx = sy = 0; knob.style.transform = ''; sync(); };
  stick.addEventListener('pointerdown', e => { held = e.pointerId; try { stick.setPointerCapture(held); } catch (x) { /* a synthetic pointer cannot be captured */ } host.focus({ preventScroll: true }); drag(e); e.preventDefault(); });
  stick.addEventListener('pointermove', e => { if (e.pointerId === held) drag(e); });
  stick.addEventListener('pointerup', drop); stick.addEventListener('pointercancel', drop);
  $$('.s3-btn', box).forEach(b => {
    const fire = () => { act(b.getAttribute('data-v')); wake(); };
    b.addEventListener('pointerdown', e => { e.preventDefault(); host.focus({ preventScroll: true }); fire(); });
    b.addEventListener('click', e => { if (!e.detail) fire(); });          // a keyboard press on the button itself
  });
  const KEY = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd' };
  host.tabIndex = 0;
  host.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = KEY[e.code];
    if (k) { keys[k] = true; sync(); e.preventDefault(); }
    else if (e.code === 'Space') { if (!e.repeat) { act('jump'); wake(); } e.preventDefault(); }
    else if (e.code === 'KeyX' || e.code === 'KeyF') { if (!e.repeat) { act('attack'); wake(); } }
  });
  host.addEventListener('keyup', e => { const k = KEY[e.code]; if (k) { keys[k] = false; sync(); } });
  host.addEventListener('focusout', e => { if (host.contains(e.relatedTarget)) return; keys.l = keys.r = keys.u = keys.d = false; if (pad.x || pad.y) sync(); });
  stage.renderer.domElement.addEventListener('pointerdown', () => host.focus({ preventScroll: true }));
  // a finger on a computer's touch screen brings the stick back; a mouse over the stage hands it the keyboard
  host.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') host.classList.add('s3-finger'); }, true);
  host.addEventListener('pointerenter', e => { const el = document.activeElement; if (e.pointerType === 'mouse' && (!el || el === document.body)) host.focus({ preventScroll: true }); });
  host.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && document.activeElement === host) host.blur(); });
  return pad;
}

const SCENES = {
  /* Model viewer: turn the mascot, see its mesh, its face directions and its collider, and lower its detail level. */
  model(stage, panel) {
    const wire = new T.MeshBasicMaterial({ color: COL.cyan, wireframe: true });
    const normals = new T.MeshNormalMaterial();
    const hull = new T.LineSegments(new T.EdgesGeometry(new T.CylinderGeometry(0.9, 0.9, 2.6, 12)), new T.LineBasicMaterial({ color: COL.green }));
    hull.position.y = 1.3; hull.visible = false; stage.scene.add(hull);
    let bot = null, mode = 'solid', lod = 0;
    const out = k => panel.querySelector('[data-s3="' + k + '"]');
    const paint = () => {
      bot.traverse(o => {
        if (!o.isMesh) return;
        o.userData.m = o.userData.m || o.material;
        o.material = mode === 'wire' ? wire : mode === 'normals' ? normals : o.userData.m;
        o.userData.m.transparent = mode === 'collider'; o.userData.m.opacity = mode === 'collider' ? 0.45 : 1;
        o.castShadow = mode !== 'wire';
      });
      hull.visible = mode === 'collider';
      stage.dirty = true;
    };
    const build = () => {
      if (bot) { stage.scene.remove(bot); bot.traverse(o => { if (o.isMesh) o.geometry.dispose(); }); }
      bot = robot(lod); stage.scene.add(bot); paint();
      if (out('tris')) out('tris').textContent = triangles(bot).toLocaleString('en-US');
      if (out('lodOut')) out('lodOut').textContent = 'LOD' + lod;
    };
    stage.after = () => { if (out('calls')) out('calls').textContent = stage.renderer.info.render.calls; };
    const chips = panel.querySelector('[data-s3="mode"]');
    if (chips) chips.addEventListener('click', e => {
      const b = e.target.closest('.chip'); if (!b) return;
      $$('.chip', chips).forEach(c => c.classList.toggle('on', c === b));
      mode = b.getAttribute('data-v'); paint();
    });
    const range = panel.querySelector('[data-s3="lod"]');
    if (range) range.addEventListener('input', () => { lod = +range.value; build(); });
    build();
  },

  /* Light lab: one light walks around the robot; shadow, rim light and glow switch on and off. */
  light(stage, panel) {
    stage.controls.autoRotate = false;
    stage.hemi.intensity = 0.6;
    stage.camera.position.set(3.9, 2.9, 5.7);
    const bot = robot(0); stage.scene.add(bot);
    const sun = stage.sun, id = k => panel.querySelector('#' + k);
    const lamp = new T.Mesh(new T.SphereGeometry(0.17, 20, 14), new T.MeshBasicMaterial({ color: 0xFFE27A }));
    stage.scene.add(lamp);
    const rim = new T.DirectionalLight(0xffffff, 0); stage.scene.add(rim);
    const cv = document.createElement('canvas'); cv.width = cv.height = 128;
    const g = cv.getContext('2d'), gr = g.createRadialGradient(64, 64, 6, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(0.45, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    const halo = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(cv), color: COL.cyan, transparent: true, depthWrite: false, blending: T.AdditiveBlending }));
    halo.scale.set(4.6, 4.6, 1); halo.position.set(0, 1.35, 0); halo.visible = false; stage.scene.add(halo);
    const inner = new T.PointLight(COL.cyan, 0, 6); inner.position.set(0, 1.4, 1.2); stage.scene.add(inner);
    const A = id('lightA'), S = id('lt-shadow'), R = id('lt-rim'), G = id('lt-glow');
    const update = () => {
      const a = (A ? +A.value : 135) * Math.PI / 180, cx = Math.cos(a), cz = Math.sin(a);
      sun.position.set(cx * 4.4, 4.8, cz * 4.4);
      lamp.position.set(cx * 1.9, 2.75, cz * 1.9);
      sun.castShadow = !S || S.checked;
      rim.position.set(-cx * 4, 2.6, -cz * 4); rim.intensity = R && R.checked ? 2.6 : 0;
      const glow = !!(G && G.checked);
      halo.visible = glow; inner.intensity = glow ? 5 : 0;
      bot.traverse(o => { if (o.isMesh && o.material.color.getHex() === COL.gold) { o.material.emissive.setHex(glow ? COL.gold : 0); o.material.emissiveIntensity = 0.9; } });
      stage.dirty = true;
    };
    [A, S, R, G].forEach(el => { if (el) { el.addEventListener('input', update); el.addEventListener('change', update); } });
    update();
  },

  /* Camera angles: one small level the reader walks through, and five cameras that follow the robot. */
  views(stage, panel) {
    const sc = stage.scene, M = (geo, color, x, y, z, fn) => { const m = new T.Mesh(geo, new T.MeshStandardMaterial({ color, roughness: 0.9 })); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; if (fn) fn(m); sc.add(m); return m; };
    M(new T.PlaneGeometry(18, 30), 0x7CC98A, 0, 0, 6, m => { m.rotation.x = -Math.PI / 2; m.castShadow = false; });
    M(new T.PlaneGeometry(2.2, 30), 0xE9D9A6, 0, 0.01, 6, m => { m.rotation.x = -Math.PI / 2; m.castShadow = false; });
    const TREES = [[-2.4, -1.5], [2.5, -0.5], [-2.6, 2.2], [2.4, 3.6], [-2.2, 5.4], [2.8, 6.4]];
    const near = [];                                   // trees between the side camera and the road: a side game hides them
    TREES.concat([[-2.6, 11], [2.3, 12.5], [-1.9, 14.5], [2.6, 16.5]]).forEach(([x, z]) => {
      const a = M(new T.CylinderGeometry(0.13, 0.16, 0.7, 8), 0x6B4F3A, x, 0.35, z), b = M(new T.ConeGeometry(0.75, 1.6, 10), 0x2F9E5B, x, 1.45, z);
      if (x < 0) near.push(a, b);
    });
    const coins = [3.4, 4.9, 6.4].map(z => M(new T.CylinderGeometry(0.22, 0.22, 0.06, 20), COL.gold, 0, 0.7, z, m => { m.rotation.x = Math.PI / 2; }));
    M(new T.BoxGeometry(1.7, 0.5, 1.7), 0x6B4F3A, 0, 0.25, 8.6);
    M(new T.BoxGeometry(1.7, 0.12, 1.7), 0x5DBB63, 0, 0.56, 8.6);
    const A = Actor(sc), at = A.g.position;
    stage.hemi.intensity = 1.5; stage.sun.position.set(-4, 8, -2);
    Object.assign(stage.sun.shadow.camera, { left: -8, right: 8, top: 9, bottom: -5, far: 30 }); stage.sun.shadow.camera.updateProjectionMatrix();
    const FOV = { side: 34, top: 34, iso: 28, third: 44, first: 58 };
    const AHEAD = { top: [0, 1], third: [0, 1], iso: [-0.695, -0.719] };          // where "up" on the stick leads, on the ground
    const top = (x, z) => Math.abs(x) < 0.95 && Math.abs(z - 8.6) < 0.95 ? 0.62 : 0;   // the block at the end can be climbed
    const cam = stage.camera, pos = new T.Vector3(), look = new T.Vector3(), tp = new T.Vector3(), tl = new T.Vector3();
    const out = panel.querySelector('[data-s3="coins"]');
    let view = 'iso', snap = true, live = 3, vy = 0, got = 0, back = 0, last = performance.now();
    const pad = Pad(stage, name => { if (name === 'jump' && at.y <= top(at.x, at.z) + 0.01) vy = 6.2; live = 120; });
    const aim = () => {
      const x = at.x, y = at.y, z = at.z, sx = Math.sin(A.yaw), sz = Math.cos(A.yaw);
      if (view === 'side') { tl.set(0, 1 + y * 0.5, z); tp.set(-11.5, 2.6 + y * 0.5, z); }
      else if (view === 'top') { tl.set(x * 0.6, 0, z * 0.6 + 2.2); tp.set(tl.x, 17, tl.z - 0.01); }
      else if (view === 'iso') { tl.set(x * 0.6, 0.6, z * 0.6 + 2.2); tp.set(tl.x + 9, 9, tl.z + 9.3); }
      else if (view === 'third') { tl.set(x, 0.9 + y, z + 5); tp.set(x, 3.9 + y, z - 5.6); }
      else { tp.set(x + sx * 0.3, 1.62 + y, z + sz * 0.3); tl.set(x + sx * 7, 1 + y, z + sz * 7); }
    };
    stage.tick = () => {
      const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now;
      let dx = 0, dz = 0;
      if (view === 'side') { dz = pad.x; at.x -= at.x * Math.min(1, dt * 6); }                       // a side game has one road only
      else if (view === 'first') { A.yaw -= pad.x * dt * 2.2; dx = Math.sin(A.yaw) * pad.y; dz = Math.cos(A.yaw) * pad.y; }
      else { const f = AHEAD[view]; dx = f[0] * pad.y - f[1] * pad.x; dz = f[1] * pad.y + f[0] * pad.x; }
      const moving = Math.hypot(dx, dz) > 0.05;
      if (moving) {
        if (view !== 'first') turn(A, dx, dz, dt);
        let nx = clamp(at.x + dx * 3.2 * dt, -3.4, 3.4), nz = clamp(at.z + dz * 3.2 * dt, -1.6, 9.2);
        TREES.forEach(([tx, tz]) => { const ox = nx - tx, oz = nz - tz, d = Math.hypot(ox, oz); if (d < 0.55 && d > 0) { nx = tx + ox / d * 0.55; nz = tz + oz / d * 0.55; } });
        const lim = at.y + 0.1;
        if (top(nx, nz) > lim) { if (top(nx, at.z) <= lim) nz = at.z; else if (top(at.x, nz) <= lim) nx = at.x; else { nx = at.x; nz = at.z; } }
        at.x = nx; at.z = nz;
      }
      A.g.rotation.y = A.yaw;
      const g = top(at.x, at.z);
      if (at.y > g || vy > 0) { vy -= 16 * dt; at.y += vy * dt; if (at.y <= g) { at.y = g; vy = 0; } }
      const air = at.y > g + 0.02;
      poseRig(A.R, air ? 'air' : moving ? 'run' : 'idle', now / 1000);
      coins.forEach((c, i) => {
        c.rotation.z = now / 500 + i;
        if (c.visible && Math.abs(at.x) < 0.55 && Math.abs(at.z - c.position.z) < 0.5 && at.y < 0.9) { c.visible = false; got++; if (out) out.textContent = got + '/' + coins.length; if (got === coins.length) back = now + 3500; }
      });
      if (back && now > back) { back = 0; got = 0; coins.forEach(c => { c.visible = true; }); if (out) out.textContent = '0/' + coins.length; }
      if (moving || air || pad.x || pad.y) live = 120;
      aim();
      const k = snap ? 1 : view === 'first' ? 0.3 : 0.14; snap = false;
      pos.lerp(tp, k); look.lerp(tl, k); cam.fov += (FOV[view] - cam.fov) * k;
      cam.position.copy(pos); cam.lookAt(look); cam.updateProjectionMatrix();
      if (live > 0) live--;
      return live > 0 || !!back;
    };
    const chips = panel.querySelector('[data-s3="view"]');
    if (chips) chips.addEventListener('click', e => {
      const b = e.target.closest('.chip'); if (!b) return;
      $$('.chip', chips).forEach(c => c.classList.toggle('on', c === b));
      view = b.getAttribute('data-v'); A.g.visible = view !== 'first'; near.forEach(m => { m.visible = view !== 'side'; }); snap = REDUCE; live = 70; stage.loop();
    });
  },

  /* Material lab: one ball, two sliders. Roughness and metalness change how it answers the light. */
  material(stage, panel) {
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 128;
    const g = cv.getContext('2d'), sky = g.createLinearGradient(0, 0, 0, 128);
    sky.addColorStop(0, '#9FD4FF'); sky.addColorStop(0.47, '#FFFFFF'); sky.addColorStop(0.53, '#5A5F8F'); sky.addColorStop(1, '#151833');
    g.fillStyle = sky; g.fillRect(0, 0, 256, 128);
    g.fillStyle = '#FFFFFF'; [[20, 18, 34, 22], [96, 10, 20, 30], [170, 20, 44, 16], [226, 14, 18, 26]].forEach(r => g.fillRect(...r));
    const env = new T.CanvasTexture(cv); env.mapping = T.EquirectangularReflectionMapping; env.colorSpace = T.SRGBColorSpace;
    stage.scene.environment = env;
    stage.scene.environmentIntensity = 0.55;
    stage.hemi.intensity = 0.35;
    const mat = new T.MeshStandardMaterial({ color: COL.teal, roughness: 0.5, metalness: 0 });
    const ball = new T.Mesh(new T.SphereGeometry(1.05, 64, 40), mat); ball.position.y = 1.25; ball.castShadow = true; stage.scene.add(ball);
    stage.controls.target.set(0, 1.2, 0); stage.camera.position.set(2.6, 2.2, 4.4);
    const q = k => panel.querySelector('[data-s3="' + k + '"]');
    const R = q('rough'), ME = q('metal');
    const update = () => {
      if (R) { mat.roughness = +R.value / 100; if (q('roughOut')) q('roughOut').textContent = (+R.value / 100).toFixed(2); }
      if (ME) { mat.metalness = +ME.value / 100; if (q('metalOut')) q('metalOut').textContent = (+ME.value / 100).toFixed(2); }
      stage.dirty = true;
    };
    [R, ME].forEach(el => { if (el) el.addEventListener('input', update); });
    const tint = q('tint');
    if (tint) tint.addEventListener('click', e => {
      const b = e.target.closest('.chip'); if (!b) return;
      $$('.chip', tint).forEach(c => c.classList.toggle('on', c === b));
      mat.color.set(b.getAttribute('data-v')); stage.dirty = true;
    });
    update();
  },  /* Animation states: the jointed robot plays each state; its skeleton can be shown through the body. */
  anim(stage, panel) {
    const A = Actor(stage.scene), R = A.R, at = A.g.position, dir = new T.Vector3();
    stage.controls.autoRotate = false;
    stage.controls.target.set(0, 1.05, 0); stage.camera.position.set(5.7, 3.1, 7.4);
    Object.assign(stage.sun.shadow.camera, { left: -4.5, right: 4.5, top: 4.5, bottom: -3.5 }); stage.sun.shadow.camera.updateProjectionMatrix();
    const names = Object.keys(R.J), pos = new Float32Array(R.pairs.length * 6), v = new T.Vector3();
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3));
    const lines = new T.LineSegments(geo, new T.LineBasicMaterial({ color: COL.white, depthTest: false, transparent: true }));
    lines.renderOrder = 5; lines.frustumCulled = false; lines.visible = false; stage.scene.add(lines);
    const dotMat = new T.MeshBasicMaterial({ color: COL.gold, depthTest: false, transparent: true });
    const dots = names.map(() => { const d = new T.Mesh(new T.SphereGeometry(0.06, 10, 8), dotMat); d.renderOrder = 6; d.visible = false; stage.scene.add(d); return d; });
    const chips = panel.querySelector('#stChips'), ONCE = { jump: 1500, attack: 1000 };
    let state = 'idle', t0 = performance.now(), last = t0, bones = false, go = !REDUCE, shot = 0, mine = false;
    // the state the robot plays; "mine" marks a state the reader's stick chose, so letting go brings Idle back
    const set = (name, byPad) => { state = name; t0 = performance.now(); mine = !!byPad; go = true; if (chips) $$('.chip', chips).forEach(c => c.classList.toggle('on', c.getAttribute('data-v') === name)); };
    const pad = Pad(stage, name => { if (!shot && ONCE[name]) { set(name, true); shot = ONCE[name]; } });
    const skeleton = () => {
      A.g.updateMatrixWorld(true);
      const P = {}; names.forEach((n, i) => { R.J[n].getWorldPosition(v); P[n] = v.clone(); dots[i].position.copy(v); });
      R.pairs.forEach(([a, b], i) => { P[a].toArray(pos, i * 6); P[b].toArray(pos, i * 6 + 3); });
      geo.attributes.position.needsUpdate = true;
    };
    stage.tick = () => {
      const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now;
      const moving = steer(stage.camera, pad, dir);
      if (moving) {
        turn(A, dir.x, dir.z, dt); at.x += dir.x * 2.4 * dt; at.z += dir.z * 2.4 * dt;
        const r = Math.hypot(at.x, at.z); if (r > 2.3) { at.x *= 2.3 / r; at.z *= 2.3 / r; }
        if (!shot && state !== 'run') set('run', true);
      } else if (mine && !shot && state === 'run') set('idle', true);
      if (shot && now - t0 > shot) { shot = 0; set(moving ? 'run' : 'idle', true); }
      follow(stage, at, 1, dt);
      poseRig(R, state, go ? (now - t0) / 1000 : 0); if (bones) skeleton(); return go;
    };
    if (chips) chips.addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; shot = 0; set(b.getAttribute('data-v')); stage.dirty = true; stage.loop(); });
    const box = panel.querySelector('#rigBones');
    const show = () => {
      bones = !!(box && box.checked); lines.visible = bones; dots.forEach(d => { d.visible = bones; });
      R.mats.forEach(m => { m.transparent = bones; m.opacity = bones ? 0.32 : 1; m.depthWrite = !bones; });
      poseRig(R, state, 0); skeleton(); stage.dirty = true;
    };
    if (box) box.addEventListener('change', show);
    show();
  },

  /* Time and weather: one small place; the hour moves the sun and the sky, the weather adds rain, snow or fog. */
  weather(stage, panel) {
    const sc = stage.scene, M = (geo, color, x, y, z, fn) => { const m = new T.Mesh(geo, new T.MeshStandardMaterial({ color, roughness: 0.9 })); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; if (fn) fn(m); sc.add(m); return m; };
    M(new T.CircleGeometry(7, 48), 0x7CC98A, 0, 0, 0, m => { m.rotation.x = -Math.PI / 2; m.castShadow = false; });
    M(new T.BoxGeometry(1.9, 1.3, 1.6), 0xF3E3C3, -1.9, 0.65, -0.6);
    M(new T.ConeGeometry(1.6, 1.0, 4), 0xFF7A59, -1.9, 1.8, -0.6, m => { m.rotation.y = Math.PI / 4; });
    const win = M(new T.BoxGeometry(0.5, 0.5, 0.05), 0x6FB7E8, -1.9, 0.75, 0.22, m => { m.castShadow = false; });
    M(new T.BoxGeometry(0.4, 0.7, 0.05), 0x6B4F3A, -1.25, 0.35, 0.22);
    const TREES = [[1.8, -1.6], [2.9, 0.8], [-3.6, 1.6], [0.4, -2.8], [-0.6, 2.9]];
    TREES.forEach(([x, z]) => { M(new T.CylinderGeometry(0.13, 0.16, 0.7, 8), 0x6B4F3A, x, 0.35, z); M(new T.ConeGeometry(0.75, 1.6, 10), 0x2F9E5B, x, 1.45, z); });
    const A = Actor(sc, 0.6), at = A.g.position, dir = new T.Vector3(); at.set(0.7, 0, 0.9);
    const orb = new T.Mesh(new T.SphereGeometry(0.55, 20, 14), new T.MeshBasicMaterial({ color: 0xFFE27A })); sc.add(orb);
    const cloud = (n, size, color, spread) => {
      const p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { p[i * 3] = (Math.random() - 0.5) * spread; p[i * 3 + 1] = Math.random() * 7; p[i * 3 + 2] = (Math.random() - 0.5) * spread; }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3));
      const pts = new T.Points(g, new T.PointsMaterial({ color, size, transparent: true, opacity: 0.9, depthWrite: false })); pts.visible = false; pts.frustumCulled = false; sc.add(pts); return pts;
    };
    const snow = cloud(380, 0.13, 0xFFFFFF, 12);
    const RN = 520, rp = new Float32Array(RN * 6);
    for (let i = 0; i < RN; i++) { const x = (Math.random() - 0.5) * 12, y = Math.random() * 7, z = (Math.random() - 0.5) * 12; rp.set([x, y, z, x + 0.05, y + 0.34, z], i * 6); }
    const rg = new T.BufferGeometry(); rg.setAttribute('position', new T.BufferAttribute(rp, 3));
    const rain = new T.LineSegments(rg, new T.LineBasicMaterial({ color: 0xEAF4FF, transparent: true, opacity: 0.75, depthWrite: false })); rain.visible = false; rain.frustumCulled = false; sc.add(rain);
    const SN = 240, sp = new Float32Array(SN * 3);
    for (let i = 0; i < SN; i++) { const az = Math.random() * Math.PI * 2, y = -8 + Math.random() * 26, r = 38; sp.set([Math.cos(az) * r, y, Math.sin(az) * r], i * 3); }
    const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(sp, 3));
    const stars = new T.Points(sg, new T.PointsMaterial({ color: 0xFFFFFF, size: 2.1, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false, fog: false })); stars.frustumCulled = false; sc.add(stars);
    stage.camera.position.set(6.5, 4.4, 8.5); stage.controls.target.set(0, 0.9, 0); stage.controls.minDistance = 6; stage.controls.maxDistance = 15; stage.controls.autoRotateSpeed = 0.7;
    Object.assign(stage.sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, far: 30 }); stage.sun.shadow.camera.updateProjectionMatrix();
    const KEYS = [[0, 0x0B1030], [5, 0x2B2F6B], [6.5, 0xFFB98A], [9, 0xBFE3F5], [16, 0xBFE3F5], [18.5, 0xFF9E6B], [20, 0x3A3680], [24, 0x0B1030]];
    const sky = new T.Color(), a = new T.Color(), b = new T.Color();
    let kind = 'clear';
    const H = panel.querySelector('#wxT');
    const update = () => {
      const h = H ? +H.value : 11;
      let i = 0; while (i < KEYS.length - 2 && h > KEYS[i + 1][0]) i++;
      sky.lerpColors(a.setHex(KEYS[i][0] === undefined ? 0 : KEYS[i][1]), b.setHex(KEYS[i + 1][1]), (h - KEYS[i][0]) / (KEYS[i + 1][0] - KEYS[i][0]));
      const night = h < 5 || h > 19, ang = night ? ((h + 5) % 24) / 10 * Math.PI : (h - 5) / 14 * Math.PI, up = Math.sin(ang), low = Math.min(1, up / 0.35);
      if (kind === 'fog') sky.lerp(a.setHex(0xC9CED8), 0.6); else if (kind !== 'clear') sky.lerp(a.setHex(0x6B7088), 0.45);
      sc.background = sky.clone(); sc.fog = kind === 'fog' ? new T.Fog(sky.getHex(), 4, 15) : null;
      // the sun by day and the moon by night share one road behind the place, low enough to stay in the picture
      orb.position.set(-Math.cos(ang) * 7.5, up * 2.9 - 0.5, -9); orb.scale.setScalar(night ? 0.7 : 1);
      orb.material.color.copy(night ? a.setHex(0xE8ECFF) : a.setHex(0xFF8A3D).lerp(b.setHex(0xFFE27A), low)); orb.visible = kind === 'clear';
      stage.sun.position.set(orb.position.x * 0.8, up * 9 + 2.6, -4.5);
      stage.sun.intensity = (night ? 0.5 : 0.9 + up * 1.7) * (kind === 'clear' ? 1 : 0.5);
      stage.sun.color.copy(night ? a.setHex(0x9FB4FF) : a.setHex(0xFFB070).lerp(b.setHex(0xFFFFFF), low));
      stage.hemi.intensity = night ? 0.42 : 0.75 + up * 0.75;
      win.material.emissive.setHex(night ? 0xFFC83D : 0); win.material.emissiveIntensity = 1.2;
      stars.material.opacity = night && kind === 'clear' ? 0.9 : h > 18.4 && kind === 'clear' ? (h - 18.4) / 0.6 * 0.5 : 0; rain.visible = kind === 'rain'; snow.visible = kind === 'snow';
      stage.dirty = true;
    };
    const pour = () => { const p = rg.attributes.position; for (let i = 0; i < p.count; i += 2) { let y = p.getY(i) - 0.24; if (y < 0) y += 7; p.setY(i, y); p.setY(i + 1, y + 0.34); } p.needsUpdate = true; };
    const fall = (pts, speed, drift) => { const p = pts.geometry.attributes.position; for (let i = 0; i < p.count; i++) { let y = p.getY(i) - speed; if (y < 0) y += 7; p.setY(i, y); if (drift) p.setX(i, p.getX(i) + Math.sin(y * 3 + i) * 0.004); } p.needsUpdate = true; };
    let vy = 0, live = 0, last = performance.now();
    const pad = Pad(stage, name => { if (name === 'jump' && at.y < 0.01) vy = 4.2; });
    stage.tick = () => {
      const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now;
      const moving = steer(stage.camera, pad, dir);
      if (moving) {
        turn(A, dir.x, dir.z, dt);
        let nx = at.x + dir.x * 2.2 * dt, nz = at.z + dir.z * 2.2 * dt; const r = Math.hypot(nx, nz); if (r > 6.3) { nx *= 6.3 / r; nz *= 6.3 / r; }
        TREES.forEach(([tx, tz]) => { const ox = nx - tx, oz = nz - tz, d = Math.hypot(ox, oz); if (d < 0.45 && d > 0) { nx = tx + ox / d * 0.45; nz = tz + oz / d * 0.45; } });
        if (Math.abs(nx + 1.9) < 1.25 && Math.abs(nz + 0.6) < 1.1) { if (Math.abs(at.x + 1.9) >= 1.25) nx = at.x; else nz = at.z; }   // the house is solid
        at.x = nx; at.z = nz;
      }
      if (at.y > 0 || vy > 0) { vy -= 14 * dt; at.y = Math.max(0, at.y + vy * dt); if (!at.y) vy = 0; }
      const air = at.y > 0.01;
      if (moving || air) live = 30;
      follow(stage, at, 0.7, dt);
      poseRig(A.R, air ? 'air' : moving ? 'run' : 'idle', now / 1000);
      let on = live > 0; if (on) live--;
      if (kind === 'rain') { pour(); on = true; } else if (kind === 'snow') { fall(snow, 0.03, true); on = true; }
      return on;
    };
    if (H) H.addEventListener('input', update);
    const chips = panel.querySelector('#wxChips');
    if (chips) chips.addEventListener('click', e => { const c = e.target.closest('.chip'); if (!c) return; kind = c.getAttribute('data-v'); update(); stage.loop(); });
    update();
  },
};

const OPTS = { views: { bg: 0xBFE3F5, floor: false, orbit: false }, weather: { bg: 0xBFE3F5, floor: false } };

function boot() {
  $$('.scene3d').forEach(host => {
    if (host.s3) return;
    const name = host.getAttribute('data-scene'), make = SCENES[name];
    if (!make) return;
    try { host.s3 = new Stage(host, OPTS[name]); make(host.s3, host.closest('.panel') || host.parentNode); }
    catch (e) { console.warn('scene3d', name, e); host.classList.remove('s3-on'); host.classList.add('s3-off'); }   // no WebGL: the still drawing stays
  });
}
boot();
