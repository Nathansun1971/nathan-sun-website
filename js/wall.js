// Project pages, enlarged pictures and the gallery wall
{
  const big = document.getElementById('big'), bigImg = big.querySelector('img'), bigClip = big.querySelector('video'), credit = document.getElementById('credit');

  const open = id => {
    const d = document.getElementById('show-' + id), side = d.querySelector('.side'), frame = d.querySelector('iframe');
    if (!side.firstChild) side.append(document.querySelector(`.wall [data-show="${id}"] svg`).cloneNode(true));
    if (frame && !frame.src) frame.src = frame.dataset.src;
    d.showModal();
    d.scrollTop = 0;
    document.documentElement.style.overflow = 'hidden';
  };
  window.openProject = open;
  document.querySelectorAll('.show').forEach(d => {
    d.querySelector('.shut').onclick = () => d.close();
    d.addEventListener('close', () => {
      if (!document.querySelector('dialog[open]')) document.documentElement.style.overflow = '';
      const play = d.querySelector('#play');
      if (play && play.textContent === 'Stop') play.click(); // don't keep playing behind the page
    });
  });

  // ---- enlarge a picture or a clip ----
  const enlarge = b => {
    const media = b.querySelector('img, video'), clip = media.tagName === 'VIDEO', { no, title, info, full } = b.dataset;
    bigImg.hidden = clip; bigClip.hidden = !clip;
    if (clip) { bigClip.poster = media.poster; bigClip.src = media.src; bigClip.play().catch(() => {}); }
    else { bigImg.src = full || media.src; bigImg.alt = media.alt; }
    credit.replaceChildren();
    if (no) { const n = document.createElement('b'); n.textContent = title ? `${no}. ${title}` : `No. ${no}`; credit.append(n, info ? ', ' + info : ''); } else if (title) credit.textContent = title;
    big.showModal();
  };
  window.enlargePicture = enlarge;
  document.querySelectorAll('[data-big], .gallery button, .rail button').forEach(b => b.addEventListener('click', () => enlarge(b)));
  big.onclick = () => big.close();
  big.addEventListener('close', () => { bigClip.pause(); bigClip.removeAttribute('src'); bigClip.load(); });

  // ---- the gallery wall: arrows, or drag it with a mouse ----
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.rail').forEach(rail => { const [back, next] = rail.closest('section').querySelectorAll('.step button');
    const ends = () => { back.disabled = rail.scrollLeft < 4; next.disabled = rail.scrollLeft > rail.scrollWidth - rail.clientWidth - 4; };
  const go = way => rail.scrollBy({ left: way * rail.clientWidth * .7, behavior: calm ? 'auto' : 'smooth' });
  back.onclick = () => go(-1); next.onclick = () => go(1);
  rail.addEventListener('scroll', ends, { passive: true });
  new ResizeObserver(ends).observe(rail);
  let from = null, moved = false;
  rail.addEventListener('pointerdown', e => { moved = false; if (e.pointerType === 'mouse' && !e.button) from = { x: e.clientX, left: rail.scrollLeft }; });
  addEventListener('pointermove', e => {
    if (!from) return;
    if (Math.abs(e.clientX - from.x) > 6) { moved = true; rail.classList.add('held'); }
    if (moved) rail.scrollLeft = from.left - (e.clientX - from.x);
  });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { from = null; rail.classList.remove('held'); });
  rail.addEventListener('dragstart', e => e.preventDefault());
  rail.addEventListener('click', e => { if (moved && e.detail) { e.stopPropagation(); moved = false; } }, true); // that was a drag
});

  // clips only play while they are on screen
  if (!calm) {
    const watch = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause()), { threshold: .3 });
    document.querySelectorAll('.rail video').forEach(v => watch.observe(v));
    }

  // ---- the pick watches the pointer and hops when tapped ----
  const pick = document.getElementById('pick'), eyes = document.getElementById('look').children;
  addEventListener('pointermove', e => {
    const r = pick.getBoundingClientRect(), a = Math.atan2(e.clientY - r.top - r.height * .35, e.clientX - r.left - r.width / 2);
    for (const eye of eyes) eye.setAttribute('transform', `translate(${Math.cos(a) * 2.5} ${Math.sin(a) * 2.5})`);
  });
  pick.onclick = () => { pick.classList.remove('hop'); void pick.offsetWidth; pick.classList.add('hop'); };
}
