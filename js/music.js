// The music window: official album covers from Spotify, loaded the first time it opens.
// If a cover can't load, Spotify's own player takes its place, and if that can't either, the plain sleeve stays.
{
  const sleeves = [...document.querySelectorAll('.sleeve')];
  const player = s => {
    const f = document.createElement('iframe');
    f.title = s.querySelector('em').textContent + ' on Spotify';
    f.src = 'https://open.spotify.com/embed/album/' + s.dataset.album;
    f.allow = 'encrypted-media';
    s.append(f);
  };
  document.addEventListener('securitypolicyviolation', e => {
    if (/^(frame|child|default)-src/.test(e.effectiveDirective)) sleeves.forEach(s => s.querySelector('iframe')?.remove());
  });
  document.querySelectorAll('[data-collection="music-collection"]').forEach(b => b.addEventListener('click', () => {
    sleeves.forEach(s => {
      const img = s.querySelector('img');
      if (img.src) return;
      img.onload = () => { img.hidden = false; };
      img.onerror = () => player(s);
      img.src = img.dataset.src;
    });
  }));
}
