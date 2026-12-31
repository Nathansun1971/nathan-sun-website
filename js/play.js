// Hobbies: six prints that each have their own place, and a shelf of things to touch
{
  const area = document.getElementById('play-area'), slots = [...document.querySelectorAll('#six li')], calm = matchMedia('(prefers-reduced-motion: reduce)');
  const again = (el, name = 'go') => { el.classList.remove(name); void el.offsetWidth; el.classList.add(name); };

  // ---- prints: drag one around and it goes back to its place ----
  let dragged = false;
  slots.forEach(li => {
    let from = null;
    li.addEventListener('dragstart', e => e.preventDefault());
    li.addEventListener('pointerdown', e => { dragged = false; if (!e.button) from = { x: e.clientX, y: e.clientY }; });
    li.addEventListener('pointermove', e => {
      if (!from) return;
      const dx = e.clientX - from.x, dy = e.clientY - from.y;
      if (!dragged && Math.hypot(dx, dy) < 6) return;
      if (!dragged) { dragged = true; li.setPointerCapture(e.pointerId); li.classList.add('held'); }
      li.style.translate = `${dx}px ${dy}px`;
    });
    for (const n of ['pointerup', 'pointercancel']) li.addEventListener(n, () => { from = null; li.classList.remove('held'); li.style.translate = ''; });
    li.addEventListener('click', e => { if (dragged && e.detail) { e.stopPropagation(); e.preventDefault(); dragged = false; } }, true);
  });

  // ---- the camera sends the plane along the row, and each print changes as it passes ----
  const all = [...document.querySelectorAll('[data-view="photos"] .grid li')].filter(li => li.querySelector('img')).map(li => ({ button: li.querySelector('button'), img: li.querySelector('img') }));
  const first = slots.map(li => li.querySelector('button').dataset.full), deck = [...first.map(f => all.find(p => p.button.dataset.full === f)), ...all.filter(p => !first.includes(p.button.dataset.full))];
  const camera = area.querySelector('.camera'), plane = camera.querySelector('.plane');
  let next = slots.length, flying = false;
  const change = li => {
    const { button, img } = deck[next++ % deck.length], b = li.querySelector('button'), i = b.querySelector('img');
    for (const k of Object.keys(b.dataset)) delete b.dataset[k];
    Object.assign(b.dataset, button.dataset);
    b.setAttribute('aria-label', button.getAttribute('aria-label'));
    i.src = img.src; i.alt = img.alt;
    li.querySelector('.where').textContent = button.dataset.place;
    again(li, 'pop');
  };
  document.getElementById('shoot').onclick = () => {
    if (flying) return;
    again(camera, 'click');
    for (let k = 0; k < slots.length; k++) new Image().src = deck[(next + k) % deck.length].img.src; // have them ready before the plane gets there
    if (calm.matches) return slots.forEach(change);
    flying = true;
    const box = area.getBoundingClientRect(), mid = e => { const r = e.getBoundingClientRect(); return [r.left - box.left + r.width / 2, r.top - box.top + r.height / 2]; };
    const art = plane.querySelector('svg'), desk = mid(art), rows = [];
    slots.map(li => ({ li, at: mid(li.querySelector('button')) })).forEach(o => { const r = rows.at(-1); r && Math.abs(o.at[1] - r[0].at[1]) < 60 ? r.push(o) : rows.push([o]); });
    const stops = rows.reverse().flatMap((r, i) => i % 2 ? r.reverse() : r), pts = [desk, ...stops.map(o => o.at), desk], path = [], far = [0];
    pts.slice(1).forEach((q, i) => {
      const p = pts[i], before = pts[i - 1] || [p[0] + 40, p[1] + 10], after = pts[i + 2] || [q[0] + 60, q[1] + 6];
      for (let k = 0; k < 40; k++) {
        const u = k / 40, c = d => .5 * (2 * p[d] + (q[d] - before[d]) * u + (2 * before[d] - 5 * p[d] + 4 * q[d] - after[d]) * u * u + (3 * p[d] - before[d] - 3 * q[d] + after[d]) * u ** 3);
        path.push([c(0), c(1), i + u]);
      }
    });
    path.push([...desk, pts.length - 1]);
    path.slice(1).forEach((p, i) => far.push(far[i] + Math.hypot(p[0] - path[i][0], p[1] - path[i][1])));
    const total = far.at(-1), time = 3400, flyer = document.createElement('span');
    flyer.className = 'flyer';
    flyer.style.width = art.getBoundingClientRect().width + 'px';
    flyer.append(art.cloneNode(true));
    area.append(flyer);
    plane.classList.add('away');
    let start = null, at = 0, done = 0;
    const frame = now => {
      start ??= now;
      const t = Math.min(1, (now - start) / time), gone = total * (t < .5 ? 1.2 * t * t + t * .4 : 1 - (1.2 * (1 - t) ** 2 + (1 - t) * .4));
      while (at < far.length - 2 && far[at + 1] < gone) at++;
      const p = path[at], q = path[at + 1], u = Math.min(1, (gone - far[at]) / (far[at + 1] - far[at] || 1)), x = p[0] + (q[0] - p[0]) * u, y = p[1] + (q[1] - p[1]) * u;
      const turn = Math.atan2(q[1] - p[1], q[0] - p[0]), roll = Math.max(-1, Math.min(1, Math.cos(turn) * 4)), rest = Math.min(1, t * 12, (1 - t) * 12);
      flyer.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) rotate(${turn * rest}rad) scaleY(${1 + (roll - 1) * rest}) rotate(${32 * rest}deg)`;
      while (done < stops.length && (p[2] >= done + 1 || t === 1)) change(stops[done++].li);
      if (t < 1) return requestAnimationFrame(frame);
      flyer.remove();
      plane.classList.remove('away');
      flying = false;
      document.getElementById('landed').textContent = 'Six new photos.';
    };
    requestAnimationFrame(frame);
  };

  // ---- the sketchbook turns to the next piece ----
  const pages = [...document.querySelectorAll('[data-view="art"] .grid img')], sheet = area.querySelector('.sheet'), start = pages.findIndex(p => p.src.includes('croquis'));
  let page = start;
  document.getElementById('sketch').onclick = () => {
    const old = sheet.querySelector('img'), fresh = old.cloneNode();
    page = (page + 1) % pages.length;
    fresh.src = pages[page].src;
    fresh.alt = pages[page].closest('button').dataset.place;
    sheet.querySelectorAll('.turning').forEach(i => i.remove());
    sheet.prepend(fresh);
    if (calm.matches) return old.remove();
    old.className = 'turning';
    old.addEventListener('animationend', () => old.remove(), { once: true });
  };

  // ---- the record spins and three albums slide out from behind it ----
  const holder = area.querySelector('.record'), record = document.getElementById('record'), albums = document.getElementById('albums');
  const spin = open => { holder.classList.toggle('open', open); record.setAttribute('aria-expanded', open); albums.inert = !open; };
  record.addEventListener('click', () => spin(!holder.classList.contains('open')));
  document.addEventListener('click', e => { if (!holder.contains(e.target)) spin(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') spin(false); });

  // ---- the chalk bag and the pick ----
  document.getElementById('chalk').onclick = e => again(e.currentTarget.parentNode);
  // each tap plays the next note of the riff, then it loops back to the start
  // [string, fret], with string 1 the high E. Add the next bars at the end.
  const riff = [[1, 7], [1, 5], [2, 7], [1, 5], [1, 7], [1, 5], [2, 7], [2, 5]], open = [64, 59, 55, 50, 45, 40];
  let step = 0;
  document.getElementById('plec').onclick = e => {
    again(e.currentTarget.parentNode);
    const [string, fret] = riff[step++ % riff.length];
    window.pluck(open[string - 1] + fret, true);
  };
}
