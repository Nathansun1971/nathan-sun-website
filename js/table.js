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
  const drop = fresh => {
    const src = deck[shot % deck.length], spot = shot % spots.length, img = src.querySelector('img').cloneNode(), p = document.createElement('button');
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
    prints.push(p);
    if (fresh) {
      const a = p.getBoundingClientRect(), b = camera.getBoundingClientRect();
      p.style.setProperty('--fx', b.left + b.width / 2 - a.left - a.width / 2 + 'px');
      p.style.setProperty('--fy', b.top + 110 - a.top - a.height / 2 + 'px');
      p.classList.add('new');
      landed.textContent = 'New photo: ' + img.alt;
    }
    if (prints.length > spots.length) { const old = prints.shift(); old.classList.add('gone'); setTimeout(() => old.remove(), 300); }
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
  document.getElementById('shoot').onclick = () => { again(camera, 'click'); drop(true); };
  document.getElementById('chalk').onclick = e => again(e.currentTarget.parentNode, 'go');
  document.getElementById('plane').onclick = e => { again(e.currentTarget.parentNode, 'go'); setTimeout(() => drop(true), 500); };
  document.getElementById('record').onclick = e => again(e.currentTarget.parentNode, 'go');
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
