(function() {
  "use strict";
  const point = (a, b, c, d, t) => {
    const q = 1 - t;
    return q * q * q * a + 3 * q * q * t * b + 3 * q * t * t * c + t * t * t * d;
  };
  window.drawDreamUpdraft = function(ctx, pose, time, strength, reduced) {
    if (strength <= 0) return;
    ctx.save();
    ctx.translate(pose.x, pose.y);
    ctx.scale(1.45, 1.25);
    ctx.translate(-pose.x, -pose.y);
    ctx.globalCompositeOperation = "screen";
    const count = reduced ? 5 : 13;
    for (let i = 0; i < count; i++) {
      const side = i % 2 ? 1 : -1, lane = Math.floor(i / 2), sx = pose.x + side * (58 + lane * 13), sy = pose.y + 185 + lane * 12, ex = pose.x + side * (48 + lane * 9), ey = pose.y - 45 - lane * 7;
      const at = (u) => ({ x: point(sx, sx + side * 21, pose.x + side * (13 + lane * 10), ex, u), y: point(sy, pose.y + 138, pose.y + 60, ey, u) }), head = reduced ? 0.72 : (time * 0.36 + i * 0.137) % 1;
      for (let j = 0; j < 17; j++) {
        const a = head - 0.38 + j * 0.38 / 17, b = a + 0.38 / 17;
        if (a < 0 || b > 1) continue;
        const p = at(a), q = at(b), edge = Math.sin(Math.PI * (j + 0.5) / 17), fade = Math.sin(Math.PI * (a + b) / 2);
        ctx.globalAlpha = strength * edge * fade * (i % 3 === 0 ? 0.52 : 0.34);
        ctx.strokeStyle = i % 3 ? "#ccdcf2" : "#ecd7ed";
        ctx.lineWidth = (0.35 + edge * 2.1) * (1 - lane * 0.09);
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(q.x, q.y);
        ctx.stroke();
      }
      if (!reduced) {
        const a = at(head);
        ctx.globalAlpha = Math.sin(head * Math.PI) * strength * 0.26;
        ctx.fillStyle = "#e9d9ef";
        ctx.beginPath();
        ctx.ellipse(a.x, a.y, 0.7, 2.1, -side * 0.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  };
})();
