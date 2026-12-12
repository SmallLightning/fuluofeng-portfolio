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
  const C = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), E = (v) => {
    v = C(v);
    return v * v * (3 - 2 * v);
  }, M = (a, b, u) => a + (b - a) * u, TAU = Math.PI * 2;
  const themes = [
    { name: "灯塔", color: "#c4dff1", accent: "#eed0e5", release: "让灯光，沿风去往远方", stay: "为今夜，留下一片温柔星光" },
    { name: "噩梦", color: "#c5c6ee", accent: "#d4e1ef", release: "让黑暗，随风化为新的梦", stay: "为所有噩梦，留一处归所" },
    { name: "碎梦", color: "#c8b9ee", accent: "#e7c9e5", release: "九片梦，展开各自的天空", stay: "九片星光，在此重新相遇" },
    { name: "清醒梦", color: "#e1bddb", accent: "#b9d9ee", release: "让五道梦术，去守护更多的梦", stay: "在清醒之中，为梦织一座花窗" },
    { name: "终梦", color: "#d0cbef", accent: "#f3d7df", release: "让所有梦，流向黎明", stay: "为万梦，留一片永恒星海" }
  ];
  window.createDreamChoiceVFX = function({ ctx, state, app, polygon, star, sfx }) {
    let d = null, callback = null;
    const history = [];
    function start(chapter, kind, center) {
      d = { chapter, kind, time: 0, duration: state.reduced ? 3.8 : 6.4, center: { x: C(center.x, 110, 370), y: C(center.y, 290, 480) }, sounded: false, settled: false, completed: false };
      callback = null;
      app.classList.add("choice-performing");
    }
    function update(dt) {
      if (!d || d.completed || state.mode !== "game" || !app.querySelector("#modal").hidden) return;
      d.time += dt;
      const u = d.time / d.duration;
      if (!d.sounded && u >= 0.29) {
        d.sounded = true;
        d.soundTime = d.time;
        sfx("dream_choice_" + d.chapter + "_" + d.kind, 0.52);
      }
      if (!d.settled && u >= 0.76) {
        d.settled = true;
        d.settleTime = d.time;
        sfx("dream_choice_resolve_" + d.kind, 0.45);
      }
      if (u >= 1) {
        d.completed = true;
        history.push({ chapter: d.chapter, kind: d.kind, duration: d.duration, sounded: d.sounded, settled: d.settled });
        app.classList.remove("choice-performing");
        const cb = callback;
        callback = null;
        if (cb) cb();
      }
    }
    function after(cb) {
      if (d && !d.completed) callback = cb;
      else cb();
    }
    function line(pts, color, width = 1) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
      ctx.stroke();
    }
    function ellipse(x, y, rx, ry, color, width = 1) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, TAU);
      ctx.stroke();
    }
    function motif(ch, x, y, r, color, alpha = 1) {
      ctx.save();
      ctx.translate(x, y);
      ctx.globalAlpha *= alpha;
      if (ch === 0) {
        polygon([[-r * 0.22, r * 0.8], [-r * 0.13, -r * 0.52], [0, -r * 0.85], [r * 0.13, -r * 0.52], [r * 0.22, r * 0.8]], color + "28", color);
        polygon([[-r * 0.26, -r * 0.46], [0, -r * 0.7], [r * 0.26, -r * 0.46], [r * 0.23, -r * 0.21], [-r * 0.23, -r * 0.21]], color + "60", color);
        ellipse(0, r * 0.83, r * 0.48, r * 0.12, color + "a0");
      } else if (ch === 1) {
        for (const s of [-1, 1]) {
          ctx.strokeStyle = color;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(0, r * 0.6);
          ctx.bezierCurveTo(s * r * 0.2, -r * 0.5, s * r * 0.65, -r * 0.8, s * r, -r * 0.1);
          ctx.quadraticCurveTo(s * r * 0.45, r * 0.15, 0, r * 0.6);
          ctx.stroke();
          for (let i = 0; i < 3; i++) line([[s * r * (0.3 + i * 0.2), -r * 0.23], [s * r * 0.2, r * 0.35]], color + "88", 0.8);
        }
      } else if (ch === 2) {
        for (let i = 0; i < 9; i++) {
          const a = i * TAU / 9 - Math.PI / 2;
          polygon([[Math.cos(a) * r * 0.3, Math.sin(a) * r * 0.3], [Math.cos(a - 0.27) * r, Math.sin(a - 0.27) * r], [Math.cos(a + 0.27) * r, Math.sin(a + 0.27) * r]], i % 3 ? color + "24" : "#e1c6e74a", color);
        }
      } else if (ch === 3) {
        for (let i = 0; i < 5; i++) {
          const a = i * TAU / 5 - Math.PI / 2;
          ctx.save();
          ctx.rotate(a);
          polygon([[0, -r], [r * 0.22, -r * 0.56], [0, -r * 0.28], [-r * 0.22, -r * 0.56]], i % 2 ? color + "33" : "#bcd6ef33", color);
          ctx.restore();
        }
        ellipse(0, 0, r * 0.45, r * 0.45, color);
      } else {
        polygon([[-r, r * 0.4], [-r, -r * 0.5], [-r * 0.48, -r * 0.1], [0, -r], [r * 0.48, -r * 0.1], [r, -r * 0.5], [r, r * 0.4]], color + "23", color);
        line([[-r, r * 0.57], [r, r * 0.57]], color, 2);
      }
      ctx.restore();
    }
    function draw() {
      if (!d || d.completed || state.mode !== "game" || state.storyKind) return;
      const ch = d.chapter, T = themes[ch], p = d.center, u = C(d.time / d.duration), birth = E((u - 0.13) / 0.2), move = E((u - 0.28) / 0.45), settle = E((u - 0.72) / 0.23), vis = E(u / 0.15) * (1 - E((u - 0.94) / 0.06)), still = state.reduced;
      ctx.save();
      ctx.fillStyle = "rgba(12,22,42," + vis * 0.28 + ")";
      ctx.fillRect(0, 0, 480, 854);
      const halo = ctx.createRadialGradient(p.x, p.y, 5, p.x, p.y, 190);
      halo.addColorStop(0, T.color + "40");
      halo.addColorStop(1, T.color + "00");
      ctx.globalAlpha = vis * birth;
      ctx.fillStyle = halo;
      ctx.fillRect(p.x - 200, p.y - 200, 400, 400);
      if (d.kind === "release") {
        const end = { x: ch === 0 ? 396 : 240, y: ch === 4 ? 225 : 185 }, fly = still ? 0 : move, mx = M(p.x, end.x, fly), my = M(p.y, end.y, fly) - Math.sin(fly * Math.PI) * 35;
        for (let j = 0; j < (still ? 6 : 20); j++) {
          const delay = j * 0.012, flow = E((u - 0.23 - delay) / 0.52), sx = p.x + Math.sin(j * 2.4) * 44, sy = p.y + Math.cos(j * 2.4) * 40, ex = M(sx, end.x, flow), ey = M(sy, end.y, flow);
          ctx.save();
          ctx.globalAlpha = vis * Math.sin(flow * Math.PI) * 0.5;
          ctx.strokeStyle = j % 2 ? T.color : T.accent;
          ctx.lineWidth = j % 4 ? 1 : 2;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.bezierCurveTo(sx - 90 + Math.sin(j) * 35, sy - 100, ex + 65, ey + 90, ex, ey);
          ctx.stroke();
          ctx.restore();
        }
        motif(ch, mx, my, 65 * (1 - fly * 0.45) * birth, T.color, vis * (1 - settle * 0.8));
        const count = still ? 18 : 86;
        for (let i = 0; i < count; i++) {
          const a = i * 2.399, v = E((u - 0.27 - i % 11 * 0.012) / 0.5), sx = p.x + Math.cos(a) * (25 + i % 6 * 9), sy = p.y + Math.sin(a) * (20 + i % 4 * 10), control = { x: p.x - 100 + Math.sin(a) * 80, y: p.y - 140 }, xx = (1 - v) ** 2 * sx + 2 * (1 - v) * v * control.x + v * v * (end.x + Math.sin(a) * 35), yy = (1 - v) ** 2 * sy + 2 * (1 - v) * v * control.y + v * v * (end.y + Math.cos(a) * 24);
          ctx.globalAlpha = vis * (0.35 + 0.65 * Math.sin(v * Math.PI));
          if (i % 6 === 0 && v > 0.4) {
            const spread = 5 * (1 - v * 0.4);
            line([[xx - spread, yy + 2], [xx, yy], [xx + spread, yy + 2]], T.accent, 1.2);
          } else star(xx, yy, i % 4 ? 1.5 : 3, 0.85);
        }
        ctx.globalAlpha = vis * settle;
        const r = 30 + settle * 95;
        ellipse(end.x, end.y, r, r * 0.5, T.accent + "b0");
        for (let i = 0; i < 7; i++) {
          const a = -Math.PI + i * Math.PI / 6;
          line([[end.x + Math.cos(a) * 28, end.y + Math.sin(a) * 28], [end.x + Math.cos(a) * r, end.y + Math.sin(a) * r]], T.color + "64", 1);
        }
        if (ch === 0) {
          ctx.globalAlpha = vis * birth * 0.35;
          polygon([[p.x, p.y - 25], [end.x - 70, end.y - 15], [end.x + 65, end.y + 70]], T.color + "77");
          ellipse(p.x, p.y + 61, 55 + move * 90, 12, T.color + "99");
        }
        if (ch === 4) {
          const dawn = ctx.createRadialGradient(240, 340, 3, 240, 340, 280);
          dawn.addColorStop(0, "#f9d9e989");
          dawn.addColorStop(0.5, "#d4bce338");
          dawn.addColorStop(1, "#b9d7ed00");
          ctx.globalAlpha = vis * settle;
          ctx.fillStyle = dawn;
          ctx.fillRect(0, 80, 480, 580);
          for (let i = 0; i < 5; i++) ellipse(240, 525 + i * 18, 150 + i * 20, 12, T.accent + "55");
        }
      } else {
        const r = 125 * birth, n = ch === 2 ? 9 : ch === 3 ? 5 : 12, points = [];
        ctx.globalAlpha = vis;
        for (let j = 0; j < n; j++) {
          const a = j * TAU / n - Math.PI / 2, rotation = still ? 0 : (1 - move) * 0.42, x = p.x + Math.cos(a + rotation) * r, y = p.y + Math.sin(a + rotation) * r * 0.83;
          points.push([x, y]);
          const inner = [p.x + Math.cos(a + 0.2) * r * 0.5, p.y + Math.sin(a + 0.2) * r * 0.5], next = [p.x + Math.cos(a + TAU / n) * r, p.y + Math.sin(a + TAU / n) * r * 0.83];
          ctx.save();
          ctx.globalAlpha = vis * move * (0.35 + j % 3 * 0.14);
          polygon([[x, y], next, inner], (j % 2 ? T.color : T.accent) + "45", (j % 2 ? T.color : T.accent) + "b0");
          ctx.restore();
          star(x, y, j % 3 ? 2 : 3, vis * birth);
        }
        for (let i = 0; i < points.length; i++) {
          const p1 = points[i], p2 = points[(i + 1) % points.length], p3 = points[(i + 3) % points.length];
          ctx.globalAlpha = vis * move;
          line([p1, p2], T.color + "c0", 1.3);
          line([p1, p3], T.accent + "50", 0.7);
        }
        motif(ch, p.x, p.y, 55 + settle * 9, T.color, vis * birth);
        ellipse(p.x, p.y, r + 9, r * 0.83 + 9, T.color + "88");
        ellipse(p.x, p.y, r * 0.55, r * 0.45, T.accent + "80");
        const count = still ? 20 : 72;
        for (let i = 0; i < count; i++) {
          const a = i * 2.399, v = E((u - 0.2 - i % 9 * 0.012) / 0.5), sx = p.x + Math.cos(a) * 230, sy = p.y + Math.sin(a) * 175, dest = points[i % points.length], x = M(sx, dest[0], v), y = M(sy, dest[1], v) - Math.sin(v * Math.PI) * 45;
          ctx.globalAlpha = vis * Math.sin(v * Math.PI);
          star(x, y, 2, 0.8);
        }
        for (let j = 0; j < 5; j++) {
          ctx.save();
          ctx.globalAlpha = vis * settle * 0.13;
          polygon([[p.x - 90 + j * 35, p.y + 70], [p.x - 72 + j * 35, p.y + 75], [p.x - 60 + j * 35, p.y + 170], [p.x - 120 + j * 35, p.y + 170]], j % 2 ? T.color : T.accent);
          ctx.restore();
        }
        if (ch === 2) {
          ctx.globalAlpha = vis * settle;
          for (let i = 0; i < 9; i++) {
            const a = i * TAU / 9;
            motif(2, p.x + Math.cos(a) * r, p.y + Math.sin(a) * r * 0.83, 9, T.accent, 0.7);
          }
        }
      }
      ctx.globalAlpha = vis;
      ctx.textAlign = "center";
      ctx.font = "600 20px Microsoft YaHei";
      ctx.fillStyle = "#f7eaf6";
      ctx.shadowColor = "#101a31";
      ctx.shadowBlur = 8;
      ctx.fillText(d.kind === "release" ? T.release : T.stay, 240, 668, 410);
      ctx.font = "16px Microsoft YaHei";
      ctx.fillStyle = "#ded5ec";
      ctx.fillText(u < 0.6 ? "你的选择，正在改变这场梦。" : "这份回应，会被终梦记住。", 240, 699);
      ctx.restore();
    }
    return { start, update, draw, after, reset() {
      d = null;
      callback = null;
      app.classList.remove("choice-performing");
    }, get active() {
      return !!d && !d.completed;
    }, describe: () => d ? __spreadProps(__spreadValues({}, d), { phase: d.time / d.duration < 0.29 ? "answer" : d.time / d.duration < 0.76 ? "transform" : "resolve", styles: d.kind === "release" ? ["B1", "B3"] : ["B4", "B3"], history: [...history] }) : null };
  };
})();
