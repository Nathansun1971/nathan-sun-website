// Pick a project and it opens in the same spot. "All projects" goes back to the four objects.
{
  const peek = document.getElementById('peek'), stage = peek.parentNode, shelf = stage.querySelector('.icons'), scenes = [...peek.querySelectorAll('.scene')], $ = q => peek.querySelector(q);
  let i = 0;
  const show = n => {
    i = (n + scenes.length) % scenes.length;
    const s = scenes[i];
    scenes.forEach(o => { o.hidden = o !== s; });
    $('.name').textContent = $('.title').textContent = s.dataset.title;
    $('.when').textContent = s.dataset.when;
    $('.role').textContent = s.dataset.role;
    $('.what').textContent = s.dataset.what;
    $('.count').textContent = `${i + 1} / ${scenes.length}`;
  };
  const open = b => {
    show(scenes.findIndex(s => s.dataset.id === b.dataset.show));
    stage.classList.add('open');
    shelf.inert = true;
    peek.hidden = false;
    $('.deeper').focus({ preventScroll: true });
    if (peek.getBoundingClientRect().top < 70) peek.scrollIntoView({ block: 'start' });
  };
  const back = () => {
    stage.classList.remove('open');
    shelf.inert = false;
    peek.hidden = true;
    shelf.querySelector(`[data-show="${scenes[i].dataset.id}"]`).focus({ preventScroll: true });
  };
  shelf.querySelectorAll('[data-show]').forEach(b => {
    b.addEventListener('click', () => open(b));
    b.parentNode.querySelectorAll('b, span').forEach(t => t.addEventListener('click', () => open(b)));
  });
  $('.prev').onclick = () => show(i - 1);
  $('.more').onclick = () => show(i + 1);
  $('.allof').onclick = back;
  $('.deeper').onclick = $('.view').onclick = () => window.openPage(scenes[i].dataset.id);
  addEventListener('keydown', e => { if (e.key === 'Escape' && !peek.hidden && !document.querySelector('dialog[open]')) back(); });
}
