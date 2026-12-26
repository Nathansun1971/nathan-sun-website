// A playable Poser: drag the figure until it matches, then take the shot
{
  const box = document.getElementById('poserPlay'), svg = box.querySelector('.cam'), NS = 'http://www.w3.org/2000/svg';
  const el = (n, a, to) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); to?.append(e); return e; };
  const bones = [['nose', 'neck'], ['lS', 'rS'], ['lS', 'lE'], ['lE', 'lW'], ['rS', 'rE'], ['rE', 'rW'], ['lS', 'lH'], ['rS', 'rH'], ['lH', 'rH'], ['lH', 'lK'], ['lK', 'lA'], ['rH', 'rK'], ['rK', 'rA']];
  const drag = { lE: 'left elbow', lW: 'left hand', rE: 'right elbow', rW: 'right hand', lK: 'left knee', lA: 'left foot', rK: 'right knee', rA: 'right foot' };
  const poses = {
    wall: { nose: [120, 124], lS: [151, 146], rS: [87, 148], lE: [150, 192], lW: [125, 153], rE: [85, 192], rW: [114, 153], lH: [143, 236], rH: [93, 236], lK: [141, 296], rK: [95, 296], lA: [139, 356], rA: [97, 356] },
    jump: { nose: [122, 118], lS: [148, 142], rS: [92, 142], lE: [186, 128], lW: [204, 90], rE: [54, 128], rW: [38, 88], lH: [138, 224], rH: [102, 224], lK: [176, 270], rK: [70, 278], lA: [206, 330], rA: [84, 348] },
  };
  const start = { nose: [120, 124], lS: [151, 146], rS: [88, 146], lE: [176, 186], lW: [190, 230], rE: [63, 186], rW: [50, 230], lH: [140, 236], rH: [98, 236], lK: [154, 296], rK: [84, 296], lA: [166, 356], rA: [72, 356] };
  let ref = poses.wall, me = structuredClone(start), last = null;
  const shots = [];

  // Same joint formula the app uses: distances inside each body's own box, ends of the limbs count extra
  const norm = p => {
    const v = Object.values(p), xs = v.map(a => a[0]), ys = v.map(a => a[1]), x = Math.min(...xs), y = Math.min(...ys), w = Math.max(...xs) - x, h = Math.max(...ys) - y;
    return Object.fromEntries(Object.entries(p).map(([k, a]) => [k, [(a[0] - x) / w, (a[1] - y) / h]]));
  };
  const match = () => {
    const a = norm(ref), b = norm(me); let sum = 0, all = 0, worst = null;
    for (const k in a) {
      const dx = b[k][0] - a[k][0], dy = b[k][1] - a[k][1], d = Math.hypot(dx, dy), w = /W|A$/.test(k) ? 1.5 : /E|K$/.test(k) ? 1.2 : 1;
      sum += d * w; all += w;
      if (!worst || d > worst.d) worst = { k, d, dx, dy };
    }
    const score = Math.round(100 * Math.max(0, 1 - sum / all / .3));
    if (score >= 85) return { score, cue: 'Pose is close to the reference' };
    const { k, dx, dy } = worst, side = k[0] === 'l' ? 'left' : 'right';
    if (/[EW]$/.test(k)) {
      if (Math.abs(dy) > Math.abs(dx)) return { score, cue: `${dy > 0 ? 'Raise' : 'Lower'} your ${side} arm` };
      return { score, cue: (side === 'left' ? dx < 0 : dx > 0) ? `Move your ${side} arm outward` : `Bring your ${side} arm inward` };
    }
    if (/[KA]$/.test(k)) return { score, cue: `Adjust your ${side} leg to match the guide` };
    return { score, cue: k === 'nose' ? `Turn your head slightly ${dx > 0 ? 'left' : 'right'}` : 'Shift your stance to match the guide' };
  };

  const guide = svg.querySelector('.guide'), body = svg.querySelector('.me'), dots = svg.querySelector('.dots');
  const at = (p, k) => k === 'neck' ? [(p.lS[0] + p.rS[0]) / 2, (p.lS[1] + p.rS[1]) / 2] : p[k];
  const parts = g => ({ lines: bones.map(() => el('line', {}, g)), head: el('circle', { r: 15 }, g) });
  const G = parts(guide), B = parts(body), D = {};
  const put = (P, p) => {
    bones.forEach(([a, b], i) => { const [x1, y1] = at(p, a), [x2, y2] = at(p, b); for (const [k, v] of Object.entries({ x1, y1, x2, y2 })) P.lines[i].setAttribute(k, v); });
    P.head.setAttribute('cx', p.nose[0]); P.head.setAttribute('cy', p.nose[1] - 4);
  };
  const cue = box.querySelector('.cue'), num = box.querySelector('.num'), shoot = box.querySelector('.shutter');
  const draw = () => {
    put(G, ref); put(B, me);
    for (const k in D) { D[k].setAttribute('cx', me[k][0]); D[k].setAttribute('cy', me[k][1]); }
    last = match();
    cue.textContent = last.cue; num.textContent = last.score + '%';
    box.classList.toggle('close', last.score >= 85);
  };
  const move = (k, x, y) => { me[k] = [Math.max(10, Math.min(230, x)), Math.max(60, Math.min(385, y))]; draw(); };
  for (const k in drag) {
    const c = D[k] = el('circle', { r: 15, tabindex: 0, role: 'button', 'aria-label': `Move ${drag[k]}, use the arrow keys` }, dots);
    c.addEventListener('pointerdown', e => {
      e.preventDefault(); c.setPointerCapture(e.pointerId);
      const m = svg.getScreenCTM().inverse();
      c.onpointermove = v => { const q = new DOMPoint(v.clientX, v.clientY).matrixTransform(m); move(k, q.x, q.y); };
    });
    for (const n of ['pointerup', 'pointercancel']) c.addEventListener(n, () => { c.onpointermove = null; });
    c.addEventListener('keydown', e => {
      const s = { ArrowLeft: [-5, 0], ArrowRight: [5, 0], ArrowUp: [0, -5], ArrowDown: [0, 5] }[e.key];
      if (s) { e.preventDefault(); move(k, me[k][0] + s[0], me[k][1] + s[1]); }
    });
  }

  // ---- the profile fills up as you take shots ----
  const grid = box.querySelector('.shots'), trend = box.querySelector('.trend'), note = box.querySelector('.says');
  const profile = () => {
    grid.replaceChildren(...Array.from({ length: 6 }, (_, i) => {
      const li = document.createElement('li'), s = shots.at(-1 - i);
      if (s) { const v = el('svg', { viewBox: '20 78 200 300' }, li); put(parts(v), s.pose); const b = document.createElement('b'); b.textContent = s.score + '%'; li.append(b); }
      return li;
    }));
    const pts = shots.slice(-8).map((s, i) => [16 + i * 38, 84 - s.score * .7]);
    trend.replaceChildren();
    el('path', { d: 'M8 14H292M8 49H292M8 84H292', class: 'rule' }, trend);
    if (pts.length) el('path', { d: 'M' + pts.join('L'), class: 'line' }, trend);
    pts.forEach(([cx, cy]) => el('circle', { cx, cy, r: 4 }, trend));
    const n = shots.length;
    note.textContent = !n ? 'Take a shot and it lands here with its score.' : n === 1 ? `First shot saved at ${shots[0].score}%. Take another to start a trend.` : `${n} shots. Your best match is ${Math.max(...shots.map(s => s.score))}%.`;
  };
  shoot.onclick = () => {
    shots.push({ score: last.score, pose: structuredClone(me) });
    profile();
    box.classList.remove('flash'); void box.offsetWidth; box.classList.add('flash');
  };
  box.querySelectorAll('[data-pose]').forEach(b => b.onclick = () => {
    ref = poses[b.dataset.pose];
    box.querySelectorAll('[data-pose]').forEach(o => o.setAttribute('aria-pressed', o === b));
    box.querySelector('.ref').dataset.show2 = b.dataset.pose;
    draw();
  });
  box.querySelector('.again').onclick = () => { me = structuredClone(start); draw(); };
  const mini = box.querySelector('.ref svg'); put(parts(mini), poses.jump);
  draw(); profile();
}
