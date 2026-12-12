(function() {
  "use strict";
  const C = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n)), colors = { shield: "#a5dfe4", terrain: "#efc3a2", mirror: "#d0acf0", pulse: "#edb0d2", volley: "#abd8f3", orbit: "#9adbd6", chain: "#c0bbf7", frost: "#d4ebf4", blade: "#f4e6ef", reflected: "#b7e3df" };
  window.DREAM_DAMAGE_COLORS = colors;
  window.createDreamCombatFeedback = function({ ctx, state, project, sfx, label = "连碎" }) {
    let numbers = [], clock = 0, total = 0, lastAt = -99, age = 9, burstAge = 9, texture = null, shatters = 0, kind = label, display = 0, comboY = 300, measureAt = -1, pulses = 0;
    const burstLife = () => state.reduced ? 0.55 : 1.65;
    const hud = document.getElementById("play-goal"), app = document.getElementById("app");
    function reset() {
      numbers = [];
      clock = 0;
      total = 0;
      lastAt = -99;
      age = burstAge = 9;
      texture = null;
      shatters = 0;
      display = 0;
      pulses = 0;
    }
    function damage(target, value, skill, text) {
      var _a, _b;
      if (!(value > 0) && !text) return;
      const key = ((_a = target.id) != null ? _a : "boss") + ":" + skill, existing = numbers.find((n) => n.key === key && clock - n.at < 0.13 && !text);
      if (existing) {
        existing.value += value;
        existing.age = 0;
        return;
      }
      numbers.push({ key, value, skill, text, x: target.x, z: target.z || 0, h: target.h || 42, at: clock, age: 0, side: numbers.length % 3 - 1 });
      numbers = numbers.slice(-(((_b = window.DREAM_PERF) == null ? void 0 : _b.mobile) ? 14 : 22));
    }
    function prepareTexture() {
      const canvas = document.createElement("canvas"), pen = canvas.getContext("2d");
      pen.font = "italic 700 54px Microsoft YaHei";
      const w = Math.ceil(pen.measureText("20 " + kind).width) + 28, h = 90;
      canvas.width = w * 2;
      canvas.height = h * 2;
      pen.scale(2, 2);
      pen.font = "italic 700 54px Microsoft YaHei";
      pen.textAlign = "center";
      pen.textBaseline = "middle";
      pen.lineWidth = 3;
      pen.strokeStyle = "#25314e";
      pen.strokeText("20 " + kind, w / 2, h / 2);
      const g = pen.createLinearGradient(0, 15, w, 75);
      g.addColorStop(0, "#bde5f0");
      g.addColorStop(0.5, "#fff0f7");
      g.addColorStop(1, "#deb6ec");
      pen.fillStyle = g;
      pen.fillText("20 " + kind, w / 2, h / 2);
      texture = { canvas, w, h };
    }
    function combo(value, text = label) {
      if (clock - lastAt > 2.8 && value == null) total = 0;
      total = value == null ? total + 1 : value;
      lastAt = clock;
      age = 0;
      pulses++;
      kind = text;
      display = (Math.max(1, total) - 1) % 20 + 1;
      if (display === 20) {
        prepareTexture();
        burstAge = 0;
        shatters++;
        sfx("combo_shatter", 0.43);
      } else if ([5, 10, 15].includes(display)) sfx("combo_rise_" + display, 0.3);
    }
    function update(dt) {
      clock += dt;
      if (clock > measureAt && (total > 1 || burstAge < burstLife())) {
        measureAt = clock + 0.2;
        if (hud && !hud.hidden) {
          const a = app.getBoundingClientRect(), r = hud.getBoundingClientRect();
          if (a.height) comboY = C((r.bottom - a.y) / a.height * 854 + 38, 280, 380);
        }
      }
      age += dt;
      burstAge += dt;
      numbers.forEach((n) => n.age += dt);
      numbers = numbers.filter((n) => n.age < 0.85);
    }
    function draw() {
      ctx.save();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (const n of numbers) {
        const p = project(n.x, n.z, n.h), u = n.age / 0.85, size = Math.min(27, 15 + Math.sqrt(n.value) * 1.8), pop = 1 + Math.max(0, 1 - n.age / 0.16) * 0.22;
        ctx.save();
        ctx.translate(p.x + n.side * 10, p.y - 20 - u * 37);
        ctx.scale(pop, pop);
        ctx.globalAlpha = C((1 - u) * 1.5);
        ctx.font = "700 " + size + "px Microsoft YaHei";
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = "#17213b";
        const text = n.text || (Math.round(n.value * 10) / 10).toString();
        ctx.strokeText(text, 0, 0);
        ctx.fillStyle = colors[n.skill] || "#e4d5ea";
        ctx.fillText(text, 0, 0);
        ctx.restore();
      }
      if (texture && burstAge < burstLife()) {
        const u = state.reduced ? C(burstAge / 0.55) : C((burstAge - 0.18) / 1.47), { canvas, w, h } = texture;
        ctx.save();
        ctx.translate(240, comboY);
        for (let i = 0; i < 12; i++) {
          const col = (i >> 1) % 3, row = Math.floor(i / 6), x = -w / 2 + col * w / 3, y = -h / 2 + row * h / 2, tri = i % 2 ? [[x + w / 3, y], [x + w / 3, y + h / 2], [x, y + h / 2]] : [[x, y], [x + w / 3, y], [x, y + h / 2]];
          ctx.save();
          const speed = state.reduced ? 0 : 1;
          ctx.translate((col - 1) * u * (72 + row * 15) * speed, (row ? 1 : -1) * u * u * 105 * speed);
          ctx.rotate((i % 2 ? 1 : -1) * u * 0.3 * speed);
          ctx.globalAlpha = 1 - u;
          ctx.beginPath();
          tri.forEach((p, j) => j ? ctx.lineTo(...p) : ctx.moveTo(...p));
          ctx.closePath();
          ctx.clip();
          ctx.drawImage(canvas, -w / 2, -h / 2, w, h);
          ctx.fillStyle = ["#b9dcf025", "#e5b9e32a", "#d9c5f02a"][i % 3];
          ctx.fillRect(-w / 2, -h / 2, w, h);
          ctx.restore();
        }
        ctx.restore();
      }
      if (total >= 1 && age < 2.8 && display !== 20) {
        const size = 19 + Math.min(20, display) * 1.65, pop = state.reduced ? 1 : 1 + Math.max(0, 1 - age / 0.23) * 0.2, shake = state.reduced ? 0 : Math.exp(-age * 16) * 6;
        ctx.save();
        ctx.translate(240 + Math.sin(age * 62 + display) * shake, comboY + (texture && burstAge < burstLife() ? 64 * C((burstLife() - burstAge) / 0.5) : 0) + Math.sin(age * 49) * shake * 0.45);
        ctx.scale(pop, pop);
        ctx.globalAlpha = C((2.8 - age) * 2);
        ctx.font = "italic 700 " + size + "px Microsoft YaHei";
        ctx.lineWidth = 3;
        ctx.strokeStyle = "#1a2440";
        ctx.strokeText(display + " " + kind, 0, 0);
        ctx.fillStyle = display >= 15 ? "#f1cbe5" : display >= 10 ? "#d7c5ef" : "#c8e0ed";
        ctx.fillText(display + " " + kind, 0, 0);
        ctx.restore();
      }
      ctx.restore();
    }
    return { reset, damage, combo, update, draw, describe: () => {
      var _a;
      return { total, display, cap: 20, fontSize: 19 + Math.min(20, display) * 1.65, shattering: !!texture && burstAge < burstLife(), shatters, burstDuration: burstLife(), pulseCount: pulses, pulseAge: age, numberVisible: total >= 1 && age < 2.8 && display !== 20, shakeAmplitude: state.reduced ? 0 : Math.exp(-age * 16) * 6, numbers: numbers.map((n) => ({ value: n.value, skill: n.skill, color: colors[n.skill], text: n.text })), limit: ((_a = window.DREAM_PERF) == null ? void 0 : _a.mobile) ? 14 : 22 };
    } };
  };
  window.createDreamVital = function({ app, state, goal, sfx }) {
    var _a;
    const root = document.createElement("div");
    root.id = "dream-vital";
    root.hidden = true;
    root.setAttribute("role", "progressbar");
    root.innerHTML = '<span class="vital-caption"><span class="vital-name"><svg viewBox="0 0 26 26" aria-hidden="true"><path d="m13 23-10-11 1-7 6-2 3 4 3-4 6 2 1 7Z M3 12h20M13 7v16"/></svg><strong>生命·梦心</strong></span><b></b></span><span class="vital-rail"><i class="vital-trail"></i><i class="vital-fill"></i><i class="vital-facets"></i></span>';
    goal.append(root);
    (_a = app.querySelector("#low-heart-overlay")) == null ? void 0 : _a.remove();
    const low = document.createElement("div");
    low.id = "low-heart-overlay";
    low.hidden = true;
    low.setAttribute("aria-hidden", "true");
    app.append(low);
    let owner = null, lastHP = 0, trail = 1, hold = 0, lastTime = 0, healAt = -99;
    function update() {
      var _a2, _b;
      const d = state.level, enabled = state.mode === "game" && Number.isFinite(d == null ? void 0 : d.hp);
      root.hidden = !enabled;
      goal.classList.toggle("has-vital", enabled);
      if (!enabled) {
        low.hidden = true;
        low.classList.remove("active");
        return;
      }
      const max = ((_a2 = state.endlessRun) == null ? void 0 : _a2.kind) === "boss" ? 80 : 100, hp = C(d.hp, 0, max), fraction = hp / max, dt = C(state.time - lastTime, 0, 0.1);
      lastTime = state.time;
      if (d !== owner) {
        owner = d;
        lastHP = hp;
        trail = fraction;
        hold = 0;
      }
      if (hp < lastHP) {
        hold = 0.3;
        root.dataset.event = "hurt";
      }
      if (hp > lastHP) {
        trail = fraction;
        root.dataset.event = "heal";
        if (hp - lastHP >= 7 && state.time - healAt > 1.2) {
          healAt = state.time;
          sfx("vital_restore", 0.26);
        }
      }
      if (lastHP / max > 0.3 && fraction <= 0.3 && hp > 0) sfx("vital_low", 0.32);
      lastHP = hp;
      hold = Math.max(0, hold - dt);
      if (hold <= 0) trail += (fraction - trail) * (1 - Math.exp(-dt * 4));
      root.dataset.low = String(fraction <= 0.3);
      root.dataset.critical = String(fraction <= 0.15);
      root.querySelector(".vital-name strong").textContent = hp <= 0 ? "梦心耗尽" : fraction <= 0.15 ? "生命危急" : fraction <= 0.3 ? "生命偏低" : "生命·梦心";
      const show = hp > 0 && fraction <= 0.3 && !state.storyKind && app.querySelector("#modal").hidden && !d.solved;
      low.hidden = false;
      low.classList.toggle("active", show);
      low.dataset.tier = fraction <= 0.15 ? "critical" : "low";
      low.style.setProperty("--heart-danger", String(0.35 + 0.4 * (1 - Math.min(1, fraction / 0.3))));
      root.style.setProperty("--vital-light", 50 + (((_b = state.pointer) == null ? void 0 : _b.x) || 0) * 60 + "%");
      root.querySelector(".vital-fill").style.width = fraction * 100 + "%";
      root.querySelector(".vital-trail").style.width = Math.max(fraction, trail) * 100 + "%";
      root.querySelector("b").textContent = Math.ceil(hp) + " / " + max;
      root.setAttribute("aria-label", "生命·梦心");
      root.setAttribute("aria-valuenow", Math.ceil(hp));
      root.setAttribute("aria-valuemin", "0");
      root.setAttribute("aria-valuemax", max);
    }
    return { update, describe: () => {
      var _a2;
      return { visible: !root.hidden, hp: lastHP, max: ((_a2 = state.endlessRun) == null ? void 0 : _a2.kind) === "boss" ? 80 : 100, trail, low: root.dataset.low === "true", critical: root.dataset.critical === "true", screenEffect: !low.hidden && low.classList.contains("active") };
    } };
  };
})();
