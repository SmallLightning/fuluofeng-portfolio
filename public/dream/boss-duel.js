(function() {
  "use strict";
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ease = (x) => {
    x = clamp(x);
    return x * x * (3 - 2 * x);
  };
  const colors = ["#bee5ff", "#eebee4", "#c4b4f4", "#f0ddf4"];
  window.createMirrorDuel = function(k) {
    const { ctx, state, getData, project, polygon, star, images, hurt, sfx, say, ghost } = k;
    let serial = 0;
    const pact = window.createBossPactEchoes(k);
    const grand = window.createGrandDreams(k), vfx = k.vfx, arts = window.createDreamMirrorArts(k);
    function reset() {
      pact.reset();
      const d = getData();
      d.duel = { cooldown: 0.8, index: 0, action: null, low: false, started: 0, finished: 0, interrupted: 0, contacts: 0, grandUsed: [], fx: [], fxEmitted: 0 };
      d.duelFreeze = 0;
      d.boss.h = 0;
      d.boss.stun = 0;
      d.boss.guard = false;
      d.target = null;
    }
    function emit(kind, x, h = 28, power = 1, dir = 1) {
      const d = getData();
      if (!d.duel) return;
      d.duel.fx.push({ kind, x, h, dir, power, age: 0, life: kind === "parry" ? 1.05 : kind === "ultimate" ? 1.3 : kind === "line" ? 0.65 : 0.5 });
      if (d.duel.fx.length > 35) d.duel.fx.shift();
      d.duel.fxEmitted++;
      if (!state.reduced) d.duelFreeze = Math.max(d.duelFreeze || 0, kind === "parry" ? 0.09 : kind === "heavy" ? 0.045 : kind === "ultimate" ? 0.075 : kind === "hit" ? 0.025 : 0);
    }
    function feedback(dt) {
      const d = getData();
      if (!d.duel) return;
      for (const f of d.duel.fx) f.age += dt;
      d.duel.fx = d.duel.fx.filter((f) => f.age < f.life);
    }
    function begin() {
      var _a;
      const d = getData(), u = d.duel, p = d.player, b = d.boss, seq = d.endless ? ["reversal", "refraction", "afterimage", "cross", "eclipse", "pursuit", "shatterfield", "riposte", "mirrors", "dive", "cathedral", "fold", "moonfall"] : ["cross", "iaido", "reversal", "crescent", "mirrors", "refraction", "pursuit", "dive", "riposte", "guard", "rising", "cross", "storm"];
      let kind = seq[u.index++ % seq.length];
      u.low = b.hp / b.maxHP < 0.55;
      const special = ["cathedral", "fold", "moonfall"].find((name, i) => b.hp / b.maxHP <= [0.82, 0.56, 0.3][i] && !u.grandUsed.includes(name));
      if (special && u.started >= 2) {
        u.index--;
        kind = special;
        u.grandUsed.push(kind);
        say({ cathedral: "花窗审判 · 沿蓝色镜隙移动", fold: "折界横断 · 跃起，落地，再跃起", moonfall: "镜海蚀月 · 靠近蓝色月心" }[kind]);
      } else if (u.low && !u.stormUsed && u.started >= 4) {
        if (kind !== "storm") u.index--;
        kind = "storm";
        u.stormUsed = true;
        say("无相暴走 · 让开镜隙剑雨");
      }
      if (kind === "storm" && !u.low) kind = "crescent";
      if (Math.abs(p.x - b.x) > 170 && kind === "cross") kind = "iaido";
      const dir = p.x > b.x ? 1 : -1, wind = (u.started === 0 ? 0.9 : u.low ? 0.52 : 0.67) + d.legacy.windowBonus * 0.5;
      const a = { id: ++serial, kind, time: 0, wind, duration: kind === "storm" ? 1.5 : kind === "iaido" ? 0.85 : kind === "dive" ? 1 : kind === "mirrors" ? 1.05 : 0.85, from: b.x, to: clamp(p.x + dir * 36, -155, 155), tx: p.x, dir, hits: [], cancelled: false };
      if (kind === "dive") a.to = clamp(a.tx, -155, 155);
      if (kind === "pursuit") {
        a.to = clamp(p.x + dir * 95, -155, 155);
        a.duration = 1.05;
        a.wind = Math.max(0.8, a.wind);
      }
      if (kind === "riposte") a.duration = 1.05;
      if (kind === "rising") {
        a.duration = 1.1;
        a.wind = Math.max(0.8, a.wind);
      }
      if (["cathedral", "fold", "moonfall"].includes(kind)) grand.configure(a);
      if (["eclipse", "afterimage", "shatterfield"].includes(kind)) {
        a.global = true;
        a.wind = 1.15;
        a.duration = kind === "eclipse" ? 1.9 : 1.5;
        a.safeCenter = p.x < 0 ? -110 : 110;
      }
      arts.configure(a);
      if (d.endless) a.wind = Math.max(a.global ? 0.9 : 0.46, a.wind * 0.92 / (1 + 0.12 * (((_a = state.endlessRun.bossPacts) == null ? void 0 : _a.haste) || 0)));
      b.h = 0;
      u.action = a;
      u.started++;
      d.hazards = [a];
      d.attackHistory.push(kind);
      if (d.attackHistory.length > 35) d.attackHistory.shift();
      b.pose = 1;
      b.guard = kind === "guard";
      sfx({ eclipse: "boss_endless_eclipse_prepare", afterimage: "boss_endless_afterimage_prepare", shatterfield: "boss_endless_shatterfield_prepare" }[kind] || "boss_" + kind + "_prepare", 0.36);
    }
    function contact(a, id, condition, amount) {
      if (!condition || a.hits.includes(id)) return;
      a.hits.push(id);
      getData().duel.contacts++;
      hurt(amount);
    }
    function update(dt) {
      var _a;
      const d = getData(), u = d.duel, p = d.player, b = d.boss;
      if (!u || d.phase !== "enraged") return;
      pact.update(dt);
      u.low = b.hp / b.maxHP < 0.55;
      let a = u.action;
      if (!a) {
        u.cooldown -= dt;
        b.pose = 0;
        if (b.stun <= 0) {
          const distance = p.x - b.x;
          if (Math.abs(distance) > 100) b.x = clamp(b.x + Math.sign(distance) * 62 * dt, -155, 155);
          if (u.cooldown <= 0) begin();
        }
        return;
      }
      a.time += dt;
      const t = a.time - a.wind;
      if (!a.cancelled && !a.global && b.stun > 0.3) {
        a.cancelled = true;
        u.interrupted++;
        b.guard = false;
        b.h = 0;
        emit("break", b.x, 40, 1.2);
      }
      if (a.cancelled) {
        u.action = null;
        d.hazards = [];
        u.cooldown = 0.5;
        return;
      }
      if (a.global && !["eclipse", "afterimage", "shatterfield"].includes(a.kind)) grand.update(a, t, contact);
      if (d.endless) extraUpdate(a, t, contact);
      arts.update(a, t, contact);
      if (t < 0) {
        if (a.kind === "dive") b.h = 65 * ease(a.time / a.wind);
        b.pose = 1;
        if (a.kind === "guard") b.pose = 0;
        return;
      }
      b.pose = 2;
      if (!a.released) {
        a.released = true;
        if (a.global) {
          d.trauma = Math.max(d.trauma, 0.48);
          sfx({ eclipse: "boss_endless_eclipse_release", afterimage: "boss_endless_afterimage_release", shatterfield: "boss_endless_shatterfield_release" }[a.kind] || "boss_" + a.kind + "_release", 0.52);
        }
      }
      if (!a.global) {
        const beats = { reversal: [0, 1], refraction: [0, 0.4, 0.8], cross: [0, 0.32], iaido: [0, 0.46], crescent: [0, 0.24], mirrors: [0, 0.24, 0.48], dive: [0.25], guard: [0.18], storm: [0, 0.22, 0.44, 0.66, 0.88], riposte: [0, 0.31, 0.62], pursuit: [0, 0.48], rising: [0, 0.4] }[a.kind] || [0];
        a.audioBeats = a.audioBeats || [];
        for (let j = 0; j < beats.length; j++) if (t >= beats[j] && !a.audioBeats.includes(j)) {
          a.audioBeats.push(j);
          sfx(a.kind === "reversal" && j === 1 ? "boss_reversal_return" : "boss_" + a.kind, 0.4);
        }
      }
      if (a.kind === "riposte") {
        for (let j = 0; j < 3; j++) {
          const s = t - j * 0.31;
          if (s >= 0 && s < 0.14) contact(a, j, Math.abs(p.x - b.x) < 95 + j * 12 && p.h < (j === 1 ? 78 : 42), 9 + j);
        }
        if (t < 0.22) b.x = clamp(a.from + a.dir * 25 * ease(t / 0.22), -155, 155);
      }
      if (a.kind === "pursuit") {
        if (t < 0.24) b.x = a.from + (a.to - a.from) * ease(t / 0.24);
        if (t >= 0.24 && !a.turned) {
          a.turned = true;
          a.dir = p.x >= b.x ? 1 : -1;
        }
        if (t > 0.48 && t < 0.65) contact(a, 0, Math.abs(p.x - b.x) < 115 && p.h < 60, 13);
      }
      if (a.kind === "rising") {
        b.h = t < 0.3 ? 65 * ease(t / 0.3) : 65 * (1 - ease((t - 0.52) / 0.28));
        if (t > 0.1 && t < 0.25) contact(a, 0, Math.abs(p.x - b.x) < 78 && p.h < 55, 10);
        if (t > 0.4 && t < 0.57) contact(a, 1, Math.abs(p.x - b.x) < 108 && p.h > 30 && p.h < 135, 11);
      }
      if (a.kind === "cross") {
        for (let j = 0; j < 2; j++) {
          const s = t - j * 0.32;
          if (s >= 0 && s < 0.13) contact(a, j, Math.abs(p.x - b.x) < 105 && p.h < (j === 0 ? 38 : 65), j === 0 ? 10 : 11);
        }
        if (t > 0.62) b.pose = 0;
      }
      if (a.kind === "iaido") {
        if (t < 0.28) b.x = a.from + (a.to - a.from) * ease(t / 0.28);
        if (t < 0.31) contact(a, 0, Math.abs(p.x - b.x) < 46 && p.h < 42, 12);
        if (t > 0.46 && t < 0.62) contact(a, 1, Math.abs(p.x - b.x) < 98 && p.h < 53, 10);
      }
      if (a.kind === "crescent") {
        const x = a.from + a.dir * (t * 530), xx = a.from + a.dir * ((t - 0.24) * 530);
        contact(a, 0, Math.abs(p.x - x) < 29 && p.h < 32, 10);
        if (t > 0.24) contact(a, 1, Math.abs(p.x - xx) < 27 && p.h > 28 && p.h < 105, 9);
      }
      if (a.kind === "mirrors") {
        for (let j = 0; j < 3; j++) {
          const s = t - j * 0.24, x = clamp(a.tx + (j - 1) * 76, -200, 200);
          if (s >= 0 && s < 0.16) contact(a, j, Math.abs(p.x - x) < 25 && p.h < 110, 10);
        }
      }
      if (a.kind === "dive") {
        b.h = 65 * (1 - ease(t / 0.25));
        if (t < 0.25) b.x = a.from + (a.to - a.from) * ease(t / 0.25);
        if (t > 0.25 && t < 0.4) contact(a, 0, Math.abs(p.x - b.x) < 58 && p.h < 120, 12);
        const r = (t - 0.3) * 330;
        if (r > 0) contact(a, 1, Math.abs(Math.abs(p.x - b.x) - r) < 28 && p.h < 29, 10);
      }
      if (a.kind === "guard") {
        if (!b.guard && !a.countered) {
          a.cancelled = true;
          u.interrupted++;
          emit("break", b.x, 35, 1.4);
          u.action = null;
          d.hazards = [];
          u.cooldown = 0.65;
          return;
        }
        if (t > 0.18) {
          a.countered = true;
          b.guard = false;
          contact(a, 0, Math.abs(p.x - b.x) < 125 && p.h < 55, 12);
        }
      }
      if (a.kind === "storm") {
        for (let j = 0; j < 5; j++) {
          const s = t - j * 0.22, x = clamp(a.tx + (j % 2 ? -1 : 1) * (j * 33), -195, 195);
          if (s >= 0 && s < 0.13) contact(a, j, Math.abs(p.x - x) < 29 && p.h < 90, 9);
        }
      }
      if (t > a.duration) {
        u.finished++;
        u.action = null;
        d.hazards = [];
        b.guard = false;
        b.h = 0;
        b.pose = 0;
        u.cooldown = d.endless ? a.global ? 0.65 : Math.max(0.1, 0.23 / (1 + (((_a = state.endlessRun.bossPacts) == null ? void 0 : _a.haste) || 0) * 0.4)) : a.global ? 1.05 : u.low ? 0.32 : 0.48;
      }
    }
    function extraUpdate(a, t, hit) {
      const d = getData(), p = d.player, b = d.boss;
      if (a.kind === "eclipse") for (let j = 0; j < 3; j++) {
        const u = t - j * 0.52;
        if (u >= 0) {
          const radius = u * 315;
          hit(a, j, Math.abs(Math.abs(p.x - a.from) - radius) < 30 && p.h < 34, 16);
        }
      }
      if (a.kind === "afterimage") {
        for (let j = 0; j < 3; j++) {
          const u = t - j * 0.42;
          if (u >= 0 && u < 0.16) {
            const x = (j % 2 ? 1 : -1) * (155 - u * 1200);
            hit(a, j, Math.abs(p.x - x) < 72 && p.h < (j === 1 ? 95 : 46), 17);
          }
        }
        if (t > 0.9) b.x = clamp(p.x + (p.x > 0 ? -70 : 70), -155, 155);
      }
      if (a.kind === "shatterfield") for (let j = 0; j < 3; j++) {
        const u = t - j * 0.42;
        if (u >= 0 && u < 0.18) hit(a, j, Math.abs(p.x - a.safeCenter) > 48, 18);
      }
    }
    function extraDraw(a) {
      pact.draw();
      if (!a || !["eclipse", "afterimage", "shatterfield"].includes(a.kind)) return;
      const d = getData(), t = a.time - a.wind, ground = project(0).y, pre = t < 0, u = clamp(a.time / a.wind);
      ctx.save();
      if (a.kind === "eclipse") {
        const q = project(a.from);
        if (pre) {
          ctx.strokeStyle = "#ff4e62";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(q.x, ground, 25 + u * 90, 9 + u * 30, 0, 0, Math.PI * 2);
          ctx.stroke();
        } else for (let j = 0; j < 3; j++) {
          const age = t - j * 0.52;
          if (age < 0) continue;
          const r = age * 315 * 0.86;
          ctx.strokeStyle = ["#dc8ba8", "#c5b3ed", "#b9d9eb"][j];
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.ellipse(q.x, ground, r, Math.max(1, r * 0.18), 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      if (a.kind === "afterimage") {
        for (let j = 0; j < 3; j++) {
          const age = t - j * 0.42, x = (j % 2 ? 1 : -1) * (155 - Math.max(0, age) * 1200), q = project(clamp(x, -220, 220));
          if (pre) {
            ctx.strokeStyle = "#ff4e62";
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(35, ground - (j === 1 ? 65 : 24));
            ctx.lineTo(445, ground - (j === 1 ? 65 : 24));
            ctx.stroke();
          } else if (age >= 0 && age < 0.35) {
            ctx.globalAlpha = 1 - age / 0.35;
            ghost(q.x, ground);
            ctx.strokeStyle = "#ead6ef";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(q.x - 70, ground - 24);
            ctx.lineTo(q.x + 70, ground - 44);
            ctx.stroke();
          }
        }
      }
      if (a.kind === "shatterfield") {
        const safe = project(a.safeCenter).x;
        ctx.fillStyle = "#b8e3ed28";
        ctx.fillRect(safe - 41, 220, 82, ground - 200);
        ctx.strokeStyle = "#b9e7ed";
        ctx.strokeRect(safe - 41, 220, 82, ground - 200);
        for (let i = 0; i < 9; i++) {
          const x = 24 + i * 54;
          if (Math.abs(x - safe) < 50) continue;
          const age = t - i % 3 * 0.42;
          if (pre) {
            ctx.strokeStyle = "#ff4e62";
            ctx.setLineDash([5, 6]);
            ctx.beginPath();
            ctx.moveTo(x, 220);
            ctx.lineTo(x, ground);
            ctx.stroke();
            ctx.setLineDash([]);
          } else if (age > 0 && age < 0.5) {
            const y = 220 + clamp(age / 0.15) * (ground - 220);
            polygon([[x - 9, y - 80], [x + 10, y - 84], [x + 3, y], [x - 4, y + 6]], "#bcb5e6c0", "#f0d9e8");
          }
        }
      }
      ctx.restore();
    }
    function arc(x, y, r, start, end, color, width = 2) {
      if (width >= 3 && r > 10) {
        const g = ctx.createLinearGradient(x - r, y - r * 0.5, x + r, y + r * 0.5);
        g.addColorStop(0, "#9cbbed25");
        g.addColorStop(0.4, "#e5a9dba0");
        g.addColorStop(0.64, "#acd9ee88");
        g.addColorStop(1, "#cab7f000");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(x, y, r + width, r * 0.48 + width, -0.14, start, end);
        ctx.ellipse(x, y, Math.max(1, r - width * 2), Math.max(1, r * 0.48 - width * 2), -0.14, end, start, true);
        ctx.closePath();
        ctx.fill();
      }
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.ellipse(x, y, r, r * 0.48, -0.14, start, end);
      ctx.stroke();
    }
    function draw() {
      const d = getData(), u = d.duel;
      if (!u) return;
      const a = u.action, q = project(d.boss.x, 0), t = a ? a.time - a.wind : 0;
      ctx.save();
      extraDraw(a);
      arts.draw(a, "front");
      vfx.action(a, "front");
      ctx.globalCompositeOperation = "screen";
      ctx.globalAlpha = 1;
      for (const f of u.fx) {
        const p = project(f.x, 0, f.h), v = clamp(f.age / f.life), fade = 1 - v, appear = f.kind === "ultimate" ? ease(clamp(f.age / 0.075)) : 1;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.scale(f.dir, 1);
        ctx.globalAlpha = fade * appear;
        if (["parry", "heavy", "ultimate"].includes(f.kind)) {
          ctx.save();
          ctx.globalCompositeOperation = "screen";
          for (let j = 0; j < (state.reduced ? 1 : 4); j++) {
            const a2 = f.age - j * 0.075;
            if (a2 < 0) continue;
            const u2 = clamp(a2 / 0.85), r = 8 + (1 - Math.pow(1 - u2, 3)) * (f.kind === "ultimate" ? 120 : 80);
            ctx.globalAlpha = (1 - u2) * 0.7 * appear;
            ctx.lineWidth = (j ? 1 : 2) * (1 - u2) + 0.3;
            ctx.strokeStyle = colors[j % 4];
            ctx.beginPath();
            ctx.ellipse(0, 20, r, r * 0.3, -0.12, 0, Math.PI * 2);
            ctx.stroke();
          }
          ctx.restore();
        }
        if (f.kind === "line" || f.kind === "ultimate") {
          const len = f.kind === "ultimate" ? 210 * ease(clamp(f.age / 0.15)) : 135;
          ctx.lineWidth = (f.kind === "ultimate" ? 6 : 3) * fade;
          const g = ctx.createLinearGradient(-30, 0, len, 0);
          g.addColorStop(0, "#c0dbff00");
          g.addColorStop(0.4, "#fff0ff");
          g.addColorStop(0.7, "#d9b9f5");
          g.addColorStop(1, "#afe0ff00");
          ctx.strokeStyle = g;
          ctx.beginPath();
          ctx.moveTo(-30, 4);
          ctx.lineTo(len, -5);
          ctx.stroke();
          for (let i = 0; i < 5; i++) {
            const x = i * len / 5 - 10, w = (7 + i % 2 * 6) * Math.sin(v * Math.PI);
            polygon([[x, -w * 2], [x + w, 0], [x, w * 2], [x - w, 0]], colors[i % 4] + "44", colors[i % 4]);
          }
        }
        for (let i = 0; i < (state.reduced ? 6 : 15); i++) {
          const a2 = i * 2.4, r = (8 + v * (f.kind === "heavy" || f.kind === "ultimate" ? 105 : 67)) * f.power, x = Math.cos(a2) * r, y = Math.sin(a2) * r * 0.65, s = (1 - v) * (i % 3 + 2);
          polygon([[x - s, y], [x + s, y - s], [x + s * 0.4, y + s * 2]], colors[i % 4] + "a0", colors[i % 4]);
        }
        if (["heavy", "parry", "break", "ultimate"].includes(f.kind)) {
          const span = (f.kind === "ultimate" ? 150 : 80) * Math.sin(Math.min(1, v * 1.6) * Math.PI * 0.8) * f.power;
          ctx.save();
          ctx.globalCompositeOperation = "source-over";
          for (let i = 0; i < 8; i++) {
            const a2 = i * Math.PI / 4 + v * 0.3, aa = a2 + 0.23, r = span;
            polygon([[Math.cos(a2) * r * 0.2, Math.sin(a2) * r * 0.14], [Math.cos(a2) * r, Math.sin(a2) * r * 0.7], [Math.cos(aa) * r * 0.7, Math.sin(aa) * r * 0.5]], ["#b8d5ef65", "#d4a5d565", "#b9ace36b", "#eed2e755"][i % 4], colors[i % 4] + "77");
          }
          ctx.restore();
          for (let j = 0; j < 3; j++) {
            const r = (20 + v * 65 - j * 9) * f.power;
            if (r > 0) {
              ctx.save();
              ctx.rotate(v * 0.25 + j * 0.2);
              polygon([[0, -r], [r * 0.8, 0], [0, r], [-r * 0.8, 0]], null, colors[j]);
              ctx.restore();
            }
          }
        } else arc(0, 0, 12 + v * 42, 0, Math.PI * 2, "#e4d6f0", fade * 2);
        ctx.restore();
      }
      ctx.restore();
    }
    return { reset, update, draw, emit, feedback, drawArena() {
      var _a;
      const d = getData(), a = (_a = d.duel) == null ? void 0 : _a.action;
      if (a && d.phase === "enraged") {
        grand.draw(a, a.time - a.wind);
        arts.draw(a, "back");
        vfx.action(a, "back");
      }
    } };
  };
})();
