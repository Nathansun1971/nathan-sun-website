// Six small 3D objects, one per project, drawn on one canvas behind the project buttons
import * as T from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const mat = (color, o = {}) => new T.MeshPhysicalMaterial({ color, roughness: .38, clearcoat: .7, clearcoatRoughness: .25, ...o });
const V = (x, y, z = 0) => new T.Vector3(x, y, z);
const add = (g, geo, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
  const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); g.add(o); return o;
};
const slab = (shape, depth, bevel = .05) => {
  const g = new T.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 6, curveSegments: 40 });
  return g.translate(0, 0, -depth / 2);
};
const rod = (g, a, b, r, m) => {
  const d = b.clone().sub(a), o = add(g, new T.CapsuleGeometry(r, d.length(), 8, 16), m);
  o.position.copy(a).addScaledVector(d, .5); o.quaternion.setFromUnitVectors(V(0, 1), d.normalize()); return o;
};
const path = (g, pts, r, m) => pts.slice(1).forEach((p, i) => rod(g, V(...pts[i]), V(...p), r, m));

const make = {
  'guitar-tabs'(g) {
    const s = new T.Shape();
    s.moveTo(0, -1.05);
    s.bezierCurveTo(.5, -1.05, .72, -.8, .72, -.5); s.bezierCurveTo(.72, -.2, .4, -.16, .4, .06);
    s.bezierCurveTo(.4, .24, .54, .26, .54, .46); s.bezierCurveTo(.54, .68, .3, .74, 0, .74);
    s.bezierCurveTo(-.3, .74, -.54, .68, -.54, .46); s.bezierCurveTo(-.54, .26, -.4, .24, -.4, .06);
    s.bezierCurveTo(-.4, -.16, -.72, -.2, -.72, -.5); s.bezierCurveTo(-.72, -.8, -.5, -1.05, 0, -1.05);
    const k = new T.Group(), dark = mat('#5a321d'), steel = mat('#f4efe6', { metalness: .3 });
    add(k, slab(s, .26, .06), mat('#f0a347'));
    add(k, new T.CylinderGeometry(.21, .21, .02, 48), mat('#fff1d6'), 0, .1, .19, Math.PI / 2);
    add(k, new T.CylinderGeometry(.165, .165, .03, 48), mat('#2a1710', { clearcoat: 0 }), 0, .1, .192, Math.PI / 2);
    add(k, new RoundedBoxGeometry(.2, 1.35, .1, 4, .03), dark, 0, .98, .2);
    add(k, new RoundedBoxGeometry(.32, .42, .1, 4, .05), dark, 0, 1.78, .17);
    add(k, new RoundedBoxGeometry(.46, .1, .07, 4, .03), dark, 0, -.55, .21);
    for (let i = 0; i < 6; i++) add(k, new T.BoxGeometry(.2, .014, .01), steel, 0, .62 + i * .17, .255);
    for (const x of [-.06, -.02, .02, .06]) add(k, new T.CylinderGeometry(.006, .006, 2.2, 6), steel, x, .54, .265);
    for (const y of [1.68, 1.88]) for (const x of [-.21, .21]) add(k, new T.SphereGeometry(.05, 16, 12), steel, x, y, .17);
    k.position.y = -.3; k.scale.setScalar(.68);
    const tilt = new T.Group(); tilt.add(k); tilt.rotation.z = -.42; g.add(tilt);
  },
  poser(g) {
    const s = new T.Shape(), a = .82, r = .4;
    s.moveTo(-a + r, -a); s.lineTo(a - r, -a); s.quadraticCurveTo(a, -a, a, -a + r); s.lineTo(a, a - r); s.quadraticCurveTo(a, a, a - r, a);
    s.lineTo(-a + r, a); s.quadraticCurveTo(-a, a, -a, a - r); s.lineTo(-a, -a + r); s.quadraticCurveTo(-a, -a, -a + r, -a);
    add(g, slab(s, .3, .07), mat('#4f8dfd'));
    const w = mat('#ffffff'), z = .25;
    for (const x of [-1, 1]) for (const y of [-1, 1]) path(g, [[x * .63, y * .4, z], [x * .63, y * .63, z], [x * .4, y * .63, z]], .035, w);
    add(g, new T.SphereGeometry(.125, 32, 24), w, .02, .38, z + .02);
    path(g, [[.02, .14, z], [0, -.1, z]], .085, w);
    path(g, [[-.06, .13, z], [-.3, .16, z], [-.36, .4, z]], .055, w);
    path(g, [[.1, .13, z], [.32, .22, z], [.42, .42, z]], .055, w);
    path(g, [[-.03, -.14, z], [-.24, -.28, z], [-.2, -.5, z]], .062, w);
    path(g, [[.03, -.14, z], [.2, -.3, z], [.32, -.5, z]], .062, w);
  },
  crimeviz(g) {
    const y = mat('#ffc83d'), ink = mat('#1b1d24'), front = Math.PI / 2;
    add(g, new T.CylinderGeometry(.74, .74, .36, 64), y, 0, -.08, 0, front);
    add(g, new T.TorusGeometry(.72, .085, 24, 72), y, 0, -.08, .18);
    add(g, new T.CylinderGeometry(.67, .67, .03, 64), mat('#fffdf7'), 0, -.08, .18, front);
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6, big = i % 3 === 0;
      add(g, new RoundedBoxGeometry(big ? .055 : .035, big ? .13 : .08, .02, 2, .01), i ? ink : mat('#e8402f'), Math.sin(a) * .55, Math.cos(a) * .55 - .08, .205, 0, 0, -a);
    }
    rod(g, V(0, -.08, .225), V(0, .2, .225), .04, ink);   // both hands stuck at twelve
    rod(g, V(0, -.08, .26), V(0, .36, .26), .02, mat('#e8402f'));
    add(g, new T.SphereGeometry(.06, 24, 16), ink, 0, -.08, .25);
    for (const x of [-1, 1]) {
      const bell = add(g, new T.SphereGeometry(.27, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), mat('#ff8f6b'), x * .46, .62, 0, 0, 0, -x * .62);
      bell.material.side = T.DoubleSide;
      rod(g, V(x * .42, -.68), V(x * .56, -.88), .06, ink);
    }
    path(g, [[-.16, .76, 0], [-.1, .95, 0], [.1, .95, 0], [.16, .76, 0]], .035, ink);
  },
  adia(g) {
    const crack = [[.05, .72], [-.12, .42], [.13, .18], [-.1, -.12], [.12, -.4], [-.04, -.72]];
    const half = side => {
      const h = new T.Group(), s = new T.Shape(), e = side * .92, r = .16;
      s.moveTo(...crack[0]); crack.slice(1).forEach(p => s.lineTo(...p));
      s.lineTo(e - side * r, -.72); s.quadraticCurveTo(e, -.72, e, -.72 + r); s.lineTo(e, .72 - r); s.quadraticCurveTo(e, .72, e - side * r, .72);
      add(h, slab(s, .26, .035), mat('#fff3dc')); g.add(h); return h;
    };
    const l = half(-1), r = half(1), z = .18;
    path(l, [[-.8, 0, z], [-.66, .05, z], [-.54, -.03, z], [-.4, .04, z], [-.26, -.02, z], [-.12, .03, z]], .035, mat('#1b1d24'));
    path(r, [[.14, -.1, z], [.28, .34, z], [.42, -.38, z], [.56, .5, z], [.68, -.12, z], [.8, .3, z]], .04, mat('#f04a35'));
    l.position.set(-.09, .04, 0); l.rotation.z = .1; r.position.set(.11, -.06, .04); r.rotation.z = -.11;
  },
  research(root) {
    const g = new T.Group(); g.scale.setScalar(.86); g.position.y = .04; root.add(g);
    const wood = mat('#7a4fd0'), glow = mat('#19a47b', { emissive: '#19a47b', emissiveIntensity: .35 });
    const prof = [[0, -1], [.62, -1], [.64, -.9], [.5, -.8], [.42, -.66], [.52, -.55], [.5, -.5], [0, -.5]].map(p => new T.Vector2(...p));
    add(g, new T.LatheGeometry(prof, 64), wood);
    path(g, [[-.5, .02, 0], [-.36, .16, 0], [-.24, .04, 0], [-.08, .2, 0]], .03, glow);
    for (const y of [-.12, .06, .24, .42, .6]) {
      const c = new T.QuadraticBezierCurve3(V(-.08, .2), V(.16, .2 + (y - .24) * .25), V(.47, y));
      add(g, new T.TubeGeometry(c, 24, y === .24 ? .026 : .013, 8), glow);
    }
    add(g, new T.SphereGeometry(.05, 20, 16), glow, -.08, .2);
    add(g, new T.SphereGeometry(.74, 64, 48), mat('#bfe6ff', { transparent: true, opacity: .3, roughness: .04, clearcoat: 1, clearcoatRoughness: .02, depthWrite: false }), 0, .2);
  },
  art(root) {
    const g = new T.Group(); g.scale.setScalar(.92); g.position.y = .06; root.add(g);
    const s = new T.Shape();
    s.moveTo(-.1, -.72);
    s.bezierCurveTo(-.62, -.72, -.95, -.38, -.95, .06); s.bezierCurveTo(-.95, .5, -.5, .76, .04, .76);
    s.bezierCurveTo(.6, .76, .96, .46, .96, .1); s.bezierCurveTo(.96, -.24, .62, -.24, .42, -.26);
    s.bezierCurveTo(.16, -.29, .3, -.72, -.1, -.72);
    const hole = new T.Path(); hole.absellipse(-.18, -.4, .14, .11, 0, Math.PI * 2); s.holes.push(hole);
    add(g, slab(s, .12, .045), mat('#e9b983'));
    [['#f0503c', -.62, .02, .17], ['#ffc83d', -.42, .38, .16], ['#3f9d6b', .02, .5, .17], ['#4f8dfd', .44, .38, .16], ['#f3a6c4', .68, .08, .14]]
      .forEach(([c, x, y, r]) => add(g, new T.SphereGeometry(r, 32, 20), mat(c, { roughness: .2 }), x, y, .1).scale.set(1, .9, .55));
    const b = new T.Group();
    add(b, new T.CylinderGeometry(.055, .035, .95, 20), mat('#3a4fb8'), 0, -.2);
    add(b, new T.CylinderGeometry(.065, .055, .2, 20), mat('#e8e8ec', { metalness: .8, roughness: .2 }), 0, .36);
    add(b, new T.SphereGeometry(.09, 24, 20), mat('#f0503c'), 0, .54).scale.set(.85, 1.7, .85);
    b.position.set(.4, -.3, .3); b.rotation.z = .75; g.add(b);
  },
};

const wall = document.querySelector('.icons');
try {
  const canvas = document.createElement('canvas');
  const gl = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
  gl.toneMapping = T.NeutralToneMapping;
  gl.setPixelRatio(Math.min(devicePixelRatio, 2));
  gl.setScissorTest(true);
  const env = new T.PMREMGenerator(gl).fromScene(new RoomEnvironment(), .04).texture;
  const cam = new T.PerspectiveCamera(26, 1, .1, 20); cam.position.z = 4.9;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let px = null, py = 0, seen = true, last = 0;

  const all = [...wall.querySelectorAll('button')].map((b, i) => {
    const scene = new T.Scene(), g = new T.Group(); scene.environment = env; scene.environmentIntensity = .75;
    const sun = new T.DirectionalLight('#fff', 1.7); sun.position.set(-2, 3, 4); scene.add(sun, g);
    make[b.dataset.show](g);
    const o = { b, i, g, scene, rx: 0, ry: 0, spin: 0, turn: 0, size: 1, hover: false };
    b.addEventListener('pointerenter', () => { o.hover = true; wake(); });
    b.addEventListener('pointerleave', () => { o.hover = false; wake(); });
    // drag sideways to spin it; a drag is not a click
    let from = null, moved = false;
    b.addEventListener('pointerdown', e => { from = e.clientX; moved = false; });
    addEventListener('pointermove', e => {
      if (from === null) return;
      if (Math.abs(e.clientX - from) > 6) moved = true;
      if (moved) { o.turn += (e.clientX - from) * .012; o.spin = (e.clientX - from) * .012; from = e.clientX; wake(); }
    });
    for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { from = null; });
    b.addEventListener('click', e => { if (moved && e.detail) { e.stopImmediatePropagation(); moved = false; } }, true);
    return o;
  });

  const fit = () => { gl.setSize(wall.clientWidth, wall.clientHeight, false); wake(); };
  const draw = t => {
    const k = Math.min((t - last) / 16.7, 3) || 1; last = t;
    const w = wall.getBoundingClientRect(); let busy = false;
    for (const o of all) {
      const r = o.b.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const ty = px === null ? -.32 : Math.max(-.6, Math.min(.6, (px - cx) / 700)), tx = px === null ? .12 : Math.max(-.3, Math.min(.35, (py - cy) / 900));
      o.ry += (ty - o.ry) * .08 * k; o.rx += (tx - o.rx) * .08 * k;
      o.size += ((o.hover ? 1.1 : 1) - o.size) * .15 * k;
      o.turn += o.spin * k; o.spin *= .94 ** k;
      if (Math.abs(o.spin) < .02) o.turn += (Math.round(o.turn / 6.2832) * 6.2832 - o.turn) * .05 * k; // settle facing forward
      o.g.rotation.set(o.rx, o.ry + o.turn, 0); o.g.scale.setScalar(o.size);
      o.g.position.y = still ? 0 : Math.sin(t / 1100 + o.i * 1.1) * .045;
      if (Math.abs(ty - o.ry) + Math.abs(tx - o.rx) + Math.abs(o.spin) + Math.abs(o.turn % 6.2832) > .004) busy = true;
      const x = r.left - w.left, y = w.bottom - r.bottom;
      gl.setViewport(x, y, r.width, r.height); gl.setScissor(x, y, r.width, r.height);
      cam.aspect = r.width / r.height; cam.updateProjectionMatrix();
      gl.render(o.scene, cam);
    }
    return busy;
  };
  // a still of one object, for the preview window
  const stills = {};
  window.charmPicture = id => {
    if (stills[id]) return stills[id];
    const o = all.find(a => a.b.dataset.show === id);
    const size = gl.getSize(new T.Vector2()), px = gl.getPixelRatio();
    gl.setPixelRatio(1); gl.setSize(440, 400, false); gl.setViewport(0, 0, 440, 400); gl.setScissor(0, 0, 440, 400);
    o.g.rotation.set(.12, -.32, 0); o.g.scale.setScalar(1); o.g.position.y = 0;
    cam.aspect = 1.1; cam.updateProjectionMatrix(); gl.render(o.scene, cam);
    stills[id] = canvas.toDataURL('image/png');
    gl.setPixelRatio(px); gl.setSize(size.x, size.y, false);
    draw(last);
    return stills[id];
  };

  let going = false;
  const loop = t => {
    if (!seen || document.hidden || document.querySelector('dialog[open]')) { going = false; return; }
    const busy = draw(t);
    if (still && !busy) { going = false; return; }
    requestAnimationFrame(loop);
  };
  const wake = () => { if (!going) { going = true; requestAnimationFrame(loop); } };

  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { px = e.clientX; py = e.clientY; if (still) wake(); } });
  new ResizeObserver(fit).observe(wall);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); }).observe(wall);
  addEventListener('visibilitychange', wake);
  document.querySelectorAll('dialog').forEach(d => d.addEventListener('close', wake));
  canvas.setAttribute('aria-hidden', 'true');
  wall.prepend(canvas);
  wall.classList.add('live');
} catch (e) { /* no WebGL: the small posters stay in place of the objects */ }
