// The interactive displays on each project page
{
  const $ = id => document.getElementById(id);
  // two buttons that act as a switch
  const pick = (on, off) => { $(on).setAttribute('aria-pressed', true); $(off).setAttribute('aria-pressed', false); };

  /* ---------------- guitar tabs ---------------- */
  {
    const D = TabDP;
    // [name, MIDI notes, length of each note in beats]
    const hb = [[55, .75], [55, .25], [57, 1], [55, 1], [60, 1], [59, 2], [55, .75], [55, .25], [57, 1], [55, 1], [62, 1], [60, 2],
      [55, .75], [55, .25], [67, 1], [64, 1], [60, 1], [59, 1], [57, 1], [65, .75], [65, .25], [64, 1], [60, 1], [62, 1], [60, 2]];
    const TUNES = [
      ['Circles · generated voicings', [46, 53, 58, 61, 65, 68, 49, 56, 61, 65, 68, 73, 68, 65, 61, 56, 49].map(m => [m, .5])],
      ['Ode to Joy', [[71, 1], [71, 1], [72, 1], [74, 1], [74, 1], [72, 1], [71, 1], [69, 1], [67, 1], [67, 1], [69, 1], [71, 1], [71, 1.5], [69, .5], [69, 2]]],
      ['A minor climb', [57, 64, 69, 72, 76, 72, 69, 64, 57, 64, 69, 72, 76, 72, 69, 64].map(m => [m, .5])],
    ];
    $('tune').innerHTML = TUNES.map(([n], i) => `<option value="${i}">${n}</option>`).join('');
    let smart = true, at = 0, timer = 0, path, track;
    const notes = () => TUNES[$('tune').value][1];

    const W = 1080, H = 236, X0 = 46, FRETS = 15, cell = (W - X0 - 12) / FRETS;
    const y = s => 28 + (5 - s) * 34;
    const x = f => (f === 0 ? X0 - 20 : X0 + (f - .5) * cell);
    $('neck').setAttribute('viewBox', `0 0 ${W} ${H}`);
    const board = `<defs><linearGradient id="fretwood" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#342117"/><stop offset=".24" stop-color="#65412f"/><stop offset=".52" stop-color="#4e3022"/><stop offset=".78" stop-color="#65402d"/><stop offset="1" stop-color="#342117"/></linearGradient></defs><rect x="${X0}" y="8" width="${W - X0 - 12}" height="210" rx="6" fill="url(#fretwood)"/>` +
    Array.from({ length: 22 }, (_, i) => `<path d="M${X0} ${12 + i * 9.2} C${X0 + 260} ${10 + i * 9.2 + (i % 3) * 2} ${X0 + 610} ${15 + i * 9.2 - (i % 2) * 4} ${W - 12} ${12 + i * 9.2}" fill="none" stroke="${i % 3 ? '#c9956b' : '#1b120e'}" stroke-opacity="${i % 3 ? .12 : .2}" stroke-width="${i % 5 === 0 ? 2 : .8}"/>`).join('') +  
    Array.from({ length: FRETS + 1 }, (_, f) => `<path d="M${X0 + f * cell} 8v210" stroke="${f ? '#cdbfae' : '#6e655b'}" stroke-width="${f ? 2.5 : 8}"/>`).join('') +
      [3, 5, 7, 9, 12, 15].map(f => (f === 12 ? [79, 147] : [113]).map(cy => `<circle cx="${x(f)}" cy="${cy}" r="7" fill="#cdbfae" opacity=".7"/>`).join('') +
        `<text x="${x(f)}" y="233" text-anchor="middle" font-size="14" font-weight="700" fill="var(--soft)">${f}</text>`).join('') +
      Array.from({ length: 6 }, (_, s) => `<path d="M${X0 - 40} ${y(s)}H${W - 12}" stroke="#a9a39a" stroke-width="${4.4 - s * .55}"/>`).join('');

    const neckBox = $('neck').parentElement; // on phones the neck scrolls sideways, so follow the hand
    const draw = () => {
      const [s, f] = path[at], hand = track.hands[at], midi = notes()[at][0];
      const others = D.positions(midi).filter(p => p[0] !== s && p[1] <= FRETS);
      $('neck').innerHTML = board +
        (hand ? `<rect x="${X0 + (hand - 1) * cell + 2}" y="11" width="${cell * (D.REACH + 1) - 4}" height="204" rx="18" fill="#8db8ee" fill-opacity=".28" stroke="#8db8ee" stroke-width="2.5"/>` : '') +
        others.map(p => `<circle cx="${x(p[1])}" cy="${y(p[0])}" r="11" fill="#fff" stroke="#6e655b" stroke-width="2.5"/>`).join('') +
        `<circle cx="${x(f)}" cy="${y(s)}" r="16" fill="#3f7fe0" stroke="#fff" stroke-width="3"/><text x="${x(f)}" y="${y(s) + 6}" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">${f}</text>`;
      if (neckBox.scrollWidth > neckBox.clientWidth) neckBox.scrollLeft = x(f) / W * neckBox.scrollWidth - neckBox.clientWidth / 2;
      $('asciiTab').innerHTML = [5, 4, 3, 2, 1, 0].map(row => 'EADGBe'[row] + '|-' + path.map((p, i) => {
        const txt = p[0] === row ? String(p[1]) : '-'.repeat(String(p[1]).length);
        return (i === at && p[0] === row ? `<mark>${txt}</mark>` : txt) + '-';
      }).join('') + '|').join('\n');
    };
    const stop = () => { clearTimeout(timer); timer = 0; $('play').textContent = 'Play'; };
    const reset = () => {
      stop(); at = 0;
      const m = notes().map(n => n[0]);
      path = smart ? D.bestPath(m) : D.lowestFret(m);
      track = D.handTrack(path);
      $('moved').textContent = track.moved;
      draw();
    };
    const step = () => {
      draw(); pluck(notes()[at][0]);
      timer = setTimeout(() => { if (at + 1 < path.length) { at++; step(); } else stop(); }, notes()[at][1] * 520);
    };
    $('play').onclick = () => { if (timer) return stop(); at = 0; $('play').textContent = 'Stop'; step(); };
    $('ruleDp').onclick = () => { smart = true; pick('ruleDp', 'ruleLow'); reset(); };
    $('ruleLow').onclick = () => { smart = false; pick('ruleLow', 'ruleDp'); reset(); };
    $('tune').onchange = reset;
    reset();

    $('accBars').innerHTML = [['Basic listener, planning only', 52.1], ['Basic listener, plus string sound', 60.7], ['Better listener, planning only', 65.5], ['Better listener, plus string sound', 73.7]]
      .map(([n, v], i) => `<div class="${i === 3 ? 'best' : ''}"><span>${n}</span><i style="--v:${v / 100}">${v}%</i></div>`).join('');
  }

  /* ---------------- Poser: outline mapping fix ---------------- */
  {
    let fixed = false;
    // a person, feet at (0,0), about 130 tall
    const body = extra => `<g fill="none" stroke-linecap="round" stroke-linejoin="round" ${extra}><circle cx="0" cy="-116" r="12"/><path d="M0-102V-54M0-92-20-74-8-108M0-92 20-72 14-54M0-54-13 0M0-54 14-2"/></g>`;
    const scene = '<rect width="300" height="200" fill="#eaf3fc"/><circle cx="66" cy="54" r="24" fill="#ffffff"/><path d="M0 120Q70 70 140 112T300 92V200H0z" fill="#f9e6f0"/><path d="M0 158Q150 138 300 160V200H0z" fill="#e8daf0"/>';
    const draw = () => {
      const p = $('poseX').value / 100; // 0 = left edge of the photo, 1 = right edge
      $('refPhoto').innerHTML = scene + `<g transform="translate(${p * 300} 180)">${body('stroke="#2a2e38" stroke-width="8"')}</g>`;
      // Both pictures fill their height, so the wide photo spills past the sides of the tall phone.
      // Same scale as the photo, centred: this is where the guide lands before the fix.
      const k = 210 / 200, raw = 60 + (p * 300 - 150) * k, half = 27;
      const spot = fixed ? Math.min(Math.max(raw, half), 120 - half) : raw;
      const gone = spot < -half + 14 || spot > 120 + half - 14, cut = spot < half - 4 || spot > 124 - half;
      $('phoneView').innerHTML = '<rect width="120" height="210" fill="#eaf0f8"/><path d="M0 150Q60 132 120 152V210H0z" fill="#d6e2ef"/>' +
        '<path d="M40 0V210M80 0V210M0 70H120M0 140H120" stroke="#2a2e38" stroke-opacity=".12"/>' +
        `<g transform="translate(${spot} 189) scale(${k})">${body('stroke="#3f7fe0" stroke-width="5" stroke-dasharray="7 8"')}</g>`;
      $('poseSays').textContent = gone ? 'The guide is off the screen.' : cut ? 'The guide is partly cut off.' : 'You can line up with the guide.';
    };
    $('poseBefore').onclick = () => { fixed = false; pick('poseBefore', 'poseAfter'); draw(); };
    $('poseAfter').onclick = () => { fixed = true; pick('poseAfter', 'poseBefore'); draw(); };
    $('poseX').oninput = draw;
    draw();
  }

  /* ---------------- CrimeViz: counts vs share (example numbers) ---------------- */
  {
    const big = [210, 170, 135, 100, 75, 65, 80, 120, 165, 190, 205, 220, 255, 240, 245, 260, 275, 290, 300, 295, 285, 275, 260, 240];
    const small = [34, 31, 27, 19, 11, 7, 6, 8, 11, 13, 14, 15, 17, 17, 18, 20, 22, 24, 27, 30, 34, 38, 41, 39];
    const sum = a => a.reduce((x, y) => x + y);
    const pct = a => a.map(v => v / sum(a) * 100);
    const hour = h => (h % 12 || 12) + (h < 12 ? ' am' : ' pm');
    const svg = $('hourChart');
    let share = false, hot = null;
    const draw = () => {
      const W = svg.clientWidth, H = svg.clientHeight;
      if (!W) return;
      const sets = share ? [pct(big), pct(small)] : [big, small], top = share ? 8 : 300, unit = share ? '%' : '';
      const x = h => 40 + h / 23 * (W - 56), y = v => H - 28 - v / top * (H - 44);
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      svg.innerHTML = [0, 1, 2, 3].map(i => i * top / (share ? 4 : 3)).concat(share ? [8] : []).map(v =>
        `<path d="M40 ${y(v)}H${W - 16}" stroke="var(--line)"/><text x="32" y="${y(v) + 5}" text-anchor="end" font-size="13" fill="var(--soft)">${v}${unit}</text>`).join('') +
        [0, 6, 12, 18, 23].map(h => `<text x="${x(h)}" y="${H - 6}" text-anchor="middle" font-size="13" fill="var(--soft)">${hour(h)}</text>`).join('') +
        (hot === null ? '' : `<path d="M${x(hot)} 12V${H - 28}" stroke="var(--ink)" stroke-opacity=".5"/>`) +
        sets.map((d, i) => `<path d="M${d.map((v, h) => x(h) + ' ' + y(v)).join('L')}" fill="none" stroke="var(--s${i + 1})" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>` +
          (hot === null ? '' : `<circle cx="${x(hot)}" cy="${y(d[hot])}" r="6" fill="var(--s${i + 1})" stroke="var(--bg)" stroke-width="2"/>`)).join('');
      $('hourTitle').textContent = share ? 'As a share, the small city stands out late at night.' : 'By raw count, the small city barely shows up.';
      const f = v => share ? v.toFixed(1) + '%' : v;
      $('hourRead').textContent = hot === null ? 'Hover or tap the chart to read an hour.' : `${hour(hot)}: big city ${f(sets[0][hot])}, small city ${f(sets[1][hot])}`;
    };
    const move = e => { const r = svg.getBoundingClientRect(); hot = Math.max(0, Math.min(23, Math.round((e.clientX - r.left - 40) / (r.width - 56) * 23))); draw(); };
    svg.addEventListener('pointermove', move);
    svg.addEventListener('pointerdown', move);
    svg.addEventListener('pointerleave', () => { hot = null; draw(); });
    $('asCount').onclick = () => { share = false; pick('asCount', 'asShare'); draw(); };
    $('asShare').onclick = () => { share = true; pick('asShare', 'asCount'); draw(); };
    const hourSize = new ResizeObserver(draw);
    hourSize.observe(svg);
  }

  /* ---------------- ADIA: spot the change ---------------- */
  {
    const N = 220, svg = $('breakChart');
    const noise = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
    let data = [], brk = null, seen = N, call = null, timer = 0, done = false;
    const make = kind => {
      brk = kind === 'none' ? null : 70 + Math.floor(Math.random() * 90);
      let drift = 0;
      data = Array.from({ length: N }, (_, i) => {
        const after = brk !== null && i >= brk;
        if (after && kind === 'trend') drift += .035;
        return noise() * (after && kind === 'spread' ? 2.1 : 1) + (after && kind === 'level' ? 1.5 : 0) + drift;
      });
    };
    const draw = () => {
      const W = svg.clientWidth, H = svg.clientHeight;
      if (!W) return;
      const x = i => 8 + i / (N - 1) * (W - 16), y = v => H / 2 + 20 - Math.max(-6, Math.min(7, v)) * H / 15;
      const mark = (i, c, label, ly) => `<path d="M${x(i)} 8V${H - 8}" stroke="${c}" stroke-width="3"/><text x="${x(i) + (x(i) > W * .7 ? -8 : 8)}" y="${ly}" text-anchor="${x(i) > W * .7 ? 'end' : 'start'}" font-size="15" font-weight="700" fill="var(--ink)">${label}</text>`;
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      svg.innerHTML = `<path d="M${data.slice(0, seen).map((v, i) => x(i) + ' ' + y(v)).join('L')}" fill="none" stroke="var(--ink)" stroke-width="2" stroke-linejoin="round"/>` +
        (done && brk !== null ? mark(brk, 'var(--s1)', 'Real change', 22) : '') + (call !== null ? mark(call, 'var(--s2)', 'Your call', 42) : '');
    };
    const finish = () => {
      clearInterval(timer); timer = 0; done = true; seen = N;
      $('breakCall').disabled = true;
      $('breakSays').textContent =
        brk === null ? (call === null ? 'Right, nothing changed. Staying quiet is part of the problem too.' : 'False alarm. That one never changed, it was all noise.') :
        call === null ? 'Missed it. The blue line is where it changed.' :
        call < brk ? `Too early by ${brk - call} points. The noise got you.` : `Got it, ${call - brk} points after it changed.`;
      draw();
    };
    $('breakStart').onclick = () => {
      clearInterval(timer);
      make(['none', 'level', 'spread', 'trend'][Math.floor(Math.random() * 4)]);
      seen = 1; call = null; done = false;
      $('breakCall').disabled = false;
      $('breakSays').textContent = 'Watching…';
      timer = setInterval(() => { seen += 1; if (seen >= N) finish(); else draw(); }, 45);
    };
    $('breakCall').onclick = () => { if (timer) { call = seen - 1; finish(); } };
    make('spread'); brk = 130; done = false; // a still example before the first game
    data = data.map((v, i) => noise() * (i >= brk ? 2.1 : 1));
    const breakSize = new ResizeObserver(draw);
    breakSize.observe(svg);
  }
}
