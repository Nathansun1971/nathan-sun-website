// The table: tapping the camera drops one of the gallery's photos, and prints can be dragged around
{
  const table = document.getElementById('table'), camera = table.querySelector('.camera'), landed = document.getElementById('landed');
  const photos = [...document.querySelectorAll('#photo-collection .rail button')].filter(b => b.querySelector('img'));
  const small = matchMedia('(max-width: 900px)');
  // where prints land: [left %, top px, tilt] on a wide screen, then on a phone
  const spots = [
    [[3, 22, -5], [2, 10, -6]], [[27, 60, 3], [30, 170, 3]], [[72, 14, 4], [47, 18, 5]],
    [[52, 34, -3], [4, 196, 4]], [[14, 78, 4], [50, 200, -5]], [[64, 90, -4], [30, 40, -2]],
  ];
  const order = [4, 1, 8, 10, 2, 6, 18, 16, 5, 13, 11, 17, 12]; // gallery numbers, most telling first
  const deck = order.map(n => photos.find(b => b.dataset.no === String(n))).filter(Boolean);
  let shot = 0, top = 10;
  const prints = [];

  const place = (p, spot) => {
    const [x, y, r] = spots[spot][small.matches ? 1 : 0];
    p.style.cssText = `--x:${x}%;--y:${y}px;--r:${r}deg;z-index:${top++}`;
  };
  const clear = p => { p.classList.add('gone'); setTimeout(() => p.remove(), 300); };
  const drop = (how, spot = shot % spots.length) => { // how: 'new' slides out of the camera, 'pop' springs up in place
    const src = deck[shot % deck.length], img = src.querySelector('img').cloneNode(), p = document.createElement('button');
    shot++;
    img.loading = 'eager';
    p.type = 'button';
    p.className = 'print' + (img.width > img.height ? ' flat' : '');
    Object.assign(p.dataset, src.dataset, { spot });
    p.setAttribute('aria-label', 'Enlarge: ' + img.alt);
    p.append(img);
    if (src.dataset.place) { const w = document.createElement('span'); w.className = 'where'; w.textContent = src.dataset.place; p.append(w); }
    place(p, spot);
    table.prepend(p);
    const old = prints.findIndex(o => +o.dataset.spot === spot);
    if (old >= 0) clear(prints.splice(old, 1)[0]);
    prints.push(p);
    if (how) landed.textContent = 'New photo: ' + img.alt;
    if (how === 'pop') p.classList.add('pop');
    if (how === 'new') {
      const a = p.getBoundingClientRect(), b = camera.getBoundingClientRect();
      p.style.setProperty('--fx', b.left + b.width / 2 - a.left - a.width / 2 + 'px');
      p.style.setProperty('--fy', b.top + 110 - a.top - a.height / 2 + 'px');
      p.classList.add('new');
    }
    drag(p);
  };

  const drag = p => {
    let from = null, moved = false;
    p.addEventListener('dragstart', e => e.preventDefault());
    p.addEventListener('pointerdown', e => {
      if (e.button) return;
      moved = false;
      from = { x: e.clientX, y: e.clientY, left: p.offsetLeft, top: p.offsetTop };
      p.style.zIndex = top++;
    });
    p.addEventListener('pointermove', e => {
      if (!from) return;
      const dx = e.clientX - from.x, dy = e.clientY - from.y;
      if (!moved && Math.hypot(dx, dy) < 6) return;
      if (!moved) { moved = true; p.setPointerCapture(e.pointerId); p.classList.add('held'); }
      p.style.setProperty('--x', Math.max(-20, Math.min(table.clientWidth - 60, from.left + dx)) + 'px');
      p.style.setProperty('--y', Math.max(-20, Math.min(table.clientHeight - 60, from.top + dy)) + 'px');
    });
    for (const n of ['pointerup', 'pointercancel']) p.addEventListener(n, () => { from = null; p.classList.remove('held'); });
    p.addEventListener('click', e => { if (moved && e.detail) { moved = false; return; } window.enlargePicture(p); });
  };

  const again = (el, name) => { el.classList.remove(name); void el.offsetWidth; el.classList.add(name); };
  document.getElementById('shoot').onclick = () => { again(camera, 'click'); drop('new'); };
  document.getElementById('chalk').onclick = e => again(e.currentTarget.parentNode, 'go');

  // the plane takes off, flies through the wall, and a photo pops up at every spot it passes
  const plane = table.querySelector('.plane');
  const routes = [{ stops: [2, 5, 3, 1, 4, 0], home: [[.3, .56], [.62, .6]] }, { stops: [4, 1, 3, 0, 5, 2], home: [[.93, .3]] }]; // wide screen, phone
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let flying = false;
  const fly = () => {
    if (flying) return;
    const { stops, home } = routes[small.matches ? 1 : 0], W = table.clientWidth, H = table.clientHeight;
    prints.splice(0).forEach(clear);
    if (still.matches) { stops.forEach(s => drop('pop', s)); return; }
    if (table.getBoundingClientRect().top < 0) table.scrollIntoView({ behavior: 'smooth', block: 'start' });
    flying = true;

    // a smooth curve: desk, every stop, then back to the desk
    const art = plane.querySelector('svg'), a = art.getBoundingClientRect(), box = table.getBoundingClientRect();
    const desk = [a.left - box.left + a.width / 2, a.top - box.top + a.height / 2], size = small.matches ? [58, 72] : [90, 118];
    const via = stops.map(s => { const [x, y] = spots[s][small.matches ? 1 : 0]; return [x / 100 * W + size[0], y + size[1]]; });
    const pts = [desk, ...via, ...home.map(([x, y]) => [x * W, y * H]), desk], path = [];
    pts.slice(1).forEach((q, i) => {
      const p = pts[i], before = pts[i - 1] || [p[0] + 40, p[1] + 10], after = pts[i + 2] || [q[0] + 60, q[1] + 6];
      for (let k = 0; k < 40; k++) {
        const u = k / 40, c = d => .5 * (2 * p[d] + (q[d] - before[d]) * u + (2 * before[d] - 5 * p[d] + 4 * q[d] - after[d]) * u * u + (3 * p[d] - before[d] - 3 * q[d] + after[d]) * u ** 3);
        path.push([c(0), c(1), i + u]);
      }
    });
    path.push([...desk, pts.length - 1]);
    const far = [0];
    path.slice(1).forEach((p, i) => far.push(far[i] + Math.hypot(p[0] - path[i][0], p[1] - path[i][1])));
    const total = far.at(-1), time = small.matches ? 3400 : 4200;

    const flyer = document.createElement('span');
    flyer.className = 'flyer';
    flyer.style.width = a.width + 'px';
    flyer.append(art.cloneNode(true));
    table.append(flyer);
    plane.classList.add('away');
    let start = null, at = 0, next = 0, dots = 0;
    const frame = now => {
      start ??= now;
      const t = Math.min(1, (now - start) / time), gone = total * (t < .5 ? 2 * t * t * .6 + t * .4 : 1 - (2 * (1 - t) ** 2 * .6 + (1 - t) * .4));
      while (at < far.length - 2 && far[at + 1] < gone) at++;
      const p = path[at], q = path[at + 1], u = Math.min(1, (gone - far[at]) / (far[at + 1] - far[at] || 1)), x = p[0] + (q[0] - p[0]) * u, y = p[1] + (q[1] - p[1]) * u;
      const turn = Math.atan2(q[1] - p[1], q[0] - p[0]), roll = Math.max(-1, Math.min(1, Math.cos(turn) * 4));
      const rest = Math.min(1, t * 12, (1 - t) * 12); // sits exactly as on the desk at both ends
      flyer.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) rotate(${turn * rest}rad) scaleY(${1 + (roll - 1) * rest}) rotate(${32 * rest}deg)`;
      while (next < stops.length && p[2] >= next + 1) drop('pop', stops[next++]);
      if (gone > dots * 26 + 40 && t < .97) {
        dots++;
        const d = document.createElement('i');
        d.className = 'trail';
        d.style.cssText = `left:${x}px;top:${y}px`;
        d.onanimationend = () => d.remove();
        table.append(d);
      }
      if (t < 1) return requestAnimationFrame(frame);
      flyer.remove();
      plane.classList.remove('away');
      flying = false;
    };
    requestAnimationFrame(frame);
  };
  plane.querySelectorAll('button').forEach(b => { b.onclick = fly; });
  // each tap of the pick plays the next note of the riff, then it loops back to the start
  // [string, fret], with string 1 the high E. Add the next bars at the end.
  const riff = [[1, 7], [1, 5], [2, 7], [1, 5], [1, 7], [1, 5], [2, 7], [2, 5]];
  const open = [64, 59, 55, 50, 45, 40];
  let step = 0;
  document.getElementById('plec').onclick = e => {
    again(e.currentTarget.parentNode, 'go');
    const [string, fret] = riff[step++ % riff.length];
    window.pluck(open[string - 1] + fret, true);
  };

  small.addEventListener('change', () => prints.forEach(p => place(p, +p.dataset.spot)));
  for (let i = 0; i < 3; i++) drop(false);
}
