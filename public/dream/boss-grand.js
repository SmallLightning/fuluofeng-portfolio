(function() {
  "use strict";
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ease = (x) => {
    x = clamp(x);
    return x * x * (3 - 2 * x);
  };
  const palette = ["#bacbd8", "#cbb5c8", "#b5a9c7", "#d7c5c9", "#b9c5d3"];
  window.createGrandDreams = function(k) {
    const { ctx, getData, project, polygon, star, state, sfx } = k;
    function configure(a) {
      const d = getData();
      a.global = true;
      a.wind = a.kind === "moonfall" ? 1.55 : 1.25;
      a.duration = a.kind === "moonfall" ? 1.65 : 2.5;
      a.pulses = [];
      a.safeWidth = 96;
      a.safeCenter = 0;
      if (a.kind === "cathedral") {
        const x = d.player.x, start = x < -65 ? -130 : x > 65 ? 130 : 0;
        a.lanes = start < 0 ? [-130, 0, 130] : start > 0 ? [130, 0, -130] : [0, -130, 0];
        a.safeCenter = start;
      }
      a.nextPulse = 0;
      return a;
    }
    function update(a, t, contact) {
      const d = getData(), p = d.player, b = d.boss;
      if (a.time < a.wind) {
        b.x = a.from + (0 - a.from) * ease(a.time / a.wind);
        b.h = a.kind === "moonfall" ? 25 * ease(a.time / a.wind) : 0;
      }
      if (a.kind === "cathedral") {
        const n = clamp(Math.floor((t + 0.7) / 0.95), 0, 2);
        a.safeCenter = a.lanes[n];
        a.nextPulse = n;
        for (let j = 0; j < 3; j++) if (t >= j * 0.95 && t < j * 0.95 + 0.16) {
          if (!a.pulses.includes(j)) {
            a.pulses.push(j);
            d.trauma = Math.max(d.trauma, 0.38);
            sfx("boss_cathedral", 0.52);
          }
          contact(a, j, Math.abs(p.x - a.lanes[j]) > 48, 15);
        }
      }
      if (a.kind === "fold") {
        const n = clamp(Math.floor((t + 0.72) / 1.05), 0, 2);
        a.nextPulse = n;
        a.dangerHeight = n === 1 ? "high" : "low";
        for (let j = 0; j < 3; j++) if (t >= j * 1.05 && t < j * 1.05 + 0.16) {
          if (!a.pulses.includes(j)) {
            a.pulses.push(j);
            d.trauma = Math.max(d.trauma, 0.38);
            sfx("boss_fold", 0.52);
          }
          contact(a, j, j === 1 ? p.h > 34 && p.h < 120 : p.h < 34, 14);
        }
      }
      if (a.kind === "moonfall") {
        a.safeCenter = 0;
        a.safeWidth = 144;
        a.nextPulse = t < 0.7 ? 0 : 1;
        for (let j = 0; j < 2; j++) if (t >= j && t < j + 0.18) {
          if (!a.pulses.includes(j)) {
            a.pulses.push(j);
            d.trauma = Math.max(d.trauma, 0.38);
            sfx("boss_moonfall", 0.52);
          }
          contact(a, j, Math.abs(p.x) > 72, 17);
        }
      }
    }
    function ring(x, y, r, ratio, c, w = 1) {
      ctx.strokeStyle = c;
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.ellipse(x, y, Math.max(1, r), Math.max(1, r * ratio), 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    function crystal(x, y, h, c, alpha) {
      ctx.save();
      ctx.globalAlpha *= Math.min(1, alpha * 1.35);
      const g = ctx.createLinearGradient(x - 18, y - h, x + 18, y);
      g.addColorStop(0, c);
      g.addColorStop(0.4, "#c4b8eaaa");
      g.addColorStop(0.65, "#e8c8df99");
      g.addColorStop(1, "#b0d8f244");
      window.paintDreamSurface(ctx, polygon, [[x - 18, y], [x - 12, y - h], [x, y - h - 28], [x + 16, y - h], [x + 22, y]], g, "#dacbbc", state.reduced ? 0 : getData().visualTime);
      polygon([[x, y - h - 28], [x + 16, y - h], [x + 22, y], [x + 3, y - 15]], "#8d9bc066", "#d9d0f088");
      ctx.restore();
    }
    function hingedPlanes(a, t, ground) {
      const j = a.nextPulse || 0, beat = j * 1.05, local = t - beat, yy = project(0, 0, j === 1 ? 66 : 17).y, angle = state.reduced ? 0.35 : t < 0 ? 0.25 + ease(a.time / a.wind) * 0.55 : 0.22 + Math.sin(Math.PI * clamp((local + 0.5) / 0.95)) * 1.25;
      for (let i = 0; i < 7; i++) for (const side of [-1, 1]) {
        const x = i * 76 - 25, w = 71, len = 65 + i % 3 * 13, theta = side * angle * (i % 2 ? 1 : -1), tipY = side * len * Math.cos(theta), z = len * Math.sin(theta), scale = 430 / (430 + z), pts = [[x, yy], [x + w, yy], [240 + (x + w - 240) * scale, yy + tipY * scale], [240 + (x - 240) * scale, yy + tipY * scale]], color = palette[(i + (side < 0 ? 2 : 0)) % 5];
        ctx.save();
        ctx.globalAlpha *= 0.33;
        const g = ctx.createLinearGradient(x, yy, x + w, yy + tipY);
        g.addColorStop(0, "#39314e");
        g.addColorStop(0.55, color);
        g.addColorStop(1, "#b7cde955");
        window.paintDreamSurface(ctx, polygon, pts, g, "#d5c4df66", state.reduced ? 0 : getData().visualTime);
        polygon([pts[0], pts[2], pts[3]], "#20243f48", "#c7bbd44a");
        ctx.restore();
      }
    }
    function draw(a, t) {
      if (!(a == null ? void 0 : a.global)) return;
      const d = getData(), pre = t < 0, u = ease(a.time / a.wind), quiet = state.reduced, clock = quiet ? 0 : d.visualTime, fade = t > a.duration - 0.35 ? clamp((a.duration - t) / 0.35) : 1, ground = project(0).y;
      ctx.save();
      ctx.globalAlpha = fade;
      const shade = ctx.createLinearGradient(0, 75, 0, 790);
      shade.addColorStop(0, "#161a3e88");
      shade.addColorStop(0.55, "#20204744");
      shade.addColorStop(1, "#17203c22");
      ctx.fillStyle = shade;
      ctx.fillRect(0, 75, 480, 715);
      if (a.kind === "cathedral") {
        const safe = project(a.safeCenter).x, w = a.safeWidth * 0.86, roseY = 245;
        ctx.save();
        ctx.translate(240, roseY);
        const opening = pre ? 0.55 + 0.45 * u : 1;
        ctx.scale(opening, opening);
        ctx.rotate(clock * 0.035);
        for (let i = 0; i < 12; i++) {
          ctx.save();
          ctx.rotate(i * Math.PI / 6);
          const lit = 0.2 + 0.8 * Math.max(0, Math.cos(i * Math.PI / 6 - clock * 0.6)), lock = pre ? ease((u - i * 0.018) / 0.65) : 1;
          ctx.translate(0, -(1 - lock) * 42);
          const g = ctx.createLinearGradient(-24, -150, 24, -18);
          g.addColorStop(0, ["#82739f", "#b08eac", "#91b7d0"][i % 3]);
          g.addColorStop(0.52, "#d8c0dccc");
          g.addColorStop(1, "#36415baa");
          ctx.globalAlpha *= lock * (0.5 + lit * 0.5);
          window.paintDreamSurface(ctx, polygon, [[0, -18], [24, -94], [0, -150], [-24, -94]], g, "#24283c", clock);
          polygon([[0, -26], [12, -86], [0, -127], [-12, -86]], palette[(i + 2) % 5] + "29", "#eee0f088");
          ctx.restore();
        }
        ring(0, 0, 152, 1, "#d2c2ed88");
        ring(0, 0, 105, 1, "#b7d8ec77");
        star(0, 0, 15, 0.7);
        ctx.restore();
        ctx.fillStyle = "#a6def024";
        ctx.fillRect(safe - w / 2, 295, w, ground - 270);
        ctx.strokeStyle = "#c0f0f6";
        ctx.lineWidth = 1.5;
        ctx.setLineDash([5, 5]);
        ctx.strokeRect(safe - w / 2, 295, w, ground - 270);
        ctx.setLineDash([]);
        ctx.font = "11px Microsoft YaHei";
        ctx.textAlign = "center";
        ctx.fillStyle = "#d1f2fa";
        ctx.fillText("镜隙 · 安全", safe, ground + 29);
        for (let j = 0; j < 3; j++) {
          const s = t - j * 0.95;
          if (s < 0 || s > 0.52) continue;
          const sc = project(a.lanes[j]).x;
          for (let i = 0; i < 12; i++) {
            const x = 15 + i * 41;
            if (Math.abs(x - sc) < w / 2 + 17) continue;
            const h = (235 + i % 3 * 32) * ease(s / 0.14);
            crystal(x, ground, h, palette[i % 5] + "bb", 1 - clamp(s / 0.52));
          }
          ring(sc, ground, 43 + s * 80, 0.24, "#bfe2ef", 2);
        }
        if (pre) for (let i = 0; i < 11; i++) {
          const x = 25 + i * 43;
          if (Math.abs(x - safe) > w / 2 + 12) {
            ctx.strokeStyle = "#e5bbdf55";
            ctx.beginPath();
            ctx.moveTo(x, 310);
            ctx.lineTo(x, ground);
            ctx.stroke();
          }
        }
      }
      if (a.kind === "fold") {
        hingedPlanes(a, t, ground);
        const next = a.nextPulse, y = project(0, 0, next === 1 ? 66 : 17).y;
        ctx.fillStyle = "#dcb3de23";
        ctx.fillRect(0, y - 13, 480, 26);
        ctx.strokeStyle = "#efcae9aa";
        ctx.setLineDash([7, 5]);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(480, y);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = "#d6eff8";
        ctx.font = "12px Microsoft YaHei";
        ctx.textAlign = "center";
        ctx.fillText(next === 1 ? "落地 · 留在刀光下方" : "跃起 · 越过地面刀光", 240, ground + 31);
        for (let j = 0; j < 3; j++) {
          const s = t - j * 1.05;
          if (s < 0 || s > 0.5) continue;
          const yy = project(0, 0, j === 1 ? 66 : 17).y, alpha = 1 - s / 0.5;
          ctx.save();
          ctx.globalAlpha *= Math.min(1, alpha * 1.35);
          const g = ctx.createLinearGradient(0, yy, 480, yy);
          g.addColorStop(0, "#aecff200");
          g.addColorStop(0.2, "#c1e5fa");
          g.addColorStop(0.5, "#fff0ff");
          g.addColorStop(0.75, "#e7b9e8");
          g.addColorStop(1, "#b8d8f000");
          ctx.fillStyle = g;
          polygon([[-15, yy + 14], [510, yy - 16], [510, yy - 7], [-15, yy + 20]], g);
          for (let i = 0; i < 9; i++) {
            const x = 20 + i * 57;
            polygon([[x - 14, yy], [x, yy - 34 - s * 28], [x + 16, yy], [x, yy + 25 + s * 19]], palette[i % 5] + "44", palette[i % 5]);
          }
          ctx.restore();
        }
      }
      if (a.kind === "moonfall") {
        const r = pre ? 110 + u * 32 : 142, xx = 240, yy = 260;
        ctx.save();
        ctx.translate(xx, yy);
        const glow = ctx.createRadialGradient(0, 0, r * 0.75, 0, 0, r * 1.45);
        glow.addColorStop(0, "#b7a8dd00");
        glow.addColorStop(0.72, "#cab6e54d");
        glow.addColorStop(1, "#96c9ed00");
        ctx.fillStyle = glow;
        ctx.fillRect(-r * 1.45, -r * 1.45, r * 2.9, r * 2.9);
        const moon = ctx.createRadialGradient(-r * 0.25, -r * 0.3, 8, 0, 0, r);
        moon.addColorStop(0, "#444565");
        moon.addColorStop(0.55, "#282b4e");
        moon.addColorStop(1, "#161d3e");
        ctx.fillStyle = moon;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fill();
        for (let i = 0; i < 10; i++) {
          const an = i * Math.PI / 5 + clock * 0.08;
          polygon([[Math.cos(an) * r * 0.7, Math.sin(an) * r * 0.7], [Math.cos(an) * r * 1.15, Math.sin(an) * r * 1.15], [Math.cos(an + 0.25) * r * 0.94, Math.sin(an + 0.25) * r * 0.94]], palette[i % 5] + "55", palette[i % 5] + "aa");
        }
        for (let i = 0; i < 5; i++) {
          const an = i * 1.256 + clock * 0.08;
          ctx.strokeStyle = palette[i] + "66";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(Math.cos(an) * r, Math.sin(an) * r);
          ctx.lineTo(Math.cos(an + 0.3) * r * 0.55, Math.sin(an + 0.3) * r * 0.55);
          ctx.lineTo(Math.cos(an - 0.2) * r * 0.15, Math.sin(an - 0.2) * r * 0.15);
          ctx.stroke();
        }
        ring(0, 0, r, 1, "#d4c7edaa", 2);
        ring(0, 0, r * 0.72, 1, "#adcfe855");
        ctx.restore();
        const c = project(0).x, w = 144 * 0.86;
        ctx.fillStyle = "#b9e7ef28";
        ctx.fillRect(c - w / 2, ground - 105, w, 145);
        ring(c, ground, w / 2, 0.3, "#c0f1f8", 2);
        ctx.fillStyle = "#d7f3fb";
        ctx.font = "12px Microsoft YaHei";
        ctx.textAlign = "center";
        ctx.fillText("月心 · 靠近这里", c, ground + 45);
        for (let j = 0; j < 2; j++) {
          const s = t - j;
          if (s < 0 || s > 0.7) continue;
          const rr = 65 + ease(s / 0.6) * 510;
          ctx.save();
          ctx.globalAlpha *= 1 - s / 0.7;
          for (let n = 0; n < 3; n++) ring(240, ground, rr + n * 17, 0.7, palette[n], 3 - n * 0.5);
          for (let i = 0; i < 18; i++) {
            const an = i * Math.PI / 9;
            star(240 + Math.cos(an) * rr, ground + Math.sin(an) * rr * 0.7, 3 + i % 3, 0.65);
          }
          ctx.restore();
        }
        if (!quiet) for (let i = 0; i < 32; i++) {
          const j = i % 2, v = clamp((t - j + 0.38) / 0.88), an = i * 2.4, sx = 240 + Math.cos(an) * 142, sy = 260 + Math.sin(an) * 142, ex = i % 4 < 2 ? 28 + i % 7 * 13 : 452 - i % 7 * 13, ey = ground + Math.sin(i) * 18;
          if (v <= 0 || v >= 1) continue;
          const x = (1 - v) * (1 - v) * sx + 2 * (1 - v) * v * (sx + ex) / 2 + v * v * ex, y = (1 - v) * (1 - v) * sy + 2 * (1 - v) * v * (sy - 90) + v * v * ey;
          ctx.save();
          ctx.globalAlpha *= Math.sin(v * Math.PI) * 0.6;
          star(x, y, 1.5 + i % 3, palette[i % 5] ? 0.8 : 0.6);
          ctx.strokeStyle = palette[i % 5] + "66";
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x - (ex - sx) * 0.025, y - 8);
          ctx.stroke();
          ctx.restore();
        }
      }
      if (pre) {
        const red = "#ff4e62";
        ctx.save();
        ctx.globalAlpha = 0.68 + 0.22 * u;
        ctx.lineWidth = 2;
        ctx.strokeStyle = red;
        if (a.kind === "cathedral") {
          const safe = project(a.safeCenter).x, half = a.safeWidth * 0.86 / 2;
          ctx.fillStyle = red + "46";
          ctx.fillRect(0, 245, Math.max(0, safe - half), ground - 225);
          ctx.fillRect(safe + half, 245, 480 - safe - half, ground - 225);
          ctx.strokeRect(safe - half - 3, 245, 6, ground - 225);
          ctx.strokeRect(safe + half - 3, 245, 6, ground - 225);
        }
        if (a.kind === "fold") {
          const yy = project(0, 0, a.dangerHeight === "high" ? 66 : 17).y;
          ctx.fillStyle = red + "77";
          ctx.fillRect(0, yy - 13, 480, 26);
          ctx.beginPath();
          ctx.moveTo(0, yy - 14);
          ctx.lineTo(480, yy - 14);
          ctx.stroke();
        }
        if (a.kind === "moonfall") {
          const safe = project(0).x, half = 72 * 0.86;
          ctx.fillStyle = red + "50";
          ctx.fillRect(0, ground - 95, safe - half, 130);
          ctx.fillRect(safe + half, ground - 95, 480 - safe - half, 130);
        }
        ctx.restore();
      }
      ctx.restore();
    }
    return { configure, update, draw };
  };
})();
