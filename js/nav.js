// The sidebar. The home page is one long scroll with a few stops (projects, experience, hobbies);
// photos, art and each project are their own page. The part of the address after # says which one shows.
{
  const root = document.documentElement, main = document.getElementById('main'), pages = [...document.querySelectorAll('.page')], home = pages[0];
  const spots = [...home.querySelectorAll('[data-spot]')], links = [...document.querySelectorAll('.sidebar nav a')];
  const side = document.getElementById('sidebar'), menu = document.getElementById('menu'), shade = document.getElementById('shade');
  const contents = side.querySelector('.contents'), list = contents.querySelector('div');
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), narrow = matchMedia('(max-width: 900px)');
  const from = new Map(); // where each page was scrolled to, for the back button
  let now = null, stepped = false;

  // ---- the menu drawer on small screens ----
  const drawer = open => {
    root.classList.toggle('menu-open', open);
    menu.setAttribute('aria-expanded', open);
    menu.setAttribute('aria-label', open ? 'Close the menu' : 'Open the menu');
    side.inert = narrow.matches && !open;
    main.inert = narrow.matches && open;
  };
  menu.onclick = () => drawer(!root.classList.contains('menu-open'));
  shade.onclick = () => drawer(false);
  addEventListener('keydown', e => { if (e.key === 'Escape' && root.classList.contains('menu-open')) { drawer(false); menu.focus(); } });
  narrow.addEventListener('change', () => drawer(false));

  // ---- mark where you are ----
  const mark = (all, on) => all.forEach(a => a === on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  const reached = els => {
    if (innerHeight + scrollY >= root.scrollHeight - 4 && scrollY > 40) return els.at(-1);
    return els.findLast(e => e.getBoundingClientRect().top < innerHeight * .4) || els[0];
  };
  const where = () => {
    if (now === home) mark(links, links.find(a => a.hash === '#' + reached(spots).dataset.spot) || links[0]);
    else if (list.children.length) { const parts = [...now.querySelectorAll('[data-part]')]; mark([...list.children], list.children[parts.indexOf(reached(parts))]); }
  };
  const goTo = (el, jump) => scrollTo({ top: el === spots[0] ? 0 : el.getBoundingClientRect().top + scrollY - (narrow.matches ? 84 : 56), behavior: jump || calm.matches ? 'instant' : 'smooth' });

  // ---- pages ----
  const show = id => {
    const spot = spots.find(s => s.dataset.spot === id), next = spot ? home : pages.find(p => p.dataset.view === id) || home, first = !now, same = next === now;
    drawer(false);
    if (!same) {
      pages.forEach(p => p.classList.toggle('on', p === next));
      now = next;
      const frame = next.querySelector('iframe'), project = next.classList.contains('project'), parts = [...next.querySelectorAll('[data-part]')];
      if (frame && !frame.src) frame.src = frame.dataset.src;
      root.classList.toggle('reading', project);
      contents.hidden = !parts.length;
      list.replaceChildren(...parts.map(p => { const b = document.createElement('button'); b.type = 'button'; b.textContent = p.dataset.part; b.onclick = () => { drawer(false); goTo(p); }; return b; }));
      mark(links, project ? links[0] : links.find(a => a.hash === '#' + id));
      document.title = next === home ? 'Nathan Sun' : next.dataset.title + ', Nathan Sun';
      scrollTo({ top: stepped ? from.get(next) || 0 : 0, behavior: 'instant' });
      if (!first) main.focus({ preventScroll: true });
    }
    if (spot && !stepped) goTo(spot, !same);
    stepped = false;
    where();
  };
  addEventListener('scroll', () => { from.set(now, scrollY); where(); }, { passive: true });
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (a) { e.preventDefault(); window.openPage(a.hash.slice(1)); }
  });
  window.openPage = id => { try { if (location.hash !== '#' + id) history.pushState(null, '', '#' + id); } catch {} show(id); }; // some previews don't allow changing the address
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  addEventListener('popstate', () => { stepped = true; show(location.hash.slice(1)); });
  show(location.hash.slice(1));

  // ---- light and dark ----
  const flip = document.getElementById('theme-toggle'), icon = flip.querySelector('use'), frames = document.querySelectorAll('iframe');
  let dark = false;
  try { dark = localStorage.getItem('theme') === 'dark'; } catch {}
  const paint = () => {
    root.dataset.theme = dark ? 'dark' : 'light';
    flip.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
    icon.setAttribute('href', dark ? '#i-moon' : '#i-sun');
    frames.forEach(f => { try { f.contentDocument.documentElement.dataset.theme = root.dataset.theme; } catch {} });
  };
  // the CrimeViz story grows to its full height, so there is only one scrollbar
  frames.forEach(f => f.addEventListener('load', () => {
    paint();
    try { const inside = f.contentDocument.body; new ResizeObserver(() => { f.style.height = inside.offsetHeight + 'px'; }).observe(inside); } catch {}
  }));
  paint();
  flip.onclick = () => { dark = !dark; paint(); try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch {} };
}
