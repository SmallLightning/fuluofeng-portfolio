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
  const C = (x) => Math.max(0, Math.min(1, x));
  window.createDreamCombatPresentation = function({ ctx, state, project, app }) {
    const snapshot = document.createElement("canvas");
    snapshot.width = 480;
    snapshot.height = 854;
    const pen = snapshot.getContext("2d");
    let event = null, clock = 0, counts = { hurt: 0, parry: 0 }, last = -9;
    function reset() {
      event = null;
      clock = 0;
      last = -9;
      counts = { hurt: 0, parry: 0 };
      app.removeAttribute("data-combat-impact");
    }
    function emit(kind, point = {}) {
      if (!["hurt", "parry"].includes(kind) || clock - last < 0.12) return;
      last = clock;
      const p = project(point.x || 0, point.z || 0, point.h || 25);
      event = { kind, x: p.x, y: p.y, age: 0, capture: true, safeBottom: 854 - 86 / app.getBoundingClientRect().height * 854, life: kind === "parry" ? 0.64 : 0.58 };
      counts[kind]++;
      app.dataset.combatImpact = kind;
    }
    function update(dt) {
      clock += dt;
      if (!event) return;
      event.age += dt;
      if (event.age >= event.life) {
        event = null;
        app.removeAttribute("data-combat-impact");
      }
    }
    function pane(points, dx, dy, alpha) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(...points[0]);
      for (const p of points.slice(1)) ctx.lineTo(...p);
      ctx.closePath();
      ctx.clip();
      ctx.globalAlpha = alpha;
      ctx.drawImage(snapshot, dx, dy, 480, 854);
      ctx.restore();
    }
    function draw() {
      if (!event) return;
      const e = event, u = C(e.age / e.life), strength = Math.pow(1 - u, 2), x = e.x, y = e.y;
      if (e.capture) {
        if (!state.reduced) {
          pen.clearRect(0, 0, 480, 854);
          pen.drawImage(ctx.canvas, 0, 0, 480, 854);
        }
        e.capture = false;
      }
      ctx.save();
      if (state.reduced) {
        ctx.globalAlpha = strength * 0.28;
        ctx.strokeStyle = e.kind === "hurt" ? "#d996b3" : "#c7e3ec";
        ctx.lineWidth = 3;
        ctx.strokeRect(3, 3, 474, Math.max(0, e.safeBottom - 6));
        ctx.restore();
        return;
      }
      ctx.beginPath();
      ctx.rect(0, 0, 480, e.safeBottom);
      ctx.clip();
      if (e.kind === "hurt") {
        const settle = Math.sin(Math.min(1, e.age / 0.19) * Math.PI) * 8;
        if (e.age < 0.2) {
          pane([[0, 0], [170, 0], [240, 854], [0, 854]], -settle, 0, 0.36 * strength);
          pane([[310, 0], [480, 0], [480, 854], [240, 854]], settle, 2, 0.36 * strength);
        }
        for (const side of [-1, 1]) for (let j = 0; j < 3; j++) {
          const edge = side < 0 ? 0 : 480, yy = 100 + j * 215, reach = 35 + Math.sin(u * Math.PI) * 23;
          ctx.globalAlpha = strength * 0.75;
          ctx.strokeStyle = j % 2 ? "#ec9fbe" : "#d878a1";
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(edge, yy - 32);
          ctx.lineTo(edge - side * reach, yy);
          ctx.lineTo(edge - side * reach * 0.6, yy + 24);
          ctx.lineTo(edge - side * (reach + 24), yy + 57);
          ctx.stroke();
          ctx.fillStyle = "#d06c9433";
          ctx.beginPath();
          ctx.moveTo(edge, yy - 32);
          ctx.lineTo(edge - side * reach, yy);
          ctx.lineTo(edge, yy + 72);
          ctx.fill();
        }
        const g = ctx.createRadialGradient(x, y, 70, x, y, 460);
        g.addColorStop(0, "#a54d7900");
        g.addColorStop(0.5, "#7e476b08");
        g.addColorStop(1, "#8c3c6e7a");
        ctx.globalAlpha = strength;
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 480, 854);
        for (const side of [-1, 1]) {
          ctx.strokeStyle = "#dca8c5";
          ctx.globalAlpha = strength * 0.55;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(side < 0 ? 0 : 480, 210);
          ctx.lineTo(x + side * (90 + u * 25), y - 40);
          ctx.lineTo(x + side * (70 + u * 30), y + 75);
          ctx.stroke();
        }
        ctx.globalAlpha = strength * 0.5;
        ctx.fillStyle = "#372b4c";
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(480, 0);
        ctx.lineTo(480, 18 * strength);
        ctx.lineTo(0, 35 * strength);
        ctx.fill();
      } else {
        const release = 1 - Math.pow(1 - C((e.age - 0.065) / 0.35), 3), distance = release * 135;
        if (e.age < 0.11) {
          ctx.globalAlpha = 0.32 * (1 - e.age / 0.11);
          ctx.drawImage(snapshot, 0, 0, 480, 854);
        }
        const veil = ctx.createRadialGradient(x, y, 45, x, y, 420);
        veil.addColorStop(0, "#12213e00");
        veil.addColorStop(1, "#12213e85");
        ctx.globalAlpha = strength * 0.65;
        ctx.fillStyle = veil;
        ctx.fillRect(0, 0, 480, 854);
        for (const side of [-1, 1]) {
          const sx = x + side * distance;
          ctx.globalAlpha = strength * 0.5;
          ctx.fillStyle = side < 0 ? "#b6dce539" : "#dcbddd31";
          ctx.strokeStyle = side < 0 ? "#c4e5ec" : "#e5c7dd";
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(sx, y - 145);
          ctx.lineTo(sx + side * 30, y - 100);
          ctx.lineTo(sx + side * 20, y + 120);
          ctx.lineTo(sx, y + 155);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        for (const side of [-1, 1]) {
          const edge = side < 0 ? 0 : 480;
          ctx.globalAlpha = strength * 0.75;
          ctx.strokeStyle = side < 0 ? "#a4e2ed" : "#d8d0fa";
          ctx.lineWidth = 2.5;
          ctx.fillStyle = side < 0 ? "#9edbe620" : "#c6baf51b";
          ctx.beginPath();
          ctx.moveTo(edge, Math.max(65, y - 155 - release * 60));
          ctx.quadraticCurveTo(x + side * 65, y - 45, x + side * (15 + distance), y);
          ctx.quadraticCurveTo(x + side * 65, y + 45, edge, Math.min(e.safeBottom, y + 155 + release * 60));
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        ctx.translate(x, y);
        ctx.rotate(-0.48);
        ctx.globalAlpha = strength;
        ctx.fillStyle = "#e5f1ec";
        ctx.beginPath();
        ctx.moveTo(-23, 0);
        ctx.lineTo(0, -8);
        ctx.lineTo(23, 0);
        ctx.lineTo(0, 8);
        ctx.fill();
        ctx.strokeStyle = "#c7e6ed";
        ctx.lineWidth = 2;
        ctx.beginPath();
        const arcPhase = C((e.age - 0.065) / 0.27);
        if (arcPhase > 0 && arcPhase < 1) {
          ctx.save();
          ctx.globalAlpha = Math.sin(Math.PI * arcPhase) * 0.85;
          ctx.strokeStyle = "#c5e5fa";
          ctx.lineWidth = 2.4 - arcPhase;
          ctx.beginPath();
          ctx.ellipse(0, 0, 15 + arcPhase * 23, 8 + arcPhase * 11, 0, -2.7, -0.45);
          ctx.stroke();
          ctx.restore();
        }
        const travel = release * 110, tail = 8 + 32 * Math.sin(Math.PI * release);
        for (const side of [-1, 1]) {
          const tip = side * (24 + travel);
          ctx.fillStyle = side < 0 ? "#a9e3ef" : "#e1c8f1";
          ctx.beginPath();
          ctx.moveTo(tip, 0);
          ctx.lineTo(tip - side * tail, -2.6 * strength);
          ctx.lineTo(tip - side * (tail + 10), 0);
          ctx.lineTo(tip - side * tail, 2.6 * strength);
          ctx.closePath();
          ctx.fill();
        }
      }
      ctx.restore();
    }
    return { reset, emit, update, draw, describe: () => ({ active: event ? __spreadValues({}, event) : null, counts: __spreadValues({}, counts), snapshotPixels: 480 * 854, maxEvents: 1, inputBlocked: false }) };
  };
})();
