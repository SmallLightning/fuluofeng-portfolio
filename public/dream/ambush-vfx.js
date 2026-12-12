(function() {
  "use strict";
  const C = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), E = (v) => {
    v = C(v);
    return v * v * (3 - 2 * v);
  }, M = (a, b, u) => a + (b - a) * u;
  window.dreamAegisLayout = (x = 119.6, y = 472) => ({ hero: { x, y }, memories: [[x - 66, y - 116], [x + 66, y - 116], [x + 66, y + 74], [x - 66, y + 74]] });
  window.DREAM_AMBUSH_BEATS = { threat: 0, bind: 2.4, drain: 3.8, alone: 8.2, execution: 9.4, recall: 11.1, impact: 13.2, gather: 15.2, end: 19.6 };
  window.createDreamAmbushVFX = function({ ctx, state, images, polygon, star, glyph, hero, line }) {
    const colors = ["#bcdbe9", "#c5c9e4", "#d5bce8", "#e7c3dc", "#c2d7ed"], names = ["环盾", "星陨柱", "降维镜", "回梦", "镜雨"], bossSprites = window.createBossSprites(ctx, images, state);
    function glow(x, y, r, color, alpha) {
      ctx.save();
      ctx.globalAlpha *= alpha;
      const g = ctx.createRadialGradient(x, y, 1, x, y, r);
      g.addColorStop(0, color + "8c");
      g.addColorStop(1, color + "00");
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
      ctx.restore();
    }
    function draw(t) {
      const B = window.DREAM_AMBUSH_BEATS, still = state.reduced, mt = still ? 0 : t, recall = E((t - B.recall) / 3.2), gather = E((t - B.gather) / 4.4), hx = 119.6, hy = 472;
      ctx.fillStyle = "#10172b";
      ctx.fillRect(0, 0, 480, 854);
      const im = images.finale;
      if (im == null ? void 0 : im.naturalWidth) {
        const h = 880, w = h * im.naturalWidth / im.naturalHeight;
        ctx.drawImage(im, (480 - w) / 2, -13, w, h);
      }
      ctx.fillStyle = "rgba(10,15,32," + (0.22 + 0.52 * E((t - 1) / 5) * (1 - recall)) + ")";
      ctx.fillRect(0, 0, 480, 854);
      const bossAlpha = 0.92, boss = images.bossTachi;
      ctx.save();
      ctx.globalAlpha = bossAlpha;
      if (boss == null ? void 0 : boss.naturalWidth) bossSprites.paint(t < B.bind ? "idle" : t < B.impact ? "cast" : t < B.gather ? "storm" : "guard", 360.4, 472, -1, 1);
      const grip = E((t - B.bind) / 1.4), handX = 325 - grip * 13, handY = 385 + grip * 8;
      line([[342, 405], [330, 385], [handX, handY]], "#cec0d9", 2);
      for (let j = 0; j < 4; j++) line([[handX + j * 2, handY], [handX - 7 + grip * 8 + j * 2, handY - 8 + grip * 7]], "#ddd0e4", 1);
      ctx.restore();
      const lean = t > 3.4 && t < 8 ? -E((t - 3.4) / 3) * 5 : 0;
      window.drawDreamHero(ctx, polygon, hx, hy, { time: mt, lean });
      if (t < B.recall) {
        const reveal = E((t - 1.8) / 1.1), silence = 1 - E((t - 7.9) / 0.8);
        for (let j = 0; j < 5; j++) {
          const x = 88 + j * 76, y = 555 + Math.sin(j * 1.8) * 7, failAt = B.drain + j * 0.78, fail = E((t - failAt) / 0.85), bind = E((t - 2 - j * 0.07) / 1.1);
          ctx.save();
          ctx.globalAlpha = reveal * silence;
          if (bind > 0 && fail < 1) {
            ctx.beginPath();
            ctx.moveTo(315, 390);
            ctx.bezierCurveTo(255 + j * 9, 420, x + 23, 468, x, y);
            ctx.strokeStyle = "#040811";
            ctx.lineWidth = 3.4 * bind;
            ctx.stroke();
            ctx.strokeStyle = "#917c9b70";
            ctx.lineWidth = 0.6;
            ctx.stroke();
          }
          ctx.save();
          ctx.translate(x + (still ? 0 : Math.sin(t * 27 + j) * fail * 3), y);
          ctx.scale(1 - fail * 0.84, 1 - fail * 0.08);
          ctx.globalAlpha *= 1 - fail * 0.88;
          glyph(j, 0, 0);
          ctx.restore();
          if (fail > 0) {
            for (let i = 0; i < (still ? 8 : 24); i++) {
              const a = i * 2.4 + j, u = C(fail * 1.25 - i * 9e-3), cx = x + Math.cos(a) * (20 + 10 * (i % 3)), cy = y + Math.sin(a) * 27, px = M(cx, 315, u), py = M(cy, 390, u) - Math.sin(u * Math.PI) * (35 + i % 4 * 12);
              ctx.globalAlpha = reveal * (1 - u) * 0.72;
              polygon([[px - 2, py - 4], [px + 3, py], [px, py + 3]], i % 3 ? "#6f587c" : "#c5afdb");
            }
          }
          ctx.globalAlpha = reveal * silence;
          ctx.font = "10px Microsoft YaHei";
          ctx.textAlign = "center";
          ctx.fillStyle = fail > 0.9 ? "#80768e" : colors[j];
          ctx.fillText(names[j], x, 604);
          ctx.font = "8px Microsoft YaHei";
          ctx.fillText(fail > 0.9 ? "失联" : bind > 0.7 ? "侵蚀中" : "呼唤", x, 619);
          if (fail > 0.5) {
            ctx.strokeStyle = "#74617e";
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(x - 22, 590);
            ctx.lineTo(x + 22, 610);
            ctx.stroke();
          }
          ctx.restore();
        }
        if (t > 7.8) {
          const u = E((t - 7.8) / 0.6);
          ctx.save();
          ctx.globalAlpha = u * (1 - E((t - 9.1) / 0.5));
          ctx.strokeStyle = "#9691a255";
          ctx.setLineDash([2, 9]);
          ctx.beginPath();
          ctx.ellipse(hx, hy - 17, 48, 49, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
          line([[hx + 4, hy - 19], [hx + 18, hy - 31]], "#b7b2c6", 1.5);
          ctx.restore();
        }
      } else {
        const anchors = window.dreamAegisLayout(hx, hy).memories, icons = [0, 4, 2, 3];
        for (let j = 0; j < 4; j++) {
          const on = E((t - B.recall - j * 0.55) / 0.85), [ax, ay] = anchors[j], x = M(ax, hx, gather * 0.94), y = M(ay, hy - 17, gather * 0.94);
          ctx.save();
          ctx.globalAlpha = on * (1 - gather * 0.7);
          glow(x, y, 42, colors[j], 0.8);
          ctx.translate(x, y);
          ctx.scale(0.6 + on * 0.4, 0.6 + on * 0.4);
          glyph(icons[j], 0, 0);
          ctx.restore();
          for (let i = 0; i < (still ? 10 : 32); i++) {
            const a = i * 2.4 + j, u = C((t - 10.3 - j * 0.55 - i * 0.018) / 3.1), sx = ax + Math.cos(a) * (15 + i % 4 * 5), sy = ay + Math.sin(a) * (18 + i % 4 * 5), cx = (sx + hx) / 2 + Math.sin(a) * 65, cy = (sy + hy - 17) / 2 - 90, px = (1 - u) * (1 - u) * sx + 2 * (1 - u) * u * cx + u * u * hx, py = (1 - u) * (1 - u) * sy + 2 * (1 - u) * u * cy + u * u * (hy - 17);
            if (u > 0 && u < 1) star(px, py, 1.2 + i % 2, on * (1 - u * 0.6));
          }
        }
        glow(hx, hy - 17, 38 + gather * 90, "#c8c9ed", recall * 0.75);
        window.drawDreamWings(ctx, polygon, hx, hy, mt, gather, gather * 0.85);
        for (let j = 0; j < 3; j++) {
          ctx.save();
          ctx.globalAlpha = gather * 0.6;
          ctx.strokeStyle = colors[j];
          ctx.beginPath();
          ctx.ellipse(hx, hy - 17, 28 + gather * 20 + j * 7, 47 + j * 8, mt * 0.1 + j * 0.7, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        hero(hx, hy);
      }
      if (t > B.execution) {
        const charge = E((t - B.execution) / 2.8), impact = E((t - B.impact) / 0.24), decay = 1 - E((t - B.gather) / 1.2), sx = 326, sy = 390, tx = hx + 58, ty = hy - 18;
        ctx.save();
        ctx.globalAlpha = decay;
        glow(sx, sy, 24 + charge * 62, "#bc8acb", charge * 0.8);
        for (let j = 0; j < 7; j++) {
          const a = j * Math.PI / 3.5 + mt * 0.6, rr = 18 + charge * 26;
          line([[sx + Math.cos(a) * rr, sy + Math.sin(a) * rr], [sx + Math.cos(a) * rr * 1.7, sy + Math.sin(a) * rr * 1.7]], "#be9ccb88", 1);
        }
        if (t < B.impact) {
          const xx = M(sx, tx, charge);
          line([[sx, sy], [xx, M(sy, ty, charge)]], "#e98cae99", 1.5);
        } else {
          const width = (still ? 13 : 18 + Math.sin(mt * 13) * 2) * impact;
          polygon([[sx, sy - width * 0.4], [tx, ty - width], [tx, ty + width], [sx, sy + width * 0.4]], "#03050b", "#ab8fb9");
          line([[sx, sy], [tx, ty]], "#ecd9ef", 2);
          for (let j = 0; j < 12; j++) {
            const a = j * 2.4, rr = 10 + ((t - B.impact) * 80 + j * 8) % 70;
            star(tx + Math.cos(a) * rr, ty + Math.sin(a) * rr, 1.5, decay * 0.6);
          }
        }
        if (t > B.recall) {
          const protect = E((t - B.recall) / 1.4) * (1 - gather), shieldNames = ["灯塔", "噩梦", "碎梦", "清醒"];
          for (let j = 0; j < 4; j++) {
            const a = [-2.32, -0.82, 0.82, 2.32][j], x = hx + Math.cos(a) * 78, y = hy - 22 + Math.sin(a) * 78, u = E((t - B.recall - j * 0.24) / 0.8);
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(a + Math.PI / 2);
            ctx.globalAlpha *= u * (1 - gather * 0.7);
            const pts = [[-22, -31], [18, -34], [27, 18], [0, 36], [-24, 16]], g = ctx.createLinearGradient(-25, -30, 25, 30);
            g.addColorStop(0, colors[j] + "b0");
            g.addColorStop(0.5, "#25324dc0");
            g.addColorStop(1, colors[(j + 1) % 4] + "aa");
            polygon(pts, g, "#e6ddf1");
            const memory = images[["landscape", "echo", "moon", "lucid"][j]];
            if (memory == null ? void 0 : memory.naturalWidth) {
              ctx.save();
              ctx.beginPath();
              pts.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p));
              ctx.closePath();
              ctx.clip();
              ctx.globalAlpha *= 0.52;
              ctx.drawImage(memory, -35, -35, 70, 72);
              ctx.restore();
            }
            ctx.strokeStyle = "#fff1f7";
            ctx.lineWidth = 1.3;
            if (j === 0) {
              polygon([[-7, 17], [-4, -13], [5, -13], [8, 17]], "#bed9ed88", "#f1e3ef");
              line([[-15, -14], [15, -14]], "#fae3dc", 2);
            }
            if (j === 1) {
              line([[-9, 18], [9, -17]], "#e3d6ee", 2);
              for (let f = 0; f < 4; f++) line([[-5 + f * 3, 10 - f * 6], [9 + f * 2, 8 - f * 7]], "#c7b4e5", 1.4);
            }
            if (j === 2) {
              line([[0, 12], [-17, -12], [-14, 9], [0, 12], [17, -12], [14, 9]], "#e9d7f4", 1.5);
            }
            if (j === 3) {
              for (let f = 0; f < 4; f++) {
                ctx.beginPath();
                ctx.ellipse(0, 0, 7, 20, f * Math.PI / 4, 0, Math.PI * 2);
                ctx.stroke();
              }
            }
            line([[-20, -28], [23, 16]], "#f3e9f4aa");
            ctx.restore();
          }
          ctx.save();
          ctx.globalAlpha = protect;
          ctx.strokeStyle = "#d3dfef";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.ellipse(hx, hy - 22, 79, 97, -0.12, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        ctx.restore();
      }
      ctx.save();
      ctx.globalAlpha = 0.7;
      ctx.fillStyle = "#e3d8ea";
      ctx.font = "9px Georgia,serif";
      ctx.textAlign = "center";
      ctx.fillText(t < 8 ? "FIVE DREAMS · SILENCED" : t < 9.6 ? "NO RESPONSE" : "THE DREAMS REMEMBER", 240, 248);
      ctx.restore();
    }
    return { draw };
  };
})();
