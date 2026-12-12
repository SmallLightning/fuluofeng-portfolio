var __defProp = Object.defineProperty;
var __defProps = Object.defineProperties;
var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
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
var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));
(function() {
  "use strict";
  const C = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), TAU = Math.PI * 2;
  window.createEndlessRhythm = function({ mode, state, getData, ctx, project, polygon, star, sfx, damage = () => {
  }, active = () => [] }) {
    let r, clock = 0, last = {};
    const enabled = () => {
      var _a;
      return !!((_a = getData()) == null ? void 0 : _a.endless);
    };
    function reset() {
      clock = 0;
      last = {};
      r = { mode, pressure: 0, opening: 0, broken: 0, counters: 0, breaks: 0, breaches: 0, chained: 0, pierces: 0, repulses: 0, clears: 0, zones: [], fx: [], chain: 0, chainTimer: 0, flow: 0, lane: null, routeAge: 0, routeDone: false, waveDone: false, shieldHits: 0, shieldTime: 0, rainReady: 0, rainCharges: 0, mirrorReady: 0, terrainReady: 0, castCount: 0, time: 0, battleTime: 0, offer: null, comboDone: null, lastCast: null };
      getData().rhythm = r;
    }
    function emit(kind, p, life = 1) {
      r.fx.push({ kind, x: p.x || 0, z: p.z || 0, age: 0, life });
      r.fx = r.fx.slice(-14);
    }
    function sound(kind, volume = 0.4) {
      var _a;
      if (clock - ((_a = last[kind]) != null ? _a : -9) < 0.25) return;
      last[kind] = clock;
      sfx("rhythm_" + kind, volume);
    }
    function prime(from, to, name) {
      if (r.waveDone) return;
      r.rainReady = r.mirrorReady = r.terrainReady = 0;
      r[{ volley: "rainReady", mirror: "mirrorReady", terrain: "terrainReady" }[to]] = 3.2;
      r.offer = { from, to, name, remaining: 3.2 };
    }
    function noteCast(kind) {
      if (!enabled()) return;
      r.castCount++;
      if (r.comboDone && kind !== r.comboDone.to) r.comboDone = null;
      r.lastCast = { kind, time: clock };
      if (r.offer && kind !== r.offer.from && kind !== r.offer.to) {
        r.offer = null;
        r.rainReady = r.mirrorReady = r.terrainReady = 0;
      }
      if (kind === "pulse") prime("pulse", "terrain", "回梦聚势");
    }
    function consume(to) {
      var _a;
      const key = { volley: "rainReady", mirror: "mirrorReady", terrain: "terrainReady" }[to];
      if (!enabled() || r[key] <= 0) return false;
      r[key] = 0;
      if (((_a = r.offer) == null ? void 0 : _a.to) === to) {
        r.comboDone = __spreadProps(__spreadValues({}, r.offer), { life: 1.15 });
        r.offer = null;
      }
      return true;
    }
    function takeMirror() {
      return consume("mirror") ? 1 : 0;
    }
    function takeTerrain() {
      return consume("terrain") ? 22 : 0;
    }
    function parry() {
      if (!enabled()) return;
      state.endlessRun.score += 80;
      const d = getData();
      last.pressure = clock;
      r.pressure = Math.min(100, r.pressure + 48);
      r.opening = Math.max(r.opening, 1.25);
      d.boss.stun = Math.max(d.boss.stun, 0.85);
      d.boss.guard = false;
      d.boss.x = C(d.boss.x + (d.boss.x >= d.player.x ? 1 : -1) * 15, -155, 155);
      emit("catch", { x: d.boss.x, z: 0 });
      sound("boss_catch");
      if (r.pressure >= 100) breakArmor();
      d.feedback = { text: r.broken > 0 ? "镜壳崩解" : "弹反失衡", time: 0 };
    }
    function breakArmor() {
      var _a;
      const d = getData();
      r.pressure = 0;
      r.breaks++;
      r.broken = 1.8;
      r.opening = 1.8;
      d.boss.stun = Math.max(d.boss.stun, 1.25);
      d.boss.guard = false;
      if ((_a = d.duel) == null ? void 0 : _a.action) {
        d.duel.action.cancelled = true;
      }
      emit("armor", { x: d.boss.x, z: 0 }, 1.25);
      sound("boss_break", 0.48);
    }
    function counterScale(kind) {
      return enabled() && kind === "blade" && r.opening > 0 ? 1.55 : 1;
    }
    function bossHit(kind, amount) {
      if (!enabled() || kind === "relic") return;
      const d = getData();
      if (kind === "blade" && r.opening > 0) {
        r.opening = 0;
        r.counters++;
        r.pressure = Math.max(0, r.pressure - 18);
        d.boss.x = C(d.boss.x + (d.boss.x >= d.player.x ? 1 : -1) * 34, -155, 155);
        d.boss.stun = Math.max(d.boss.stun, 0.65);
        emit("counter", { x: d.boss.x, z: 0 }, 0.85);
        sound("boss_counter", 0.48);
        d.feedback = { text: "破镜反击 · 镜刃把无相击退", time: 0 };
      } else {
        r.pressure = Math.min(100, r.pressure + Math.min(12, amount * 0.65));
        if (r.pressure >= 100) breakArmor();
      }
      last.pressure = clock;
    }
    function breach(x, z, group) {
      if (!enabled() || group.length < 2) return;
      r.breaches++;
      prime("terrain", "volley", "破阵折穿");
      r.zones.push({ x, z, life: 2.4, age: 0 });
      r.zones = r.zones.slice(-2);
      for (const e of group) {
        if (e.dead || e.crushing) continue;
        const dx = e.x - x, dz = e.z - z, len = Math.max(1, Math.hypot(dx, dz));
        e.x += dx / len * 55;
        e.z += dz / len * 55;
        e.guard = false;
        e.stun = Math.max(e.stun, 0.85);
      }
      getData().bullets = getData().bullets.filter((b) => Math.hypot(b.x - x, b.z - z) > 100);
      emit("breach", { x, z }, 1.1);
      sound("lucid_breach", 0.5);
      getData().feedback = { text: "破阵！3秒内接镜雨 · 前两发折穿", kind: "light", time: 0 };
    }
    function collapse(e) {
      var _a;
      if (!enabled() || e.rhythmEcho || clock - ((_a = last.collapse) != null ? _a : -9) < 0.8) return [];
      last.collapse = clock;
      const next = active().filter((o) => o !== e && Math.hypot(o.x - e.x, o.z - e.z) < 175).sort((a, b) => Math.hypot(a.x - e.x, a.z - e.z) - Math.hypot(b.x - e.x, b.z - e.z)).slice(0, 2);
      r.chained += next.length;
      if (next.length) {
        r.fx.push({ kind: "collapse", x: e.x, z: e.z, targets: next.map((o) => ({ x: o.x, z: o.z })), age: 0, life: 1.05 });
        sound("lucid_cascade");
      }
      return next;
    }
    function shieldBlock() {
      if (!enabled()) return;
      r.shieldHits = clock - r.shieldTime < 1.4 ? r.shieldHits + 1 : 1;
      r.shieldTime = clock;
      if (r.shieldHits < 3) return;
      r.shieldHits = 0;
      r.repulses++;
      prime("shield", "mirror", "守势反制");
      for (const e of active()) {
        const len = Math.max(1, Math.hypot(e.x, e.z));
        if (len < 130) {
          e.x += e.x / len * 45;
          e.z += e.z / len * 45;
          e.stun = Math.max(e.stun, 0.65);
        }
      }
      getData().bullets = getData().bullets.filter((b) => Math.hypot(b.x, b.z) > 145);
      emit("repulse", { x: 0, z: 0 });
      sound("lucid_repel");
    }
    function takeRain() {
      if (!consume("volley")) return 0;
      r.rainCharges += 2;
      return 2;
    }
    function pierce(e, crystal) {
      if (!enabled() || !crystal.rhythmPierce && !r.zones.some((z) => Math.hypot(e.x - z.x, e.z - z.z) < 112)) return;
      const len = Math.max(1, Math.hypot(crystal.vx, crystal.vz)), nx = crystal.vx / len, nz = crystal.vz / len;
      const next = active().filter((o) => o !== e && Math.hypot(o.x - e.x, o.z - e.z) < (crystal.rhythmPierce ? 175 : 130) && (o.x - e.x) * nx + (o.z - e.z) * nz > (crystal.rhythmPierce ? -30 : 0) && Math.abs((o.x - e.x) * nz - (o.z - e.z) * nx) < (crystal.rhythmPierce ? 100 : 42)).sort((a, b) => Math.hypot(a.x - e.x, a.z - e.z) - Math.hypot(b.x - e.x, b.z - e.z))[0];
      if (next) {
        r.pierces++;
        damage(next, crystal.damage * 0.7, "rhythm");
        r.fx.push({ kind: "pierce", x: e.x, z: e.z, tx: next.x, tz: next.z, age: 0, life: 0.5 });
        sound("lucid_pierce", 0.3);
      }
    }
    function waveClear() {
      if (!enabled() || r.waveDone) return;
      r.waveDone = true;
      r.offer = r.comboDone = null;
      r.rainReady = r.mirrorReady = r.terrainReady = 0;
      r.clears++;
      const d = getData();
      d.bullets = [];
      for (const k in d.cooldowns) d.cooldowns[k] = Math.max(0, d.cooldowns[k] - 1);
      emit("clear", { x: 0, z: 0 }, 1.3);
      sound("lucid_clear", 0.42);
      d.feedback = { text: "梦潮退去 · 收好这一击的余韵", kind: "light", time: 0 };
    }
    function waveStart() {
      if (r) {
        r.waveDone = false;
        r.offer = r.comboDone = null;
        r.rainReady = r.mirrorReady = r.terrainReady = 0;
      }
    }
    function ring(g, next) {
      if (!enabled()) return;
      const d = getData();
      r.chain = r.chainTimer > 0 ? Math.min(3, r.chain + 1) : 1;
      r.chainTimer = 6;
      r.flow = r.chain;
      r.lane = next ? { x: g.x, z: g.y, tx: next.x, tz: next.y, life: 4.2 } : null;
      d.windAssist = Math.max(d.windAssist, 0.95 + r.chain * 0.18);
      if (r.chain === 3) {
        d.remaining = Math.min(window.dreamFlightTimeCap(state.endlessRun), d.remaining + 3);
        d.windAssist = Math.max(d.windAssist, 1.7);
      }
      const notice = d.windEvents[d.windEvents.length - 1];
      if ((notice == null ? void 0 : notice.kind) === "ring") notice.text = r.chain === 3 ? "风路贯通！ 乘风收梦" : "风路连携 " + r.chain + "/3 · 追下一环";
      sound("wind_" + r.chain, 0.44);
    }
    function routeReady(dt) {
      if (!enabled()) return true;
      r.routeAge += dt;
      if (!r.routeDone) {
        r.routeDone = true;
        emit("windFinish", { x: getData().player.x, z: getData().player.y }, 0.8);
      }
      return r.routeAge >= 0.7;
    }
    function routeStart() {
      if (r) {
        r.routeAge = 0;
        r.routeDone = false;
      }
    }
    function update(dt) {
      var _a, _b;
      if (!enabled()) return;
      clock += dt;
      r.time = clock;
      if (mode === "lucid" && getData().phase === "battle") r.battleTime += dt;
      r.mirrorReady = Math.max(0, r.mirrorReady - dt);
      r.terrainReady = Math.max(0, r.terrainReady - dt);
      if (r.comboDone) {
        r.comboDone.life -= dt;
        if (r.comboDone.life <= 0) r.comboDone = null;
      }
      if (r.offer) {
        r.offer.remaining -= dt;
        if (r.offer.remaining <= 0) r.offer = null;
      }
      r.rainReady = Math.max(0, r.rainReady - dt);
      r.opening = Math.max(0, r.opening - dt);
      r.broken = Math.max(0, r.broken - dt);
      r.chainTimer = Math.max(0, r.chainTimer - dt);
      if (!r.chainTimer) {
        r.chain = 0;
        r.flow = 0;
      }
      r.fx.forEach((f) => f.age += dt);
      r.fx = r.fx.filter((f) => f.age < f.life).slice(-14);
      r.zones.forEach((z) => {
        z.life -= dt;
        z.age += dt;
      });
      r.zones = r.zones.filter((z) => z.life > 0);
      if (mode === "boss" && clock - ((_a = last.pressure) != null ? _a : clock) > 2) r.pressure = Math.max(0, r.pressure - dt * 7);
      if (mode === "lucid") {
        for (const e of active()) if (r.zones.some((z) => Math.hypot(e.x - z.x, e.z - z.z) < 95)) {
          e.guard = false;
          e.stun = Math.max(e.stun, 0.06);
        }
      }
      if (mode === "flight") {
        const d = getData();
        if (r.lane) r.lane.life -= dt;
        d.rhythmPull = false;
        for (const f of d.fragments) f.rhythmPulled = false;
        if (((_b = r.lane) == null ? void 0 : _b.life) > 0) {
          const l = r.lane, dx = l.tx - l.x, dz = l.tz - l.z, len2 = dx * dx + dz * dz;
          for (const f of d.fragments) {
            const u = C(((f.x - l.x) * dx + (f.y - l.z) * dz) / Math.max(1, len2)), x = l.x + dx * u, z = l.z + dz * u;
            if (Math.hypot(f.x - x, f.y - z) < 75) f.rhythmPulled = true;
          }
          d.rhythmPull = true;
        }
      }
    }
    function draw(layer = "all") {
      var _a;
      if (!enabled()) return;
      const d = getData();
      if (mode === "boss" && d.boss.hp <= 0) return;
      ctx.save();
      if (layer !== "front" && mode === "boss") {
        const q = project(d.boss.x, 0, 65);
        for (let j = 0; j < 3; j++) {
          const x = q.x + (j - 1) * 24, y = q.y - 15 + Math.abs(j - 1) * 16, lit = r.opening > 0;
          ctx.globalAlpha = lit ? 0.12 : 0.42;
          const g = ctx.createLinearGradient(x - 12, y - 30, x + 16, y + 25);
          g.addColorStop(0, "#a8bed277");
          g.addColorStop(0.48, "#ede5ee88");
          g.addColorStop(0.58, "#b9d6e344");
          g.addColorStop(1, "#6f6c9977");
          polygon([[x - 11, y - 30], [x + 14, y - 22], [x + 10, y + 27], [x - 13, y + 20]], g, "#b4d1e399");
          if (!lit) {
            ctx.globalAlpha = 0.8;
            ctx.strokeStyle = "#d0e8ec";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(x - 7, y + 19);
            ctx.lineTo(x - 7 + 17 * C(r.pressure / 100), y + 19);
            ctx.stroke();
          }
        }
        if (r.opening > 0) {
          ctx.globalAlpha = 0.65;
          ctx.strokeStyle = "#c4eff4";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(q.x, q.y + 12, 48, 24, -0.3, 0, TAU);
          ctx.stroke();
          ctx.font = "bold 15px Microsoft YaHei";
          ctx.fillStyle = "#d5f0ef";
          ctx.textAlign = "center";
          ctx.fillText("破绽", q.x, q.y - 42);
        }
      }
      if (layer !== "front") for (const z of r.zones) {
        const q = project(z.x, z.z, 1), open = C(z.age / 0.22), fade = Math.min(1, z.life);
        ctx.save();
        ctx.translate(q.x, q.y);
        ctx.globalAlpha = fade;
        polygon([[-78 * open, -6], [-31 * open, -15], [-4, -5], [26 * open, -10], [79 * open, 5], [21 * open, 4], [-6, 11], [-38 * open, 1]], "#172338c9", "#c8c5df99");
        for (let j = 0; j < 3; j++) {
          const x = (j - 1) * 43 * open;
          polygon([[x - 14, -7], [x + 6, -13 - open * 5], [x + 19, -5], [x - 2, 1]], "#b9bbd53d", "#c6d8e97a");
        }
        ctx.restore();
      }
      if (layer !== "front" && mode === "flight" && ((_a = r.lane) == null ? void 0 : _a.life) > 0) {
        const l = r.lane;
        for (let j = 0; j < 3; j++) {
          const a = project(l.x, l.z + (j - 1) * 16), b = project(l.tx, l.tz + (j - 1) * 16), w = 3 + j;
          ctx.globalAlpha = Math.min(1, l.life / 0.8) * 0.54;
          const g = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
          g.addColorStop(0, "#c5e1ed00");
          g.addColorStop(0.4, ["#c3dde947", "#d9c4ec47", "#e6c7dc47"][j]);
          g.addColorStop(1, "#c6e4ed09");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y - w);
          ctx.bezierCurveTo(a.x + (b.x - a.x) * 0.35, a.y - 35 - w, b.x - (b.x - a.x) * 0.3, b.y + 30 - w, b.x, b.y);
          ctx.bezierCurveTo(b.x - (b.x - a.x) * 0.3, b.y + 30 + w, a.x + (b.x - a.x) * 0.35, a.y - 35 + w, a.x, a.y + w);
          ctx.fill();
          ctx.strokeStyle = ["#baddea99", "#d9c8e799", "#dfc3d999"][j];
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.bezierCurveTo(a.x + (b.x - a.x) * 0.35, a.y - 35, b.x - (b.x - a.x) * 0.3, b.y + 30, b.x, b.y);
          ctx.stroke();
        }
      }
      if (layer !== "back") for (const f of r.fx) {
        const q = project(f.x, f.z, 30), u = C(f.age / f.life);
        ctx.globalAlpha = 1 - u;
        ctx.save();
        ctx.translate(q.x, q.y);
        ctx.strokeStyle = "#c6e2eb";
        ctx.fillStyle = "#c8d6ed44";
        ctx.lineWidth = 1.6;
        const motion = state.reduced ? 0.25 : 1, open = 1 - Math.pow(1 - C(u * 2), 3);
        if (f.kind === "armor") {
          for (let j = 0; j < 3; j++) {
            ctx.save();
            ctx.translate((j - 1) * u * 110 * motion, -35 + u * u * 95 * motion);
            ctx.rotate((j - 1) * u * 0.85 * motion);
            polygon([[-16, -40], [19, -28], [12, 33], [-17, 21]], "#8298b593", "#dedeea");
            polygon([[-14, -36], [17, -26], [-2, 6]], "#d8e0e680");
            ctx.restore();
          }
        } else if (f.kind === "counter") {
          const sweep = open * 2.5;
          ctx.rotate(-0.35);
          ctx.beginPath();
          ctx.arc(0, 0, 108, -2.8, -2.8 + sweep);
          ctx.arc(-6, 3, 82, -2.8 + sweep, -2.8, true);
          ctx.closePath();
          ctx.fillStyle = "#dbdcebd9";
          ctx.fill();
          ctx.strokeStyle = "#b9dfea";
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(-100, 12);
          ctx.quadraticCurveTo(0, 35, 100, -22);
          ctx.lineWidth = 2.8;
          ctx.stroke();
        } else if (f.kind === "catch") {
          ctx.rotate(0.25);
          for (const side of [-1, 1]) {
            const offset = (1 - open) * 42;
            polygon([[side * (7 + offset), -48], [side * (20 + offset), -25], [side * (8 + offset), 48], [side * (2 + offset), 20]], side < 0 ? "#badbe9b0" : "#dec5dfa0", "#e0e6ef");
          }
        } else if (f.kind === "pierce") {
          const to = project(f.tx, f.tz, 30), dx = to.x - q.x, dy = to.y - q.y, len = Math.hypot(dx, dy);
          ctx.rotate(Math.atan2(dy, dx));
          const reach = len * open;
          polygon([[0, -4], [reach - 12, -7], [reach + 15, 0], [reach - 12, 7], [0, 4]], "#c6e1e9b0", "#e0e5f0");
          ctx.strokeStyle = "#d7c3e9";
          ctx.beginPath();
          ctx.moveTo(0, -10);
          ctx.lineTo(reach, -4);
          ctx.moveTo(0, 10);
          ctx.lineTo(reach, 4);
          ctx.stroke();
        } else if (f.kind === "collapse") {
          for (const target of f.targets || []) {
            const v = project(target.x, target.z, 30), dx = v.x - q.x, dy = v.y - q.y, k = C((u - 0.1) / 0.65);
            ctx.strokeStyle = "#b4a5d8";
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(dx * k, dy * k);
            ctx.stroke();
            ctx.save();
            ctx.translate(dx, dy);
            const width = 26 * (1 - C((u - 0.18) / 0.65));
            for (const side of [-1, 1]) polygon([[side * (width + 3), -38], [side * (width + 10), -31], [side * (width + 10), 28], [side * (width + 3), 38]], "#a796c873", "#e0cee9");
            ctx.restore();
          }
        } else if (f.kind === "repulse") {
          const radius = 35 + open * 90;
          for (let j = 0; j < 6; j++) {
            const a = j * TAU / 6;
            ctx.save();
            ctx.rotate(a);
            polygon([[radius - 24, -3], [radius - 10, -17], [radius + 9, -11], [radius + 18, 0], [radius + 6, 13], [radius - 12, 15]], ["#b7dfe656", "#d3c5e95e", "#e4bfd753"][j % 3], "#c9dfeb");
            ctx.restore();
          }
        } else if (f.kind === "breach") {
          for (const side of [-1, 1]) {
            ctx.save();
            ctx.translate(side * open * 44, open * 12);
            ctx.rotate(side * open * 0.12);
            polygon([[side * 8, -5], [side * 62, -14], [side * 72, 5], [side * 24, 19]], "#7380999c", "#cdd3e3");
            ctx.restore();
          }
        } else if (f.kind === "clear") {
          ctx.strokeStyle = "#bdcde5";
          ctx.lineWidth = 1;
          for (let j = 0; j < 3; j++) {
            const y = 30 + u * 70 + j * 15;
            ctx.globalAlpha = (1 - u) * (0.5 - j * 0.12);
            ctx.beginPath();
            ctx.moveTo(-240, y);
            ctx.bezierCurveTo(-110, y - 18, 100, y + 15, 240, y - 5);
            ctx.stroke();
          }
        } else if (f.kind === "windFinish") {
          const spread = open * 80;
          for (const side of [-1, 1]) {
            ctx.strokeStyle = side < 0 ? "#b9dce8" : "#ddc7e8";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(side * spread, 45);
            ctx.bezierCurveTo(side * (spread + 32), 5, side * (spread + 20), -32, side * 8, -54);
            ctx.stroke();
          }
        }
        ctx.restore();
      }
      ctx.restore();
    }
    return { reset, parry, counterScale, bossHit, breach, collapse, shieldBlock, noteCast, takeRain, takeMirror, takeTerrain, pierce, waveClear, waveStart, ring, routeReady, routeStart, update, draw, describe: () => r };
  };
})();
