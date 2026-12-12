(function() {
  "use strict";
  window.drawDreamTree = function(ctx, project, x, z, h, scale, time, theme, bloom) {
    const colors = [["#c2c7df", "#e5d6ee", "#a9bfdc"], ["#d9b1a0", "#ffe0b3", "#d998ae"], ["#a3c4e0", "#e3f2ff", "#b3b8eb"]][theme || 0], leaves = [];
    const p = (a, b, c) => project([x + a * scale, z + b * scale, h + c * scale]);
    const face = (v, color) => {
      ctx.beginPath();
      v.forEach((q, i) => i ? ctx.lineTo(...q) : ctx.moveTo(...q));
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
    };
    function branch(points, width) {
      for (let i = 1; i < points.length; i++) {
        const a = points[i - 1], b = points[i], w = width * (1 - i / (points.length + 1) * 0.65);
        face([p(a[0] - w, a[1], a[2]), p(a[0] + w, a[1], a[2]), p(b[0] + w * 0.7, b[1], b[2]), p(b[0] - w * 0.7, b[1], b[2])], "#677792");
        ctx.beginPath();
        ctx.moveTo(...p(a[0] - w * 0.3, a[1] - w * 0.4, a[2]));
        ctx.lineTo(...p(b[0] - w * 0.2, b[1] - w * 0.3, b[2]));
        ctx.strokeStyle = colors[0];
        ctx.lineWidth = Math.max(0.45, w * 0.55 * scale);
        ctx.stroke();
      }
    }
    branch([[0, 0, 0], [-5, 1, 17], [1, -2, 34], [-3, 0, 52], [4, 0, 70]], 4);
    for (let root = 0; root < 7; root++) branch([[Math.cos(root) * 13, Math.sin(root) * 9, 0], [0, 0, 5]], 1.5);
    [[-34, -12, 48], [-24, 16, 58], [-9, -20, 68], [26, -9, 62], [37, 13, 48], [10, 19, 70]].forEach(([bx, bz, bh], j) => {
      branch([[0, 0, 27], [bx * 0.38, bz * 0.4, bh * 0.7], [bx * 0.72, bz * 0.8, bh * 0.9], [bx, bz, bh]], 1.8);
      for (let i = 0; i < 30; i++) {
        const a = i * 2.399 + j, spread = 8 + Math.sin(i * 7) * 4;
        leaves.push({ x: bx + Math.cos(a) * spread, z: bz + Math.sin(a) * spread, h: bh + Math.sin(i * 4.1) * 6, i: i + j });
      }
    });
    leaves.sort((a, b) => a.z - b.z).forEach((q) => {
      const sway = Math.sin(time * 0.65 + q.i) * 0.7, size = 3.3 + q.i % 3 * 0.45;
      const a = p(q.x - size, q.z, q.h + sway), b = p(q.x, q.z - size * 0.8, q.h + 1 + sway), c = p(q.x + size, q.z, q.h + sway), d = p(q.x, q.z + size * 0.8, q.h - 1 + sway), tip = p(q.x, q.z, q.h + 2 + sway);
      face([a, b, tip], colors[q.i % 3]);
      face([b, c, tip], colors[(q.i + 1) % 3]);
      face([a, tip, d], colors[(q.i + 2) % 3] + "b0");
      face([tip, c, d], colors[q.i % 3] + "c0");
      if (bloom && q.i % 5 === 0) {
        const g = p(q.x, q.z, q.h + 3);
        ctx.fillStyle = "#fff1d8";
        ctx.beginPath();
        ctx.arc(...g, 1.4 * scale, 0, Math.PI * 2);
        ctx.fill();
      }
    });
  };
  window.drawDreamArch = function(ctx, project, x, z, h, scale) {
    function face(points, fill) {
      ctx.beginPath();
      points.map(project).forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p));
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.strokeStyle = "#c4cad73d";
      ctx.lineWidth = 0.55;
      ctx.stroke();
    }
    const at = (a, b, c) => [x + a * scale, z + b * scale, h + c * scale];
    for (const side of [-1, 1]) for (let i = 0; i < 5; i++) {
      const a = side * 17, b = a + 5;
      face([at(a, -4, i * 10), at(b, -4, i * 10), at(b, -4, i * 10 + 9), at(a, -4, i * 10 + 9)], "#9babc1");
      face([at(b, -4, i * 10), at(b, 5, i * 10), at(b, 5, i * 10 + 9), at(b, -4, i * 10 + 9)], "#627493");
    }
    for (let i = 0; i < 11; i++) {
      const a = Math.PI * i / 11, b = Math.PI * (i + 1) / 11;
      const v = [at(Math.cos(a) * 22, -4, 49 + Math.sin(a) * 22), at(Math.cos(b) * 22, -4, 49 + Math.sin(b) * 22), at(Math.cos(b) * 16, -4, 49 + Math.sin(b) * 16), at(Math.cos(a) * 16, -4, 49 + Math.sin(a) * 16)];
      face(v, i % 3 ? "#a9b3c6" : "#d3ccda");
      face([v[0], v[1], [v[1][0], z + 5 * scale, v[1][2]], [v[0][0], z + 5 * scale, v[0][2]]], "#7585a2");
    }
  };
})();
