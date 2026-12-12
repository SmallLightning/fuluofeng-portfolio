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
  const C = (x) => Math.max(0, Math.min(1, x)), TAU = Math.PI * 2;
  window.createDreamActionFeedback = function({ ctx, state, project }) {
    let clock = 0, effects = [], last = {}, counts = {};
    const hues = { shield: "#b9e3eb", terrain: "#ecd1b9", mirror: "#cfbaed", pulse: "#ecc3dc", volley: "#c2d9ee", hit: "#d4dfef", kill: "#e5d0ec", guard: "#b8d8ea", parry: "#d4eef4", dash: "#d6c8ef", whiff: "#bac6d9" };
    function reset() {
      clock = 0;
      effects = [];
      last = {};
      counts = {};
    }
    function emit(kind, p = {}, options = {}) {
      var _a;
      if (!state.endlessRun) return false;
      const gap = kind === "hit" ? 0.075 : kind === "kill" ? 0.12 : 0.06;
      if (clock - ((_a = last[kind]) != null ? _a : -9) < gap) return false;
      last[kind] = clock;
      effects.push(__spreadValues({ kind, x: p.x || 0, z: p.z || 0, h: p.h || 20, age: 0 }, options));
      effects = effects.slice(-18);
      counts[kind] = (counts[kind] || 0) + 1;
      return true;
    }
    function update(dt) {
      clock += dt;
      effects.forEach((e) => e.age += dt);
      effects = effects.filter((e) => e.age < (e.kind === "parry" ? 0.85 : 0.6));
    }
    function draw() {
      ctx.save();
      for (const f of effects) {
        const q = project(f.x, f.z, f.h), u = C(f.age / (f.kind === "parry" ? 0.85 : 0.6)), pop = 1 - Math.pow(1 - C(f.age / 0.18), 3), hue = hues[f.kind] || "#cfd2eb";
        ctx.save();
        ctx.translate(q.x, q.y);
        ctx.globalAlpha = 1 - u;
        ctx.strokeStyle = hue;
        ctx.lineWidth = f.kind === "parry" ? 2.4 : 1.3;
        if (f.kind === "parry") {
          const r = 18 + pop * 16;
          ctx.rotate(0.25);
          for (const side of [-1, 1]) {
            ctx.beginPath();
            ctx.moveTo(side * r, -r);
            ctx.lineTo(side * 7, 0);
            ctx.lineTo(side * r, r);
            ctx.stroke();
          }
        } else if (["hit", "kill"].includes(f.kind)) {
          const radius = (f.kind === "parry" ? 55 : f.kind === "kill" ? 36 : 22) * pop;
          for (let j = 0; j < (state.reduced ? 3 : 6); j++) {
            const a = j * TAU / 6 + 0.25;
            ctx.beginPath();
            ctx.moveTo(Math.cos(a) * radius * 0.25, Math.sin(a) * radius * 0.5);
            ctx.lineTo(Math.cos(a) * radius, Math.sin(a) * radius * 0.75);
            ctx.stroke();
          }
          if (f.kind === "parry") {
            ctx.beginPath();
            ctx.ellipse(0, 0, radius, radius * 0.3, -0.15, 0, TAU);
            ctx.stroke();
          }
        } else if (["guard", "shield"].includes(f.kind)) {
          const radius = 16 + pop * 16;
          for (let j = 0; j < 6; j++) {
            const a = j * TAU / 6;
            ctx.beginPath();
            ctx.moveTo(Math.cos(a) * radius, Math.sin(a) * radius * 0.7);
            ctx.lineTo(Math.cos(a + 0.7) * radius, Math.sin(a + 0.7) * radius * 0.7);
            ctx.stroke();
          }
        } else if (f.kind === "dash" || f.kind === "whiff") {
          for (let j = 0; j < 3; j++) {
            ctx.beginPath();
            ctx.moveTo(-30 - pop * 20, j * 7 - 7);
            ctx.quadraticCurveTo(-8, -15 + j * 7, 15 + pop * 18, j * 5 - 5);
            ctx.stroke();
          }
        } else {
          const radius = 16 + pop * 31;
          for (let j = 0; j < 4; j++) {
            const a = j * TAU / 4 + u * 0.4;
            ctx.beginPath();
            ctx.moveTo(Math.cos(a) * radius, Math.sin(a) * radius * 0.5);
            ctx.quadraticCurveTo(Math.cos(a + 0.4) * radius * 1.1, Math.sin(a + 0.4) * radius * 0.6, Math.cos(a + 0.8) * radius, Math.sin(a + 0.8) * radius * 0.5);
            ctx.stroke();
          }
          ctx.beginPath();
          ctx.moveTo(0, -8);
          ctx.lineTo(7, 0);
          ctx.lineTo(0, 8);
          ctx.lineTo(-7, 0);
          ctx.closePath();
          ctx.stroke();
        }
        if (f.text) {
          ctx.font = "bold 17px Microsoft YaHei";
          ctx.textAlign = "center";
          ctx.fillStyle = hue;
          ctx.strokeStyle = "#1b2941";
          ctx.lineWidth = 3;
          ctx.strokeText(f.text, 0, 34 + u * 15);
          ctx.fillText(f.text, 0, 34 + u * 15);
        }
        ctx.restore();
      }
      ctx.restore();
    }
    return { reset, emit, update, draw, describe: () => ({ effects: effects.length, limit: 18, counts: __spreadValues({}, counts) }) };
  };
})();
