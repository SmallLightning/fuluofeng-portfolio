(function() {
  "use strict";
  const C = (x) => Math.max(0, Math.min(1, x)), E = (x) => {
    x = C(x);
    return x * x * (3 - 2 * x);
  }, mix = (a, b, t) => a + (b - a) * t, colors = ["#bce1f4", "#d6b6ef", "#efbadb", "#f3e1ec"];
  window.createUltimateDream = function({ ctx, state, app, getData, project, polygon, sfx }) {
    var _a;
    (_a = app.querySelector("#ultimate-frame")) == null ? void 0 : _a.remove();
    const frame = document.createElement("div");
    frame.id = "ultimate-frame";
    frame.hidden = true;
    frame.setAttribute("aria-hidden", "true");
    frame.innerHTML = Array.from({ length: 4 }, () => '<i class="dream-edge-pane"></i>').join("");
    app.append(frame);
    let serial = 0, age = 9, ready = false, owner = null, readyLevel = 0, readyFrom = 0, readyAge = 9, impactAt = null;
    function hide() {
      frame.hidden = true;
      ready = false;
      readyLevel = readyFrom = 0;
      readyAge = 9;
      age = 9;
      impactAt = null;
      frame.style.setProperty("--ready-level", "0");
      app.classList.remove("ultimate-ready");
    }
    function update(dt) {
      const d = getData(), w = d.weapon;
      if (owner !== w) {
        hide();
        owner = w;
        serial = (w == null ? void 0 : w.stats.ultimates) || 0;
      }
      age += dt;
      const full = state.mode === "game" && d.stage === 3 && d.phase === "enraged" && (w == null ? void 0 : w.resonance) >= 100;
      if (!!full !== ready) {
        readyFrom = readyLevel;
        readyAge = 0;
        ready = !!full;
        if (full) sfx("dream_blade_settle", 0.3);
      }
      readyAge += dt;
      readyLevel = mix(readyFrom, ready ? 1 : 0, E(readyAge / (state.reduced ? 0.12 : ready ? 0.52 : 0.34)));
      frame.hidden = readyLevel < 1e-3;
      frame.style.setProperty("--ready-level", String(readyLevel));
      frame.style.setProperty("--ready-unfold", String(0.965 + 0.035 * readyLevel));
      app.classList.toggle("ultimate-ready", !!full);
      if (w && w.stats.ultimates > serial) {
        serial = w.stats.ultimates;
        age = 0;
        impactAt = null;
        w.ultimateTaught = true;
      }
      if (age < 1.85 && (w == null ? void 0 : w.ultimateReleased) && impactAt === null) impactAt = age;
    }
    function draw() {
      var _a2, _b;
      const d = getData();
      if (age > 1.85 || d.stage !== 3 || !d.weapon) return;
      const a = project(d.player.x, 0, d.player.h + 30), b = project(d.weapon.ultimateImpact ? d.weapon.ultimateImpactX : (_a2 = d.weapon.ultimateTargetX) != null ? _a2 : d.boss.x, 0, 35), charge = C(age / 0.6), hitAge = impactAt === null ? null : Math.max(0, age - impactAt);
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const gather = E(age / 0.14) * (1 - E((age - 0.46) / 0.22)) * (hitAge === null ? 1 : 1 - E(hitAge / 0.12));
      const facing = ((_b = d.weapon.attack) == null ? void 0 : _b.face) || Math.sign(b.x - a.x) || 1;
      const tip = { x: a.x + facing * 17 * E(charge), y: a.y - 9 * E(charge) };
      if (gather > 1e-3) {
        for (let i = 0; i < 4; i++) {
          let along = function(p) {
            const r = radius * (1 - E(p)), t = angle + p * 0.85;
            return [tip.x + Math.cos(t) * r, tip.y + Math.sin(t) * r * 0.66];
          };
          const angle = i * Math.PI / 2 + 0.55, radius = state.reduced ? 48 : 96;
          const phase = C((age - i * 0.025) / 0.4);
          ctx.beginPath();
          ctx.moveTo(...along(Math.max(0, phase - 0.34)));
          for (let j = 1; j <= 8; j++) ctx.lineTo(...along(Math.max(0, phase - 0.34 * (1 - j / 8))));
          ctx.strokeStyle = colors[i];
          ctx.lineWidth = 1.8;
          ctx.globalAlpha = gather * 0.8;
          ctx.stroke();
          const [x, y] = along(phase);
          polygon([[x - 3, y], [x, y - 5], [x + 3, y], [x, y + 5]], colors[i]);
        }
      }
      if (age > 0.4 && (hitAge === null || hitAge < 0.12)) {
        const u = E((age - 0.4) / 0.2), x = mix(tip.x, b.x, u), y = mix(tip.y, b.y, u) - Math.sin(Math.PI * u) * 13;
        ctx.globalAlpha = E((age - 0.4) / 0.09) * (hitAge === null ? 1 : 1 - E(hitAge / 0.12)) * 0.85;
        const g = ctx.createLinearGradient(a.x, a.y, b.x + 1, b.y);
        g.addColorStop(0, "#d6b6ef00");
        g.addColorStop(1, "#f2d6ed");
        ctx.strokeStyle = g;
        ctx.lineWidth = 2 + u * 2;
        ctx.beginPath();
        ctx.moveTo(tip.x, tip.y);
        ctx.quadraticCurveTo((tip.x + x) / 2, (tip.y + y) / 2 - 10, x, y);
        ctx.stroke();
        polygon([[x - 3, y], [x, y - 7], [x + 4, y], [x, y + 5]], "#f8e8f3");
      }
      if (hitAge !== null) {
        const open = E(hitAge / 0.15), fade = 1 - E((hitAge - 0.3) / 0.85), enter = E((hitAge + 0.016) / 0.065);
        ctx.globalAlpha = (1 - E(hitAge / 0.18)) * enter;
        const contact = 3 + open * 12;
        polygon([[b.x - contact * 2, b.y], [b.x, b.y - contact], [b.x + contact * 2, b.y], [b.x, b.y + contact]], "#f6eaf5");
        for (let i = 0; i < 4; i++) {
          const t = hitAge - i * 0.025;
          if (t < 0) continue;
          const u = E(t / 0.9), r = 14 + Math.pow(u, 0.55) * 210;
          ctx.globalAlpha = E(t / 0.065) * (1 - E((t - 0.28) / 0.75)) * (1 - i * 0.15);
          ctx.strokeStyle = colors[i];
          ctx.lineWidth = Math.max(0.7, 7 - i * 1.6) * (1 - u * 0.75);
          ctx.beginPath();
          ctx.ellipse(b.x, b.y, r, r * 0.37, -0.4 + i * 0.19, 0, Math.PI * 2);
          ctx.stroke();
        }
        for (let i = 0; i < (state.reduced ? 7 : 25); i++) {
          const t = i * 2.4, rr = 10 + E(hitAge / 0.8) * (100 + i % 5 * 22), x = b.x + Math.cos(t) * rr, y = b.y + Math.sin(t) * rr * 0.65;
          ctx.globalAlpha = E(hitAge / 0.09) * (1 - E((hitAge - 0.25) / 0.8)) * 0.8;
          polygon([[x - 3, y - 8], [x + 6, y - 2], [x, y + 7]], colors[i % 4]);
        }
        const beam = ctx.createLinearGradient(20, b.y - 30, 460, b.y + 30);
        colors.forEach((c, i) => beam.addColorStop(i / 3, c));
        ctx.globalAlpha = enter * fade;
        ctx.strokeStyle = beam;
        ctx.lineWidth = (2 + open * 10) * fade + 0.5;
        ctx.beginPath();
        ctx.moveTo(mix(b.x, 20, open), b.y + 42 * open);
        ctx.lineTo(mix(b.x, 460, open), b.y - 42 * open);
        ctx.stroke();
        ctx.lineWidth = 1;
        ctx.strokeStyle = "#fbf2ff";
        ctx.beginPath();
        ctx.moveTo(mix(b.x, 10, open), b.y + 45 * open);
        ctx.lineTo(mix(b.x, 470, open), b.y - 45 * open);
        ctx.stroke();
      }
      ctx.restore();
    }
    return { update, draw, hide, describe: () => {
      var _a2, _b;
      return { ready, readyLevel, age, active: age <= 1.85, targetX: (_b = ((_a2 = getData().weapon) == null ? void 0 : _a2.ultimateImpact) ? getData().weapon.ultimateImpactX : null) != null ? _b : getData().boss.x, impactAt, impactAge: impactAt === null ? null : age - impactAt, beamOpen: impactAt === null ? 0 : E((age - impactAt) / 0.15), maxLife: 1.85 };
    } };
  };
})();
