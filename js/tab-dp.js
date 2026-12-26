// The string-and-fret picker from my guitar-tabs project (tab.py), ported to JavaScript.
// Single notes only. Same cost weights as the Python version.
(function (root) {
  const OPEN = [40, 45, 50, 55, 59, 64]; // low E to high e, as MIDI note numbers
  const MAX_FRET = 20;
  const REACH = 2; // index finger at fret h covers h..h+2 without the hand moving
  const COST = { jump: 1.95, string: 0.39, height: 0.001, high: 0.5, highFrom: 12 };

  // Every [string, fret] where a pitch can be played
  function positions(midi) {
    const out = [];
    OPEN.forEach((open, s) => {
      const fret = midi - open;
      if (fret >= 0 && fret <= MAX_FRET) out.push([s, fret]);
    });
    return out;
  }

  // Simple rule: always take the lowest fret
  function lowestFret(notes) {
    return notes.map(m => positions(m).reduce((a, b) => (b[1] < a[1] ? b : a)));
  }

  // Where the hand ends up after playing `spot`, if the index finger was at `hand`
  function moveHand(hand, fret) {
    if (fret === 0) return hand;
    if (hand === null || fret < hand) return fret;
    return fret > hand + REACH ? fret - REACH : hand;
  }

  function stepCost(prev, hand, spot) {
    const next = moveHand(hand, spot[1]);
    const jump = hand === null || next === null ? 0 : Math.abs(next - hand);
    const cost = COST.jump * jump + COST.string * Math.abs(spot[0] - prev[0]) +
      COST.height * spot[1] + COST.high * Math.max(0, spot[1] - COST.highFrom);
    return [cost, next];
  }

  // Dynamic programming: keep the cheapest way to reach every (spot, hand position),
  // then walk back from the cheapest ending.
  function bestPath(notes) {
    const key = (spot, hand) => spot + '|' + hand;
    const layers = notes.map(() => new Map());
    for (const spot of positions(notes[0])) {
      const hand = spot[1] || null;
      layers[0].set(key(spot, hand), { spot, hand, cost: stepCost(spot, hand, spot)[0], from: null });
    }
    for (let i = 1; i < notes.length; i++) {
      for (const prev of layers[i - 1].values()) {
        for (const spot of positions(notes[i])) {
          const [c, hand] = stepCost(prev.spot, prev.hand, spot);
          const k = key(spot, hand), old = layers[i].get(k);
          if (!old || prev.cost + c < old.cost) layers[i].set(k, { spot, hand, cost: prev.cost + c, from: prev });
        }
      }
    }
    let end = [...layers[notes.length - 1].values()].reduce((a, b) => (b.cost < a.cost ? b : a));
    const path = [];
    for (; end; end = end.from) path.push(end.spot);
    return path.reverse();
  }

  // Hand position after each note, and how many frets it slid in total
  function handTrack(path) {
    let hand = null, moved = 0;
    const hands = path.map(([, fret]) => {
      const next = moveHand(hand, fret);
      if (hand !== null && next !== null) moved += Math.abs(next - hand);
      return (hand = next);
    });
    return { hands, moved };
  }

  root.TabDP = { OPEN, MAX_FRET, REACH, positions, lowestFret, bestPath, handTrack };
})(typeof window === 'undefined' ? globalThis : window);
