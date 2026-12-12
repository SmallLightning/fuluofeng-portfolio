var __defProp = Object.defineProperty;
var __defProps = Object.defineProperties;
var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
var __getOwnPropSymbols = Object.getOwnPropertySymbols;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __propIsEnum = Object.prototype.propertyIsEnumerable;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __spreadValues = (a, b) => {
  for (var prop in b || (b = {}))
    if (__hasOwnProp.call(b, prop))
      __defNormalProp(a, prop, b[prop]);
  if (__getOwnPropSymbols)
    for (var prop of __getOwnPropSymbols(b)) {
      if (__propIsEnum.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    }
  return a;
};
var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));
(function() {
  "use strict";
  const TAU = Math.PI * 2, C = (x) => Math.max(0, Math.min(1, x)), E = (x) => {
    x = C(x);
    return x * x * (3 - 2 * x);
  }, M = (a, b, u) => a + (b - a) * u;
  const config = { seed: 34134, particles: 112, reducedParticles: 28, maxPanes: 14, cueProgress: 0.62, colors: ["#739bda", "#b27dd7", "#d68bb6", "#9cc9e8", "#baa0e0"], styles: ["L37", "B3", "B1"] };
  const cues = ["ritual_lantern", "ritual_feather", "ritual_mirror", "ritual_sigil", "ritual_crown"];
  function random(seed) {
    return () => {
      seed |= 0;
      seed = seed + 1831565813 | 0;
      let n = Math.imul(seed ^ seed >>> 15, 1 | seed);
      n = n + Math.imul(n ^ n >>> 7, 61 | n) ^ n;
      return ((n ^ n >>> 14) >>> 0) / 4294967296;
    };
  }
  function polygon(c, points, fill, stroke) {
    c.beginPath();
    points.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
    c.closePath();
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.stroke();
    }
  }
  function pathPoint(paths, i, n) {
    const edges = [];
    let length = 0;
    for (const path of paths) for (let j = 1; j < path.length; j++) {
      const a = path[j - 1], b = path[j], l = Math.hypot(a[0] - b[0], a[1] - b[1]);
      edges.push({ a, b, l });
      length += l;
    }
    let d = (i + 0.5) / n * length;
    for (const e of edges) {
      if (d <= e.l) {
        const u = d / e.l;
        return { x: M(e.a[0], e.b[0], u), y: M(e.a[1], e.b[1], u) };
      }
      d -= e.l;
    }
    return { x: 0, y: 0 };
  }
  function shape(ch) {
    if (ch === 0) return [[[-22, 57], [-15, -43], [0, -64], [15, -43], [22, 57], [-22, 57]], [[-19, -23], [19, -23]], [[-17, 1], [17, 1]], [[-34, 58], [34, 58]], [[0, -64], [0, -81]]];
    if (ch === 1) {
      const paths = [];
      for (const s of [-1, 1]) {
        paths.push([[s * 2, 23], [s * 18, -25], [s * 59, -55], [s * 96, -34], [s * 76, -12], [s * 36, 12], [s * 2, 23]]);
        for (let j = 0; j < 4; j++) paths.push([[s * (84 - j * 16), -25 + j * 8], [s * (26 - j * 4), 8 + j * 3]]);
      }
      return paths;
    }
    if (ch === 2) return [[[-68, 76], [-68, -43], [-44, -82], [0, -108], [44, -82], [68, -43], [68, 76], [-68, 76]], [[-53, 62], [-53, -38], [0, -88], [53, -38], [53, 62]], [[-68, 6], [68, 6]], [[0, -88], [0, 76]]];
    if (ch === 3) {
      const paths = [];
      for (let j = 0; j < 5; j++) {
        const a = j * TAU / 5 - Math.PI / 2, b = (j + 1) * TAU / 5 - Math.PI / 2;
        paths.push([[Math.cos(a) * 78, Math.sin(a) * 65], [Math.cos(b) * 78, Math.sin(b) * 65]]);
        const points = [];
        for (let i = 0; i <= 12; i++) {
          const v = i / 12 * Math.PI, r = Math.sin(v) * 26;
          points.push([Math.cos(a) * Math.sin(v) * 70 + Math.sin(a) * r * Math.cos(v), Math.sin(a) * Math.sin(v) * 59 - Math.cos(a) * r * Math.cos(v)]);
        }
        paths.push(points);
      }
      return paths;
    }
    return [[[-74, 25], [-78, -32], [-38, -11], [0, -72], [38, -11], [78, -32], [74, 25], [-74, 25]], [[-68, 36], [68, 36]], [[-38, -11], [-22, 25]], [[0, -72], [0, 25]], [[38, -11], [22, 25]]];
  }
  function panes(ch) {
    if (ch === 0) {
      const out = [[[0, -64], [-15, -43], [15, -43]]];
      for (let j = 0; j < 3; j++) {
        const y = -40 + j * 31, w = 16 + j * 2;
        out.push([[-w, y], [w, y], [0, y + 27]], [[-w, y + 3], [0, y + 30], [-w - 2, y + 30]], [[w, y + 3], [w + 2, y + 30], [2, y + 30]]);
      }
      return out;
    }
    if (ch === 1) {
      const out = [];
      for (const s of [-1, 1]) {
        out.push([[s * 2, 20], [s * 18, -24], [s * 48, -48], [s * 38, -8]], [[s * 41, -8], [s * 51, -49], [s * 91, -35], [s * 69, -16]], [[s * 3, 23], [s * 37, -5], [s * 26, 12]], [[s * 30, 12], [s * 42, -5], [s * 73, -14], [s * 58, 3]]);
      }
      return out;
    }
    if (ch === 2) {
      const out = [];
      for (const s of [-1, 1]) {
        for (let j = 0; j < 3; j++) {
          const y = 12 + j * 23;
          out.push([[s * 56, y], [s * 69, y - 4], [s * 69, y + 18], [s * 56, y + 21]]);
        }
        out.push([[s * 56, 8], [s * 69, 3], [s * 69, -43], [s * 56, -37]], [[s * 56, -42], [s * 68, -47], [s * 44, -82], [s * 35, -69]], [[s * 33, -72], [s * 42, -85], [s * 2, -107], [s * 2, -90]]);
      }
      return out;
    }
    if (ch === 3) {
      const out = [];
      for (let j = 0; j < 5; j++) {
        const a = j * TAU / 5 - Math.PI / 2, point = (r, d) => [Math.cos(a + d) * r, Math.sin(a + d) * r * 0.83];
        out.push([[0, 0], point(49, -0.27), point(78, 0), point(47, 0.02)], [[0, 0], point(47, 0.07), point(75, 0.04), point(48, 0.28)]);
      }
      return out;
    }
    return [[[-71, 21], [-75, -27], [-40, -9], [-23, 21]], [[-36, -10], [-2, -65], [-2, 21], [-20, 21]], [[3, -65], [36, -10], [20, 21], [3, 21]], [[40, -9], [75, -27], [71, 21], [24, 21]], [[-71, 27], [-2, 27], [-2, 36], [-68, 36]], [[3, 27], [71, 27], [68, 36], [3, 36]]];
  }
  window.createDreamWeave = function() {
    const rand = random(config.seed), points = Array.from({ length: config.particles }, (_, i) => ({ angle: rand() * TAU, radius: 150 + rand() * 125, delay: rand() * 0.18, bend: (rand() - 0.5) * 130, size: 0.6 + rand() * 0.9, phase: rand() * TAU, color: i % 5 })), targets = Array.from({ length: 5 }, (_, ch) => points.map((_2, i) => pathPoint(shape(ch), i, config.particles))), glass = Array.from({ length: 5 }, (_, ch) => panes(ch));
    function position(i, ch, progress, reduced) {
      const a = points[i], b = targets[ch][i], u = E((progress - a.delay) / 0.7), x = Math.cos(a.angle) * a.radius, y = Math.sin(a.angle) * a.radius * 0.68;
      if (reduced) return { x: b.x, y: b.y, alpha: E(progress / 0.5) };
      return { x: (1 - u) * (1 - u) * x + 2 * (1 - u) * u * (b.x * 0.35 + a.bend) + u * u * b.x, y: (1 - u) * (1 - u) * y + 2 * (1 - u) * u * (b.y * 0.25 - 55) + u * u * b.y, alpha: E((progress - a.delay) / 0.12) };
    }
    function draw(ctx, opts) {
      const { chapter: ch, progress, center: p, reduced = false, light = null, quiet = 1 } = opts;
      if (progress <= 0 || ch < 0 || ch > 4) return;
      const u = E(progress), hold = 1 - E((progress - 0.94) / 0.3) * 0.3;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.globalAlpha = quiet;
      const lightX = light ? C((light.x - p.x + 200) / 400) : 0.5, scan = M(-145, 160, E((progress - 0.22) / 0.7)) + lightX * 24;
      const visible = E((progress - 0.16) / 0.55);
      for (let i = 0; i < glass[ch].length; i++) {
        const pts = glass[ch][i], cx = pts.reduce((s, p2) => s + p2[0], 0) / pts.length, lit = Math.exp(-Math.pow((cx - scan) / 52, 2)), color = config.colors[(i + ch) % 5];
        ctx.save();
        ctx.globalAlpha = quiet * visible * hold * (0.19 + lit * 0.62);
        ctx.lineWidth = 0.7;
        polygon(ctx, pts, color, "#19253c");
        ctx.clip();
        const g = ctx.createLinearGradient(cx - 35, -120, cx + 28, 110);
        g.addColorStop(0, "#e4d6f20a");
        g.addColorStop(0.48, "#e4d6f233");
        g.addColorStop(0.54, "#edf3f44a");
        g.addColorStop(0.64, "#d6cced08");
        ctx.fillStyle = g;
        ctx.fillRect(-160, -145, 320, 290);
        ctx.strokeStyle = "#edf0f04a";
        ctx.beginPath();
        ctx.moveTo(cx - 25, -125);
        ctx.lineTo(cx + 35, 125);
        ctx.stroke();
        ctx.restore();
        if (lit > 0.12) {
          ctx.save();
          ctx.globalAlpha = quiet * visible * lit * 0.08;
          const y = ch === 0 ? 58 : 116;
          ctx.translate(cx * 0.5, y + i % 3 * 5);
          ctx.scale(1, 0.17);
          const patch = ctx.createRadialGradient(0, 0, 0, 0, 0, 48);
          patch.addColorStop(0, color);
          patch.addColorStop(1, color + "00");
          ctx.fillStyle = patch;
          ctx.fillRect(-50, -50, 100, 100);
          ctx.restore();
        }
      }
      if (!reduced && progress < 0.87) for (let j = 0; j < 8; j++) {
        const a = points[j * 13], v = E((progress - j * 0.02) / 0.78), sx = Math.cos(a.angle) * 210, sy = Math.sin(a.angle) * 140, ex = targets[ch][j * 13];
        ctx.save();
        ctx.globalAlpha = quiet * Math.sin(v * Math.PI) * 0.23;
        ctx.lineWidth = 0.7;
        ctx.strokeStyle = config.colors[j % 5];
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.bezierCurveTo(sx + a.bend, sy - 55, ex.x - 70, ex.y + 25, M(ex.x, sx, 1 - v), M(ex.y, sy, 1 - v));
        ctx.stroke();
        ctx.restore();
      }
      ctx.save();
      ctx.globalAlpha = quiet * E((progress - 0.62) / 0.25) * 0.38;
      ctx.strokeStyle = "#d2dfed";
      ctx.lineWidth = 0.7;
      for (const path of shape(ch)) {
        ctx.beginPath();
        path.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
        ctx.stroke();
      }
      ctx.restore();
      const stride = reduced ? 4 : 1;
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < points.length; i += stride) {
        const a = points[i], q = position(i, ch, progress, reduced), settled = E((progress - 0.64) / 0.3), alpha = quiet * q.alpha * (0.4 + settled * 0.5) * hold;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = config.colors[a.color];
        ctx.beginPath();
        ctx.arc(q.x, q.y, a.size, 0, TAU);
        ctx.fill();
        if (i % 7 === 0) {
          ctx.globalAlpha = alpha * 0.1;
          ctx.beginPath();
          ctx.arc(q.x, q.y, a.size * 3.5, 0, TAU);
          ctx.fill();
        }
        if (!reduced && progress < 0.84) {
          const old = position(i, ch, Math.max(0, progress - 0.016), false);
          ctx.globalAlpha = alpha * 0.3;
          ctx.strokeStyle = config.colors[a.color];
          ctx.lineWidth = 0.65;
          ctx.beginPath();
          ctx.moveTo(old.x, old.y);
          ctx.lineTo(q.x, q.y);
          ctx.stroke();
        }
      }
      ctx.restore();
    }
    return { draw, position, describe: () => __spreadProps(__spreadValues({}, config), { cues: [...cues], deterministic: true, light: "moving-transmission-and-soft-floor-patches" }) };
  };
  window.DREAM_WEAVE_CUES = cues;
})();
