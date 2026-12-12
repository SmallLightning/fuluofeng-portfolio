(function() {
  "use strict";
  window.createEndlessLucid = function({ state, getData, ctx, project, polygon, star, active, damage, particles, punch, sfx }) {
    const marks = window.createDreamCombatFeedback({ ctx, state, project, sfx });
    let orbitClock = 0, frostClock = 0, chainClock = 0, fx = [], lastKill = -10, combo = 0;
    function reset() {
      marks.reset();
      orbitClock = frostClock = chainClock = 0;
      fx = [];
      lastKill = -10;
      combo = 0;
    }
    function onKill(e) {
      const d = getData();
      combo = d.visualTime - lastKill < 1.5 ? combo + 1 : 1;
      lastKill = d.visualTime;
      d.combo = combo;
      if (d.endless) {
        marks.combo(combo, "连碎");
        state.endlessRun.score += 100 + Math.min(10, combo) * 10;
      }
      d.maxCombo = Math.max(d.maxCombo || 0, combo);
      fx.push({ kind: "break", x: e.x, z: e.z, age: 0, combo });
      if (fx.length > 45) fx.shift();
      if (combo === 3 || combo === 7 || combo === 12) {
        punch(0.22, 0.035);
        if (!d.endless) sfx("finale_ward_break", 0.26);
      }
      if (d.endless && state.endlessRun.powers.chain && chainClock <= 0) {
        chainClock = 0.18;
        const targets = active().filter((o) => o !== e).sort((a, b) => Math.hypot(a.x - e.x, a.z - e.z) - Math.hypot(b.x - e.x, b.z - e.z)).slice(0, 2 + state.endlessRun.powers.chain);
        let from = e;
        for (const o of targets) {
          fx.push({ kind: "chain", x: from.x, z: from.z, tx: o.x, tz: o.z, age: 0 });
          damage(o, 1 + state.endlessRun.powers.chain, "chain");
          from = o;
        }
        if (targets.length) sfx("endless_chain", 0.28);
      }
    }
    function update(dt) {
      marks.update(dt);
      const d = getData();
      fx.forEach((f) => f.age += dt);
      fx = fx.filter((f) => f.age < (f.kind === "frost" ? 1.2 : 0.65)).slice(-45);
      chainClock = Math.max(0, chainClock - dt);
      if (!d.endless || d.phase !== "battle") return;
      const p = state.endlessRun.powers;
      orbitClock += dt;
      frostClock += dt;
      if (orbitClock >= 0.26) {
        orbitClock = 0;
        let contacts = 0;
        const n = Math.min(8, 2 + (p.orbit || 0)), a = d.visualTime * (1.4 + (p.orbit || 0) * 0.1);
        const living = active();
        for (let j = 0; j < n; j++) {
          const q = { x: Math.cos(a + j * Math.PI * 2 / n) * 105, z: Math.sin(a + j * Math.PI * 2 / n) * 90 };
          for (const e of living) if (!e.dead && !e.crushing && Math.hypot(e.x - q.x, e.z - q.z) < 38) {
            contacts++;
            damage(e, 0.9 + (p.orbit || 0) * 0.55, "orbit");
            e.stun = Math.max(e.stun, 0.15);
          }
        }
        if (contacts) sfx("endless_orbit_cut", 0.22);
      }
      if (p.frost && frostClock >= Math.max(1.8, 5 - p.frost * 0.35)) {
        frostClock = 0;
        fx.push({ kind: "frost", x: 0, z: 0, age: 0 });
        for (const e of active()) if (Math.hypot(e.x, e.z) < 185) {
          damage(e, 1 + p.frost, "frost");
          e.stun = Math.max(e.stun, 1.2);
        }
        particles(0, 0, 15, "#b8e3ec", 18);
        sfx("endless_frost", 0.34);
        punch(0.18, 0.025);
      }
    }
    function draw() {
      const d = getData();
      ctx.save();
      if (d.endless) {
        const p = state.endlessRun.powers, n = Math.min(8, 2 + (p.orbit || 0)), a = d.visualTime * (1.4 + (p.orbit || 0) * 0.1);
        for (let j = 0; j < n; j++) {
          const ang = a + j * Math.PI * 2 / n, q = project(Math.cos(ang) * 105, Math.sin(ang) * 90, 25);
          ctx.save();
          ctx.translate(q.x, q.y);
          ctx.rotate(ang);
          polygon([[-5, -19], [8, -8], [4, 20], [-7, 7]], "#b7d7ecad", "#e9e4f2");
          ctx.restore();
        }
      }
      for (const f of fx) {
        const q = project(f.x, f.z, 20), fade = 1 - f.age / (f.kind === "frost" ? 1.2 : 0.65);
        ctx.globalAlpha = Math.max(0, fade);
        if (f.kind === "chain") {
          const to = project(f.tx, f.tz, 26);
          ctx.strokeStyle = "#d2d7f3";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(q.x, q.y);
          for (let j = 1; j <= 5; j++) {
            const u = j / 5;
            ctx.lineTo(q.x + (to.x - q.x) * u, q.y + (to.y - q.y) * u + Math.sin(j * 7) * 7);
          }
          ctx.stroke();
        }
        if (f.kind === "frost") {
          const r = 18 + Math.min(1, f.age / 0.55) * 170;
          for (let j = 0; j < 8; j++) {
            const a = j * Math.PI / 4;
            polygon([[240, 440], [240 + Math.cos(a) * r, 440 + Math.sin(a) * r * 0.42], [240 + Math.cos(a + 0.36) * r, 440 + Math.sin(a + 0.36) * r * 0.42]], "#acdce62a", "#b8dfedaa");
          }
        }
        if (f.kind === "break") {
          for (let j = 0; j < (state.reduced ? 4 : 9); j++) {
            const a = j * 2.4, r = 12 + f.age * 65;
            star(q.x + Math.cos(a) * r, q.y + Math.sin(a) * r * 0.6, 2, fade);
          }
          if (f.combo >= 2 && !d.endless) {
            ctx.font = "bold 15px Microsoft YaHei";
            ctx.fillStyle = "#f0deed";
            ctx.textAlign = "center";
            ctx.fillText("连碎 ×" + f.combo, q.x, q.y - 27 - f.age * 20);
          }
        }
      }
      ctx.restore();
      marks.draw();
    }
    return { reset, onKill, update, draw, number: marks.damage, describe: () => ({ feedback: marks.describe(), combo, maxCombo: getData().maxCombo || 0, effects: fx.length }) };
  };
})();
