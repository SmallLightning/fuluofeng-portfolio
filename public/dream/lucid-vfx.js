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
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ease = (x) => {
    x = clamp(x);
    return x * x * (3 - 2 * x);
  };
  window.DREAM_EFFECT_BEATS = { pillar: { launch: 0.42, impact: 1.02 }, volley: { firstShot: 0.45, interval: 0.09 }, mirror: { capture: 0.18, snap: 1.5 } };
  window.createLucidVFX = function(ctx, images, state, project, polygon, star) {
    const B = window.DREAM_EFFECT_BEATS, cache = /* @__PURE__ */ new Map(), colors = ["#b8ddf4", "#e5b7dc", "#c5b0ed", "#f0d1a9", "#9edbd8", "#eee1f1"];
    const ready = (im) => (im == null ? void 0 : im.complete) && im.naturalWidth > 0;
    const motion = window.DreamActorMotion, rigs = /* @__PURE__ */ new WeakMap();
    function rig(e) {
      if (!rigs.has(e)) rigs.set(e, motion.create(e.id * 1.37));
      return rigs.get(e);
    }
    function animate(d, dt) {
      var _a, _b, _c, _d;
      if (d.phase !== "battle" || d.lesson && !d.lesson.done && !d.lesson.used) return;
      for (const e of d.enemies) {
        if (e.dead || e.age < 0 || e.crushing) continue;
        const m = rig(e), t = m.time + e.id * 1.37, face = e.type === "charger" ? Math.abs((_b = (_a = e.attackDir) == null ? void 0 : _a.x) != null ? _b : -e.x) > 0.05 ? ((_d = (_c = e.attackDir) == null ? void 0 : _c.x) != null ? _d : -e.x) > 0 ? 1 : -1 : m.face : 1;
        let lean = 0, sy = 1, sx = 1, lift = 0, cloth = 0, mode = e.phase;
        if (e.type === "charger") {
          if (e.phase === "windup") {
            const load = ease(e.timer / 0.9);
            sy = 1 - 0.075 * load;
            sx = 1 + 0.035 * load;
            lean = face * 0.04 * load;
          } else if (e.phase === "dash") {
            const step = m.distance * 0.18;
            sy = 1 + Math.sin(step) * 0.025;
            lift = -Math.abs(Math.sin(step)) * 2;
            lean = -face * 0.075;
            cloth = Math.sin(step - 1) * 0.8;
          } else if (e.phase === "recovering") {
            const settle = 1 - ease((e.timer - 1.6) / 0.65);
            sy = 1 - 0.04 * settle;
            lean = -face * 0.025 * settle;
          }
        } else if (e.type === "shooter") {
          const charge = ease((e.timer - 1.45) / 0.55), release = clamp((e.attackPulse || 0) / 0.48);
          sy = 1 + 0.018 * Math.sin(t * 2.1) - charge * 0.025 + release * 0.04;
          lift = Math.sin(t * 2.4) * 2;
          lean = Math.sin(t * 1.6) * 0.014;
          cloth = Math.sin(t * 2.8) * 1.3;
          mode = release > 0 ? "cast" : charge > 0 ? "gather" : "hover";
        } else {
          const glide = Math.sin(m.distance * 0.11);
          lean = e.guard ? Math.sin(t * 1.2) * 8e-3 : -Math.sign(e.x) * 0.018;
          lift = -Math.abs(glide) * 0.7;
          sy = 1 + Math.sin(t * 1.8) * 8e-3;
          sx = e.guard ? 1.018 : 1;
          cloth = Math.sin(t * 2) * 0.65;
        }
        if (e.stun > 0 || e.flash > 0) {
          const hit = clamp((e.flash || 0) / 0.18);
          lean += Math.sign(e.x) * hit * 0.045;
          sy -= hit * 0.025;
          mode = e.stun > 0 ? "stunned" : "hit";
        }
        motion.step(m, { x: e.x, z: e.z, pose: String(frame(e)), face, lean, sy, sx, lift, cloth, mode, blendDuration: e.phase === "dash" ? 0.075 : 0.14 }, dt, state.reduced);
      }
    }
    function frame(e) {
      if (e.crushing) return e.crushFrame || 0;
      if (e.stun > 0) return 3;
      if (e.type === "charger") return e.phase === "windup" ? 1 : e.phase === "dash" ? 2 : e.phase === "recovering" && e.timer < 1.95 ? 1 : 0;
      return e.guard ? 1 : e.attackPulse > 0 ? 2 : e.type === "shooter" && e.timer > 1.45 ? 1 : 0;
    }
    function stamp(e) {
      const key = e.type + "Frames", im = images[key], f = frame(e), id = key + f;
      if (!ready(im)) return null;
      if (cache.has(id)) return cache.get(id);
      const c = document.createElement("canvas");
      c.width = c.height = 256;
      const p = c.getContext("2d");
      p.drawImage(im, f % 2 * im.naturalWidth / 2, Math.floor(f / 2) * im.naturalHeight / 2, im.naturalWidth / 2, im.naturalHeight / 2, 0, 0, 256, 256);
      const tint = p.createLinearGradient(0, 0, 0, 256);
      tint.addColorStop(0, "#b7cdea0a");
      tint.addColorStop(0.6, "#697da91d");
      tint.addColorStop(1, "#344c7138");
      p.globalCompositeOperation = "source-atop";
      p.fillStyle = tint;
      p.fillRect(0, 0, 256, 256);
      cache.set(id, c);
      return c;
    }
    function body(e, x, y, w, alpha = 1, scaleX = 1, scaleY = 1, m = null) {
      const s = stamp(e);
      ctx.save();
      ctx.globalAlpha *= alpha;
      ctx.translate(x, y);
      ctx.scale(scaleX, scaleY);
      if (m) motion.transform(ctx, m);
      if (s) motion.paint(ctx, s, [0, 0, s.width, s.height], [-w / 2, -w * 0.86, w, w], m || { cloth: 0 }, state.reduced || !m);
      else {
        const im = images[e.type];
        if (ready(im)) {
          const h = w * im.naturalHeight / im.naturalWidth;
          ctx.drawImage(im, -w / 2, -h, w, h);
        }
      }
      ctx.restore();
    }
    function atlas(row, u, x, y, w, alpha = 1, sy = 1) {
      const im = images.spellFrames;
      if (!ready(im)) return;
      const f = clamp(Math.floor(clamp(u) * 4), 0, 3), id = "fx" + row + f;
      let c = cache.get(id);
      if (!c) {
        c = document.createElement("canvas");
        c.width = c.height = 256;
        const p = c.getContext("2d");
        p.drawImage(im, im.naturalWidth / 4 * f, im.naturalHeight / 4 * row, im.naturalWidth / 4, im.naturalHeight / 4, 0, 0, 256, 256);
        p.globalCompositeOperation = "destination-in";
        const g = p.createRadialGradient(128, 128, 78, 128, 128, 130);
        g.addColorStop(0, "#fff");
        g.addColorStop(1, "#fff0");
        p.fillStyle = g;
        p.fillRect(0, 0, 256, 256);
        cache.set(id, c);
      }
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.globalAlpha = alpha;
      ctx.drawImage(c, x - w / 2, y - w * sy / 2, w, w * sy);
      ctx.restore();
    }
    function ring(x, y, r, alpha = 0.7, ratio = 0.42) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = "#ddc7ef";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(x, y, r, r * ratio, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    const crush = window.createDimensionCrush(ctx, polygon, stamp);
    function enemy(e) {
      if (e.age < 0) return;
      const float = e.type === "shooter" ? 18 + Math.sin((state.reduced ? 0 : rig(e).time) * 2.4 + e.id) * 3 : e.type === "parrier" ? 7 : 0, q = project(e.x, e.z, float), w = e.type === "charger" ? 94 : e.type === "shooter" ? 88 : 96;
      if (e.dead && e.crushing) return;
      if (e.dead) {
        const u = clamp(e.deathAge / 0.42), m2 = rig(e), weights2 = Object.entries(m2.weights), y = q.y - (state.reduced ? 0 : ease(u) * 9), fade = Math.pow(1 - u, 1.5);
        if (!weights2.length) body(e, q.x, y, w, fade);
        else for (const [f, weight] of weights2) body(__spreadProps(__spreadValues({}, e), { crushing: true, crushFrame: Number(f) }), q.x, y, w, fade * weight, 1, 1, m2);
        return;
      }
      const shadow = project(e.x, e.z, 0);
      ctx.save();
      const glow = ctx.createRadialGradient(shadow.x, shadow.y, 2, shadow.x, shadow.y, 33);
      glow.addColorStop(0, "#c3cce333");
      glow.addColorStop(0.55, "#7286ad20");
      glow.addColorStop(1, "#7685b600");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.ellipse(shadow.x, shadow.y, 36, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      const reflection = stamp(e);
      if (reflection) {
        ctx.globalAlpha = 0.065;
        ctx.translate(shadow.x, shadow.y + 2);
        ctx.scale(1, -0.16);
        ctx.drawImage(reflection, -w / 2, -w * 0.86, w, w);
      }
      ctx.restore();
      if (e.crushing) {
        crush(e, q, w);
        return;
      }
      if (e.phase === "dash" && !state.reduced) {
        const v = e.attackDir || { x: 1, z: 0 };
        for (let i = 3; i > 0; i--) {
          const b = project(e.x - v.x * i * 11, e.z - v.z * i * 11, 0);
          body(e, b.x, b.y, w, 0.06 * (4 - i), 1, 1, rig(e));
        }
      }
      const m = rig(e), weights = Object.entries(m.weights), alpha = Math.min(1, e.age * 3);
      ctx.save();
      if (e.flash > 0) {
        ctx.shadowColor = "#ffe1f5";
        ctx.shadowBlur = 14;
      }
      if (!weights.length) body(e, q.x, q.y, w, alpha);
      else for (const [f, weight] of weights) body(__spreadProps(__spreadValues({}, e), { crushing: true, crushFrame: Number(f) }), q.x, q.y, w, weight * alpha, 1, 1, m);
      ctx.restore();
      if (e.phase === "windup") {
        const p = project(0, 0, 0);
        ctx.strokeStyle = "#e5abc2aa";
        ctx.setLineDash([5, 7]);
        ctx.beginPath();
        ctx.moveTo(q.x, q.y);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
        ctx.setLineDash([]);
        ring(q.x, q.y, 23 + e.timer * 8, 0.6);
      }
      if (e.guard) {
        ctx.save();
        ctx.strokeStyle = "#bcdcf3b3";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(q.x, q.y - 40, 31, 40, -0.12, -Math.PI * 0.9, Math.PI * 0.17);
        ctx.stroke();
        ctx.restore();
      }
      if (e.type === "shooter" && e.timer > 1.45) atlas(3, (e.timer - 1.45) / 0.55, q.x, q.y - 42, 55, 0.7);
    }
    function mirror(m) {
      const q = project(m.x, m.z, 46), u = ease(m.age / 0.18);
      ctx.save();
      ctx.globalAlpha = 0.6;
      for (const side of [-1, 1]) {
        const x = q.x + side * (48 - 14 * u);
        ctx.strokeStyle = side < 0 ? "#b4dff1" : "#e2b8db";
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(x, q.y - 39 * u);
        ctx.lineTo(x, q.y + 39 * u);
        ctx.stroke();
      }
      ctx.restore();
    }
    function shield(d) {
      if (d.shield <= 0) return;
      const q = project(0, 0, 45), birth = 1 - ease(((d.shieldDuration || 3.7) - d.shield) / 0.3);
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.globalAlpha = clamp(d.shield / 0.35);
      const g = ctx.createRadialGradient(q.x, q.y, 12, q.x, q.y, 75);
      g.addColorStop(0, "#c8def300");
      g.addColorStop(0.72, "#c8def30c");
      g.addColorStop(1, "#cbb9eb38");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(q.x, q.y, 65 + birth * 5, 56 + birth * 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#cfe2f0a0";
      ctx.lineWidth = 1;
      ctx.stroke();
      for (let i = 0; i < 12; i++) {
        const a = i * Math.PI / 6, b = a + Math.PI / 6;
        polygon([[q.x + Math.cos(a) * 65, q.y + Math.sin(a) * 56], [q.x + Math.cos(b) * 65, q.y + Math.sin(b) * 56], [q.x + Math.cos((a + b) / 2) * 45, q.y + Math.sin((a + b) / 2) * 39]], i % 3 === 0 ? "#e4bfe915" : null, colors[i % 3] + "44");
      }
      ctx.restore();
      if (birth > 0) atlas(0, ((d.shieldDuration || 3.7) - d.shield) / 0.3, q.x, q.y, 160, 0.6);
    }
    function effect(fx) {
      const q = project(fx.x, fx.z, fx.kind === "block" ? 25 : 0), a = fx.time;
      if (fx.kind === "volley") {
        volley(fx);
      } else if (fx.kind === "crystal-hit") {
        const p = project(fx.x, fx.z, 34);
        ctx.save();
        ctx.globalAlpha = clamp(1 - a * 3);
        ctx.strokeStyle = colors[fx.color];
        ctx.lineWidth = 1.2;
        for (let i = 0; i < 4; i++) {
          const angle = i * Math.PI / 2 + 0.3, r = 3 + a * 30;
          ctx.beginPath();
          ctx.moveTo(p.x + Math.cos(angle) * 3, p.y + Math.sin(angle) * 3);
          ctx.lineTo(p.x + Math.cos(angle) * r, p.y + Math.sin(angle) * r);
          ctx.stroke();
        }
        ctx.restore();
      } else if (fx.kind === "terrain") {
        const to = project(fx.tx, fx.tz, 24), k = ease((a - B.pillar.launch) / (B.pillar.impact - B.pillar.launch)), angle = Math.atan2(to.y - fx.sy, to.x - fx.sx), x = fx.sx + (to.x - fx.sx) * k, y = fx.sy + (to.y - fx.sy) * k, formation = ease(a / B.pillar.launch);
        if (a < 0.48) for (let i = 0; i < 24; i++) {
          const r = (1 - formation) * (65 + i % 5 * 15), aa = i * 2.4, p = { x: fx.sx + Math.cos(aa) * r, y: fx.sy + Math.sin(aa) * r * 0.8 };
          ctx.save();
          ctx.globalAlpha = 0.3 + formation * 0.6;
          ctx.translate(p.x, p.y);
          ctx.rotate(aa * (1 - formation));
          polygon([[-4, -7], [5, -3], [6, 3], [-2, 6]], colors[i % 6], "#dfd1eb99");
          ctx.restore();
        }
        if (a > 0.25 && a < 1.03) {
          ctx.save();
          ctx.globalAlpha = ease((a - 0.25) / 0.17);
          ctx.translate(x, y);
          ctx.rotate(angle);
          ctx.scale(1 + (fx.level || 0) * 0.07, 1 + (fx.level || 0) * 0.07);
          const glow = ctx.createLinearGradient(-65, 0, 65, 0);
          glow.addColorStop(0, "#b7cde800");
          glow.addColorStop(0.7, "#c5b8ed44");
          glow.addColorStop(1, "#f4d9ec88");
          ctx.fillStyle = glow;
          ctx.fillRect(-130, -12, 185, 24);
          polygon([[-56, -11], [-40, -20], [43, -17], [63, -8], [63, 8], [43, 18], [-46, 14]], "#697ca0", "#d5cee6");
          polygon([[-56, -11], [-40, -20], [43, -17], [49, 0], [-42, -1]], "#b8c3db");
          polygon([[-42, -1], [49, 0], [63, 8], [43, 18], [-46, 14]], "#4e5e85");
          polygon([[43, -17], [63, -8], [63, 8], [43, 18], [49, 0]], "#c5bdd7", "#f0d8e8");
          ctx.strokeStyle = "#d4cae6aa";
          for (let i = 0; i < 3; i++) {
            const xx = -32 + i * 25;
            ctx.beginPath();
            ctx.moveTo(xx, -15);
            ctx.lineTo(xx + 5, -2);
            ctx.lineTo(xx - 1, 12);
            ctx.stroke();
          }
          for (let i = 0; i < 8; i++) {
            const xx = -42 + i * 11, yy = -8 + i * 7 % 18;
            ctx.strokeStyle = i % 2 ? "#d7c9e04d" : "#28395966";
            ctx.lineWidth = 0.6;
            ctx.beginPath();
            ctx.moveTo(xx, yy);
            ctx.lineTo(xx + 4, yy - 2);
            ctx.lineTo(xx + 8, yy + 1);
            ctx.stroke();
          }
          ctx.restore();
        }
        if (a >= B.pillar.impact) {
          const hit = project(fx.tx, fx.tz, 0), u = clamp((a - B.pillar.impact) / 0.8);
          atlas(1, 0.25 + u * 0.75, hit.x, hit.y - 24, 145, (1 - u) * 0.75);
          ctx.save();
          ctx.translate(hit.x, hit.y);
          ctx.scale(1, 0.46);
          ctx.lineCap = "round";
          for (let seam = 0; seam < (state.reduced ? 3 : 6); seam++) {
            const direction = seam * 1.07 + 0.24, reach = ease((u - 0.04 * (seam % 3)) / 0.48) * fx.radius;
            ctx.save();
            ctx.rotate(direction);
            ctx.globalAlpha = (1 - u) * 0.9;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(reach * 0.38, 3);
            ctx.lineTo(reach * 0.64, -5);
            ctx.lineTo(reach, 1);
            ctx.strokeStyle = "#343043";
            ctx.lineWidth = 4 * (1 - u) + 1;
            ctx.stroke();
            ctx.translate(0, -2);
            ctx.strokeStyle = "#e5c0ab";
            ctx.lineWidth = 1.6;
            ctx.stroke();
            ctx.restore();
          }
          ctx.restore();
          for (let i = 0; i < 9; i++) {
            const aa = i * 2.4, r = 16 + u * 70;
            ctx.save();
            ctx.globalAlpha = 1 - u;
            ctx.translate(hit.x + Math.cos(aa) * r, hit.y + Math.sin(aa) * r * 0.5 - u * (1 - u) * 30);
            ctx.rotate(aa);
            polygon([[-2, -4], [4, -1], [0, 5]], colors[i % 6]);
            ctx.restore();
          }
        }
      } else if (fx.kind === "pulse") {
        const u = clamp(a / 1.2);
        atlas(3, u, q.x, q.y - 22, 170 + u * 240, Math.sin(u * Math.PI) * 0.6, 0.6);
        for (let j = 0; j < 3; j++) ring(q.x, q.y, Math.max(0, ease((a - j * 0.08) / 0.8) * 215), clamp(1 - a) * 0.6);
        for (let i = 0; i < 12; i++) {
          const angle = i * Math.PI / 6, r = ease(a / 0.8) * 190;
          star(q.x + Math.cos(angle) * r, q.y + Math.sin(angle) * r * 0.42, 3, clamp(1 - a));
        }
      } else if (fx.kind === "block" || fx.kind === "parry") {
        atlas(2, 0.95, q.x, q.y - 15, 75, clamp(1 - a * 2) * 0.65);
        for (let i = 0; i < 7; i++) {
          const angle = i * 2.4, r = a * 65;
          star(q.x + Math.cos(angle) * r, q.y - 15 + Math.sin(angle) * r * 0.6, 2, clamp(1 - a * 2));
        }
      } else if (fx.kind === "shot") {
        atlas(3, clamp(a / 0.35), q.x, q.y - 40, 55, clamp(1 - a * 3));
      } else if (fx.kind === "hurt") {
        ring(q.x, q.y, 20 + a * 80, clamp(1 - a * 2));
      }
    }
    function terrain(d) {
      const now = state.reduced ? 0 : state.time, center = project(0, 0, 0);
      ctx.save();
      const lake = ctx.createRadialGradient(center.x, center.y, 20, center.x, center.y, 235);
      lake.addColorStop(0, "#a5b7db12");
      lake.addColorStop(0.6, "#a9b7df14");
      lake.addColorStop(1, "#b9c4df00");
      ctx.fillStyle = lake;
      ctx.beginPath();
      ctx.ellipse(center.x, center.y + 2, 227, 84, -0.035, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < 4; i++) {
        ctx.strokeStyle = ["#bdcbe319", "#dbbce319", "#afcadf15"][i % 3];
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        ctx.ellipse(center.x, center.y + Math.sin(now * 0.3 + i) * 3, 112 + i * 33, 37 + i * 12, -0.04, 0, Math.PI * 2);
        ctx.stroke();
      }
      const face = (points, fill, stroke) => polygon(points.map((p) => {
        const q = project(...p);
        return [q.x, q.y];
      }), fill, stroke);
      function stone(x, z, r, id, h = 0) {
        const q = project(x, z, h), n = 7, pts = Array.from({ length: n }, (_, i) => {
          const a = i * Math.PI * 2 / n, rr = r * (0.82 + 0.18 * Math.sin(id * 2.3 + i * 5.1));
          return [x + Math.cos(a) * rr, z + Math.sin(a) * rr, h];
        });
        for (let i = 0; i < n; i++) {
          const a = pts[i], b = pts[(i + 1) % n];
          if ((a[1] + b[1]) / 2 < z - 2) continue;
          const depth = 25 + id % 3 * 8, side = ctx.createLinearGradient(q.x, q.y - 4, q.x, q.y + depth * 0.9);
          side.addColorStop(0, "#7580a38a");
          side.addColorStop(0.45, "#425579c2");
          side.addColorStop(1, "#283d6333");
          face([a, b, [x + (b[0] - x) * 0.6, z + (b[1] - z) * 0.65, h - depth], [x + (a[0] - x) * 0.5, z + (a[1] - z) * 0.6, h - depth - 9]], side, "#b3c2df22");
        }
        const top = ctx.createLinearGradient(q.x - 22, q.y - 13, q.x + 26, q.y + 15);
        top.addColorStop(0, "#b0b5ceaa");
        top.addColorStop(0.45, "#8497b3a0");
        top.addColorStop(1, "#697c9baa");
        face(pts, top, "#d4d1e16b");
        ctx.save();
        face(pts);
        ctx.clip();
        for (let i = 0; i < 5; i++) {
          const xx = x - r + i * r * 0.42, a = project(xx, z - r * 0.8, h + 1), b = project(xx + r * 0.45, z + r * 0.9, h + 1);
          ctx.strokeStyle = i % 2 ? "#d6c3dd40" : "#c1cfe02e";
          ctx.lineWidth = i % 2 ? 0.6 : 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.bezierCurveTo(a.x + 7, a.y + 5, b.x - 11, b.y - 2, b.x, b.y);
          ctx.stroke();
        }
        ctx.restore();
        const fog = ctx.createRadialGradient(q.x, q.y + 15, 2, q.x, q.y + 15, 42);
        fog.addColorStop(0, "#b7c4df17");
        fog.addColorStop(1, "#b9c6e000");
        ctx.fillStyle = fog;
        ctx.fillRect(q.x - 42, q.y - 15, 84, 60);
        if (id % 3 === 0) {
          const f = project(x + r * 0.4, z + r * 0.1, h - 35 - Math.sin(now * 0.6 + id) * 3);
          polygon([[f.x - 3, f.y], [f.x + 2, f.y - 5], [f.x + 4, f.y + 2]], "#c9bad74d", "#c5cce144");
        }
      }
      for (const tile of [...d.tiles].sort((a, b) => Math.sin(a.angle) * a.radius - Math.sin(b.angle) * b.radius)) {
        const x = Math.cos(tile.angle) * tile.radius, z = Math.sin(tile.angle) * tile.radius;
        stone(x, z, 28 + tile.id % 4 * 3, tile.id);
      }
      stone(0, 0, 48, 11, 20);
      const c = project(0, 0, 21);
      ctx.strokeStyle = "#e0c9e3b0";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(c.x, c.y, 26, 11, 0, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3;
        polygon([[c.x, c.y], [c.x + Math.cos(a - 0.2) * 18, c.y + Math.sin(a - 0.2) * 8], [c.x + Math.cos(a) * 28, c.y + Math.sin(a) * 12], [c.x + Math.cos(a + 0.2) * 18, c.y + Math.sin(a + 0.2) * 8]], null, "#dfcde26b");
      }
      for (const w of d.wakes) {
        const p = project(w.x, w.z, 0), u = w.time / 1.1;
        ctx.globalAlpha = (1 - u) * 0.32;
        ctx.strokeStyle = w.type === "charger" ? "#bad6e9" : w.type === "parrier" ? "#d8bfdf" : "#c9c7e8";
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, 9 + u * 22, 3 + u * 7, 0, 0, Math.PI * 2);
        ctx.stroke();
        if (w.type === "charger") {
          ctx.globalAlpha = (1 - u) * 0.17;
          ctx.beginPath();
          ctx.ellipse(p.x, p.y, 3 + u * 15, 1 + u * 5, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      ctx.restore();
    }
    function crystal(c) {
      const p = project(c.x, c.z, c.h), angle = Math.atan2(c.vz * 0.42, c.vx * 0.8 + c.vz * 0.12);
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(angle);
      ctx.globalCompositeOperation = "screen";
      const trail = ctx.createLinearGradient(-21, 0, 5, 0);
      trail.addColorStop(0, "#c9c7ed00");
      trail.addColorStop(1, colors[c.color]);
      ctx.fillStyle = trail;
      ctx.fillRect(-21, -0.7, 24, 1.4);
      polygon([[-7, 0], [0, -3], [8, 0], [0, 3]], colors[c.color], "#f3e5f3a6");
      ctx.restore();
    }
    function volley(fx) {
      const p = project(fx.x, fx.z, 34), a = fx.time, form = ease(a / 0.45), fade = clamp((fx.duration - a) / 0.28);
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.transform(1, 0, 0.12, 1, 0, 0);
      if (a < 0.48) for (let i = 0; i < 18; i++) {
        const angle = i * 2.4, dx = Math.cos(angle) * (55 * (1 - form) + 17 * form), dy = Math.sin(angle) * (65 * (1 - form) + 34 * form) - 8;
        ctx.save();
        ctx.translate(dx, dy);
        ctx.rotate(angle * (1 - form));
        ctx.globalAlpha = 0.4 + form * 0.5;
        polygon([[-3, -9], [4, -2], [2, 8], [-3, 2]], colors[i % 6], "#e6d7ee88");
        ctx.restore();
      }
      if (a > 0.2 && fade > 0) {
        ctx.globalAlpha = ease((a - 0.2) / 0.25) * fade;
        const pane = [[-23, -25], [0, -51], [23, -25], [20, 30], [-20, 30]];
        polygon(pane, "#28395b99", "#e1d5ed");
        ctx.save();
        polygon(pane);
        ctx.clip();
        if (ready(images.lucid)) {
          ctx.globalAlpha *= 0.32;
          ctx.save();
          ctx.scale(-1, 1);
          ctx.drawImage(images.lucid, -100, -165, 200, 285);
          ctx.restore();
          ctx.globalAlpha = ease((a - 0.2) / 0.25) * fade;
        }
        const glint = ctx.createLinearGradient(-37 + a * 14, -48, 36 + a * 14, 25);
        glint.addColorStop(0, "#abcde91a");
        glint.addColorStop(0.4, "#d8bee66b");
        glint.addColorStop(0.48, "#f0e1f3aa");
        glint.addColorStop(0.57, "#a9d7ed40");
        glint.addColorStop(1, "#c0afd900");
        ctx.fillStyle = glint;
        ctx.fillRect(-26, -55, 53, 90);
        ctx.restore();
        polygon([[-18, -24], [0, -44], [18, -24], [15, 24], [-15, 24]], null, "#b8d4e777");
        if (fx.fired > 0) {
          const flash = 1 - (a - 0.45) % 0.09 / 0.09;
          ctx.globalAlpha = Math.max(0, flash) * fade * 0.6;
          star(0, -8, 7, 0.8);
        }
      }
      if (a > fx.duration - 0.32) {
        const u = 1 - fade;
        for (let i = 0; i < 12; i++) {
          const angle = i * 2.4;
          ctx.save();
          ctx.globalAlpha = fade;
          ctx.translate(Math.cos(angle) * (18 + u * 30), Math.sin(angle) * (30 + u * 22) - 8);
          ctx.rotate(angle + u);
          polygon([[-2, -6], [4, -1], [0, 6]], colors[i % 6]);
          ctx.restore();
        }
      }
      ctx.restore();
    }
    function player(d) {
      const root = project(0, 0, d.player.h), cp = d.castTarget ? project(d.castTarget.x, d.castTarget.z, 25) : project(d.aim.x, d.aim.z, 25), casting = d.castPose > 0, u = casting ? clamp(1 - d.castPose / d.castDuration) : 1, aim = Math.atan2(cp.y - root.y + 17, cp.x - root.x), wind = ease(u / 0.3), release = ease((u - 0.3) / 0.35), lean = casting ? Math.cos(aim) * Math.sin(u * Math.PI) * 3 : 0;
      const look = casting ? { x: Math.cos(aim), y: Math.sin(aim) } : { x: d.look.x / Math.max(1, Math.hypot(d.look.x, d.look.y)), y: d.look.y / Math.max(1, Math.hypot(d.look.x, d.look.y)) };
      ctx.save();
      ctx.translate(root.x, root.y);
      ctx.rotate(casting ? Math.sin(aim) * Math.sin(u * Math.PI) * 0.08 : 0);
      polygon([[lean, -25], [-6 + lean, -17], [-14, 6], [0, 2], [14, 6], [6 + lean, -17]], d.invulnerable > 0 ? "#e3c6e3" : "#18243d", "#e3d5eb");
      ctx.fillStyle = "#f2e7f5";
      ctx.beginPath();
      ctx.arc(lean + look.x * 1.5, -30 + look.y * 0.8, 4.6, 0, Math.PI * 2);
      ctx.fill();
      for (const side of [-1, 1]) {
        let wx = side * 10, wy = -9;
        if (casting) {
          if (d.castKind === "volley") {
            wx = side * (9 + wind * 10) * (1 - release) + Math.cos(aim) * 26 * release;
            wy = -28 * (1 - release) + (-18 + Math.sin(aim) * 26) * release;
          } else if (d.castKind === "pulse") {
            wx = side * (8 + Math.sin(u * Math.PI) * 20);
            wy = -19 - Math.sin(u * Math.PI) * 15;
          } else if (d.castKind === "shield") {
            wx = side * (4 + wind * 22);
            wy = -23 + release * 5;
          } else if (d.castKind === "mirror") {
            wx = side * (24 - 14 * release);
            wy = -26 + release * 6;
          } else {
            wx = side * 5 * (1 - release) + Math.cos(aim) * 29 * release;
            wy = -27 * (1 - release) + (-17 + Math.sin(aim) * 29) * release;
          }
        }
        ctx.strokeStyle = side < 0 ? "#bcd7ed" : "#e2bddf";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(side * 5 + lean, -18);
        ctx.quadraticCurveTo(side * 12 + lean, -15, wx + lean, wy);
        ctx.stroke();
        if (casting) {
          star(wx + lean, wy, 2 + Math.sin(u * Math.PI) * 2, 0.75);
          ctx.strokeStyle = colors[side < 0 ? 0 : 1] + "88";
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(side * 7, -15);
          ctx.bezierCurveTo(side * 18, -9, wx + side * 10, wy + 13, wx, wy);
          ctx.stroke();
        }
      }
      ctx.restore();
    }
    return { enemy, mirror, shield, effect, player, terrain, crystal, frame, atlas, animate, motion: (e) => motion.describe(rig(e)), ready: () => ({ charger: ready(images.chargerFrames), shooter: ready(images.shooterFrames), parrier: ready(images.parrierFrames), skills: ready(images.spellFrames) }), stage: (a) => a < 0.3 ? "capture" : a < 0.85 ? "2D" : a < 1.5 ? "1D" : "shatter" };
  };
})();
