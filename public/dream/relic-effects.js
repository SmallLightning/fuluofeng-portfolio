var __defProp = Object.defineProperty;
var __getOwnPropSymbols = Object.getOwnPropertySymbols;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __propIsEnum = Object.prototype.propertyIsEnumerable;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __spreadValues = (a, b) => {
  for (var prop in b || (b = {}))
    if (__hasOwnProp.call(b, prop))
      __defNormalProp(a, prop, b[prop]);
  if (__getOwnPropSymbols)
    for (var prop of __getOwnPropSymbols(b)) {
      if (__propIsEnum.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    }
  return a;
};
(function() {
  "use strict";
  const C = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), TAU = Math.PI * 2;
  window.createDreamRelicEffects = function({ state, getData, ctx, project, polygon, star, damage, targets = () => [], clear = () => {
  }, sfx }) {
    let mode = null, items = [], core = null, fx = [], lights = [], time = 0, entry = 0, starCharge = 1, crown = 0, crownClock = 0, feather = 0, featherCD = 0, blade = false, lightBlade = false, revived = false, marks = 0, runes = [], lastRune = -9, attackAt = -9, prismAt = -9, hitAt = -9, lastType = null, alternations = 0, coreMarks = 0, combo = 0, comboAt = -9, cap = 0, immunity = 0, echoes = [], lastBoost = false;
    let counts = {}, flash = null, styleDef = null, lastStyle = -10;
    const has = (id) => items.includes(id), point = () => {
      const d = getData();
      return { x: d.player.x, z: mode === "flight" ? d.player.y : d.player.z || 0 };
    }, distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), color = { light: "#edcba9", lamp: "#efc6de", wing: "#c4bde6", prism: "#aedbe9", home: "#d9bcec", rune: "#bdccef", seal: "#dfb8d1", blade: "#f2d9dd", crown: "#c8b5e9", dawn: "#efc6d8", stars: "#b9d1ed", shared: "#bcdedb", conduit: "#acdff2", bastion: "#ecc4dd", slipstream: "#c6e3d9", safeharbor: "#afd5ed", riposte: "#edc2ce" };
    function reset() {
      var _a, _b;
      const r = state.endlessRun;
      mode = (r == null ? void 0 : r.kind) || null;
      items = ((_a = r == null ? void 0 : r.relics) == null ? void 0 : _a.items) || [];
      core = ((_b = r == null ? void 0 : r.relics) == null ? void 0 : _b.core) || null;
      fx = [];
      lights = [];
      time = entry = 0;
      starCharge = 1;
      crown = crownClock = feather = featherCD = 0;
      blade = lightBlade = revived = false;
      marks = coreMarks = combo = cap = alternations = 0;
      runes = [];
      lastRune = attackAt = prismAt = hitAt = comboAt = -9;
      lastType = null;
      immunity = 0;
      echoes = [];
      lastBoost = false;
      counts = {};
      flash = null;
      styleDef = window.dreamRunStyle(mode, items);
      lastStyle = -10;
    }
    function emit(kind, p = point(), to = p, hit) {
      if (!flash || flash.age > 0.35 || kind === (styleDef == null ? void 0 : styleDef.id) || flash.kind !== (styleDef == null ? void 0 : styleDef.id)) flash = { kind, age: 0 };
      counts[kind] = (counts[kind] || 0) + 1;
      fx.push({ kind, x: p.x, z: p.z, tx: to.x, tz: to.z, age: 0, hit, landed: false });
      fx = fx.slice(-18);
      sfx({ conduit: "endless_chain", bastion: "lucid_shield_contact", slipstream: "flight_wind_launch", safeharbor: "relic_stars", riposte: "blade_parry" }[kind] || "relic_" + kind, 0.3);
    }
    function area(amount, radius, origin = point()) {
      for (const e of targets().slice(0, 32)) if (distance(e, origin) < radius) damage(e, amount, "relic");
    }
    function heal(n) {
      const d = getData();
      if (mode === "flight") d.remaining = Math.min(window.dreamFlightTimeCap(state.endlessRun), d.remaining + n * 0.4);
      else d.hp = Math.min(mode === "boss" ? 80 : 100, d.hp + n);
    }
    function protect(seconds = 1.2) {
      immunity = Math.max(immunity, seconds);
      if (mode !== "flight") getData().invulnerable = Math.max(getData().invulnerable || 0, seconds);
    }
    function setLight(p) {
      lights.push({ x: p.x, z: p.z, age: 0, tick: 0 });
      lights = lights.slice(-4);
    }
    function category(type) {
      if (core !== "route-shared") return;
      if (lastType && lastType !== type) alternations++;
      lastType = type;
      if (alternations >= 4) {
        alternations = 0;
        emit("shared");
        heal(3);
        starCharge = Math.min(1, starCharge + 0.4);
        if (items.length) {
          protect(0.6);
          if (mode === "flight") getData().cooldown = Math.max(0, getData().cooldown - 1.4);
          else emit("light", point(), point(), () => area(2, 145));
        }
      }
    }
    function danger() {
      if (core === "route-stars") {
        coreMarks++;
        if (coreMarks >= 3) {
          coreMarks = 0;
          emit("stars");
          protect(2);
        }
      }
    }
    function onCombo(value) {
      if (value == null) {
        if (time - comboAt > 3) {
          combo = 0;
          cap = 0;
        }
        combo++;
      } else {
        if (value < combo) cap = 0;
        combo = value;
      }
      comboAt = time;
      if (core === "route-dawn" && Math.floor(combo / 20) > cap) {
        cap = Math.floor(combo / 20);
        emit("dawn", point(), point(), () => {
          if (mode === "flight") {
            getData().tailwind = 1.5;
            getData().remaining = Math.min(window.dreamFlightTimeCap(state.endlessRun), getData().remaining + 2);
          } else area(8, 480);
        });
      }
    }
    function rune(type) {
      if (!has("lucid-release") || time - lastRune < 0.12) return;
      if (runes[runes.length - 1] === type) return;
      lastRune = time;
      if (runes.includes(type)) runes = [];
      runes.push(type);
      if (runes.length === 3) {
        runes = [];
        emit("rune", point(), point(), () => {
          if (mode === "flight") {
            getData().tailwind = 1.2;
            getData().cooldown = Math.max(0, getData().cooldown - 1);
          } else area(mode === "boss" ? 8 : 3, 260);
        });
      }
    }
    function onCast(type, target) {
      if (!mode) return;
      rune(type);
      category("attack");
      if (has("lantern-release") && time - attackAt > 1.1) {
        attackAt = time;
        const q = target || point();
        setLight(q);
        emit("light", q);
      }
    }
    function onHit(e, kind) {
      if (!mode || kind === "relic") return;
      if (mode === "boss") onCombo();
      category("attack");
      if (kind === "volley" && has("mirror-release") && time - prismAt > 0.4) {
        const q = targets().find((t) => t !== e && !t.dead);
        if (q) {
          prismAt = time;
          emit("prism", e, q, () => damage(q, 1.7, "relic"));
          if ((styleDef == null ? void 0 : styleDef.id) === "conduit" && time - lastStyle > 1.4) {
            lastStyle = time;
            const next = targets().find((t) => t !== e && t !== q && !t.dead) || q;
            emit("conduit", q, next, () => {
              damage(next, 2.8, "relic");
              setLight({ x: next.x, z: next.z });
            });
          }
        }
      }
    }
    function block(perfect = false, remote = false) {
      if (!mode || mode === "boss" && !perfect) return;
      category("guard");
      danger();
      rune("guard");
      if (has("lucid-stay") && ++marks >= 3) {
        marks = 0;
        emit("seal", point(), point(), () => {
          clear();
          heal(mode === "boss" ? 3 : 6);
          protect(1.2);
        });
        if ((styleDef == null ? void 0 : styleDef.id) === "bastion") {
          lastStyle = time;
          emit("bastion", point(), point(), () => {
            if (mode === "boss") {
              getData().boss.stun = Math.max(getData().boss.stun || 0, 1);
            } else for (const e of targets()) {
              const len = distance(e, point());
              if (len < 170) {
                e.stun = Math.max(e.stun || 0, 1);
                e.x += e.x / Math.max(1, len) * 38;
                e.z += e.z / Math.max(1, len) * 38;
              }
            }
            protect(0.8);
          });
        }
      }
      if (perfect && has("crown-release")) {
        blade = true;
        emit("blade");
      }
      if (perfect && remote && has("mirror-release")) {
        emit("prism", point(), targets()[0] || point(), () => area(6, 500));
      }
    }
    function nearMiss() {
      if (!mode || featherCD > 0) return;
      featherCD = 0.9;
      danger();
      if (has("feather-accept")) {
        feather = Math.min(3, feather + 1);
        emit("wing");
        if ((styleDef == null ? void 0 : styleDef.id) === "riposte" && time - lastStyle > 1.2) {
          lastStyle = time;
          blade = true;
          emit("riposte");
        }
      }
    }
    function dash() {
      if (!mode) return;
      rune("dash");
      category("attack");
      if ((styleDef == null ? void 0 : styleDef.id) === "slipstream" && feather > 0 && time - lastStyle > 1) {
        lastStyle = time;
        feather--;
        const d = getData();
        d.windAssist = Math.max(d.windAssist || 0, 1.35);
        d.tailwind = 1.6;
        emit("slipstream");
      }
      if (has("lantern-release")) {
        setLight(point());
        lightBlade = true;
        emit("light");
      }
      if (has("feather-accept") && feather >= 3) {
        feather = 0;
        emit("wing", point(), point(), () => {
          if (mode === "flight") {
            getData().windAssist = Math.max(getData().windAssist || 0, 1.15);
            getData().tailwind = 1.3;
          } else area(mode === "boss" ? 6 : 2, 130);
        });
        if (mode !== "flight") protect(0.45);
      }
    }
    function strikeBonus() {
      let value = 0;
      if (blade) {
        blade = false;
        value += 10;
        emit("blade", point(), targets()[0] || point());
      }
      if (lightBlade) {
        lightBlade = false;
        value += 4;
        emit("light", point(), targets()[0] || point());
      }
      rune("slash");
      return value;
    }
    function onCollect() {
      var _a;
      if (!mode) return;
      rune("collect");
      onCombo((_a = state.endlessRun) == null ? void 0 : _a.combo);
    }
    function onRing() {
      if (!mode) return;
      rune("ring");
      category("guard");
      if ((styleDef == null ? void 0 : styleDef.id) === "safeharbor" && time - lastStyle > 6) {
        const d = getData(), p = point();
        let h = null, best = Infinity;
        for (const storm of d.storms || []) {
          const n = Math.hypot(storm.x - p.x, storm.y - p.z);
          if (n < best) {
            best = n;
            h = storm;
          }
        }
        if (h) {
          lastStyle = time;
          h.calmUntil = d.flightClock + 3.5;
          emit("safeharbor", p, { x: h.x, z: h.y });
        }
      }
      if (has("lucid-stay")) block();
      else danger();
      if (has("mirror-release")) {
        echoes = echoes.filter((e) => e.id !== "prism-extra");
        echoes.push({ id: "prism-extra", x: point().x - 25, z: point().z - 25, life: 4, side: -1, age: 0, trail: [], vx: 0, vz: 0 });
        emit("prism");
      }
    }
    function shieldHit() {
      if (!mode) return false;
      if (immunity > 0) return true;
      if (has("lantern-stay") && starCharge >= 1) {
        starCharge = 0;
        emit("lamp");
        block();
        protect(0.25);
        return true;
      }
      return false;
    }
    function onHurt() {
      crown = 0;
    }
    function preventDeath() {
      if (!mode || !has("mirror-stay") || revived) return false;
      revived = true;
      const d = getData();
      emit("home");
      if (mode === "flight") {
        d.remaining = 12;
        d.player.x = C(d.player.x, 130, 1570);
        d.player.y = 390;
        d.player.vx = d.player.vy = 0;
        d.stormInvulnerable = 3;
      } else {
        d.hp = mode === "boss" ? 28 : 35;
        d.player.x = mode === "boss" ? -154 : 0;
        d.player.z = 0;
        protect(2.5);
      }
      return true;
    }
    function intercept(b) {
      if (!mode || b.friendly || b.life <= 0) return false;
      const p = point();
      if (distance(b, p) < 57) {
        if (shieldHit()) {
          b.life = 0;
          return true;
        }
        if (has("crown-stay") && crown >= 1) {
          crown = 0;
          b.life = 0;
          emit("crown");
          return true;
        }
      }
      return false;
    }
    function update(dt) {
      var _a, _b;
      if (!mode) return;
      const d = getData();
      const active = mode === "flight" ? d.phase === "collecting" : mode === "boss" ? d.phase === "enraged" : d.phase === "battle";
      if (!active) return;
      time += dt;
      entry += dt;
      if (flash) flash.age += dt;
      immunity = Math.max(0, immunity - dt);
      featherCD = Math.max(0, featherCD - dt);
      starCharge = Math.min(1, starCharge + dt / 12);
      if (has("crown-stay")) crown = Math.min(1, crown + dt / 5);
      for (const f of [...fx]) {
        f.age += dt;
        if (f.age >= 0.22 && !f.landed) {
          f.landed = true;
          (_a = f.hit) == null ? void 0 : _a.call(f);
        }
      }
      fx = fx.filter((f) => f.age < 1.1);
      for (const l of lights) {
        l.age += dt;
        l.tick += dt;
        if (mode !== "flight" && l.tick > 0.45) {
          l.tick = 0;
          area(0.7, mode === "boss" ? 65 : 72, l);
        }
      }
      lights = lights.filter((l) => l.age < 2.4);
      if (mode === "flight") {
        const boosted = d.windAssist > 0;
        if (boosted && !lastBoost) dash();
        lastBoost = boosted;
        for (const [id, enabled] of [["prism", has("mirror-release")], ["crown", has("crown-stay") && crown >= 1]]) {
          if (enabled && !echoes.some((e) => e.id === id)) echoes.push({ id, x: d.player.x - 30, z: d.player.y - 25, life: 999, side: id === "crown" ? 1 : -1, age: 0, trail: [], vx: 0, vz: 0 });
          if (!enabled) echoes = echoes.filter((e) => e.id !== id);
        }
        const assigned = /* @__PURE__ */ new Set();
        for (const e of echoes) {
          e.life -= dt;
          e.age += dt;
          const nearby = d.fragments.filter((f) => !f.collected && !f.capture && !assigned.has(f.id) && Math.hypot(f.x - d.player.x, f.y - d.player.y) < 250).sort((a, b) => Math.hypot(a.x - e.x, a.y - e.z) - Math.hypot(b.x - e.x, b.y - e.z));
          const target = Math.hypot(e.x - d.player.x, e.z - d.player.y) < 290 ? nearby[0] : null;
          e.targetId = (_b = target == null ? void 0 : target.id) != null ? _b : null;
          e.phase = target ? "seeking" : "returning";
          if (target) assigned.add(target.id);
          const tx = target ? target.x : d.player.x + e.side * 48, tz = target ? target.y : d.player.y - 35, dx = tx - e.x, dz = tz - e.z, len = Math.max(1, Math.hypot(dx, dz)), speed = Math.min(len * 7, Math.hypot(e.x - d.player.x, e.z - d.player.y) > 230 ? 760 : 370), blend = 1 - Math.exp(-dt * 12);
          e.vx += (dx / len * speed - e.vx) * blend;
          e.vz += (dz / len * speed - e.vz) * blend;
          e.x += e.vx * dt;
          e.z += e.vz * dt;
          e.heading = Math.atan2(e.vz, e.vx);
          e.trail = e.trail || [];
          e.trail.forEach((p) => p.age += dt);
          e.trail = e.trail.filter((p) => p.age < 0.45);
          if (!state.reduced && Math.hypot(e.vx, e.vz) > 25) e.trail.push({ x: e.x, z: e.z, age: 0 });
          e.trail = e.trail.slice(-10);
        }
        echoes = echoes.filter((e) => e.life > 0);
        d.relicEchoes = echoes;
      } else if (has("crown-stay") && crown >= 1) {
        crownClock += dt;
        if (crownClock > 2.8 && targets().length) {
          crownClock = 0;
          const e = targets()[0];
          emit("crown", point(), e, () => damage(e, mode === "boss" ? 3 : 1.5, "relic"));
        }
      }
      if (mode === "lucid" && has("feather-accept")) {
        const near = targets().filter((e) => distance(e, point()) < 100);
        if (near.length >= 3) {
          nearMiss();
          if (feather >= 3) {
            feather = 0;
            emit("wing", point(), point(), () => {
              for (const e of near) {
                const len = Math.max(1, distance(e, point()));
                e.x += e.x / len * 45;
                e.z += e.z / len * 45;
                e.stun = Math.max(e.stun || 0, 0.8);
              }
              area(2, 150);
            });
          }
        }
      }
    }
    function draw() {
      var _a;
      if (!mode) return;
      const p = point(), q = project(p.x, p.z, 25), t = state.reduced ? 0 : time;
      ctx.save();
      for (let i = 0; i < items.length; i++) {
        const def = window.DREAM_RELICS.find((d) => d.id === items[i]), lit = ((flash == null ? void 0 : flash.kind) === (def == null ? void 0 : def.type) || styleDef && (flash == null ? void 0 : flash.kind) === styleDef.id) && flash.age < 0.8, ang = i ? -0.35 : Math.PI + 0.35, u = state.reduced ? 1 : C(entry / 1.2), r = 20 + (1 - u) * 60, x = q.x + Math.cos(ang) * r, y = q.y - 23 + Math.sin(ang) * r;
        ctx.globalAlpha = lit ? 1 : 0.4 + u * 0.25;
        polygon([[x, y - 8], [x + 7, y], [x, y + 8], [x - 7, y]], (color[def == null ? void 0 : def.type] || "#d0c8e8") + "44", color[def == null ? void 0 : def.type] || "#d0c8e8");
        ctx.font = "11px Microsoft YaHei";
        ctx.textAlign = "center";
        ctx.fillStyle = color[def == null ? void 0 : def.type] || "#d0c8e8";
        ctx.fillText({ light: "✧", lamp: "◇", wing: "⋈", prism: "◈", home: "∩", rune: "✦", seal: "⬡", blade: "╱", crown: "♛" }[def == null ? void 0 : def.type] || "◇", x, y + 4);
      }
      ctx.globalAlpha = 1;
      if (flash && flash.age < 0.85) {
        const def = window.DREAM_RELICS.find((d) => d.type === flash.kind) || ((styleDef == null ? void 0 : styleDef.id) === flash.kind ? styleDef : null);
        if (def) {
          ctx.globalAlpha = (1 - flash.age / 0.85) * 0.9;
          ctx.font = "12px Microsoft YaHei";
          ctx.fillStyle = color[flash.kind];
          ctx.textAlign = "center";
          ctx.fillText(def.name, q.x, q.y - 55 - flash.age * 8);
          ctx.globalAlpha = 1;
        }
      }
      if (has("lantern-stay")) {
        const x = q.x - 29, y = q.y - 32 + Math.sin(t * 1.8) * 2;
        ctx.save();
        ctx.globalAlpha = 0.3 + starCharge * 0.6;
        polygon([[x, y - 10], [x + 7, y - 3], [x + 6, y + 8], [x - 6, y + 8], [x - 7, y - 3]], "#ebc4db22", "#edccdf");
        ctx.fillStyle = "#f5d8df";
        ctx.fillRect(x - 2, y + 4 - starCharge * 9, 4, starCharge * 9);
        ctx.restore();
      }
      if (has("crown-stay") && crown > 0.05) {
        ctx.save();
        ctx.globalAlpha = crown * 0.65;
        const x = q.x + 31 + Math.sin(t) * 5, y = q.y - 28 + Math.cos(t * 1.4) * 3;
        polygon([[x, y - 10], [x - 7, y + 6], [x + 7, y + 6]], "#cbb8ed88", "#ded0ed");
        star(x, y - 2, 2, 0.8);
        ctx.restore();
      }
      if (mode === "flight" && has("lantern-release") && ((_a = getData().windTrail) == null ? void 0 : _a.length) > 1) {
        const trail = getData().windTrail;
        ctx.strokeStyle = "#efd6b4";
        ctx.lineWidth = 3.5;
        for (let i = 1; i < trail.length; i++) {
          const a = project(trail[i - 1].x, trail[i - 1].y), b = project(trail[i].x, trail[i].y);
          ctx.globalAlpha = (1 - trail[i - 1].age / 0.65) * 0.35;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
      for (const l of lights) {
        const z = project(l.x, l.z, 2);
        ctx.globalAlpha = (1 - l.age / 2.4) * 0.55;
        ctx.strokeStyle = "#edcfb3";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(z.x, z.y, mode === "boss" ? 38 : 48, mode === "flight" ? 5 : 13, -0.3, 0, TAU);
        ctx.stroke();
      }
      for (const e of echoes) {
        const v = project(e.x, e.z), hue = e.id === "crown" ? "#eac5df" : "#bce6ef";
        for (const p2 of e.trail || []) {
          const q2 = project(p2.x, p2.z);
          ctx.globalAlpha = (1 - p2.age / 0.45) * 0.45;
          star(q2.x, q2.y, 1.8, 0.7);
        }
        ctx.save();
        ctx.translate(v.x, v.y);
        ctx.rotate(e.heading || 0);
        ctx.globalAlpha = Math.min(1, e.life * 2) * 0.92;
        ctx.strokeStyle = hue;
        ctx.fillStyle = hue + "35";
        ctx.lineWidth = 1.3;
        const wing = state.reduced ? 15 : 17 + Math.sin(t * 10 + e.side) * 7;
        for (const side of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(6, 0);
          ctx.quadraticCurveTo(-4, side * wing, -22, side * (wing * 0.6));
          ctx.quadraticCurveTo(-9, side * 5, -5, 0);
          ctx.fill();
          ctx.stroke();
        }
        polygon([[10, 0], [0, -4], [-9, 0], [0, 4]], "#eff7f0dd", hue);
        ctx.beginPath();
        ctx.moveTo(-8, 0);
        ctx.quadraticCurveTo(-23, 6, -30, 0);
        ctx.stroke();
        ctx.restore();
        if (e.age < 2) {
          ctx.globalAlpha = 1 - Math.max(0, e.age - 1);
          ctx.fillStyle = hue;
          ctx.font = "12px Microsoft YaHei";
          ctx.textAlign = "center";
          ctx.fillText(e.id === "crown" ? "伴梦灵" : "引梦灵", v.x, v.y - 24);
        }
      }
      if (mode === "flight" && has("lantern-release") && getData().windAssist > 0) {
        const f = getData().fragments.find((f2) => !f2.collected && !f2.capture);
        if (f) {
          const v = project(f.x, f.y), ang = Math.atan2(v.y - q.y, v.x - q.x);
          ctx.save();
          ctx.translate(q.x + Math.cos(ang) * 42, q.y + Math.sin(ang) * 42);
          ctx.rotate(ang);
          polygon([[8, 0], [-5, -5], [-1, 0], [-5, 5]], "#f0d5bb99");
          ctx.restore();
        }
      }
      for (const f of fx) {
        const a = project(f.x, f.z, 25), b = project(f.tx, f.tz, 28), u = C(f.age / 1.1), open = C(f.age / 0.25), fade = 1 - u, hue = color[f.kind] || "#d5c4ed";
        ctx.globalAlpha = fade;
        ctx.strokeStyle = hue;
        ctx.fillStyle = hue + "22";
        ctx.lineWidth = 1.5;
        ctx.save();
        ctx.translate(a.x, a.y);
        if (f.kind === "conduit") {
          ctx.strokeStyle = "#b9e3ef";
          ctx.lineWidth = 2.3;
          const x = b.x - a.x, y = b.y - a.y, v = C(f.age / 0.24);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(x * 0.34, y * 0.34 - 12);
          ctx.lineTo(x * 0.64, y * 0.64 + 9);
          ctx.lineTo(x * v, y * v);
          ctx.stroke();
          polygon([[x - 8, y], [x, y - 14], [x + 8, y], [x, y + 14]], "#cbe2ee55", "#f2daed");
        } else if (f.kind === "bastion") {
          ctx.strokeStyle = "#e6c6df";
          for (let j = 0; j < 6; j++) {
            ctx.save();
            ctx.rotate(j * TAU / 6);
            const r = 20 + open * 46;
            ctx.beginPath();
            ctx.moveTo(-12, r);
            ctx.lineTo(-12, r - 25);
            ctx.quadraticCurveTo(0, r - 48, 12, r - 25);
            ctx.lineTo(12, r);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.restore();
          }
        } else if (f.kind === "slipstream") {
          for (const side of [-1, 1]) {
            ctx.beginPath();
            ctx.moveTo(-80 * open, side * 18);
            ctx.bezierCurveTo(-28, side * 36, 35, side * 6, 100 * open, side * 5);
            ctx.stroke();
          }
          polygon([[30, -5], [78 * open, 0], [30, 5], [43, 0]], "#e3cfec88", "#c6e4ee");
        } else if (f.kind === "safeharbor") {
          const x = b.x - a.x, y = b.y - a.y;
          ctx.strokeStyle = "#bfe5e7";
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(x, y);
          ctx.stroke();
          for (let j = 0; j < 5; j++) {
            const angle = j * TAU / 5, r = 20 + open * 26;
            star(x + Math.cos(angle) * r, y + Math.sin(angle) * r, 3, fade);
          }
          ctx.globalAlpha = fade * 0.4;
          ctx.beginPath();
          ctx.ellipse(x, y, 45 * open, 45 * open, 0, 0, TAU);
          ctx.fill();
        } else if (f.kind === "riposte") {
          ctx.rotate(-0.5);
          for (const side of [-1, 1]) {
            ctx.beginPath();
            ctx.moveTo(-40 * open, side * 15);
            ctx.quadraticCurveTo(15, -side * 22, 70 * open, side * 5);
            ctx.stroke();
          }
          polygon([[-4, -18], [7, -2], [0, 22], [-8, 2]], "#edd3e47a", "#f4e2eb");
        } else if (["prism", "crown"].includes(f.kind)) {
          const v = C(f.age / 0.32);
          polygon([[-9, -18], [10, -10], [6, 14], [-7, 10]], hue + "44", hue);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo((b.x - a.x) * 0.5, (b.y - a.y) * 0.5 - 30, (b.x - a.x) * v, (b.y - a.y) * v);
          ctx.stroke();
          star((b.x - a.x) * v, (b.y - a.y) * v, 4, fade);
        } else if (f.kind === "wing") {
          for (const side of [-1, 1]) for (let j = 0; j < 4; j++) {
            const extent = (18 + j * 7) * open * (1 - u * 0.3);
            ctx.beginPath();
            ctx.moveTo(0, 4);
            ctx.quadraticCurveTo(side * extent, -25 - j * 4, side * (extent + 13), -8 + j * 5);
            ctx.stroke();
          }
        } else if (f.kind === "home") {
          const r = 18 + open * 18;
          ctx.beginPath();
          ctx.moveTo(-r, 26);
          ctx.lineTo(-r, -15);
          ctx.quadraticCurveTo(0, -65, r, -15);
          ctx.lineTo(r, 26);
          ctx.stroke();
          for (let j = 0; j < 7; j++) {
            const v = (j + u * 3) % 7 / 7;
            star(Math.sin(j * 2.4) * r * (1 - v), -45 + v * 70, 2, fade);
          }
        } else if (["blade", "dawn", "light"].includes(f.kind)) {
          ctx.rotate(-0.35);
          const r = (f.kind === "dawn" ? 160 : f.kind === "blade" ? 90 : 45) * open;
          polygon([[-r, -3], [r, -8], [r * 0.6, 2], [-r * 0.7, 5]], hue + "77", hue);
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.moveTo(-r, -8);
          ctx.lineTo(r, 0);
          ctx.stroke();
        } else {
          const r = 12 + open * (f.kind === "lamp" ? 23 : 54);
          for (let j = 0; j < 6; j++) {
            const a2 = j * TAU / 6, rr = f.kind === "lamp" ? r * (1 - u) : r;
            polygon([[0, 0], [Math.cos(a2) * rr, Math.sin(a2) * rr * 0.6], [Math.cos(a2 + 0.5) * rr, Math.sin(a2 + 0.5) * rr * 0.6]], hue + "18", hue + "99");
          }
          if (f.kind === "rune") for (let j = 0; j < 3; j++) star(Math.cos(j * TAU / 3 + t) * r, Math.sin(j * TAU / 3 + t) * r * 0.6, 4, fade);
        }
        if (!state.reduced) for (let j = 0; j < 6; j++) {
          const angle = j * 2.4, r = 7 + u * 45;
          star(Math.cos(angle) * r, Math.sin(angle) * r * 0.6, 1.5, fade * 0.5);
        }
        ctx.restore();
      }
      ctx.restore();
    }
    return { reset, update, draw, onCast, onHit, onKill: (value) => onCombo(value), block, nearMiss, dash, strikeBonus, onCollect, onRing, shieldHit, onHurt, preventDeath, intercept, has, describe: () => ({ style: (styleDef == null ? void 0 : styleDef.id) || null, items: [...items], core, starCharge, crown, feather, marks, runes: [...runes], bladeReady: blade, revived, immunity, counts: __spreadValues({}, counts), effects: fx.length, echoes: echoes.map((e) => __spreadValues({}, e)), combo }) };
  };
})();
