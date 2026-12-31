// Enlarged pictures and the photo clips
{
  const big = document.getElementById('big'), bigImg = big.querySelector('img'), bigClip = big.querySelector('video'), credit = document.getElementById('credit');

  // ---- enlarge a picture or a clip ----
  const enlarge = b => {
    const media = b.querySelector('img, video'), clip = media.tagName === 'VIDEO', { no, title, info, full, place, note } = b.dataset;
    bigImg.hidden = clip; bigClip.hidden = !clip;
    if (clip) { bigClip.poster = media.poster; bigClip.src = media.src; bigClip.play().catch(() => {}); }
    else { bigImg.src = full || media.src; bigImg.alt = media.alt; }
    credit.replaceChildren();
    if (place) {
      const p = document.createElement('b'); p.className = 'at-place'; p.textContent = place; credit.append(p);
      if (note) { const s = document.createElement('span'); s.className = 'note'; s.textContent = note; credit.append(' ', s); }
      credit.append(' ', info || '');
    } else if (no) { const n = document.createElement('b'); n.textContent = title ? `${no}. ${title}` : `No. ${no}`; credit.append(n, info ? ', ' + info : ''); } else if (title) credit.textContent = title;
    big.showModal();
  };
  window.enlargePicture = enlarge;
  document.querySelectorAll('[data-big], .grid button, .prints button').forEach(b => b.addEventListener('click', () => enlarge(b)));
  big.onclick = () => big.close();
  big.addEventListener('close', () => { bigClip.pause(); bigClip.removeAttribute('src'); bigClip.load(); });

  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // clips only play while they are on screen
  if (!calm) {
    const watch = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause()), { threshold: .3 });
    document.querySelectorAll('.grid video').forEach(v => watch.observe(v));
    }
}
