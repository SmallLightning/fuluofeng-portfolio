(function() {
  "use strict";
  const setText = (node, value) => {
    value = String(value);
    if (node.textContent !== value) node.textContent = value;
  };
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ease = (x) => {
    x = clamp(x);
    return x * x * (3 - 2 * x);
  };
  window.createDreamBlade = function(k) {
    var _a, _b;
    const { app, state, relics, ctx, project, polygon, star, getData, damage, burst, sfx, say, jump, impact } = k;
    if (app._disposeDreamBlade) app._disposeDreamBlade();
    const listeners = [];
    function listen(target, type, fn) {
      target.addEventListener(type, fn);
      listeners.push(() => target.removeEventListener(type, fn));
    }
    app._disposeDreamBlade = () => {
      release();
      listeners.forEach((fn) => fn());
    };
    (_a = app.querySelector("#blade-controls")) == null ? void 0 : _a.remove();
    const ultimateVFX = window.createUltimateDream(k);
    (_b = app.querySelector("#ultimate-guide")) == null ? void 0 : _b.remove();
    const ultimateGuide = document.createElement("aside");
    ultimateGuide.id = "ultimate-guide";
    ultimateGuide.hidden = true;
    ultimateGuide.setAttribute("role", "status");
    app.append(ultimateGuide);
    const root = document.createElement("section");
    root.id = "blade-controls";
    root.hidden = true;
    root.innerHTML = '<div class="blade-move"><button id="blade-left" aria-label="向左移动">‹</button><button id="blade-right" aria-label="向右移动">›</button></div><div class="blade-actions"><button id="blade-slash" aria-label="斩，按住连续挥剑"><svg viewBox="0 0 48 48"><path d="M10 38 18 29 27 8 39 4 35 17 22 32Z M15 25 25 35 M20 29 35 11"/></svg><strong>斩</strong><small>J · 连斩</small></button><button id="blade-jump"><svg viewBox="0 0 48 48"><path d="M9 34Q16 9 39 10L26 24 22 39 M13 31 28 18"/></svg><strong>跃</strong><small>空格</small></button><button id="blade-guard"><svg viewBox="0 0 48 48"><path d="M24 5 39 14 36 31 24 43 12 31 9 14Z M24 5V43 M9 14 24 24 39 14"/></svg><strong>守</strong><small>K · 格挡</small><i></i></button></div><button id="blade-resonance" hidden><span>万梦归一<b>0%</b></span><i class="energy-track"><i></i></i><small>斩 / 守 · 积蓄梦能</small></button><button id="blade-skip" hidden>握住梦刃 · 跳过演出 ›</button><div class="blade-seals" aria-label="梦境之力"><span>归梦刃</span><i data-skill="shield">盾</i><i data-skill="terrain">棱</i><i data-skill="mirror">线</i><i data-skill="pulse">梦</i><i data-skill="volley">雨</i></div>';
    app.querySelector("#game").append(root);
    const el = (id) => root.querySelector("#" + id);
    let held = /* @__PURE__ */ new Set(), move = 0, touchAction = null, lastTouch = -99;
    const playable = () => {
      const d = getData();
      return state.mode === "game" && state.chapter === 4 && state.level === d && (d == null ? void 0 : d.stage) === 3 && d.phase === "enraged" && app.querySelector("#modal").hidden;
    };
    function release() {
      var _a2;
      if (touchAction) {
        changeTouch(null);
        touchAction = null;
      }
      held.clear();
      move = 0;
      const w = (_a2 = getData()) == null ? void 0 : _a2.weapon;
      if (w) w.guarding = false;
    }
    function guard(on) {
      var _a2;
      const d = getData(), w = d == null ? void 0 : d.weapon;
      if (!w) return;
      if (on && ((_a2 = w.attack) == null ? void 0 : _a2.kind) === "ultimate" && !w.attack.hit) return;
      if (on && w.dive) {
        w.dive = null;
        w.wingFall = true;
        d.player.vy = -80;
        w.stats.cancels++;
      }
      if (on && playable() && w.broken <= 0 && w.guard > 12) {
        if (!w.guarding) {
          w.guardAge = 0;
          w.stats.guardStarts++;
          if (w.attack) w.stats.cancels++;
          w.attack = null;
          w.lunge = 0;
          w.buffer = false;
          w.ultimateQueued = false;
        }
        w.guarding = true;
      } else if (!on) w.guarding = false;
    }
    function strike(ultimate = false) {
      var _a2, _b2;
      if (!playable()) return;
      const d = getData(), w = d.weapon;
      if (!ultimate && ((_a2 = k.execute) == null ? void 0 : _a2.call(k))) return;
      if (ultimate && w.resonance < 100) return;
      if (w.dive) {
        if (ultimate) w.ultimateQueued = true;
        else w.buffer = true;
        return;
      }
      if (ultimate) guard(false);
      if (w.attack) {
        if (ultimate) w.ultimateQueued = true;
        else w.buffer = true;
        return;
      }
      if (w.guarding) return;
      if (w.stagger > 0) {
        if (ultimate) w.ultimateQueued = true;
        else w.buffer = true;
        return;
      }
      const air = w.flight > 0 && !ultimate;
      const line = (w.lineReady || relics.describe().bladeReady) && !ultimate, combo = ultimate ? 0 : line ? 0 : w.nextCombo || 0;
      w.attack = { relicBlade: relics.describe().bladeReady && !ultimate, kind: ultimate ? "ultimate" : line ? "line" : air ? "wing" : combo === 2 ? "heavy" : "slash", combo, time: 0, duration: ultimate ? 1.1 : line ? 0.32 : air ? 0.4 : combo === 2 ? 0.4 : 0.27, face: d.boss.x >= d.player.x ? 1 : -1, hit: false };
      w.nextCombo = line || ultimate ? 0 : (combo + 1) % 3;
      w.buffer = false;
      w.idle = 0;
      if (line) {
        w.lineReady = false;
        w.parryFollow = false;
      }
      if (ultimate) {
        w.ultimateQueued = false;
        w.ultimateImpact = false;
        w.ultimateReleased = false;
        w.ultimateTargetX = clamp(d.player.x + w.attack.face * 205, -240, 240);
        w.resonance = 0;
        w.stats.ultimates++;
      }
      w.stats.swings++;
      w.lunge = air ? 0 : 0.13;
      w.jumpBuffer = 0;
      (_b2 = k.feedback) == null ? void 0 : _b2.call(k, "dash", d.player);
      if (!air || line) sfx(ultimate ? "blade_ultimate_charge" : line ? "blade_line_charge" : combo === 2 ? "blade_heavy_charge" : combo === 1 ? "blade_swing_2" : "blade_swing_1", 0.38);
    }
    for (const [id, tag] of [["blade-slash", "slash"], ["blade-guard", "guard"]]) {
      const b = el(id);
      b.addEventListener("pointerdown", (e) => {
        if (!playable()) return;
        e.preventDefault();
        b.setPointerCapture(e.pointerId);
        held.add(tag);
        tag === "slash" ? strike() : guard(true);
      });
      for (const ev of ["pointerup", "pointercancel", "lostpointercapture"]) b.addEventListener(ev, () => {
        held.delete(tag);
        if (tag === "guard") guard(false);
      });
      b.onclick = (e) => {
        if (e.detail === 0) {
          if (tag === "slash") strike();
          else {
            guard(true);
            getData().weapon.tapGuard = 0.65;
          }
        }
      };
    }
    function changeTouch(id) {
      if (!touchAction || touchAction.button === id) return;
      if (touchAction.button === "blade-slash") held.delete("slash");
      if (touchAction.button === "blade-guard") guard(false);
      for (const b of root.querySelectorAll(".touch-aim")) b.classList.remove("touch-aim");
      touchAction.button = id;
      if (!id) return;
      el(id).classList.add("touch-aim");
      if (id === "blade-slash") {
        held.add("slash");
        strike();
      } else if (id === "blade-guard") guard(true);
      else if (id === "blade-jump") {
        guard(false);
        requestJump();
      } else if (id === "blade-resonance") strike(true);
    }
    function touchTarget(e) {
      for (const id of ["blade-resonance", "blade-guard", "blade-jump", "blade-slash"]) {
        const b = el(id), r = b.getBoundingClientRect();
        if (!b.disabled && e.clientX >= r.left - 3 && e.clientX <= r.right + 3 && e.clientY >= r.top - 3 && e.clientY <= r.bottom + 3) return id;
      }
      return null;
    }
    listen(root, "pointermove", (e) => {
      if ((touchAction == null ? void 0 : touchAction.id) !== e.pointerId) return;
      e.preventDefault();
      changeTouch(touchTarget(e));
    });
    function endTouch(e) {
      if ((touchAction == null ? void 0 : touchAction.id) !== e.pointerId) return;
      changeTouch(null);
      touchAction = null;
      lastTouch = state.time;
      if (root.hasPointerCapture(e.pointerId)) root.releasePointerCapture(e.pointerId);
    }
    for (const ev of ["pointerup", "pointercancel", "lostpointercapture"]) listen(root, ev, endTouch);
    const captureDown = (e) => {
      if (e.pointerType !== "touch" || !e.target.closest(".blade-actions, #blade-resonance") || !playable()) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      if (touchAction) return;
      touchAction = { id: e.pointerId, button: null };
      root.setPointerCapture(e.pointerId);
      changeTouch(touchTarget(e));
      lastTouch = state.time;
    };
    root.addEventListener("pointerdown", captureDown, true);
    listeners.push(() => root.removeEventListener("pointerdown", captureDown, true));
    const captureClick = (e) => {
      if (e.detail > 0 && state.time - lastTouch < 0.9 && e.target.closest(".blade-actions, #blade-resonance")) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    };
    root.addEventListener("click", captureClick, true);
    listeners.push(() => root.removeEventListener("click", captureClick, true));
    listen(window, "blur", () => {
      if (touchAction) {
        changeTouch(null);
        touchAction = null;
      }
    });
    listen(document, "visibilitychange", () => {
      if (document.hidden && touchAction) {
        changeTouch(null);
        touchAction = null;
      }
    });
    for (const [id, x] of [["blade-left", -1], ["blade-right", 1]]) {
      const b = el(id);
      b.onpointerdown = (e) => {
        b.setPointerCapture(e.pointerId);
        move = x;
      };
      for (const ev of ["pointerup", "pointercancel", "lostpointercapture"]) b.addEventListener(ev, () => move = 0);
    }
    el("blade-jump").onclick = () => {
      guard(false);
      requestJump();
    };
    el("blade-resonance").onclick = () => strike(true);
    el("blade-skip").onclick = arm;
    listen(document, "keydown", (e) => {
      if (!playable() || !["KeyJ", "KeyK", "KeyL", "ShiftLeft", "ShiftRight"].includes(e.code)) return;
      e.preventDefault();
      if (e.repeat) return;
      if (e.code === "KeyJ") {
        held.add("slash");
        strike();
      }
      if (e.code === "KeyK") {
        held.add("guard");
        guard(true);
      }
      if (e.code === "KeyL") strike(true);
      if (e.code.startsWith("Shift")) dash();
    });
    listen(document, "keyup", (e) => {
      if (e.code === "KeyJ") held.delete("slash");
      if (e.code === "KeyK") {
        held.delete("guard");
        guard(false);
      }
    });
    listen(window, "blur", release);
    listen(document, "visibilitychange", () => {
      if (document.hidden) release();
    });
    function start(intro = true) {
      var _a2;
      const d = getData();
      release();
      d.weapon = { name: "归梦刃", armed: !intro, guard: 100, guardMax: 100 + d.upgrades.shield * 15 + d.legacy.shieldBonus * 10 + (d.endless ? (state.endlessRun.powers.guard || 0) * 15 : 0), guarding: false, guardAge: 9, broken: 0, attack: null, nextCombo: 0, buffer: false, lineReady: false, contactChain: 0, resonance: 0, idle: 0, flash: 0, stagger: 0, tapGuard: 0, dash: 0, dashCD: 0, jumpBuffer: 0, lunge: 0, airDash: true, wingsAvailable: !!((_a2 = state.dreamGifts) == null ? void 0 : _a2.wings) || d.legacy.practice, flight: 0, flightCD: 0, flightCount: 0, wingFall: false, dive: null, diveFX: null, parryHealCD: 0, stats: { parryHeals: 0, swings: 0, hits: 0, whiffs: 0, heavy: 0, lines: 0, parries: 0, blocks: 0, breaks: 0, ultimates: 0, rain: 0, guardStarts: 0, dashes: 0, cancels: 0, airCuts: 0, dives: 0, diveHits: 0 } };
      d.weapon.guard = d.weapon.guardMax;
      if (intro) {
        d.phase = "arming";
        d.age = 0;
        d.weapon.gatherCues = [];
      }
      sync();
    }
    function arm() {
      var _a2;
      const d = getData();
      if ((d == null ? void 0 : d.phase) !== "arming") return;
      if (!((_a2 = d.weapon.gatherCues) == null ? void 0 : _a2.includes("settle"))) {
        sfx("dream_blade_settle", 0.5);
        (d.weapon.gatherCues || (d.weapon.gatherCues = [])).push("settle");
      }
      d.phase = "enraged";
      d.age = 0;
      d.weapon.armed = true;
      d.attackTimer = 2.1;
      say("归梦刃 · 斩可踏前，空中再跃可掠，守住后反击");
      sfx("blade_arm", 0.5);
      burst(d.player.x, 0, 25, 26);
    }
    function defend(amount) {
      var _a2, _b2, _c, _d, _e, _f;
      const d = getData(), w = d.weapon;
      if (!(w == null ? void 0 : w.guarding)) return false;
      if (w.broken > 0) return false;
      const perfect = w.guardAge <= (d.endless ? 0.26 : 0.44), cost = perfect ? 8 : amount * 2;
      if (w.guard < cost) {
        w.guard = 0;
        w.guarding = false;
        w.broken = 1.7;
        w.stats.breaks++;
        say("晶盾碎开 · 跃过下一刀");
        sfx("blade_guard_break", 0.5);
        return false;
      }
      impact(perfect ? "parry" : "guard", d.player.x, 27, perfect ? 1.2 : 0.7, d.boss.x >= d.player.x ? 1 : -1);
      relics.block(perfect, ["crescent", "mirrors", "storm"].includes((_b2 = (_a2 = d.duel) == null ? void 0 : _a2.action) == null ? void 0 : _b2.kind));
      w.guard -= cost;
      w.stats.blocks++;
      d.stats.blocked++;
      w.flash = 0.3;
      d.invulnerable = 0.22;
      w.resonance = clamp(w.resonance + (perfect ? 22 : 10), 0, 100);
      if (perfect) {
        if (d.endless && state.endlessRun.powers.guard) damage(6 * state.endlessRun.powers.guard, "blade");
        w.stats.parries++;
        if (w.parryHealCD <= 0) {
          const before = d.hp;
          d.hp = Math.min(d.endless ? 80 : 100, d.hp + 2);
          w.parryHealCD = 0.65;
          if (d.hp > before) {
            w.stats.parryHeals++;
            (_c = k.feedback) == null ? void 0 : _c.call(k, "parry", d.player, { text: "完美格挡 +2" });
          }
        }
        w.lineReady = true;
        w.parryFollow = true;
        d.boss.stun = Math.max(d.boss.stun, 0.7);
        d.boss.guard = false;
        say("镜刃相接 · 下一斩归于一线");
      } else say("晶盾接住了刀光");
      if (perfect) {
        d.trauma = Math.max(d.trauma, 0.55);
        if (!d.endless) sfx("blade_parry", 0.8);
      } else sfx("blade_guard", 0.42);
      if (perfect) {
        (_d = k.rhythm) == null ? void 0 : _d.parry();
        (_e = k.presentation) == null ? void 0 : _e.emit("parry", d.player);
      }
      (_f = k.feedback) == null ? void 0 : _f.call(k, perfect ? "parry" : "guard", d.player, { text: perfect ? "完美格挡" : "格挡" });
      burst(d.player.x, 0, 25, 16);
      return true;
    }
    function dash() {
      var _a2;
      if (!playable()) return;
      const d = getData(), w = d.weapon;
      if (w.dashCD > 0) return;
      if (w.attack && w.attack.kind !== "ultimate") {
        w.attack = null;
        w.stats.cancels++;
      }
      w.lunge = 0;
      const dir = move || Math.sign(d.player.vx || 0) || (d.boss.x >= d.player.x ? 1 : -1);
      d.player.x = clamp(d.player.x + dir * 55, -205, 205);
      d.target = null;
      d.invulnerable = Math.max(d.invulnerable, 0.26);
      relics.dash();
      (_a2 = k.feedback) == null ? void 0 : _a2.call(k, "dash", d.player);
      w.dash = 0.2;
      w.dashCD = 0.65;
      w.stats.dashes++;
      if (!d.player.grounded) w.airDash = false;
      impact("dash", d.player.x, 23, 0.8, dir);
      sfx("blade_airdash", 0.32);
    }
    function requestJump() {
      var _a2;
      if (!playable()) return;
      const d = getData(), w = d.weapon;
      if (((_a2 = w.attack) == null ? void 0 : _a2.kind) === "ultimate" && !w.attack.hit) return;
      if (w.dive) return;
      if (w.flight > 0) {
        const delta = d.boss.x - d.player.x;
        w.dive = { time: 0, fromX: d.player.x, fromH: d.player.h, toX: clamp(d.player.x + clamp(delta, -155, 155), -195, 195) };
        w.flight = 0;
        w.guarding = false;
        w.tapGuard = 0;
        w.attack = null;
        w.buffer = false;
        w.lunge = 0;
        w.stats.dives++;
        d.invulnerable = Math.max(d.invulnerable, 0.13);
        sfx("blade_wing_dive", 0.48);
        say("收翼俯冲 · 落点击穿招架");
        return;
      }
      if (!d.player.grounded && w.airDash) {
        if (w.wingsAvailable && w.flightCD <= 0) {
          w.wingFall = false;
          w.flight = 2.1 + (d.endless ? (state.endlessRun.powers.wing || 0) * 0.35 : 0);
          w.flightCD = Math.max(3, 7 - (d.endless ? (state.endlessRun.powers.wing || 0) * 0.5 : 0));
          w.flightCount++;
          w.airDash = false;
          d.invulnerable = Math.max(d.invulnerable, 0.18);
          d.player.vy = 70;
          w.attack = null;
          w.lunge = 0;
          say("梦翼展开 · 快速移位，再按跃俯冲");
          sfx("blade_wings", 0.48);
        } else dash();
        return;
      }
      w.jumpBuffer = 0.14;
      performJump();
    }
    function landDive() {
      const d = getData(), w = d.weapon;
      if (!w.dive) return;
      w.dive = null;
      w.wingFall = false;
      d.player.h = 0;
      d.player.vy = 0;
      d.player.grounded = true;
      d.player.vx = 0;
      const hit = d.boss.hp > 0 && Math.abs(d.player.x - d.boss.x) < 90;
      w.diveFX = { x: d.player.x, time: 0, hit };
      if (hit) {
        d.boss.guard = false;
        d.boss.stun = Math.max(d.boss.stun, 0.5);
        damage(14 + d.upgrades.terrain * 2, "blade");
        w.stats.diveHits++;
        w.resonance = clamp(w.resonance + 16, 0, 100);
        sfx("blade_wing_impact", 0.58);
        say("梦翼破架 · 接斩追击");
      } else {
        sfx("blade_wing_land", 0.38);
        say("梦翼落定 · 更靠近无相再俯冲");
      }
    }
    function performJump() {
      const d = getData(), w = d.weapon;
      if (w.jumpBuffer > 0 && d.player.grounded) {
        d.player.vy = 360;
        d.player.grounded = false;
        d.stats.jumps++;
        w.airDash = true;
        w.jumpBuffer = 0;
        if (w.attack && w.attack.kind !== "ultimate") {
          w.attack = null;
          w.stats.cancels++;
        }
        sfx("blade_jump", 0.32);
      }
    }
    function update(dt) {
      var _a2, _b2, _c, _d, _e, _f, _g;
      ultimateVFX.update(dt);
      const d = getData(), w = d.weapon;
      if (d.stage !== 3 || !w) {
        release();
        return;
      }
      if (d.phase === "arming") {
        const cues = w.gatherCues || (w.gatherCues = []);
        if (d.age >= 0.12 && !cues.includes("gather")) {
          cues.push("gather");
          sfx("dream_regather", 0.5);
        }
        if (d.age >= 3.55 && !cues.includes("settle")) {
          cues.push("settle");
          sfx("dream_blade_settle", 0.5);
        }
        if (d.age >= 4.6) arm();
        return;
      }
      if (!playable()) {
        release();
        return;
      }
      if (w.dive) w.dive.time += dt;
      if (w.diveFX) {
        w.diveFX.time += dt;
        if (w.diveFX.time > 0.65) w.diveFX = null;
      }
      if (w.flight > 0 && w.flight <= dt) {
        w.wingFall = true;
        sfx("blade_wings_close", 0.28);
      }
      w.flight = Math.max(0, w.flight - dt);
      w.flightCD = Math.max(0, w.flightCD - dt);
      w.dash = Math.max(0, w.dash - dt);
      w.dashCD = Math.max(0, w.dashCD - dt);
      w.jumpBuffer = Math.max(0, w.jumpBuffer - dt);
      performJump();
      if (w.lunge > 0) {
        w.lunge -= dt;
        const gap = d.boss.x - d.player.x;
        if (Math.abs(gap) > 38) d.player.x = clamp(d.player.x + Math.sign(gap) * 145 * dt, -205, 205);
      }
      w.guardAge += dt;
      w.parryHealCD = Math.max(0, (w.parryHealCD || 0) - dt);
      w.broken = Math.max(0, w.broken - dt);
      w.flash = Math.max(0, w.flash - dt);
      w.stagger = Math.max(0, w.stagger - dt);
      if (!w.guarding) w.guard = Math.min(w.guardMax, w.guard + dt * (17 + d.upgrades.shield * 2));
      if (w.tapGuard > 0) {
        w.tapGuard -= dt;
        if (w.tapGuard <= 0) guard(false);
      }
      w.idle += dt;
      if (w.idle > 1) w.nextCombo = 0;
      if (w.dive) return;
      const a = w.attack;
      if (a) {
        a.time += dt;
        const active = a.kind === "ultimate" ? 0.6 : a.kind === "heavy" ? 0.17 : 0.085;
        if (a.time >= active && !a.hit) {
          a.hit = true;
          const range = (a.relicBlade ? 215 : a.kind === "ultimate" ? 205 : a.kind === "line" ? 155 : a.kind === "heavy" ? 125 : a.kind === "wing" ? 165 : 108) + (((_b2 = (_a2 = k.rhythm) == null ? void 0 : _a2.describe()) == null ? void 0 : _b2.opening) > 0 ? 40 : 0), near = Math.abs(d.player.x - d.boss.x) <= range && d.player.h < (w.flight > 0 || a.kind === "wing" ? 150 : 105);
          if (a.kind === "ultimate") w.ultimateReleased = true;
          if (near) {
            if (d.boss.guard && a.kind === "slash") {
              w.stats.blocks++;
              say("无相架住镜刃 · 第三斩凝棱破架");
              sfx("blade_boss_guard", 0.45);
              burst(d.boss.x, 0, 30, 10);
            } else {
              const heavy = a.kind === "heavy", line = a.kind === "line", ult = a.kind === "ultimate", wing = a.kind === "wing";
              if (heavy || line || ult) {
                const broke = d.boss.guard;
                if (broke) sfx("blade_break_boss_guard", 0.55);
                d.boss.guard = false;
                d.boss.stun = ult ? 0.65 : broke ? 0.55 : line ? 0.18 : 0.06;
              }
              const rhythmCounter = d.endless && ((_d = (_c = k.rhythm) == null ? void 0 : _c.describe()) == null ? void 0 : _d.opening) > 0;
              const amount = ult ? 25 : wing ? 6 + d.upgrades.volley : line ? 10 + d.upgrades.mirror * 2 : heavy ? 8 + d.upgrades.terrain * 2 : 3 + a.combo;
              damage(amount + relics.strikeBonus(), "blade");
              w.stats.hits++;
              if (wing) w.stats.airCuts++;
              w.stats.heavy += heavy ? 1 : 0;
              w.stats.lines += line ? 1 : 0;
              w.contactChain++;
              w.resonance = clamp(w.resonance + (heavy ? 12 : 7), 0, 100);
              if (w.contactChain % 4 === 0) w.lineReady = true;
              w.flash = 0.12;
              d.trauma = heavy || ult ? 0.65 : 0.25;
              impact(ult ? "ultimate" : line ? "line" : heavy ? "heavy" : "hit", d.boss.x, 32, ult ? 1.6 : heavy ? 1.15 : 0.7, a.face);
              if (ult) {
                w.ultimateImpact = true;
                w.ultimateImpactX = d.boss.x;
                d.hp = Math.min(d.endless ? 80 : 100, d.hp + 10 + d.upgrades.pulse * 4);
                if (!((_f = (_e = d.duel) == null ? void 0 : _e.action) == null ? void 0 : _f.global)) d.hazards = [];
              }
              if (heavy) {
                for (let i = 0; i < Math.min(4, 1 + d.upgrades.volley); i++) d.crystals.push({ x: d.player.x, z: 0, h: 30, age: -i * 0.05, damage: 1 });
                w.stats.rain++;
              }
              burst(d.boss.x, 0, 32, heavy || ult ? 28 : 8);
              if (ult || !rhythmCounter) sfx(wing ? "blade_wing_cut" : ult ? "blade_ultimate_hit" : heavy ? "blade_heavy_hit" : line ? "blade_line_hit" : a.combo === 1 ? "blade_hit_2" : "blade_hit_1", ult ? 0.65 : heavy ? 0.55 : 0.43);
            }
          } else {
            w.stats.whiffs++;
            (_g = k.feedback) == null ? void 0 : _g.call(k, "whiff", d.player);
            sfx("blade_whiff", 0.21);
          }
        }
        if (a.time >= a.duration) {
          w.attack = null;
          if (w.ultimateQueued) {
            w.ultimateQueued = false;
            strike(true);
          } else if (held.has("slash") || w.buffer) strike();
        }
      } else if (w.ultimateQueued && w.stagger <= 0) {
        w.ultimateQueued = false;
        strike(true);
      } else if (held.has("slash") || w.buffer) strike();
    }
    function sync() {
      var _a2;
      const d = getData(), w = d == null ? void 0 : d.weapon;
      if (w) w.touchAction = (touchAction == null ? void 0 : touchAction.button) || null;
      root.hidden = state.mode !== "game" || (d == null ? void 0 : d.stage) !== 3 || !w;
      if (root.hidden) {
        ultimateGuide.hidden = true;
        app.classList.remove("ultimate-teaching");
        ultimateVFX.hide();
        return;
      }
      const intro = d.phase === "arming", play = playable(), finisher = play && d.endless && d.boss.hp <= d.boss.maxHP * 0.05;
      el("blade-slash").classList.toggle("execution-ready", !!finisher);
      setText(el("blade-slash").querySelector("strong"), finisher ? "终斩" : "斩");
      setText(el("blade-slash").querySelector("small"), finisher ? "收梦 · 点此" : "J · 连斩");
      app.classList.toggle("dream-wings", !!(w == null ? void 0 : w.flight));
      setText(el("blade-jump").querySelector("strong"), (w == null ? void 0 : w.flight) > 0 ? "俯" : !d.player.grounded && (w == null ? void 0 : w.wingsAvailable) && w.flightCD <= 0 ? "翼" : "跃");
      setText(el("blade-jump").querySelector("small"), (w == null ? void 0 : w.flight) > 0 ? "再按俯冲" : !d.player.grounded && (w == null ? void 0 : w.wingsAvailable) && w.flightCD <= 0 ? "再按展翼" : "空格 · 跃");
      el("blade-jump").setAttribute("aria-label", (w == null ? void 0 : w.flight) > 0 ? "收翼俯冲，冲破近处无相的招架" : "跳跃，空中再按展开梦翼");
      if (root.dataset.intro !== String(intro)) root.dataset.intro = String(intro);
      el("blade-skip").hidden = !intro;
      for (const id of ["blade-slash", "blade-jump", "blade-guard", "blade-left", "blade-right"]) el(id).disabled = !play;
      const danger = (_a2 = d.duel) == null ? void 0 : _a2.action;
      const near = !!danger && danger.time >= danger.wind - 0.48 && danger.time < danger.wind + 0.18;
      el("blade-guard").classList.toggle("parry-cue", play && near && !d.endless);
      setText(el("blade-guard").querySelector("small"), near ? "此刻守 · 可弹反" : "K · 按住格挡");
      el("blade-guard").classList.toggle("active", !!(w == null ? void 0 : w.guarding));
      el("blade-guard").classList.toggle("broken", (w == null ? void 0 : w.broken) > 0);
      el("blade-guard").style.setProperty("--guard", String(((w == null ? void 0 : w.guard) || 0) / ((w == null ? void 0 : w.guardMax) || 100)));
      el("blade-slash").classList.toggle("line-ready", !!(w == null ? void 0 : w.lineReady));
      el("blade-slash").style.setProperty("--resonance", ((w == null ? void 0 : w.resonance) || 0) + "%");
      const charge = el("blade-resonance"), full = w.resonance >= 100;
      charge.hidden = !play;
      charge.disabled = !full;
      charge.classList.toggle("charged", full);
      charge.dataset.energy = w.resonance <= 0 ? "empty" : full ? "full" : "charging";
      if (w.resonance > (Number(charge.dataset.lastEnergy) || 0)) charge.dataset.gainAt = String(state.time);
      charge.dataset.lastEnergy = String(w.resonance);
      charge.classList.toggle("energy-gain", state.time - Number(charge.dataset.gainAt || -999) < 0.4);
      charge.style.setProperty("--energy", Math.min(100, w.resonance) + "%");
      setText(charge.querySelector("b"), Math.floor(w.resonance) + "%");
      setText(charge.querySelector("small"), w.ultimateQueued ? "已接招 · 随后释放" : d.endless ? full ? "已就绪 · L" : "梦能共鸣" : full ? "点此释放 · L" : "斩 / 守 · 积蓄梦能");
      charge.setAttribute("aria-label", "万梦归一，梦能" + Math.floor(w.resonance) + "/100");
      const appBox = app.getBoundingClientRect(), jumpBox = el("blade-jump").getBoundingClientRect(), guardBox = el("blade-guard").getBoundingClientRect(), bottom = appBox.bottom - jumpBox.top + 5;
      charge.style.right = appBox.right - guardBox.left + 5 + "px";
      charge.style.bottom = bottom + "px";
      ultimateGuide.style.bottom = bottom + charge.getBoundingClientRect().height + 9 + "px";
      ultimateGuide.hidden = d.endless || !play || !full || !!w.ultimateTaught || app.classList.contains("boss-coaching");
      app.classList.toggle("ultimate-teaching", !ultimateGuide.hidden);
      ultimateGuide.textContent = "梦能已满 · 点亮键";
      if (!ultimateGuide.hidden) {
        const box = charge.getBoundingClientRect(), width = Math.min(180, box.left - appBox.left - 24);
        ultimateGuide.style.width = width + "px";
        ultimateGuide.style.left = box.left - appBox.left - width - 10 + "px";
        ultimateGuide.style.right = "auto";
        ultimateGuide.style.bottom = bottom + (box.height - ultimateGuide.getBoundingClientRect().height) / 2 + "px";
      }
      for (const i of root.querySelectorAll("[data-skill]")) {
        const rank = d.upgrades[i.dataset.skill];
        if (i.dataset.rank !== String(rank)) {
          i.dataset.rank = rank;
          i.classList.toggle("inherited", rank > 0);
          i.title = i.textContent + " · " + rank + "阶";
        }
      }
    }
    function draw() {
      var _a2, _b2, _c, _d;
      const d = getData(), w = d.weapon;
      if (!w) return;
      const p = d.player, q = project(p.x, 0, p.h), facing = ((_a2 = w.attack) == null ? void 0 : _a2.face) || (d.boss.x >= p.x ? 1 : -1), t = state.reduced ? 0 : state.time, intro = d.phase === "arming", u = intro ? ease(d.age / 4.1) : 1, a = w.attack, progress = a ? clamp(a.time / a.duration) : 0, cut = a ? ease(clamp((progress - 0.08) / 0.65)) : 0;
      if (w.dive) {
        const q2 = project(w.dive.toX, 0, 0), u2 = clamp(w.dive.time / 0.38);
        ctx.save();
        ctx.strokeStyle = "#e3c8df";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(q2.x - 24, q2.y - 9);
        ctx.lineTo(q2.x, q2.y + 3);
        ctx.lineTo(q2.x + 24, q2.y - 9);
        ctx.moveTo(q2.x, q2.y - 50 + u2 * 35);
        ctx.lineTo(q2.x, q2.y - 5);
        ctx.stroke();
        ctx.restore();
      }
      if (w.diveFX) {
        const f = w.diveFX, q2 = project(f.x, 0, 0), u2 = clamp(f.time / 0.65), span = (1 - Math.pow(1 - u2, 3)) * 65;
        ctx.save();
        ctx.globalAlpha = 1 - u2;
        for (const side of [-1, 1]) polygon([[q2.x + side * 4, q2.y - 75 * (1 - u2)], [q2.x + side * 16, q2.y - 14], [q2.x + side * span, q2.y + 6], [q2.x + side * 10, q2.y + 2]], f.hit ? "#d3dcecba" : "#bcccdc65", "#ded8e8");
        ctx.restore();
      }
      if (w.flight > 0) window.drawDreamWings(ctx, polygon, q.x, q.y, t, 1, Math.min(1, w.flight * 3));
      ctx.save();
      ctx.translate(q.x, q.y);
      ctx.scale(facing, 1);
      if (d.invulnerable > 0) ctx.globalAlpha = 0.65;
      const swing = a ? Math.sin(progress * Math.PI) : 0, lean = a ? (a.combo === 1 ? -3 : 9) * swing : 0, knee = intro ? (1 - u) * 13 : 0, step = ((_b2 = state.gait) == null ? void 0 : _b2.active) ? Math.sin(state.gait.phase) * 4 : 0;
      window.drawDreamHero(ctx, polygon, 0, 0, { walk: (_c = state.gait) == null ? void 0 : _c.active, phase: (_d = state.gait) == null ? void 0 : _d.phase, time: t, lean: lean * 0.35, hurt: d.invulnerable > 0 });
      const angle = a ? a.kind === "line" ? -0.12 : a.kind === "ultimate" ? -2.2 + cut * 4.2 : -2.4 + cut * 4.1 : w.guarding ? -1.45 : -0.65, grip = { x: 10 + lean, y: -24 + knee };
      ctx.strokeStyle = "#eee1f5";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(1, -30 + knee);
      ctx.lineTo(8 + lean, -29 + knee);
      ctx.lineTo(grip.x, grip.y);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-4, -29 + knee);
      ctx.lineTo(grip.x - 5, grip.y + 5);
      ctx.lineTo(grip.x, grip.y);
      ctx.stroke();
      const formed = intro ? ease((d.age - 1.6) / 2) : 1;
      ctx.save();
      ctx.translate(grip.x, grip.y);
      ctx.rotate(angle);
      const heavy = (a == null ? void 0 : a.kind) === "heavy", line = (a == null ? void 0 : a.kind) === "line", ult = (a == null ? void 0 : a.kind) === "ultimate", length = (line ? 116 : heavy ? 91 : ult ? 120 : 72) * formed, width = line ? 1.3 : heavy ? 9 : 4;
      const light = ctx.createLinearGradient(0, -8, length, 8);
      light.addColorStop(0, "#b3d7ee");
      light.addColorStop(0.35 + Math.sin(t) * 0.08, "#f6ddf5");
      light.addColorStop(0.7, "#c0b3eb");
      light.addColorStop(1, "#d2edff");
      for (let i = 0; i < 4; i++) {
        const x = 8 + i * length / 4;
        polygon([[x, -width], [x + length / 4 - 2, -width * 0.7], [x + length / 4 + 2, 0], [x, width]], light, "#f5e8ffb0");
      }
      ctx.strokeStyle = "#d8c6ea";
      ctx.beginPath();
      ctx.moveTo(4, -8);
      ctx.lineTo(4, 8);
      ctx.moveTo(-7, 0);
      ctx.lineTo(8, 0);
      ctx.stroke();
      ctx.restore();
      if (w.dash > 0) {
        ctx.save();
        ctx.globalAlpha = w.dash * 0.8;
        for (let i = 1; i < 5; i++) polygon([[-i * 13, -38], [-i * 13 - 8, 0], [-i * 13 + 7, 0]], "#c1d9f0");
        ctx.restore();
      }
      if ((a == null ? void 0 : a.kind) === "wing") {
        ctx.save();
        ctx.globalAlpha = Math.sin(progress * Math.PI) * 0.8;
        for (let j = 0; j < (state.reduced ? 1 : 3); j++) {
          const x = 8 + j * 15;
          ctx.fillStyle = ["#c6dfea80", "#e0c6e170", "#b4c8e465"][j];
          ctx.strokeStyle = "#dce4ed";
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(x, -55 + j * 5);
          ctx.bezierCurveTo(x + 52, -40, x + 68, -12, x + 16, 41);
          ctx.bezierCurveTo(x + 30, 11, x + 8, -17, x, -55 + j * 5);
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      } else if (a) {
        ctx.save();
        ctx.shadowColor = "#9387c8";
        ctx.shadowBlur = 4;
        ctx.globalAlpha = Math.sin(progress * Math.PI) * 0.8;
        ctx.strokeStyle = heavy ? "#e9badb" : line ? "#e9efff" : "#b9dcf5";
        ctx.lineWidth = heavy ? 5 : 2;
        ctx.beginPath();
        if (line) {
          ctx.moveTo(10, -26);
          ctx.lineTo(155, -26);
        } else ctx.ellipse(10, -23, heavy ? 100 : 82, heavy ? 53 : 44, -0.35, -2.4, -2.4 + cut * 4.1);
        ctx.stroke();
        if (!line) {
          for (let j = 0; j < 4; j++) {
            ctx.strokeStyle = ["#e7b9de88", "#bde3f588", "#c3b5ed88", "#f4def188"][j];
            ctx.lineWidth = (heavy ? 7 : 4) - j * 0.7;
            ctx.beginPath();
            ctx.ellipse(10, -23, (heavy ? 100 : 82) - j * 4, (heavy ? 53 : 44) - j * 2, -0.35, -2.4 + Math.max(0, cut - 0.3) * 4.1, -2.4 + cut * 4.1);
            ctx.stroke();
          }
        }
        if (ult) {
          for (let i = 0; i < 8; i++) {
            const r = 24 + i * 9;
            ctx.strokeStyle = ["#d8c6ed77", "#b2dcef66", "#e6b8db66"][i % 3];
            ctx.beginPath();
            ctx.moveTo(-r, -25 - r * 0.4);
            ctx.lineTo(r, -25 - r * 0.4);
            ctx.lineTo(r * 0.3, -25 + r * 0.3);
            ctx.stroke();
          }
        }
        ctx.restore();
      }
      if (w.guarding || w.flash > 0.15) {
        ctx.globalAlpha = 0.55;
        const r = 30;
        for (let i = 0; i < 6; i++) {
          const an = i * Math.PI / 3;
          polygon([[19, -22], [19 + Math.cos(an) * r, -22 + Math.sin(an) * r], [19 + Math.cos(an + Math.PI / 3) * r, -22 + Math.sin(an + Math.PI / 3) * r]], ["#bddff533", "#dfb5e333", "#c6b7eb33"][i % 3], "#e7ddf5");
        }
      }
      ctx.restore();
      if (intro) {
        const sources = d.legacy.practice ? 4 : Math.max(1, Math.min(4, state.dreamTrace.filter((x) => x.kind === "wish" || x.kind === "nightmare").length));
        for (let i = 0; i < sources * 7; i++) {
          const ang = i * 2.4 + (state.reduced ? 0 : d.age) * 1.3, r = (1 - u) * (80 + i % 5 * 15) + 8, x = q.x + Math.cos(ang) * r, y = q.y - 30 + Math.sin(ang) * r * 0.6;
          polygon([[x - 3, y], [x, y - 7], [x + 5, y + 2]], ["#bbdcf3aa", "#d5b3e6aa", "#ecc5dbaa", "#bdd3edaa"][i % 4]);
        }
        ctx.fillStyle = "#eee0f7";
        ctx.textAlign = "center";
        ctx.font = "italic 13px Georgia";
        ctx.fillText("ALL DREAMS, ONE BLADE", 240, 551);
        ctx.font = "13px Microsoft YaHei";
        ctx.fillText(d.age < 2.5 ? d.legacy.practice ? "试演中的梦，正汇聚于此身。" : "曾经修复的梦，正汇聚于此身。" : "这一次，由我守住梦。", 240, 576);
      }
    }
    const drawBlade = draw;
    function drawComplete() {
      var _a2;
      drawBlade();
      if (((_a2 = getData()) == null ? void 0 : _a2.phase) !== "execution") ultimateVFX.draw();
    }
    return { start, update, landDive, sync, draw: drawComplete, defend, release, jump: requestJump, direction: () => move };
  };
})();
