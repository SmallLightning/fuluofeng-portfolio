(function() {
  "use strict";
  const clamp = (x) => Math.max(0, Math.min(1, x)), ease = (x) => {
    x = clamp(x);
    return x * x * (3 - 2 * x);
  };
  window.createDimensionCrush = function(ctx, polygon, stamp) {
    const flats = /* @__PURE__ */ new Map(), spectrum = ["#a9dcf4", "#e5a9d9", "#c2b0f1", "#f0cf9e", "#9bdbd8", "#f3e4f2"];
    function flatSprite(e, s) {
      const id = e.type + e.crushFrame;
      if (flats.has(id)) return flats.get(id);
      const c = document.createElement("canvas");
      c.width = c.height = 256;
      const p = c.getContext("2d");
      p.drawImage(s, 0, 0);
      p.globalCompositeOperation = "source-atop";
      p.fillStyle = "#a7b1dcf0";
      p.fillRect(0, 0, 256, 256);
      flats.set(id, c);
      return c;
    }
    return function(e, q, w) {
      const t = e.crush, flat = ease((t - 0.25) / 0.6), thin = ease((t - 0.62) / 0.58), cy = q.y - w * 0.43, gap = 38 * (1 - thin) + 1, s = stamp(e);
      ctx.save();
      const focus = ctx.createRadialGradient(q.x, cy, 12, q.x, cy, w * 0.85);
      focus.addColorStop(0, "#131e3748");
      focus.addColorStop(1, "#131e3700");
      ctx.fillStyle = focus;
      ctx.fillRect(q.x - w, cy - w, w * 2, w * 2);
      if (t < 1.5) {
        ctx.globalAlpha = 1 - ease((t - 1.01) / 0.19);
        for (const side of [-1, 1]) {
          const x = q.x + side * gap;
          polygon([[x - side * 8, q.y - w * 0.87], [x + side * 3, q.y - w * 0.91], [x + side * 4, q.y + 2], [x - side * 8, q.y + 7]], side < 0 ? "#b0dcf32e" : "#e3add32e", side < 0 ? "#b5e1f4c4" : "#eab9dfc4");
        }
        ctx.globalAlpha = 1;
        if (s) {
          const f = flatSprite(e, s);
          if (flat < 1) for (let i = 2; i >= 1; i--) {
            ctx.globalAlpha = (1 - flat) * 0.18;
            ctx.drawImage(s, q.x - w / 2 + i * 7 * (1 - flat), q.y - w * 0.86 - i * 4 * (1 - flat), w, w);
          }
          const width = Math.max(1.2, w * (1 - thin)), height = w * (1 + Math.sin(thin * Math.PI) * 0.035);
          ctx.globalAlpha = 1 - flat;
          ctx.drawImage(s, q.x - width / 2, q.y - height * 0.86, width, height);
          ctx.globalAlpha = flat;
          ctx.drawImage(f, q.x - width / 2, q.y - height * 0.86, width, height);
          ctx.globalAlpha = 1;
        }
        if (t > 1) {
          const power = ease((t - 1) / 0.22);
          ctx.globalAlpha = power;
          ctx.shadowColor = "#dac2f1";
          ctx.shadowBlur = 8 * power;
          ctx.strokeStyle = "#fff1fa";
          ctx.lineWidth = 1 + power * 1.6;
          ctx.beginPath();
          ctx.moveTo(q.x, cy - w * 0.39);
          ctx.lineTo(q.x, cy + w * 0.39);
          ctx.stroke();
          ctx.shadowBlur = 0;
        }
      } else {
        const u = clamp((t - 1.5) / 0.45), out = 1 - (1 - u) ** 3;
        ctx.globalCompositeOperation = "screen";
        if (u < 0.28) for (let i = 0; i < 5; i++) {
          const y = cy + (i - 2) * w * 0.15, x = q.x + Math.sin(i * 2) * out * 17;
          ctx.strokeStyle = spectrum[i];
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(x, y - 6);
          ctx.lineTo(x + out * 5, y + 6);
          ctx.stroke();
        }
        for (let i = 0; i < 18; i++) {
          const a = i * 2.4, r = (28 + i % 4 * 17) * out, x = q.x + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.7;
          ctx.save();
          ctx.globalAlpha = (1 - u) * 0.9;
          ctx.translate(x, y);
          ctx.rotate(a + out);
          polygon([[-2, -6], [3, -1], [0, 7], [-2, 1]], spectrum[i % 6]);
          ctx.restore();
        }
        ctx.globalAlpha = (1 - u) * 0.7;
        ctx.strokeStyle = "#e8d0ef";
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.ellipse(q.x, cy, 12 + out * 82, 6 + out * 38, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    };
  };
})();
