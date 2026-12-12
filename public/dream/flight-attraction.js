(function() {
  "use strict";
  const C = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), TAU = Math.PI * 2;
  window.createDreamFlightAttraction = function({ state, getData, ctx, project, polygon, star, sfx, onCollect }) {
    const colors = ["#bbdeee", "#dec7ed", "#efcedf"];
    let clock = 0, lastDraw = -9, lastChime = -9, arrivals = [], captures = 0, received = 0;
    const enabled = () => {
      var _a, _b;
      return !!getData().endless && !!((_b = (_a = state.endlessRun) == null ? void 0 : _a.relics) == null ? void 0 : _b.items.includes("mirror-release"));
    };
    const radius = () => enabled() ? Math.min(148, 92 + (state.endlessRun.powers.magnet || 0) * 14) : 31;
    function reach(f) {
      var _a, _b;
      const d = getData();
      if (Math.hypot(d.player.x - f.x, d.player.y - f.y) <= radius()) return true;
      if (!d.endless) return false;
      if (enabled() && d.rhythmPull && f.rhythmPulled && Math.hypot(d.player.x - f.x, d.player.y - f.y) < 220) return true;
      if (((_b = (_a = state.endlessRun) == null ? void 0 : _a.relics) == null ? void 0 : _b.items.includes("lantern-release")) && (d.windAssist > 0 || d.tailwind > 0) && (d.windTrail || []).some((e) => e.age < 0.4 && Math.hypot(e.x - f.x, e.y - f.y) < 24)) return true;
      return (d.relicEchoes || []).some((e) => Math.hypot(e.x - f.x, e.z - f.y) < 48);
    }
    function reset() {
      clock = 0;
      lastDraw = lastChime = -9;
      arrivals = [];
      captures = received = 0;
    }
    function position(f, u) {
      const d = getData(), a = d.player, c = f.capture, v = C(u), e = v * v * (3 - 2 * v), bend = state.reduced ? 0 : Math.sin(Math.PI * v) * (f.id % 2 ? 1 : -1) * 22;
      const dx = a.x - c.x, dy = a.y - c.y, len = Math.max(1, Math.hypot(dx, dy));
      if (c.helperId) return { x: (1 - e) * (1 - e) * c.x + 2 * (1 - e) * e * c.hx + e * e * a.x, y: (1 - e) * (1 - e) * c.y + 2 * (1 - e) * e * c.hy + e * e * a.y };
      return { x: c.x + dx * e - dy / len * bend, y: c.y + dy * e + dx / len * bend };
    }
    function update(dt) {
      var _a;
      const d = getData();
      clock += dt;
      arrivals.forEach((a) => a.age += dt);
      arrivals = arrivals.filter((a) => a.age < 0.62);
      if (d.phase !== "collecting" || d.solved || d.choice || ((_a = state.endlessRun) == null ? void 0 : _a.finished)) return;
      for (const f of d.fragments) {
        if (f.collected) continue;
        if (!f.capture && reach(f)) {
          const distance = Math.hypot(d.player.x - f.x, d.player.y - f.y), helper = distance > radius() ? (d.relicEchoes || []).find((e) => Math.hypot(e.x - f.x, e.z - f.y) < 48) : null;
          f.capture = { x: f.x, y: f.y, helperId: helper == null ? void 0 : helper.id, hx: helper == null ? void 0 : helper.x, hy: helper == null ? void 0 : helper.z, age: 0, duration: state.reduced ? 0.18 : 0.32 + distance * 18e-4 };
          captures++;
          if (clock - lastDraw > 0.75) {
            lastDraw = clock;
            sfx("flight_pickup_draw", 0.16);
          }
        }
        if (!f.capture) continue;
        f.capture.age += dt;
        if (f.capture.age >= f.capture.duration) {
          f.collected = true;
          received++;
          if (f.capture.helperId) d.helperCollected = (d.helperCollected || 0) + 1;
          arrivals.push({ x: d.player.x, y: d.player.y, age: 0, color: colors[f.id % 3] });
          arrivals = arrivals.slice(-6);
          if (clock - lastChime > 0.15) {
            lastChime = clock;
            sfx(f.capture.helperId ? "flight_helper_receive" : "flight_pickup_" + (f.id % 3 + 1), d.endless ? 0.38 : 0.3);
          }
          onCollect(f);
        }
      }
    }
    function draw() {
      const d = getData();
      if (d.phase !== "collecting" || d.solved || d.choice) return;
      const a = project(d.player.x, d.player.y), r = radius() * (d.viewZoom || 1), t = state.reduced ? 0 : clock;
      ctx.save();
      ctx.globalAlpha = 0.88 + Math.sin(t * 1.5) * 0.12;
      const glow = ctx.createRadialGradient(a.x, a.y, r * 0.64, a.x, a.y, r);
      glow.addColorStop(0, "#b9ddee00");
      glow.addColorStop(0.83, "#d4c5ed07");
      glow.addColorStop(1, "#b9ddee00");
      ctx.fillStyle = glow;
      ctx.fillRect(a.x - r, a.y - r, r * 2, r * 2);
      if (enabled()) {
        ctx.lineWidth = 0.8;
        ctx.strokeStyle = "#c7dce337";
        ctx.beginPath();
        ctx.arc(a.x, a.y, r, 0, TAU);
        ctx.stroke();
        for (let i = 0; i < 3; i++) {
          const angle = i * TAU / 3 + t * 0.16, x = a.x + Math.cos(angle) * r, y = a.y + Math.sin(angle) * r, light = ctx.createLinearGradient(x - 20, y - 15, x + 20, y + 15);
          light.addColorStop(0, colors[i] + "22");
          light.addColorStop(0.5, colors[i] + (captures > received ? "aa" : "77"));
          light.addColorStop(1, colors[(i + 1) % 3] + "22");
          ctx.strokeStyle = light;
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.arc(a.x, a.y, r, angle, angle + 0.44);
          ctx.stroke();
          polygon([[x, y - 2.8], [x + 2, y], [x, y + 2.8], [x - 2, y]], colors[i] + "88");
        }
      }
      for (const f of d.fragments) {
        if (f.collected || !f.capture) continue;
        const u = C(f.capture.age / f.capture.duration), q = position(f, u), p = project(q.x, q.y), color = colors[f.id % 3];
        if (!state.reduced) {
          for (let j = 1; j <= 5; j++) {
            const b = position(f, Math.max(0, u - j * 0.045)), v = project(b.x, b.y);
            ctx.globalAlpha = (1 - j / 6) * 0.48;
            star(v.x, v.y, 2.2 - j * 0.25, 0.7);
          }
          ctx.globalAlpha = 0.28 * (1 - u);
          ctx.strokeStyle = color;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.quadraticCurveTo((p.x + a.x) / 2 + 12, (p.y + a.y) / 2 - 12, a.x, a.y);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((f.id % 2 ? 1 : -1) * u * 0.8);
        ctx.scale((1 - u * 0.72) * (d.viewZoom || 1), (1 - u * 0.72) * (d.viewZoom || 1));
        polygon([[-10, -13], [12, -8], [7, 15], [-13, 7]], color + "99", "#f6e8f3");
        polygon([[-10, -13], [12, -8], [-3, 4]], "#fff0f5b0");
        star(0, 0, 4, 0.8);
        ctx.restore();
      }
      for (const e of arrivals) {
        const p = project(e.x, e.y), u = e.age / 0.62;
        ctx.globalAlpha = (1 - u) * 0.65;
        ctx.strokeStyle = e.color;
        ctx.lineWidth = 1;
        const size = state.reduced ? 12 : 5 + Math.sin(u * Math.PI / 2) * 27;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y - size);
        ctx.quadraticCurveTo(p.x + size * 0.2, p.y - size * 0.2, p.x + size, p.y);
        ctx.quadraticCurveTo(p.x + size * 0.2, p.y + size * 0.2, p.x, p.y + size);
        ctx.quadraticCurveTo(p.x - size * 0.2, p.y + size * 0.2, p.x - size, p.y);
        ctx.quadraticCurveTo(p.x - size * 0.2, p.y - size * 0.2, p.x, p.y - size);
        ctx.stroke();
        if (!state.reduced) for (let j = 0; j < 4; j++) {
          const angle = j * TAU / 4 + u * 0.4;
          star(p.x + Math.cos(angle) * size, p.y + Math.sin(angle) * size, 1.8 * (1 - u), 0.6);
        }
      }
      ctx.restore();
    }
    return { reset, update, draw, describe: () => ({ enabled: enabled(), helperCollected: getData().helperCollected || 0, radius: radius(), captures, received, inFlight: getData().fragments.filter((f) => !f.collected && f.capture).length, arrivalEffects: arrivals.length, maxArrivalEffects: 6 }) };
  };
})();
