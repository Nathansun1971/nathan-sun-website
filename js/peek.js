// The preview window that pops open from an icon, with a button to go deeper
{
  const peek = document.getElementById('peek'), scenes = [...peek.querySelectorAll('.scene')].filter(s => [...document.querySelectorAll('.icons [data-show]')].some(b => b.dataset.show === s.dataset.id)), $ = q => peek.querySelector(q);
  let i = 0;
  const show = n => {
    i = (n + scenes.length) % scenes.length;
    const s = scenes[i], id = s.dataset.id, icon = $('.icon');
    peek.querySelectorAll('.scene').forEach(o => { o.hidden = o !== s; });
    $('.name').textContent = $('.title').textContent = s.dataset.title;
    $('.when').textContent = s.dataset.when;
    $('.role').textContent = s.dataset.role;
    $('.what').textContent = s.dataset.what;
    $('.tags').replaceChildren(...s.dataset.tags.split('|').map(t => { const li = document.createElement('li'); li.textContent = t; return li; }));
    $('.count').textContent = `${i + 1} / ${scenes.length}`;
    $('.deeper span').textContent = id === 'art' ? 'See the art' : 'Open project';
    const pic = id === 'poser' ? 'img/IMG_3978.jpg' : id === 'crimeviz' ? 'img/crimeviz-icon.svg' : window.charmPicture?.(id);
    icon.hidden = !pic; if (pic) icon.src = pic;
    peek.setAttribute('aria-label', s.dataset.title + ' preview');
  };
  document.querySelectorAll('.icons [data-show]').forEach(b => b.addEventListener('click', () => {
    show(scenes.findIndex(s => s.dataset.id === b.dataset.show));
    peek.showModal();
    document.documentElement.style.overflow = 'hidden';
  }));
  $('.prev').onclick = () => show(i - 1);
  $('.more').onclick = () => show(i + 1);
  $('.deeper').onclick = $('.view').onclick = () => window.openProject(scenes[i].dataset.id);
  peek.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') show(i - 1); if (e.key === 'ArrowRight') show(i + 1); });
  // the red dot or a click outside closes it
  peek.addEventListener('click', e => { if (e.target === peek || e.target.closest('.shutwin') || e.target.classList.contains('peekin')) peek.close(); });
  peek.addEventListener('close', () => { document.documentElement.style.overflow = ''; });
}
