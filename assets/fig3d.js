/* ════════════════════════════════════════════════════════════════════
   LENA 3D figures for the guided tools (v69)

   A soft clay figure, drawn live with three.js, shows each step of
   Movement Break, Muscle Relaxation, Grounding, Mindful Breathing and
   Body Scan. The part that moves or tenses is amber; a part letting go
   is green, the same colour language as the 2D figures it replaces.

   three.js (r149) is loaded from /assets/vendor/three.min.js only when a
   guided tool opens, so it costs nothing for anyone who never uses one.
   If WebGL is not available, LENA keeps showing the 2D figures.

   Usage: LenaFig3D.show(container, toolKey, stepIndex, label)
          LenaFig3D.has(toolKey)
   ════════════════════════════════════════════════════════════════════ */
(function(){
'use strict';
const T = window.THREE;
if (!T) return;
if (T.ColorManagement) T.ColorManagement.legacyMode = false;

const BASE = new T.Color('#5CC6AE'), TENSE = new T.Color('#F4A438'), FREE = new T.Color('#86D15A');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ── the figure ─────────────────────────────────────────────────────── */
function mat(){ return new T.MeshStandardMaterial({ color: BASE.clone(), roughness: .95, metalness: 0 }); }
function cap(r, l, m){ const g = new T.Mesh(new T.CapsuleGeometry(r, l, 6, 18), m || mat()); g.castShadow = true; return g; }
function ball(r, m){ const g = new T.Mesh(new T.SphereGeometry(r, 24, 18), m || mat()); g.castShadow = true; return g; }

function figure(){
  const root = new T.Group(), P = { mats: {} };
  const pelvis = new T.Group(); root.add(pelvis); P.pelvis = pelvis;
  // legs
  const legM = mat(), footM = mat(); P.mats.legs = [legM, footM];
  P.legs = [-1, 1].map(sd => {
    const hip = new T.Group(); hip.position.set(sd * .11, 0, 0); pelvis.add(hip);
    const ul = cap(.08, .36, legM); ul.position.y = -.24; hip.add(ul);
    const knee = new T.Group(); knee.position.y = -.47; hip.add(knee);
    const ll = cap(.075, .34, legM); ll.position.y = -.22; knee.add(ll);
    const ankle = new T.Group(); ankle.position.y = -.43; knee.add(ankle);
    const foot = cap(.05, .1, footM); foot.rotation.x = Math.PI / 2; foot.position.set(0, -.02, .06); ankle.add(foot);
    return { hip, knee, ankle, sd };
  });
  // torso
  const torsoM = mat(); P.mats.torso = [torsoM];
  const torso = cap(.2, .34, torsoM); torso.scale.set(1, 1, .72); torso.position.y = .37; pelvis.add(torso); P.torso = torso;
  // shoulders
  const sh = new T.Group(); sh.position.y = .6; pelvis.add(sh); P.sh = sh;
  const yokeM = mat(); P.mats.shoulder = [yokeM];
  const yoke = cap(.085, .32, yokeM); yoke.rotation.z = Math.PI / 2; yoke.scale.set(1, 1, .8); sh.add(yoke);
  const armM = mat(), handM = mat(); P.mats.arms = [armM]; P.mats.hands = [handM];
  P.arms = [-1, 1].map(sd => {
    const arm = new T.Group(); arm.position.set(sd * .27, 0, 0); sh.add(arm);
    const ua = cap(.06, .24, armM); ua.position.y = -.17; arm.add(ua);
    const el = new T.Group(); el.position.y = -.33; arm.add(el);
    const fa = cap(.055, .22, armM); fa.position.y = -.15; el.add(fa);
    const hand = ball(.07, handM); hand.position.y = -.32; el.add(hand);
    return { arm, el, hand, sd };
  });
  // neck and head
  const neckP = new T.Group(); neckP.position.y = .67; pelvis.add(neckP); P.head = neckP;
  const neck = cap(.05, .08, mat()); neck.position.y = .04; neckP.add(neck);
  const headM = mat(); P.mats.head = [headM];
  const head = ball(.17, headM); head.position.y = .24; neckP.add(head); P.headMesh = head;
  const em = new T.MeshStandardMaterial({ color: '#1E3D35', roughness: .5 });
  P.eyes = [-1, 1].map(sd => { const e = new T.Mesh(new T.SphereGeometry(.018, 12, 10), em); e.position.set(sd * .055, .27, .155); neckP.add(e); return e; });
  const smile = new T.Mesh(new T.TorusGeometry(.045, .009, 8, 20, Math.PI), em); smile.rotation.z = Math.PI; smile.position.set(0, .205, .16); neckP.add(smile); P.smile = smile;
  const mouth = new T.Mesh(new T.SphereGeometry(.02, 12, 10), em); mouth.scale.set(1, 1.4, .5); mouth.position.set(0, .19, .162); mouth.visible = false; neckP.add(mouth); P.mouth = mouth;
  P.root = root;
  return P;
}

/* arrows and small marks, amber */
const AM = new T.MeshStandardMaterial({ color: TENSE, roughness: .5, emissive: TENSE, emissiveIntensity: .15 });
const SOFT = new T.MeshBasicMaterial({ color: FREE, transparent: true, opacity: .35, depthWrite: false });
function arc(r, a0, a1, both){
  const g = new T.Group();
  const t = new T.Mesh(new T.TorusGeometry(r, .014, 8, 40, a1 - a0), AM); t.rotation.z = a0; g.add(t);
  const head = (a, flip) => { const c = new T.Mesh(new T.ConeGeometry(.04, .09, 14), AM); c.position.set(r * Math.cos(a), r * Math.sin(a), 0); c.rotation.z = a + (flip ? Math.PI : 0); g.add(c); };
  head(a1, false); if (both) head(a0, true);
  return g;
}
function line(x, y, z, len, dir){
  const g = new T.Group();
  const s = new T.Mesh(new T.CylinderGeometry(.014, .014, len, 8), AM); g.add(s);
  const c = new T.Mesh(new T.ConeGeometry(.045, .1, 14), AM); c.position.y = len / 2 + .04; g.add(c);
  if (dir < 0) g.rotation.z = Math.PI;
  g.position.set(x, y, z); return g;
}
function ring(r){ const m = new T.Mesh(new T.TorusGeometry(r, .012, 8, 48), new T.MeshBasicMaterial({ color: TENSE, transparent: true, opacity: .9 })); return m; }

/* ── the stage ──────────────────────────────────────────────────────── */
let R = null;
function stage(){
  if (R) return R;
  let renderer;
  try { renderer = new T.WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { return null; }
  if (!renderer || !renderer.getContext()) return null;
  renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.outputEncoding = T.sRGBEncoding;
  const scene = new T.Scene();
  const cam = new T.PerspectiveCamera(32, 1, .1, 50);
  scene.add(new T.HemisphereLight(0xffffff, 0x6f9e92, .9));
  const key = new T.DirectionalLight(0xffffff, .85); key.position.set(2.5, 4, 3); key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 6; Object.assign(key.shadow.camera, { left: -1.6, right: 1.6, top: 2.6, bottom: -.6 });
  scene.add(key);
  const fill = new T.DirectionalLight(0xffffff, .25); fill.position.set(-3, 2, -1); scene.add(fill);
  const gnd = new T.Mesh(new T.CircleGeometry(1.2, 48), new T.ShadowMaterial({ opacity: .16 })); gnd.rotation.x = -Math.PI / 2; gnd.receiveShadow = true; scene.add(gnd);
  // chair for seated tools
  const cm = new T.MeshStandardMaterial({ color: '#A9BDB7', roughness: .8 });
  const chair = new T.Group();
  const seat = new T.Mesh(new T.BoxGeometry(.56, .06, .5), cm); seat.position.set(0, .39, .1); seat.castShadow = seat.receiveShadow = true; chair.add(seat);
  const back = new T.Mesh(new T.BoxGeometry(.56, .62, .05), cm); back.position.set(0, .72, -.15); back.castShadow = true; chair.add(back);
  [[-.25, -.12], [.25, -.12], [-.25, .32], [.25, .32]].forEach(([x, z]) => { const l = new T.Mesh(new T.CylinderGeometry(.022, .022, .39, 8), cm); l.position.set(x, .195, z); l.castShadow = true; chair.add(l); });
  scene.add(chair);
  const P = figure(); scene.add(P.root);
  const marks = new T.Group(); scene.add(marks);
  const glow = new T.Mesh(new T.SphereGeometry(1, 32, 24), SOFT); glow.visible = false; scene.add(glow);
  const canvas = renderer.domElement; canvas.className = 'f3d-canvas';
  R = { renderer, scene, cam, P, chair, marks, glow, canvas, raf: 0, pose: null, t0: 0 };
  return R;
}

/* reset the figure to standing or sitting, all parts at rest */
function rest(seated){
  const P = R.P;
  R.chair.visible = seated;
  P.pelvis.position.set(0, seated ? .5 : .95, seated ? -.02 : 0);
  P.legs.forEach(l => { l.hip.rotation.set(seated ? -Math.PI / 2 : 0, 0, 0); l.knee.rotation.set(seated ? Math.PI / 2 : 0, 0, 0); l.ankle.rotation.set(0, 0, 0); });
  P.sh.position.set(0, .6, 0); P.sh.scale.setScalar(1);
  P.arms.forEach(a => { a.arm.rotation.set(0, 0, a.sd * .08); a.el.rotation.set(0, 0, 0); a.hand.scale.setScalar(1); });
  if (seated) P.arms.forEach(a => { a.arm.rotation.set(-.25, 0, a.sd * .05); a.el.rotation.set(-1.05, 0, 0); });
  P.head.rotation.set(0, 0, 0); P.headMesh.scale.setScalar(1);
  P.torso.scale.set(1, 1, .72);
  P.eyes.forEach(e => e.scale.set(1, 1, 1)); P.smile.visible = true; P.mouth.visible = false;
  Object.values(P.mats).forEach(list => list.forEach(m => m.color.copy(BASE)));
  R.marks.clear(); R.glow.visible = false;
  if (seated) { R.cam.position.set(2.35, 1.45, 2.45); R.cam.lookAt(0, .78, .15); }
  else { R.cam.position.set(1.5, 1.75, 4.0); R.cam.lookAt(0, 1.2, 0); }
}
function tint(part, col, k){ (R.P.mats[part] || []).forEach(m => m.color.copy(BASE).lerp(col, k == null ? 1 : k)); }

/* ── the poses: setup(P) runs once per step, frame(P, w, s) every frame.
      w is the angle of a 3 second cycle, s goes 0 → 1 → 0 smoothly. ── */
const STAND = false, SEAT = true;
const POSES = {
  move: [
    { seat: STAND, setup(P){ tint('shoulder', TENSE); [-1, 1].forEach(sd => { const a = arc(.13, -.3, Math.PI * 1.35); a.rotation.y = Math.PI / 2; a.position.set(sd * .46, 1.58, 0); R.marks.add(a); }); },
      frame(P, w){ P.sh.position.y = .6 + .045 * Math.sin(w); P.sh.position.z = -.045 * Math.cos(w); } },
    { seat: STAND, setup(P){ tint('hands', TENSE); tint('arms', TENSE); R.marks.add(line(-.62, 1.5, 0, .4, 1)); R.marks.add(line(.62, 1.5, 0, .4, 1)); },
      frame(P, w, s){ P.arms.forEach(a => a.arm.rotation.z = a.sd * (.08 + (Math.PI - .35) * s)); } },
    { seat: STAND, setup(P){ tint('head', TENSE); const a = arc(.36, Math.PI * .3, Math.PI * .7, true); a.position.y = 1.72; R.marks.add(a); },
      frame(P, w){ P.head.rotation.z = .38 * Math.sin(w); } },
    { seat: STAND, setup(P){ tint('legs', TENSE); },
      frame(P, w){ const a = Math.max(0, Math.sin(w * 1.6)), b = Math.max(0, -Math.sin(w * 1.6));
        P.legs[0].hip.rotation.x = -1.1 * a; P.legs[0].knee.rotation.x = 1.6 * a;
        P.legs[1].hip.rotation.x = -1.1 * b; P.legs[1].knee.rotation.x = 1.6 * b;
        P.pelvis.position.y = .95 + .02 * Math.abs(Math.sin(w * 1.6));
        P.arms[0].arm.rotation.x = .55 * Math.sin(w * 1.6); P.arms[1].arm.rotation.x = -.55 * Math.sin(w * 1.6); } },
    { seat: STAND, setup(P){ tint('hands', TENSE); tint('legs', TENSE); },
      frame(P, w){ const j = Math.sin(w * 7), k = Math.sin(w * 7 + 1.3);
        P.arms.forEach((a, i) => { a.arm.rotation.z = a.sd * (.35 + .12 * (i ? j : k)); a.el.rotation.x = -.3 + .25 * (i ? k : j); a.hand.rotation.z = .5 * j; });
        P.legs[0].hip.rotation.z = .06 * j; P.legs[1].hip.rotation.z = -.06 * k; P.pelvis.position.y = .95 + .015 * Math.abs(j); } },
    { seat: STAND, setup(P){ tint('torso', FREE); const r = ring(.32); r.position.set(0, 1.32, .2); R.marks.add(r); R.heart = r; },
      frame(P, w, s){ P.torso.scale.set(1 + .04 * s, 1 + .02 * s, .72 + .05 * s); const b = 1 + .08 * Math.max(0, Math.sin(w * 4)); R.heart.scale.setScalar(b); } }
  ],
  muscle: [
    { seat: SEAT, setup(){ }, frame(P, w, s){ tint('hands', TENSE, .6 + .4 * s); P.arms.forEach(a => a.hand.scale.setScalar(1 - .22 * s)); } },
    { seat: SEAT, setup(P){ tint('hands', FREE); tint('arms', FREE); }, frame(P, w, s){ P.arms.forEach(a => { a.hand.scale.setScalar(1.05); a.el.rotation.x = -.85 - .1 * s; }); } },
    { seat: SEAT, setup(P){ tint('shoulder', TENSE); [-1, 1].forEach(sd => R.marks.add(line(sd * .45, 1.15, 0, .22, 1))); }, frame(P, w, s){ P.sh.position.y = .6 + .08 * s; } },
    { seat: SEAT, setup(P){ tint('shoulder', FREE); [-1, 1].forEach(sd => R.marks.add(line(sd * .45, 1.2, 0, .22, -1))); }, frame(P, w, s){ P.sh.position.y = .68 - .08 * Math.min(1, s * 1.4); } },
    { seat: SEAT, setup(P){ tint('head', TENSE); }, frame(P, w, s){ P.headMesh.scale.set(1 + .04 * s, 1 - .08 * s, 1); P.eyes.forEach(e => e.scale.set(1.3, .25 + .75 * (1 - s), 1)); } },
    { seat: SEAT, setup(P){ tint('head', FREE); P.smile.visible = false; P.mouth.visible = true; }, frame(P, w, s){ P.mouth.scale.set(1, 1.2 + .4 * s, .5); } },
    { seat: SEAT, setup(P){ tint('torso', TENSE); { const a = line(0, .88, .45, .18, 1); a.rotation.x = -Math.PI / 2; R.marks.add(a); } }, frame(P, w, s){ P.torso.scale.set(1 - .04 * s, 1, .72 - .08 * s); } },
    { seat: SEAT, setup(P){ tint('torso', FREE); }, frame(P, w, s){ P.torso.scale.set(1 + .03 * s, 1, .72 + .06 * s); } },
    { seat: SEAT, setup(P){ tint('legs', TENSE); }, frame(P, w, s){ P.legs.forEach(l => { l.knee.rotation.x = Math.PI / 2 - 1.2 * s; l.ankle.rotation.x = -.6 * s; }); } },
    { seat: SEAT, setup(P){ tint('legs', FREE); R.marks.add(line(.38, .3, .55, .16, -1)); }, frame(P, w, s){ P.legs.forEach(l => l.knee.rotation.x = Math.PI / 2 - .25 * (1 - Math.min(1, s * 2))); } },
    { seat: SEAT, setup(P){ ['hands', 'arms', 'shoulder', 'head', 'torso', 'legs'].forEach(k => tint(k, FREE)); P.smile.visible = true; R.glow.visible = true; R.glow.position.set(0, .85, .15); },
      frame(P, w, s){ R.glow.scale.setScalar(.6 + .05 * s); R.glow.material.opacity = .12 + .1 * s; P.torso.scale.set(1 + .02 * s, 1, .72 + .04 * s); } }
  ],
  ground: [
    { seat: SEAT, setup(P){ tint('head', TENSE); P.eyes.forEach(e => e.material === e.material); }, frame(P, w){ P.head.rotation.y = .6 * Math.sin(w * .7); } },
    { seat: SEAT, setup(P){ tint('hands', TENSE); P.mats.legs[1].color.copy(TENSE); }, frame(P, w, s){ P.arms.forEach(a => a.hand.scale.setScalar(1 + .06 * s)); } },
    { seat: SEAT, setup(P){ tint('head', TENSE); for (let i = 0; i < 3; i++) { const r = ring(.08 + i * .06); r.rotation.y = Math.PI / 2; r.position.set(.25 + i * .02, 1.42, .02); R.marks.add(r); } },
      frame(P, w){ P.head.rotation.z = -.15; R.marks.children.forEach((r, i) => { const k = ((w / (2 * Math.PI)) * 1.5 + i / 3) % 1; r.scale.setScalar(.6 + .8 * k); r.material.opacity = 1 - k; }); } },
    { seat: SEAT, setup(P){ tint('head', TENSE); for (let i = 0; i < 3; i++) { const b = ball(.025, new T.MeshBasicMaterial({ color: TENSE, transparent: true })); b.castShadow = false; R.marks.add(b); } },
      frame(P, w){ R.marks.children.forEach((b, i) => { const k = ((w / (2 * Math.PI)) * 1.2 + i / 3) % 1; b.position.set(.04 * Math.sin(k * 9 + i), 1.4 - .05 + .1 * k, .45 - .25 * k); b.material.opacity = 1 - k; }); P.head.rotation.x = -.05; } },
    { seat: SEAT, setup(P){ tint('head', TENSE); P.smile.visible = false; P.mouth.visible = true; }, frame(P, w, s){ P.mouth.scale.set(1, .8 + .4 * s, .5); } }
  ],
  mindful: [0, 1, 2, 3, 4].map(i => ({ seat: SEAT,
    setup(P){ tint('torso', FREE); if (i === 0) P.eyes.forEach(e => e.scale.set(1.2, .25, 1)); if (i > 0) { P.eyes.forEach(e => e.scale.set(1.2, .25, 1)); } const br = ring(.3); br.material = new T.MeshBasicMaterial({ color: FREE, transparent: true, opacity: .8 }); br.position.set(0, .87, .05); br.rotation.y = .7; R.marks.add(br); R.breath = br; if (i === 2) { const r = new T.Group(); [.03, .045, .07].forEach((q, j) => { const b = ball(q, new T.MeshBasicMaterial({ color: TENSE, transparent: true, opacity: .85 })); b.castShadow = false; b.position.set(.2 + j * .09, 1.55 + j * .08, 0); r.add(b); }); R.marks.add(r); R.wander = r; } },
    frame(P, w, s){ P.torso.scale.set(1 + .035 * s, 1 + .015 * s, .72 + .06 * s); P.sh.position.y = .6 + .015 * s; if (R.breath) R.breath.scale.setScalar(.85 + .35 * s); if (R.wander && i === 2) { R.wander.position.x = .06 * Math.sin(w * .6); R.wander.visible = s < .75; } } })),
  bodyscan: [
    { seat: SEAT, setup(P){ ['hands', 'arms', 'shoulder', 'head', 'torso', 'legs'].forEach(k => tint(k, FREE)); P.eyes.forEach(e => e.scale.set(1.2, .25, 1)); }, frame(P, w, s){ P.torso.scale.set(1 + .02 * s, 1, .72 + .04 * s); } },
    { seat: SEAT, setup(P){ P.eyes.forEach(e => e.scale.set(1.2, .25, 1)); }, frame(P, w, s){ P.mats.legs[1].color.copy(BASE).lerp(TENSE, .7 + .3 * s); } },
    { seat: SEAT, setup(P){ tint('legs', TENSE); P.mats.legs[1].color.copy(FREE); P.eyes.forEach(e => e.scale.set(1.2, .25, 1)); }, frame(P, w, s){ P.mats.legs[0].color.copy(BASE).lerp(TENSE, .7 + .3 * s); } },
    { seat: SEAT, setup(P){ tint('legs', FREE); P.eyes.forEach(e => e.scale.set(1.2, .25, 1)); }, frame(P, w, s){ tint('torso', TENSE, .7 + .3 * s); P.torso.scale.set(1 + .03 * s, 1, .72 + .05 * s); } },
    { seat: SEAT, setup(P){ tint('legs', FREE); tint('torso', FREE); P.eyes.forEach(e => e.scale.set(1.2, .25, 1)); }, frame(P, w, s){ ['hands', 'arms', 'shoulder'].forEach(k => tint(k, TENSE, .7 + .3 * s)); P.sh.position.y = .6 - .02 * s; } },
    { seat: SEAT, setup(P){ ['legs', 'torso', 'hands', 'arms', 'shoulder'].forEach(k => tint(k, FREE)); P.eyes.forEach(e => e.scale.set(1.2, .25, 1)); }, frame(P, w, s){ tint('head', TENSE, .7 + .3 * s); } },
    { seat: SEAT, setup(P){ ['hands', 'arms', 'shoulder', 'head', 'torso', 'legs'].forEach(k => tint(k, FREE)); P.eyes.forEach(e => e.scale.set(1.2, .25, 1)); R.glow.visible = true; R.glow.position.set(0, .85, .15); },
      frame(P, w, s){ R.glow.scale.setScalar(.6 + .05 * s); R.glow.material.opacity = .12 + .1 * s; P.torso.scale.set(1 + .02 * s, 1, .72 + .04 * s); } }
  ]
};

function size(){
  const box = R.canvas.parentElement; if (!box) return;
  const w = box.clientWidth || 280, h = box.clientHeight || 300;
  R.renderer.setSize(w, h, false); R.cam.aspect = w / h; R.cam.updateProjectionMatrix();
}
function draw(now){
  R.raf = 0;
  if (!R.canvas.isConnected || !R.pose) return;
  const t = reduced ? .75 : (now - R.t0) / 1000, w = t * 2 * Math.PI / 3, s = (1 - Math.cos(w)) / 2;
  R.pose.frame(R.P, w, s);
  R.renderer.render(R.scene, R.cam);
  if (!reduced && R.canvas.offsetParent !== null) R.raf = requestAnimationFrame(draw);
}

window.LenaFig3D = {
  has: k => !!POSES[k],
  show(box, k, i, label){
    const pose = POSES[k] && POSES[k][i]; if (!pose) return false;
    if (!stage()) return false;
    if (R.raf) { cancelAnimationFrame(R.raf); R.raf = 0; }
    const wrap = document.createElement('div'); wrap.className = 'f3d-wrap';
    wrap.setAttribute('role', 'img'); wrap.setAttribute('aria-label', label || '');
    wrap.appendChild(R.canvas); box.innerHTML = ''; box.appendChild(wrap);
    R.heart = null; R.wander = null; R.breath = null;
    rest(pose.seat); pose.setup(R.P); R.pose = pose; R.t0 = performance.now();
    size(); R.raf = requestAnimationFrame(draw);
    return true;
  },
  resize(){ if (R && R.canvas.isConnected) size(); }
};
addEventListener('resize', () => window.LenaFig3D.resize());
})();
