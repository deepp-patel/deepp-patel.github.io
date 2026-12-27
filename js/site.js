// Interactive figures. Each block runs only if its figure is on the page.
{
  const $ = (s, r = document) => r.querySelector(s), D = window.DATA, RED = "#d9291c", INK = "#111", SOFT = "#6a6a6a";
  const n0 = x => Math.round(x).toLocaleString("en-US");
  const at = (xs, ys, x) => { let i = 1; while (i < xs.length - 1 && xs[i] < x) i++; const f = Math.min(1, Math.max(0, (x - xs[i - 1]) / (xs[i] - xs[i - 1]))); return ys[i - 1] + (ys[i] - ys[i - 1]) * f; };

  // Line chart drawn at the width it is shown, so labels stay readable on a phone.
  function chart(box, o) {
    const svg = $("svg", box), read = $(".read", box); let mark = null, X, Y, W, H;
    const draw = () => {
      W = svg.parentNode.clientWidth - parseFloat(getComputedStyle(svg.parentNode).paddingLeft) * 2; H = Math.max(270, Math.min(480, W * .5));
      const sm = W < 600, L = sm ? 50 : 68, R = sm ? o.rightSmall || 12 : o.right, B = 34, T = 14;
      X = x => L + (x - o.x[0]) / (o.x[1] - o.x[0]) * (W - L - R); Y = y => H - B - (y - o.y[0]) / (o.y[1] - o.y[0]) * (H - B - T);
      svg.setAttribute("viewBox", `0 0 ${W} ${H}`); svg.style.height = H + "px";
      const xt = sm ? o.xt.filter((_, i) => i % 2 === 0) : o.xt, xf = sm && o.xfSmall || o.xf;
      let s = o.yt.map(v => `<path d="M${L} ${Y(v)}H${W - R}" stroke="#d6d6d6"/><text x="0" y="${Y(v) + 5}" style="fill:${SOFT}">${sm ? o.yf(v).replace(/ m?s?$/, "") : o.yf(v)}</text>`).join("") +
        xt.map((v, i) => `<text x="${X(v)}" y="${H - 6}" text-anchor="${v === o.x[1] && R < 40 ? "end" : "middle"}" style="fill:${SOFT}">${xf(v)}</text>`).join("");
      if (o.band) s += `<path d="${path(o.band[0])}${path(o.band[1].slice().reverse()).replace("M", "L")}Z" fill="${RED}" opacity=".13"/>`;
      for (const l of o.lines) {
        s += `<path d="${path(l.p)}" fill="none" stroke="${l.red ? RED : INK}" stroke-width="${l.red ? 2.4 : 1.3}" ${l.dash ? 'stroke-dasharray="5 5"' : ""}/>`;
        const p = W < 600 && l.phone ? l.phone : l.at; if (p) s += `<text x="${p[2] === "end" ? X(p[0]) : X(p[0]) + 10}" y="${Y(p[1]) + 5}" text-anchor="${p[2] || "start"}" style="fill:${l.red ? RED : INK}">${W < 600 ? l.short || l.name : l.name}</text>`;
      }
      if (mark !== null) s += `<path d="M${X(mark)} ${T}V${H - B}" stroke="${INK}"/>`;
      svg.innerHTML = s;
    };
    const path = p => p.map((q, i) => (i ? "L" : "M") + X(q[0]).toFixed(1) + " " + Y(q[1]).toFixed(1)).join("");
    const move = e => { const r = svg.getBoundingClientRect(), x = o.x[0] + ((e.clientX - r.left) - X(o.x[0])) / (X(o.x[1]) - X(o.x[0])) * (o.x[1] - o.x[0]); mark = Math.min(o.x[1], Math.max(o.x[0], x)); read.innerHTML = o.say(mark); draw(); };
    if (o.say) { svg.style.touchAction = "pan-y"; svg.addEventListener("pointermove", move); svg.addEventListener("pointerdown", move); }
    new ResizeObserver(draw).observe(svg.parentNode); draw();
    return { mark: x => { mark = x; draw(); } };
  }
  const zip = (x, y) => x.map((v, i) => [v, y[i]]);

  const climb = $("#climb");
  if (climb) {
    const a = D.air, t = a.t.map(s => s / 60), N = [["none", "Do nothing", "Nothing"], ["cosh", "Squeeze helium", "Squeeze"], ["vent", "Vent helium", "Vent"], ["exact", "Vacuum tank", "Tank"], ["water", "Take on water", "Water"], ["vacuum", "Bigger vacuum tank", "Bigger tank"]];
    const pos = { none: [60, a.none.at(-1)], cosh: [60, a.cosh.at(-1)], vent: [60, a.vent.at(-1) - 20], exact: [60, a.exact.at(-1) + 40], water: [60, a.water.at(-1) + 70], vacuum: [60, a.vacuum.at(-1) - 60] };
    const ph = { none: [60, 4060], cosh: [60, 3440], vent: [60, 760], exact: [60, 1140], water: [60, 330], vacuum: [60, -30] };
    chart(climb, { x: [0, 60], y: [0, 4400], xt: [0, 10, 20, 30, 40, 50, 60], yt: [0, 1000, 2000, 3000, 4000], xf: v => v === 60 ? "60 min" : v, yf: v => v ? n0(v) + (v === 4000 ? " m" : "") : "0", right: 172, rightSmall: 96, xfSmall: v => v === 60 ? "60 min" : v,
      lines: N.map(([k, name, short]) => ({ name, short, p: zip(t, a[k]), at: pos[k], phone: ph[k], red: k === "vacuum" })),
      say: x => `<b>${Math.round(x)} min:</b> ` + N.map(([k, n]) => `${n.toLowerCase()} ${n0(at(t, a[k], x))} m`).join(", ") });
  }

  const isp = $("#isp");
  if (isp) {
    const { T, lo, hi } = D.isp, first = t => 4630.6 * Math.sqrt(t / 50000), T1 = T.filter(t => t >= 10000);
    chart(isp, { x: [2000, 50000], y: [0, 9000], xt: [10000, 20000, 30000, 40000, 50000], yt: [0, 2000, 4000, 6000, 8000], xf: v => n0(v) + " K", yf: v => n0(v) + (v === 8000 ? " s" : ""), right: 28, xfSmall: v => v / 1000 + ",000", band: [zip(T, hi), zip(T, lo)],
      lines: [{ name: "All of it back", p: zip(T, hi), at: [27000, 7500, "end"], red: 1 }, { name: "None of it back", short: " ", p: zip(T, lo), at: [36000, 4990], red: 1, phone: [47500, 5050, "end"] }, { name: "My first pass", p: T1.map(t => [t, first(t)]), at: [40000, 3650], phone: [48500, 3300, "end"], dash: 1 }, { name: "Solid fuel", p: [[2000, 900], [50000, 900]], at: [40000, 500], phone: [48500, 420, "end"] }],
      say: x => `<b>${n0(x)} K:</b> my first pass said ${x < 10000 ? "nothing here" : n0(first(x)) + " s"}. Corrected, ${n0(at(T, lo, x))} to ${n0(at(T, hi, x))} s.` });
  }

  const pressure = $("#pressure");
  if (pressure) {
    const x = .9, S = Array.from({ length: 51 }, (_, i) => i * 2), need = s => (1 - (1 - s / 100) * x * x) / (1 - x * x), gets = s => 1 + s / 100 * x ** 3 / (1 - x ** 3);
    chart(pressure, { x: [0, 100], y: [0, 6], xt: [0, 20, 40, 60, 80, 100], yt: [0, 1, 2, 3, 4, 5, 6], xf: v => v + "%", yf: v => v + (v === 6 ? " atm" : ""), right: 150, rightSmall: 64,
      lines: [{ name: "Needed", p: S.map(s => [s, need(s)]), at: [100, need(100)] }, { name: "From the chamber", short: "Actual", p: S.map(s => [s, gets(s)]), at: [100, gets(100)], red: 1 }],
      say: s => `<b>${Math.round(s)}% of the air moved:</b> the walls need ${need(s).toFixed(1)} atmospheres and get ${gets(s).toFixed(1)}.` });
  }

  const layers = $("#layers");
  if (layers) {
    const panels = 1000 * 2.2 * 17 / (5.5 * 3.6 * .23 * .85 * 3.7), land = n => 1000 / n + panels, N = Array.from({ length: 77 }, (_, i) => 1 + i / 4), r = v => n0(Math.round(v / 10) * 10);
    chart(layers, { x: [1, 20], y: [0, 4000], xt: [1, 5, 10, 15, 20], yt: [0, 1000, 2000, 3000, 4000], xf: v => v === 20 ? "20 layers" : v, xfSmall: v => v, yf: v => v ? n0(v) + (v === 4000 ? " m\u00b2" : "") : "0", right: 28,
      lines: [{ name: "Stack and its solar panels", short: "Stack and its panels", p: N.map(n => [n, land(n)]), at: [8, 3080], red: 1 }, { name: "Just the stack", p: N.map(n => [n, 1000 / n]), at: [8, 330] }, { name: "Sunlit greenhouse, one layer", short: "Sunlit greenhouse", p: [[1, 1000], [20, 1000]], at: [8, 1200], dash: 1 }],
      say: x => { const n = Math.round(x); return `<b>${n} ${n === 1 ? "layer" : "layers"}:</b> the stack covers ${r(1000 / n)} m\u00b2, or ${r(land(n))} with its solar panels. The greenhouse needs 1,000.`; } });
  }

  // Bars by week: hours a day the greenhouse can't cope, at night and by day.
  const coping = $("#coping");
  if (coping) {
    const w = D.farm, svg = $("svg", coping), read = $(".read", coping), M = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"], S0 = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
    let X, on = -1;
    const h = v => { const r = Math.round(v); return r + (r === 1 ? " hour" : " hours"); };
    const draw = () => {
      const W = svg.parentNode.clientWidth - parseFloat(getComputedStyle(svg.parentNode).paddingLeft) * 2, H = Math.max(330, Math.min(480, W * .46)), sm = W < 600, L = sm ? 26 : 34, B = 34, T = 74, bw = (W - L) / 52;
      X = k => L + k * bw; const Y = v => H - B - v / 14.4 * (H - B - T);
      svg.setAttribute("viewBox", `0 0 ${W} ${H}`); svg.style.height = H + "px";
      const box = (x, y, a, b, c, o = 1) => `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${a.toFixed(1)}" height="${Math.max(0, b).toFixed(1)}" fill="${c}" opacity="${o}"/>`;
      svg.innerHTML = box(X(27), T - 14, bw * 9, H - B - T + 14, "#fff") + `<text x="${X(31.5)}" y="${T + 5}" text-anchor="middle">Left empty</text>` +
        [0, 3, 6, 9, 12].map(v => `<path d="M${L} ${Y(v)}H${W}" stroke="#d6d6d6"/><text x="0" y="${Y(v) + 5}" style="fill:${SOFT}">${v}</text>`).join("") +
        w.map(([n, d], k) => box(X(k) + bw * .1, Y(n), bw * .8, Y(0) - Y(n), RED, on < 0 || on === k ? 1 : .35) + box(X(k) + bw * .1, Y(n + d), bw * .8, Y(n) - Y(n + d), INK, on < 0 || on === k ? 1 : .35)).join("") +
        M.map((m, i) => sm && i % 3 ? "" : `<text x="${X(S0[i] / 7)}" y="${H - 6}" style="fill:${SOFT}">${m.slice(0, 3)}</text>`).join("") +
        `<text x="0" y="14">Hours a day too warm or humid inside</text>` + box(0, 32, 12, 12, RED) + `<text x="19" y="43">At night</text>` + box(96, 32, 12, 12, INK) + `<text x="115" y="43">During the day</text>`;
    };
    const move = e => {
      on = Math.min(51, Math.max(0, Math.floor((e.clientX - svg.getBoundingClientRect().left - X(0)) / (X(1) - X(0)))));
      const [n, d] = w[on], t = new Date(Date.UTC(2021, 0, 1 + on * 7));
      read.innerHTML = `<b>Week of ${M[t.getUTCMonth()]} ${t.getUTCDate()}:</b> ` + (n + d < .5 ? "no trouble." : `about ${h(n)} a night${d >= .5 ? ` and ${h(d)} by day` : ""}.`); draw();
    };
    svg.style.touchAction = "pan-y"; svg.addEventListener("pointermove", move); svg.addEventListener("pointerdown", move); svg.addEventListener("pointerleave", () => { on = -1; draw(); });
    new ResizeObserver(draw).observe(svg.parentNode); draw();
  }

  const split = $("#split");
  if (split) {
    const { T, mol, ion } = D.split;
    chart(split, { x: [2000, 30000], y: [0, 1], xt: [5000, 10000, 15000, 20000, 25000, 30000], yt: [0, .25, .5, .75, 1], xf: v => n0(v) + " K", yf: v => Math.round(v * 100) + "%", right: 28, xfSmall: v => v / 1000 + ",000",
      lines: [{ name: "Split into atoms", p: zip(T, mol), at: [8200, .87], phone: [8500, .87] }, { name: "Electrons stripped off", short: "Stripped", p: zip(T, ion), at: [20800, .27], red: 1 }],
      say: t => `<b>${n0(t)} K:</b> ${Math.round(at(T, mol, t) * 100)}% is split into atoms and ${Math.round(at(T, ion, t) * 100)}% has lost its electrons.` });
  }

  const align = $("#align");
  if (align) {
    const a = D.align, g = (k, t) => at(a[k].map(p => p[0]), a[k].map(p => p[1]), t), d = v => v < 10 ? v.toFixed(1) : Math.round(v);
    chart(align, { x: [0, 150], y: [0, 180], xt: [0, 25, 50, 75, 100, 125, 150], yt: [0, 45, 90, 135, 180], xf: v => v === 150 ? "150 \u03c4" : v, yf: v => v + "\u00b0", right: 28,
      lines: [{ name: "Steady, or three coils at once", short: "Steady, or all at once", p: a.steady, at: [60, 164], phone: [40, 165] }, { name: "Coils one after another", short: "One after another", p: a.turns, at: [38, 62], phone: [50, 58] }, { name: "Turning field", short: "Turning", p: a.spin, at: [1, 24], phone: [84, 28], red: 1 }],
      say: t => `<b>After ${Math.round(t)} &tau;:</b> steady field ${d(g("steady", t))}\u00b0, coils one after another ${d(g("turns", t))}\u00b0, turning field ${d(g("spin", t))}\u00b0.` });
  }

  const rounds = $("#rounds");
  if (rounds) {
    const K = Array.from({ length: 111 }, (_, i) => i), f = (r, n) => 1 - .45 * (1 - r) ** n, l = r => K.map(n => [n, f(r, n)]);
    chart(rounds, { x: [0, 110], y: [.5, 1], xt: [0, 20, 40, 60, 80, 100], yt: [.5, .6, .7, .8, .9, 1], xf: v => v === 100 ? "100 rounds" : v, xfSmall: v => v, yf: v => Math.round(v * 100) + "%", right: 28, band: [l(.026), l(.017)],
      lines: [{ name: "2% a round", p: l(.02), at: [52, .81], red: 1 }, { name: "92%", p: [[0, .92], [110, .92]], at: [1, .94], dash: 1 }],
      say: n => `<b>${Math.round(n)} rounds:</b> ${Math.round(f(.02, Math.round(n)) * 100)}% solid, and somewhere from ${Math.round(f(.017, Math.round(n)) * 100)}% to ${Math.round(f(.026, Math.round(n)) * 100)}% across the band.` });
  }

  const sweep = $("#sweep");
  if (sweep) {
    const s = D.sweep, X = s.map(p => p[0]), Y = s.map(p => p[1]);
    chart(sweep, { x: [0, 400], y: [0, 1], xt: [0, 50, 100, 150, 200, 250, 300, 350, 400], yt: [0, .25, .5, .75, 1], xf: v => v === 400 ? "N = 400" : v, xfSmall: v => v, yf: v => Math.round(v * 100) + "%", right: 28,
      lines: [{ name: "Memories fade after N new ones", short: "Fades after N", p: s, at: [110, .85], red: 1 }, { name: "Never forgets", p: [[0, .55], [400, .55]], at: [10, .6], dash: 1 }],
      say: x => `<b>N = ${Math.max(5, Math.round(x))}:</b> about ${Math.round(at(X, Y, Math.max(5, x)) * 100)}% of what it could have eaten.` });
  }

  const angle = $("#angle");
  if (angle) {
    const svg = $("svg", angle), r = $("input", angle), A = [0, 3, 5, 8, 10, 12, 15], C = [1, .41, .23, .10, .06, .034, .015].map(Math.log), Z = [];
    let s = 7; const u = () => (s = s * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < 60; i++) Z.push(Math.sqrt(-2 * Math.log(u())) * Math.cos(6.283 * u()));
    svg.setAttribute("viewBox", "0 0 1080 400");
    const draw = () => {
      const a = +r.value, j = Math.exp(at(A, C, a)) * 100;
      svg.innerHTML = Z.map((z, i) => { const t = z * a / 2.355; return `<rect x="-31" y="-31" width="62" height="62" transform="translate(${54 + i % 15 * 69.5} ${61 + Math.floor(i / 15) * 92}) rotate(${t.toFixed(2)})" fill="${Math.abs(t) > 4 ? RED : "#fff"}" stroke="${INK}" stroke-width="1.4"/>`; }).join("");
      $(".read", angle).innerHTML = `<b>${a}° spread: ${j < 10 ? j.toFixed(1).replace(".0", "") : Math.round(j)}%</b> of a perfect crystal's current`;
    };
    r.addEventListener("input", draw); draw();
  }

  const life = $("#life");
  if (life) {
    const cv = life.querySelectorAll("canvas"), out = life.querySelectorAll(".o"), play = $(".play", life), speeds = life.querySelectorAll("[data-v]"), N = 150;
    let two, log, on = !matchMedia("(prefers-reduced-motion: reduce)").matches, v = 12, seed = 1, seen = false, acc = 0, last = 0;
    const c = chart($("#average"), { x: [0, 3000], y: [0, 1], xt: [0, 500, 1000, 1500, 2000, 2500, 3000], yt: [0, .25, .5, .75, 1], xf: n0, yf: x => Math.round(x * 100) + "%", right: 190,
      lines: [{ name: "Old memories fade", p: D.life.fade.map((y, i) => [i * 100 + 50, y]), at: [2950, .91], phone: [2900, .99, "end"], red: 1 }, { name: "Remembers everything", p: D.life.keep.map((y, i) => [i * 100 + 50, y]), at: [2950, .55], phone: [2950, .36, "end"] }] });
    const paint = () => two.forEach((l, k) => {
      const e = cv[k], w = e.width = Math.round(e.clientWidth * devicePixelRatio), h = e.height = Math.round(w * .3), g = e.getContext("2d"), cw = w / N, ch = h / 6;
      log[k].forEach(([b, f], i) => { for (let j = 0; j < 6; j++) { const s = Math.round(244 - 226 * b[j] ** .8); g.fillStyle = `rgb(${s},${s},${s})`; g.fillRect(Math.floor(i * cw), Math.floor(j * ch), Math.ceil(cw), Math.ceil(ch)); } g.fillStyle = RED; g.fillRect(i * cw, (f + .5) * ch - h * .011, cw, h * .022); });
      out[k].textContent = `${n0(l.meals)} meals in ${n0(l.age)} steps`;
    });
    const step = n => { for (; n-- > 0 && two[0].age < 3000;) two.forEach((l, k) => { l.step(); log[k].push([l.belief.slice(), l.food]); if (log[k].length > N) log[k].shift(); }); paint(); c.mark(two[0].age); };
    const fresh = () => { two = [new Life(seed, false), new Life(seed, true)]; log = [[], []]; seed++; step(on ? 40 : 3000); };
    const label = () => { play.textContent = on ? "Pause" : "Play"; speeds.forEach(b => b.setAttribute("aria-pressed", +b.dataset.v === v)); };
    play.addEventListener("click", () => { on = !on; if (on && two[0].age >= 3000) fresh(); label(); });
    $(".new", life).addEventListener("click", fresh); speeds.forEach(b => b.addEventListener("click", () => { v = +b.dataset.v; label(); }));
    new IntersectionObserver(e => { seen = e[0].isIntersecting; }).observe(life); addEventListener("resize", paint);
    const tick = now => { const dt = Math.min(.1, (now - last) / 1000); last = now; if (on && seen && two[0].age < 3000) { acc += dt * v; const n = Math.floor(acc); acc -= n; if (n) step(n); } requestAnimationFrame(tick); };
    fresh(); label(); requestAnimationFrame(tick);
  }
}
