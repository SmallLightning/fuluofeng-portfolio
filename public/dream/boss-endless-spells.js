(function() {
  "use strict";
  const C = (x) => Math.max(0, Math.min(1, x));
  window.createDreamMirrorArts = function(k) {
    const { ctx, state, getData, project, polygon } = k, known = ["reversal", "refraction"];
    function configure(a) {
      if (!known.includes(a.kind)) return;
      a.wind = a.kind === "reversal" ? 1.15 : 1.2;
      a.duration = a.kind === "reversal" ? 1.95 : 2.1;
      a.to = Math.max(-205, Math.min(205, a.from + a.dir * 315));
    }
    function round(a, t) {
      const back = t >= 1, age = back ? t - 1 : t, u = C(age / 0.8);
      return { x: back ? a.to + (a.from - a.to) * u : a.from + (a.to - a.from) * u, h: back ? 76 : 21, back, age };
    }
    function shard(j, t) {
      const age = t - j * 0.4, side = j % 2 ? -1 : 1;
      return { age, x: side * (215 - age * 400), h: 22 + Math.sin(C(age / 1.1) * Math.PI) * 75, side };
    }
    function update(a, t, hit) {
      if (!known.includes(a.kind) || t < 0) return;
      const p = getData().player;
      if (a.kind === "reversal") {
        const v = round(a, t);
        if (v.age < 0.85) hit(a, v.back ? 1 : 0, Math.abs(p.x - v.x) < 32 && Math.abs(p.h - v.h) < (v.back ? 37 : 30), v.back ? 12 : 11);
      } else for (let j = 0; j < 3; j++) {
        const v = shard(j, t);
        if (v.age >= 0 && v.age < 1.1) hit(a, j, Math.abs(p.x - v.x) < 24 && Math.abs(p.h - v.h) < 27, 10);
      }
    }
    function stroke(points, color, width = 1) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
      ctx.stroke();
    }
    function draw(a, layer) {
      if (!a || !known.includes(a.kind)) return;
      const t = a.time - a.wind, back = layer === "back", ground = project(0).y;
      ctx.save();
      if (a.kind === "reversal") {
        const v = round(a, Math.max(0, t)), q = project(v.x, 0, v.h), color = v.back ? "#bfc9f1" : "#e9b5d4";
        if (back) {
          const next = t < 0 ? 0 : t < 0.84 ? 1 : null;
          if (next !== null && (t < 0 || t > 0.46)) {
            const p = project(a.from, 0, next ? 76 : 21), end = project(a.to, 0, next ? 76 : 21);
            stroke([[p.x, p.y - 12], [end.x, end.y - 12]], "#ff4e62", 2);
            stroke([[p.x, p.y + 12], [end.x, end.y + 12]], "#ff4e6277");
            for (let i = 1; i < 5; i++) {
              const x = p.x + (end.x - p.x) * i / 5;
              stroke([[x - 5, p.y - 5], [x, p.y], [x - 5, p.y + 5]], "#ff4e62");
            }
          }
        } else if (t >= 0 && v.age < 0.88) {
          ctx.translate(q.x, q.y);
          ctx.rotate((state.reduced ? 0 : v.age * 10) * (v.back ? -1 : 1));
          for (let i = 0; i < 3; i++) {
            ctx.beginPath();
            ctx.arc(0, 0, 24 - i * 4, 0.2 + i * 0.4, 4.8 + i * 0.3);
            ctx.strokeStyle = i === 0 ? "#fff0f7" : color;
            ctx.lineWidth = 3 - i * 0.7;
            ctx.stroke();
          }
          polygon([[0, -31], [7, -10], [0, 21], [-5, 0]], color + "cc", "#f3e3f1");
        }
      } else {
        for (let j = 0; j < 3; j++) {
          const v = shard(j, t), birth = project(v.side * 205, 0, 55), warn = t < j * 0.4 && t > j * 0.4 - 1.2;
          if (back) {
            if (warn) {
              ctx.globalAlpha = 0.5 + 0.4 * C((t - j * 0.4 + 1.2) / 1.2);
              ctx.setLineDash([6, 7]);
              const pts = [];
              for (let n = 0; n <= 16; n++) {
                const r = shard(j, j * 0.4 + n / 16 * 1.1), p = project(r.x, 0, r.h);
                pts.push([p.x, p.y]);
              }
              stroke(pts, "#ff4e62", 1.6);
              ctx.setLineDash([]);
              ctx.strokeStyle = "#ff4e62";
              ctx.strokeRect(birth.x - 11, birth.y - 27, 22, 52);
            }
          } else if (v.age >= 0 && v.age < 1.1) {
            const q = project(v.x, 0, v.h), tail = project(v.x + v.side * 30, 0, v.h + 8);
            ctx.globalAlpha = 1;
            stroke([[tail.x, tail.y], [q.x, q.y]], ["#d1b5ee", "#e9bed6", "#bcd8f0"][j], 4);
            polygon([[q.x - v.side * 13, q.y], [q.x + v.side * 5, q.y - 6], [q.x + v.side * 15, q.y], [q.x + v.side * 4, q.y + 6]], ["#d1b5ee", "#e9bed6", "#bcd8f0"][j], "#f8e7f3");
          }
          if (!back && t < j * 0.4 + 0.24) {
            ctx.globalAlpha = 0.7;
            polygon([[birth.x - 10, birth.y - 22], [birth.x, birth.y - 37], [birth.x + 10, birth.y - 22], [birth.x + 10, birth.y + 20], [birth.x - 10, birth.y + 20]], "#2f284bbb", t < j * 0.4 ? "#ff4e62" : "#ead1ee");
          }
        }
      }
      ctx.restore();
    }
    return { configure, update, draw };
  };
})();
