// The record: a click slides three albums out from behind it, another click tucks them back.
// Covers load from Spotify on the first click. Until one arrives, a plain sleeve with the title stands in.
{
  const holder = document.querySelector('.record'), record = document.getElementById('record');
  const show = open => {
    holder.classList.toggle('open', open);
    record.setAttribute('aria-expanded', open);
    if (open) holder.querySelectorAll('img:not([src])').forEach(img => {
      img.onload = () => { img.hidden = false; };
      img.src = img.dataset.src;
    });
  };
  const toggle = () => show(!holder.classList.contains('open'));
  record.addEventListener('click', toggle);
  holder.querySelector('.music').addEventListener('click', toggle);
  document.addEventListener('click', e => { if (!holder.contains(e.target)) show(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') show(false); });
}
