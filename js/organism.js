/* A small organism that starts with blank memory and learns where food is. */
(function (root) {
  const N = 6, LOOKOUT = 6, NEST = 7, PLACES = 8;
  function rng(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const norm = r => { let s = 0; for (const v of r) s += v; return r.map(v => v / s); };
  const range = n => Array.from({ length: n }, (_, i) => i);
  const seen = p => p === LOOKOUT ? range(N) : p === NEST ? [] : [p];
  class Life {
    constructor(seed, fade, knowsAll) {
      this.r = rng(seed); this.w = rng(seed + 1e6); this.fade = fade; this.knowsAll = knowsAll;
      this.food = Math.floor(this.w() * N); this.place = Math.floor(this.r() * PLACES); this.asleep = 0;
      this.moves = range(N).map(j => range(N).map(k => knowsAll ? 1e9 * ((j === k ? .9 : .005) + (k === (j + 2) % N ? .075 : 0)) : .2));
      this.sees = range(PLACES).map(p => range(N).map(j => knowsAll ? (seen(p).includes(j) ? [1, 1e9] : [1e9, 1]) : [1, 1]));
      this.feeds = knowsAll ? [[1e9, 1], [1, 1e9]] : [[1, 1], [1, 1]];
      this.visits = Array(PLACES).fill(knowsAll ? 1e9 : 0);
      this.belief = Array(N).fill(1 / N); this.age = 0; this.meals = 0; this.awake = 0; this.refresh();
    }
    refresh() {
      this.T = this.moves.map(norm); this.best = this.T.map(r => Math.max(...r));
      this.V = this.sees.map(r => r.map(([n, y]) => y / (n + y))); this.gain = this.feeds.map(([n, y]) => y / (n + y));
    }
    values() {
      const { T, V, best, belief: b } = this, [g0, g1] = this.gain;
      const soon = range(N).map(k => { let s = 0; for (let j = 0; j < N; j++) s += b[j] * T[j][k]; return s; });
      return range(PLACES).map(p => {
        let found = 0, guess = 0; const miss = [];
        for (let j = 0; j < N; j++) { const v = V[p][j]; found += soon[j] * v * best[j]; miss.push(soon[j] * (1 - v)); }
        for (let k = 0; k < N; k++) { let s = 0; for (let j = 0; j < N; j++) s += miss[j] * T[j][k]; if (s > guess) guess = s; }
        return g0 + (g1 - g0) * ((p < N ? soon[p] : 0) + .9 * (found + guess));
      });
    }
    pick(ps) { let x = this.r(); for (let i = 0; i < ps.length; i++) { x -= ps[i]; if (x < 0) return i; } return ps.length - 1; }
    step() {
      const chose = !this.asleep && !(this.r() < .06 && (this.asleep = 2 + Math.floor(this.r() * 5)));
      if (chose) {
        const v = this.values().map((x, i) => x + .5 / (1 + this.visits[i])), top = Math.max(...v);
        const t = this.pick(norm(v.map(x => Math.exp(10 * (x - top)))));
        this.place = this.r() > .05 ? t : Math.floor(this.r() * PLACES);
      } else { this.asleep--; this.place = NEST; }
      if (this.w() < .1) { if (this.w() < .75) this.food = (this.food + 2) % N; else { const o = range(N).filter(k => k !== this.food); this.food = o[Math.floor(this.w() * 5)]; } }
      const p = this.place, view = seen(p), ate = p === this.food; this.age++;
      if (chose) { this.awake++; if (ate) this.meals++; }
      for (let j = 0; j < N; j++) this.sees[p][j][view.includes(j) ? 1 : 0]++;
      this.visits[p]++;
      const like = range(N).map(k => { let l = 1; for (const j of view) l *= ((k === j) === (j === this.food)) ? .99 : .01; return l; });
      const joint = range(N).map(j => range(N).map(k => this.belief[j] * this.T[j][k] * like[k]));
      let tot = 0; for (const r of joint) for (const v of r) tot += v;
      const next = range(N).map(k => { let s = 0; for (let j = 0; j < N; j++) s += joint[j][k]; return s / tot; });
      for (let j = 0; j < N; j++) { let came = 0; for (const v of joint[j]) came += v / tot; const keep = this.fade ? 1 - came / 50 : 1; for (let k = 0; k < N; k++) this.moves[j][k] = this.moves[j][k] * keep + joint[j][k] / tot; }
      this.belief = next;
      this.feeds[view.includes(p) && ate ? 1 : 0][ate ? 1 : 0]++;
      this.refresh(); this.ate = ate; this.chose = chose;
      return chose && ate;
    }
  }
  root.Life = Life; if (typeof module !== "undefined") module.exports = { Life };
})(typeof window !== "undefined" ? window : globalThis);
