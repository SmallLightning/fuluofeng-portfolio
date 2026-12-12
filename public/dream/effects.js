(function() {
  "use strict";
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  function starMeteor(ctx, x, y, r) {
    ctx.fillStyle = "#f6e5f4";
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  window.drawDreamSky = function(ctx, state) {
    var _a;
    const t = state.reduced ? 0 : state.time, lightning = t % 23 - 8, stag = t % 29 - 12, meteors = [];
    if (!state.reduced) for (let i = 0; i < 3; i++) {
      const age = ((t - i * 0.66 - 1.3) % 5.8 + 5.8) % 5.8;
      if (age < 1.35) meteors.push({ age, index: i });
    }
    const info = { meteor: meteors.length > 0, meteorCount: meteors.length, meteorCycle: 5.8, lightning: !state.reduced && lightning >= 0 && lightning < 0.42, birds: true, stag: !state.reduced && stag >= 0 && stag < 4.5 };
    ctx.save();
    for (const m of meteors) {
      const u = m.age / 1.35, x = 500 - u * 340 - m.index * 42, y = 225 + m.index * 30 + u * 97;
      ctx.globalAlpha = Math.sin(u * Math.PI) * (0.62 - m.index * 0.1);
      const g = ctx.createLinearGradient(x, y, x + 80 - m.index * 9, y - 34);
      g.addColorStop(0, ["#f4e0f5", "#c9e2fa", "#e5cbf2"][m.index]);
      g.addColorStop(1, "#c3c9f000");
      ctx.strokeStyle = g;
      ctx.lineWidth = 1.4 - m.index * 0.2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 80 - m.index * 9, y - 34);
      ctx.stroke();
      starMeteor(ctx, x, y, 1.4 - m.index * 0.2);
    }
    if (info.lightning && !(state.chapter === 1 && ((_a = state.level) == null ? void 0 : _a.phase) === "beam")) {
      const u = lightning / 0.42;
      ctx.globalAlpha = Math.sin(u * Math.PI) * 0.32;
      ctx.strokeStyle = "#d6d3f2";
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(365, 220);
      ctx.lineTo(347, 251);
      ctx.lineTo(359, 254);
      ctx.lineTo(328, 289);
      ctx.lineTo(341, 288);
      ctx.lineTo(313, 319);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(347, 251);
      ctx.lineTo(322, 258);
      ctx.lineTo(308, 275);
      ctx.stroke();
      ctx.globalAlpha = Math.sin(u * Math.PI) * 0.055;
      ctx.fillStyle = "#d9d1f0";
      ctx.fillRect(0, 80, 480, 310);
    }
    ctx.globalAlpha = 0.5;
    for (let i = 0; i < 6; i++) {
      const x = (t * 10 + i * 31) % 650 - 80, y = 265 + Math.sin(t * 0.24 + i * 0.7) * 14 + i % 3 * 8, flap = Math.sin(t * 3 + i) * 4;
      ctx.strokeStyle = "#1a2544";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x - 7, y + flap);
      ctx.quadraticCurveTo(x - 3, y - 3, x, y + 1);
      ctx.quadraticCurveTo(x + 4, y - 4, x + 8, y + flap * 0.7);
      ctx.stroke();
    }
    if (info.stag) {
      const u = stag / 4.5, x = -65 + u * 610, y = 313 - Math.sin(u * Math.PI) * 27;
      ctx.globalAlpha = Math.sin(u * Math.PI) * 0.65;
      for (let i = 0; i < 3; i++) {
        const g = ctx.createLinearGradient(x - 110, y, x, y);
        g.addColorStop(0, "#c9b9f000");
        g.addColorStop(0.6, ["#d5b8ee66", "#b5d0ed77", "#efbed366"][i]);
        g.addColorStop(1, "#eee0f499");
        ctx.strokeStyle = g;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(x, y + i * 3);
        ctx.bezierCurveTo(x - 40, y + 15 + i * 3, x - 70, y - 14 + i * 4, x - 115, y + 8 + i * 2);
        ctx.stroke();
      }
      ctx.translate(x, y);
      ctx.scale(0.75, 0.75);
      ctx.fillStyle = "#1b2343";
      ctx.strokeStyle = "#1b2343";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 0, 16, 6, -0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(9, -2);
      ctx.lineTo(15, -17);
      ctx.lineTo(23, -18);
      ctx.lineTo(20, -12);
      ctx.lineTo(14, 3);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(18, -18);
      ctx.lineTo(17, -31);
      ctx.moveTo(17, -24);
      ctx.lineTo(10, -29);
      ctx.moveTo(18, -26);
      ctx.lineTo(24, -31);
      ctx.moveTo(20, -18);
      ctx.lineTo(24, -28);
      ctx.stroke();
      for (let i = 0; i < 4; i++) {
        const bx = i < 2 ? -10 : 9, a = t * 4 + i * 1.8;
        ctx.beginPath();
        ctx.moveTo(bx, 3);
        ctx.lineTo(bx + Math.cos(a) * 9, 11);
        ctx.lineTo(bx + Math.sin(a) * 13, 18);
        ctx.stroke();
      }
    }
    ctx.restore();
    return info;
  };
  window.drawChoiceBloom = function(ctx, state, lights) {
    const choice = state.level.choice, t = choice.time, duration = state.reduced ? 1.3 : 4.8, u = clamp(t / duration, 0, 1), b = Math.sin(u * Math.PI), center = (lights == null ? void 0 : lights[0]) || { x: 240, y: 390 };
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    if (choice.kind === "release") {
      for (let i = 0; i < 8; i++) {
        const y = center.y - 160 + i * 34, x = center.x - u * (230 + i * 13);
        const g = ctx.createLinearGradient(x, y, x + 125, y - 28);
        g.addColorStop(0, "#edc5ec00");
        g.addColorStop(0.8, "#e8ccf188");
        g.addColorStop(1, "#f8e5f0");
        ctx.globalAlpha = b * 0.65;
        ctx.strokeStyle = g;
        ctx.lineWidth = 1 + i % 3;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + 70, y - 20, x + 125, y - 28);
        ctx.stroke();
      }
    } else {
      ctx.translate(center.x, center.y);
      for (let i = 0; i < 12; i++) {
        ctx.save();
        ctx.rotate(i * Math.PI / 6 + u * 0.2);
        ctx.globalAlpha = b * 0.24;
        ctx.fillStyle = i % 2 ? "#b6caee" : "#e7b9e4";
        ctx.beginPath();
        ctx.ellipse(0, -65 * u, 18 * u, 75 * u, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.translate(-center.x, -center.y);
    }
    for (let i = 0; i < 80; i++) {
      const a = i * 2.4, r = (25 + i * 17 % 180) * u, x = center.x + Math.cos(a) * r, y = center.y + Math.sin(a) * r * 0.75;
      ctx.globalAlpha = b * (0.35 + i % 4 * 0.12);
      ctx.fillStyle = ["#f0d8eb", "#bfd5f0", "#d6b7ee"][i % 3];
      ctx.beginPath();
      ctx.moveTo(x - 2, y);
      ctx.lineTo(x, y - 5);
      ctx.lineTo(x + 2, y);
      ctx.lineTo(x, y + 3);
      ctx.fill();
    }
    const halo = ctx.createRadialGradient(center.x, center.y, 2, center.x, center.y, 180 * u + 1);
    halo.addColorStop(0, "#ecd0f044");
    halo.addColorStop(1, "#b9bdec00");
    ctx.globalAlpha = b;
    ctx.fillStyle = halo;
    ctx.fillRect(0, 130, 480, 570);
    ctx.restore();
  };
})();
