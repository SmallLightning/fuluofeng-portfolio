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
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), smooth = (v) => {
    v = clamp(v);
    return v * v * (3 - 2 * v);
  }, shadowSheets = /* @__PURE__ */ new Map();
  window.DreamActorMotion = {
    create(seed = 0) {
      return { time: 0, seed, distance: 0, lean: 0, lift: 0, sx: 1, sy: 1, cloth: 0, turn: 0, face: 1, pose: null, weights: {}, blend: 1 };
    },
    step(m, v, dt, reduced = false) {
      var _a;
      dt = Math.max(0, dt);
      m.time += dt;
      const dx = m.lastX == null ? 0 : v.x - m.lastX, dz = m.lastZ == null ? 0 : (v.z || 0) - m.lastZ;
      const distance = Math.min(Math.hypot(dx, dz), dt * 420);
      m.distance += distance;
      m.lastX = v.x;
      m.lastZ = v.z || 0;
      m.speed = dt > 0 ? distance / dt : 0;
      m.mode = v.mode || "idle";
      const face = v.face || m.face;
      if (!m.initialized) {
        m.face = face;
        m.turn = face > 0 ? 0 : Math.PI;
        m.initialized = true;
      }
      if (face !== m.face) {
        m.turnFrom = m.turn;
        m.turnTo = face > 0 ? 0 : Math.PI;
        m.turnAge = 0;
        m.face = face;
      }
      if (m.turnAge != null) {
        m.turnAge += dt;
        m.turn = m.turnFrom + (m.turnTo - m.turnFrom) * smooth(m.turnAge / 0.19);
        if (m.turnAge >= 0.19) m.turnAge = null;
      }
      if (reduced) m.turn = face > 0 ? 0 : Math.PI;
      if (m.pose !== v.pose) {
        m.fromWeights = __spreadValues({}, m.weights);
        if (!m.pose) m.fromWeights = { [v.pose]: 1 };
        m.pose = v.pose;
        m.blendAge = 0;
        m.blendDuration = v.blendDuration || 0.12;
      }
      m.blendAge += dt;
      m.blend = reduced ? 1 : smooth(m.blendAge / m.blendDuration);
      m.weights = {};
      for (const [pose, weight] of Object.entries(m.fromWeights)) {
        const w = weight * (1 - m.blend);
        if (w > 2e-3) m.weights[pose] = w;
      }
      m.weights[v.pose] = (m.weights[v.pose] || 0) + m.blend;
      const follow = 1 - Math.exp(-dt * 19), amount = reduced ? 0.15 : 1;
      for (const [key, neutral] of [["lean", 0], ["lift", 0], ["sx", 1], ["sy", 1], ["cloth", 0]]) {
        const target = neutral + (((_a = v[key]) != null ? _a : neutral) - neutral) * amount;
        m[key] += (target - m[key]) * follow;
      }
      m.yaw = reduced ? face : Math.cos(m.turn);
      return m;
    },
    transform(ctx, m, flip = 1) {
      var _a;
      ctx.translate(0, m.lift);
      ctx.transform(1, 0, m.lean, 1, 0, 0);
      ctx.scale(m.sx * ((_a = m.yaw) != null ? _a : 1) * flip, m.sy);
    },
    // Adjacent affine strips share endpoints. This bends the lower robe/mist a
    // little without moving the feet, mask or weapon independently of the action.
    paint(ctx, im, source, dest, m, reduced = false) {
      var _a;
      const [sx, sy, sw, sh] = source, [x, y, w, h] = dest, n = reduced || Math.abs(m.cloth || 0) < 0.02 ? 1 : ((_a = window.DREAM_PERF) == null ? void 0 : _a.clothBands) || 12;
      if (n > 1 && ctx.shadowBlur > 0) {
        const cw = Math.ceil(w) + 8, ch = Math.ceil(h) + 8, key = cw + "x" + ch;
        let c = shadowSheets.get(key);
        if (!c) {
          if (shadowSheets.size >= 6) shadowSheets.delete(shadowSheets.keys().next().value);
          c = document.createElement("canvas");
          c.width = cw;
          c.height = ch;
          shadowSheets.set(key, c);
        }
        const p = c.getContext("2d");
        p.clearRect(0, 0, cw, ch);
        p.save();
        p.translate(4 - x, 4 - y);
        window.DreamActorMotion.paint(p, im, source, dest, m, false);
        p.restore();
        ctx.drawImage(c, x - 4, y - 4);
        return;
      }
      const shift = (v) => n === 1 ? 0 : Math.sin(Math.PI * v) * smooth((v - 0.38) / 0.45) * m.cloth;
      for (let i = 0; i < n; i++) {
        const a = i / n, b = (i + 1) / n, ya = y + h * a, yb = y + h * b, xa = shift(a), xb = shift(b), shear = (xb - xa) / (yb - ya);
        ctx.save();
        ctx.transform(1, 0, shear, 1, xa - shear * ya, 0);
        ctx.drawImage(im, sx, sy + sh * a, sw, sh / n, x, ya, w, h / n);
        ctx.restore();
      }
    },
    describe(m) {
      return { pose: m.pose, mode: m.mode, weights: __spreadValues({}, m.weights), blend: m.blend, lean: m.lean, lift: m.lift, scale: [m.sx, m.sy], cloth: m.cloth, face: m.face, yaw: m.yaw, distance: m.distance, time: m.time, rootLocked: true };
    }
  };
})();
