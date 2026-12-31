// The interactive displays on each project page
{
  const $ = id => document.getElementById(id);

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
