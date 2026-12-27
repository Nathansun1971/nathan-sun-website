// Plucked string sound (Karplus-Strong): a burst of noise loops through a short delay,
// and averaging neighbouring samples each loop makes it fade like a real string.
(function () {
  let ctx = null, ringing = null;
  const cache = {};
  window.pluck = function (midi, soft) { // soft: darker tone, and only one note rings at a time
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      ctx.resume();
      if (!cache[midi]) {
        const rate = ctx.sampleRate, period = Math.round(rate / (440 * 2 ** ((midi - 69) / 12)));
        const buf = ctx.createBuffer(1, Math.round(rate * 1.6), rate), d = buf.getChannelData(0);
        for (let i = 0; i < d.length; i++) {
          d[i] = i < period ? Math.random() * 2 - 1 : 0.4985 * (d[i - period] + (i > period ? d[i - period - 1] : 0));
        }
        for (let k = 0; k < 6; k++) for (let i = 0; i < period; i++) d[i] = (d[i] + d[(i + 1) % period]) / 2; // softer pick attack
        let peak = 0;
        for (let i = 0; i < period; i++) peak = Math.max(peak, Math.abs(d[i]));
        for (let i = 0; i < d.length; i++) d[i] = i < period ? d[i] / peak : 0.4985 * (d[i - period] + (i > period ? d[i - period - 1] : 0));
        for (let i = 0, n = rate * 0.2; i < n; i++) d[d.length - 1 - i] *= i / n; // no click at the end
        cache[midi] = buf;
      }
      const src = ctx.createBufferSource(), vol = ctx.createGain();
      src.buffer = cache[midi];
      vol.gain.value = 0.35;
      vol.connect(ctx.destination);
      if (soft) {
        // one note at a time: fade the last one out as the new one starts
        const tone = ctx.createBiquadFilter(), now = ctx.currentTime;
        tone.type = 'lowpass'; tone.frequency.value = 1700; tone.Q.value = .3;
        src.connect(tone).connect(vol);
        if (ringing) { ringing.vol.gain.setTargetAtTime(0, now, .012); ringing.src.stop(now + .08); }
        ringing = { src, vol };
        src.onended = () => { if (ringing?.src === src) ringing = null; };
      } else src.connect(vol);
      src.start();
    } catch (e) { /* no audio available: the page still works */ }
  };
})();
