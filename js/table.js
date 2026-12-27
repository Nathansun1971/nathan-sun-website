// The table: tapping the camera drops one of the gallery's photos, and prints can be dragged around
{
  const table = document.getElementById('table'), camera = table.querySelector('.camera'), landed = document.getElementById('landed');
  const photos = [...document.querySelectorAll('#photo-collection .rail button')].filter(b => b.querySelector('img'));
  const small = matchMedia('(max-width: 900px)');
  // where prints land: [left %, top px, tilt] on a wide screen, then on a phone
  const spots = [
    [[1, 6, -6], [0, 4, -6]], [[9, 316, 5], [2, 384, 4]], [[66, 0, 4], [54, 0, 5]],
    [[18, 40, 3], [30, 12, -2]], [[79, 30, -5], [58, 392, -5]], [[22, 268, -4], [30, 398, 2]],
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
    place(p, spot);
    camera.before(p);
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
  // the pick plays the opening riff, up to 0:18, in YouTube's own player
  const tune = document.getElementById('tune-player'), frame = tune.querySelector('.frame');
  const stop = () => { frame.replaceChildren(); tune.hidden = true; };
  document.getElementById('plec').onclick = e => {
    again(e.currentTarget.parentNode, 'go');
    const f = document.createElement('iframe');
    f.title = 'Champagne Coast guitar riff';
    f.allow = 'autoplay; encrypted-media';
    f.referrerPolicy = 'strict-origin-when-cross-origin'; // YouTube refuses to play without a referrer
    f.src = 'https://www.youtube-nocookie.com/embed/VRkBtrhSoUk?autoplay=1&start=0&end=18&playsinline=1&rel=0';
    tune.hidden = false;
    frame.replaceChildren(f);
  };
  tune.querySelector('button').onclick = () => { stop(); document.getElementById('plec').focus(); };
  document.addEventListener('securitypolicyviolation', e => {
    if (!/^(frame|child|default)-src/.test(e.effectiveDirective) || tune.hidden) return;
    const p = document.createElement('p');
    p.textContent = 'The video can’t load in this preview. It plays here once the site is online.';
    frame.replaceChildren(p);
  });

  small.addEventListener('change', () => prints.forEach(p => place(p, +p.dataset.spot)));
  for (let i = 0; i < 3; i++) drop(false);
}
