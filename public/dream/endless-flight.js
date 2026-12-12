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
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  window.dreamFlightTimeCap = (run) => {
    var _a;
    return 60 + (((_a = run == null ? void 0 : run.powers) == null ? void 0 : _a.time) || 0) * 5;
  };
  window.createEndlessFlight = function({ state, getData, ctx, project, polygon, star, sfx, offer, end }) {
    const marks = window.createDreamCombatFeedback({ ctx, state, project: (x, z) => project(x, z), sfx, label: "连收" });
    const rhythm = window.createEndlessRhythm({ mode: "flight", state, getData, ctx, project, polygon, star, sfx });
    let previousCD = 0;
    function cue(kind, text, x, y) {
      const d = getData();
      d.windEvents.push({ kind, text, x, y, age: 0 });
      d.windEvents = d.windEvents.slice(-8);
      if (kind === "ring" || kind === "boost") d.windImpact = Math.max(d.windImpact || 0, kind === "ring" ? 0.6 : 0.35);
    }
    function boostCD() {
      const r = state.endlessRun || { round: 1, powers: {} };
      return Math.max(2.4, 3.6 + Math.min(6, (r.round - 1) * 0.5) - Math.min(1.2, (r.powers.wind || 0) * 0.2));
    }
    function boost() {
      const d = getData();
      if (!d.endless || d.cooldown > 0) return;
      const v = d.lastHeading || { x: 1, y: 0 };
      d.windHeading = __spreadValues({}, v);
      d.windAssist = Math.max(d.windAssist || 0, 0.72);
      d.dash = 0.72;
      d.windCooldown = boostCD();
      d.cooldown = d.windCooldown;
      previousCD = d.cooldown;
      d.player.vx = v.x * 610;
      d.player.vy = v.y * 610;
      d.windLaunches = (d.windLaunches || 0) + 1;
      d.target = null;
      cue("boost", "乘风！", d.player.x, d.player.y);
      sfx("flight_wind_launch", 0.48);
    }
    function resetRoute() {
      rhythm.routeStart();
      const d = getData(), r = state.endlessRun;
      d.gates = Array.from({ length: Math.min(8, 3 + Math.floor((r.round - 1) / 3)) }, (_, i) => ({ x: 240 + i * (1320 / Math.max(2, Math.min(8, 3 + Math.floor((r.round - 1) / 3)) - 1)) + r.round % 2 * 45, y: 340 + (i + r.round) % 3 * 125, passed: false }));
      d.storms = Array.from({ length: Math.min(6, 2 + Math.floor(r.round / 2)) }, (_, i) => ({ x: 260 + (i * 313 + r.round * 79) % 1300, y: 300 + (i * 137 + r.round * 53) % 420, phase: i * 0.65 }));
      d.routeShield = (r.powers.shelter || 0) > 0;
      d.fragments = Array.from({ length: Math.min(27, 9 + Math.floor((r.round - 1) * 1.5)) }, (_, i) => ({ id: i, x: 140 + (i * 0.61803398875 + r.round * 0.071) % 1 * 1460, y: 280 + (i * 0.41421356237 + r.round * 0.041) % 1 * 440, collected: false }));
    }
    function reset() {
      const d = getData();
      if (!d.endless) return;
      marks.reset();
      rhythm.reset();
      d.viewZoom = 1;
      previousCD = 0;
      d.windAssist = 0;
      d.windEvents = [];
      d.windImpact = 0;
      d.windVisual = { x: 1, y: 0 };
      d.windTrail = [];
      d.windSample = 0;
      d.windCooldown = boostCD();
      d.remaining = 45;
      d.gateCount = 0;
      d.flightClock = 0;
      d.stormInvulnerable = 0;
      resetRoute();
    }
    function collect(fragment) {
      var _a, _b;
      const d = getData(), r = state.endlessRun;
      if (!d.endless) return;
      r.combo = r.comboAge < 3 + (r.powers.magnet || 0) * 0.4 ? r.combo + 1 : 1;
      r.comboAge = 0;
      const score = 100 + Math.min(8, r.combo) * 25;
      r.score += score;
      cue(((_a = fragment == null ? void 0 : fragment.capture) == null ? void 0 : _a.helperId) ? "helper" : "collect", (((_b = fragment == null ? void 0 : fragment.capture) == null ? void 0 : _b.helperId) ? "引梦灵带回 +" : "+") + score, d.player.x, d.player.y);
      marks.combo(r.combo, "连收");
      d.remaining = Math.min(window.dreamFlightTimeCap(r), d.remaining + 0.8);
    }
    function update(dt, relics) {
      const d = getData(), r = state.endlessRun;
      if (!d.endless || r.finished) return;
      rhythm.update(dt);
      marks.update(dt);
      d.windEvents.forEach((e) => e.age += dt);
      d.windEvents = d.windEvents.filter((e) => e.age < 1);
      d.windImpact = Math.max(0, d.windImpact - dt * 2.6);
      d.windAssist = Math.max(0, (d.windAssist || 0) - dt);
      if (previousCD > 0 && d.cooldown <= 0) sfx("flight_wind_ready", 0.25);
      previousCD = d.cooldown;
      d.flightClock += dt;
      r.comboAge += dt;
      d.remaining = Math.max(0, d.remaining - dt);
      d.stormInvulnerable = Math.max(0, d.stormInvulnerable - dt);
      const a = d.player;
      const wanted = Math.atan2(a.vy || 0, a.vx || 1e-3), old = Math.atan2(d.windVisual.y, d.windVisual.x), delta = Math.atan2(Math.sin(wanted - old), Math.cos(wanted - old)), angle = old + delta * (1 - Math.exp(-dt * 9));
      d.windVisual = { x: Math.cos(angle), y: Math.sin(angle) };
      d.windTrail.forEach((v) => v.age += dt);
      d.windTrail = d.windTrail.filter((v) => v.age < 0.65);
      d.windSample += dt;
      if ((d.windAssist > 0 || d.tailwind > 0) && d.windSample >= 0.025) {
        d.windSample = 0;
        d.windTrail.push({ x: a.x, y: a.y, nx: -d.windVisual.y, ny: d.windVisual.x, age: 0 });
        d.windTrail = d.windTrail.slice(-28);
      }
      for (const g of d.gates) if (!g.passed && Math.hypot(a.x - g.x, a.y - g.y) < 42) {
        g.passed = true;
        d.gateCount++;
        d.cooldown = Math.max(0, d.cooldown - 1.4);
        d.remaining = Math.min(window.dreamFlightTimeCap(r), d.remaining + 2 + (r.powers.wind || 0));
        r.score += 180;
        const v = d.lastHeading || { x: 1, y: 0 };
        d.windHeading = __spreadValues({}, v);
        d.windAssist = Math.max(d.windAssist || 0, 0.95);
        d.windLaunches = (d.windLaunches || 0) + 1;
        a.vx = v.x * 610;
        a.vy = v.y * 610;
        d.effects.push({ x: g.x, y: g.y, time: 0, kind: "collect" });
        cue("ring", "穿环加速！ +180", g.x, g.y);
        rhythm.ring(g, d.gates.find((next) => !next.passed));
        relics == null ? void 0 : relics.onRing();
      }
      for (const h of d.storms) {
        if ((h.calmUntil || 0) > d.flightClock) continue;
        const age = (d.flightClock + h.phase) % 5;
        if (age > 1.5 && age < 3.6 && Math.hypot(a.x - h.x, a.y - h.y) > 57 && Math.hypot(a.x - h.x, a.y - h.y) < 100) relics == null ? void 0 : relics.nearMiss();
        if (age > 1.5 && age < 3.6 && Math.hypot(a.x - h.x, a.y - h.y) < 57 && d.stormInvulnerable <= 0) {
          d.stormInvulnerable = 1.6;
          if (relics == null ? void 0 : relics.shieldHit()) {
          } else if (d.routeShield) {
            d.routeShield = false;
            sfx("finale_shield_contact", 0.3);
          } else {
            d.remaining = Math.max(0, d.remaining - 4);
            r.combo = 0;
            relics == null ? void 0 : relics.onHurt();
            sfx("flight_dash", 0.3);
          }
          d.effects.push({ x: a.x, y: a.y, time: 0, kind: "dash" });
        }
      }
      if (d.remaining <= 0 && (relics == null ? void 0 : relics.preventDeath())) return;
      if (d.remaining <= 0) {
        d.phase = "endless-over";
        end("风的回廊，暂歇于此");
        return;
      }
      if (d.fragments.every((f) => f.collected) && rhythm.routeReady(dt)) {
        r.round++;
        d.remaining = Math.min(window.dreamFlightTimeCap(r), d.remaining + 10);
        r.score += 500;
        sfx("flight_restored", 0.45);
        resetRoute();
        if ((r.round - 1) % 2 === 0) offer(() => {
        });
      }
    }
    function draw() {
      var _a;
      const d = getData();
      if (!d.endless) return;
      rhythm.draw();
      ctx.save();
      for (const g of d.gates) {
        const p = project(g.x, g.y);
        ctx.globalAlpha = g.passed ? 0.2 : 0.9;
        ctx.strokeStyle = g.passed ? "#b7a8ce" : "#b9e1ed";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, 27 * (d.viewZoom || 1), 45 * (d.viewZoom || 1), -0.3, 0, Math.PI * 2);
        ctx.stroke();
        for (let j = 0; j < 5; j++) {
          const a = d.flightClock * 1.6 + j * Math.PI * 2 / 5;
          star(p.x + Math.cos(a) * 27, p.y + Math.sin(a) * 45, 2, 0.8);
        }
        polygon([[p.x - 8, p.y], [p.x + 8, p.y], [p.x + 1, p.y - 7]], "#d7ecf1");
      }
      ctx.globalAlpha = 1;
      for (const h of d.storms) {
        const p = project(h.x, h.y), age = (d.flightClock + h.phase) % 5, calm = (h.calmUntil || 0) > d.flightClock, active = !calm && age > 1.5 && age < 3.6;
        ctx.save();
        ctx.globalAlpha = calm ? 0.2 : active ? 0.8 : age < 1.5 ? 0.45 : 0.12;
        ctx.strokeStyle = calm ? "#bfe5e7" : active ? "#d185a4" : "#dbb6d0";
        ctx.setLineDash(active ? [] : [4, 7]);
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, 57, 57, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        for (let j = 0; j < 5; j++) {
          const a = j * Math.PI * 2 / 5 + (state.reduced ? 0 : d.flightClock * 0.4), rr = active ? 45 : 18;
          polygon([[p.x + Math.cos(a) * rr, p.y + Math.sin(a) * rr], [p.x + Math.cos(a + 0.4) * rr * 0.4, p.y + Math.sin(a + 0.4) * rr * 0.4], [p.x, p.y]], active ? "#36203699" : "#aa96ba22", "#cba9cf66");
        }
        ctx.restore();
      }
      if (((_a = d.windTrail) == null ? void 0 : _a.length) > 1) {
        const history = d.windTrail;
        ctx.save();
        for (let j = 0; j < (state.reduced ? 2 : 7); j++) {
          const offset = (j - (state.reduced ? 0.5 : 3)) * 7;
          ctx.lineWidth = j % 3 ? 1 : 1.6;
          for (let i = 1; i < history.length; i++) {
            const from = history[i - 1], to = history[i], a = project(from.x + from.nx * offset, from.y + from.ny * offset), b = project(to.x + to.nx * offset, to.y + to.ny * offset);
            ctx.strokeStyle = ["#c4e2ed", "#e4c4ed", "#c3cfeb"][j % 3];
            ctx.globalAlpha = (1 - from.age / 0.65) * 0.6;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.quadraticCurveTo((a.x + b.x) / 2, (a.y + b.y) / 2, b.x, b.y);
            ctx.stroke();
          }
        }
        ctx.restore();
      }
      ctx.restore();
      const rank = { ring: 4, helper: 3, boost: 2, collect: 1 }, notice = [...d.windEvents].filter((e) => e.age < 0.85).sort((a, b) => rank[b.kind] - rank[a.kind] || a.age - b.age)[0];
      for (const e of d.windEvents) {
        const q = project(e.x, e.y), u = e.age;
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - u);
        ctx.textAlign = "center";
        ctx.font = (e.kind === "collect" ? "bold 17px" : "bold 19px") + " Microsoft YaHei";
        ctx.fillStyle = e.kind === "ring" ? "#c2e5f1" : e.kind === "boost" ? "#e5d2ef" : "#ead8ef";
        ctx.strokeStyle = "#1d2943";
        ctx.lineWidth = 3;
        if (e === notice) {
          const half = ctx.measureText(e.text).width / 2, x = clamp(q.x, half + 10, 470 - half);
          ctx.strokeText(e.text, x, q.y + 34 + u * 22);
          ctx.fillText(e.text, x, q.y + 34 + u * 22);
        }
        if (["ring", "boost"].includes(e.kind)) {
          ctx.lineWidth = 1.8;
          for (let j = 0; j < 3; j++) {
            ctx.globalAlpha = (1 - u) * (0.6 - j * 0.13);
            const radius = 12 + Math.sin(Math.min(1, u * 1.4) * Math.PI / 2) * (50 + j * 12);
            ctx.strokeStyle = ["#b9ddeb", "#e8c9e3", "#cebfed"][j];
            ctx.beginPath();
            ctx.ellipse(q.x, q.y, radius, radius * (e.kind === "ring" ? 0.65 : 0.3), -0.2, Math.PI * 0.1 + j * 0.5, Math.PI * 1.4 + j * 0.5);
            ctx.stroke();
          }
        }
        ctx.restore();
      }
      marks.draw();
    }
    function dSafeEvents() {
      return (getData().windEvents || []).map((e) => ({ kind: e.kind, text: e.text, age: e.age }));
    }
    return { reset, collect, update, draw, boost, describe: () => {
      var _a;
      return { rhythm: rhythm.describe(), cooldown: boostCD(), active: getData().windAssist > 0, launches: getData().windLaunches || 0, trailPoints: ((_a = getData().windTrail) == null ? void 0 : _a.length) || 0, visual: getData().windVisual, feedback: { events: dSafeEvents(), impact: getData().windImpact }, combo: marks.describe() };
    }, guidance: () => {
      var _a;
      const d = getData(), g = d.gates.find((x) => !x.passed);
      return { title: "穿风续梦 · 第 " + (((_a = state.endlessRun) == null ? void 0 : _a.round) || 1) + " 段", detail: "梦片 " + d.fragments.filter((f) => f.collected).length + "/" + d.fragments.length + " · 风环 " + d.gates.filter((g2) => g2.passed).length + "/" + d.gates.length + "（奖励）", x: (g == null ? void 0 : g.x) || d.player.x, y: (g == null ? void 0 : g.y) || d.player.y };
    } };
  };
})();
