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
  const C = (x) => Math.max(0, Math.min(1, x)), E = (x) => {
    x = C(x);
    return x * x * (3 - 2 * x);
  }, colors = ["#9dcfe9", "#bb96e4", "#e79cc9", "#efc9e0"];
  window.drawDreamMenuVeils = function(c, state) {
    const t = state.reduced ? 0 : state.time, px = state.reduced ? 0 : state.pointer.x;
    c.save();
    c.globalCompositeOperation = "screen";
    c.globalAlpha = 1;
    for (let j = 0; j < 3; j++) {
      const y = 130 + j * 63 + Math.sin(t * 0.22 + j) * 18, g = c.createLinearGradient(0, y - 40, 0, y + 85);
      g.addColorStop(0, colors[j] + "00");
      g.addColorStop(0.5, colors[j] + "20");
      g.addColorStop(1, colors[j] + "00");
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(-30, y);
      c.bezierCurveTo(100 + px * 6, y - 60, 310, y + 65, 510, y - 20);
      c.lineTo(510, y + 30);
      c.bezierCurveTo(310, y + 100, 100, y - 10, -30, y + 45);
      c.closePath();
      c.fill();
      c.strokeStyle = colors[j] + "36";
      c.lineWidth = 0.7;
      c.beginPath();
      c.moveTo(-30, y);
      c.bezierCurveTo(100 + px * 6, y - 60, 310, y + 65, 510, y - 20);
      c.stroke();
    }
    for (let i = 0; i < 16; i++) {
      const u = (t * 0.075 + i / 16) % 1, x = 35 + 410 * u, y = 604 + Math.sin(u * 7 + t * 0.2) * 16 + i % 3 * 24;
      c.strokeStyle = colors[i % 4] + "61";
      c.lineWidth = i % 3 ? 1 : 1.8;
      c.beginPath();
      c.moveTo(x - 7, y);
      c.quadraticCurveTo(x, y - 2, x + 10, y - 1);
      c.stroke();
    }
    for (let i = 0; i < 7; i++) {
      const u = (t * 0.09 + i * 0.143) % 1, x = 18 + (i % 2 ? 436 : 0) + Math.sin(u * 5 + i) * 22, y = 745 - u * 560, fade = Math.sin(Math.PI * u);
      c.globalAlpha = fade * 0.6;
      c.strokeStyle = colors[i % 4];
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(x, y + 20);
      c.quadraticCurveTo(x + 5, y + 8, x, y);
      c.stroke();
      c.fillStyle = "#f2d5ee";
      c.fillRect(x - 1, y - 1, 2, 2);
    }
    c.restore();
  };
  window.drawDreamOpeningVeils = function(c, state, project, cam) {
    const t = state.reduced ? 0 : state.introTime, amount = Math.sin(Math.PI * C((t - 0.1) / 5));
    c.save();
    c.globalCompositeOperation = "screen";
    for (let j = 0; j < 3; j++) {
      const a = t * 0.33 + j * 2.1, r = 175 - j * 18, p = project([Math.cos(a) * r, Math.sin(a) * r * 0.63, 38]), q = project([Math.cos(a - 0.22) * r, Math.sin(a - 0.22) * r * 0.63, 38]);
      c.globalAlpha = amount * 0.65;
      c.strokeStyle = colors[j];
      c.lineWidth = 1.7;
      c.beginPath();
      c.moveTo(...q);
      c.quadraticCurveTo((q[0] + p[0]) / 2, (q[1] + p[1]) / 2 - 8 * (1 - cam.turn), ...p);
      c.stroke();
      c.fillStyle = colors[j];
      c.beginPath();
      c.moveTo(p[0] - 3, p[1]);
      c.lineTo(p[0], p[1] - 5);
      c.lineTo(p[0] + 3, p[1]);
      c.lineTo(p[0], p[1] + 5);
      c.fill();
    }
    c.restore();
  };
  window.createDreamMenuMotion = function({ app, state, sfx, fireImage }) {
    var _a;
    const canvas = document.createElement("canvas");
    canvas.id = "dream-fire-reveal";
    canvas.hidden = true;
    canvas.setAttribute("aria-hidden", "true");
    app.append(canvas);
    const ctx = canvas.getContext("2d"), ratio = Math.min(1.25, ((_a = window.DREAM_PERF) == null ? void 0 : _a.ratio) || 1);
    canvas.width = 480 * ratio;
    canvas.height = 854 * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    let active = false, age = 0, panel = null, box = null, origin = null, safeBottom = 768, opens = 0, progress = 1, settled = false, menu = app.querySelector("#menu"), liftedClose = null;
    const mix = (a, b, t) => a + (b - a) * t;
    function liftClose(modal) {
      const button = modal.querySelector("#close-modal");
      if (!button || button.hidden) return;
      const focused = document.activeElement === button, r = button.getBoundingClientRect(), m = modal.getBoundingClientRect(), font = getComputedStyle(button).font, marker = document.createComment("rift-close-home");
      button.before(marker);
      liftedClose = { button, marker, style: button.getAttribute("style") };
      modal.append(button);
      Object.assign(button.style, { position: "absolute", left: Math.min(m.width - 46, r.x - m.x) + "px", top: Math.max(0, r.y - m.y) + "px", right: "auto", width: Math.max(44, r.width) + "px", height: Math.max(44, r.height) + "px", font, zIndex: "2" });
      if (focused) button.focus({ preventScroll: true });
    }
    function returnClose() {
      if (!liftedClose) return;
      const { button, marker, style } = liftedClose, focused = document.activeElement === button;
      if (marker.parentNode) marker.replaceWith(button);
      if (style === null) button.removeAttribute("style");
      else button.setAttribute("style", style);
      liftedClose = null;
      if (focused) button.focus({ preventScroll: true });
    }
    function restore() {
      if (panel) {
        panel.style.removeProperty("clip-path");
        for (const c of panel.querySelectorAll(".endless-mode,#modal-body,#modal-title,#modal-kicker")) {
          c.style.removeProperty("transform");
          c.style.removeProperty("opacity");
        }
      }
      returnClose();
      canvas.hidden = true;
      ctx.clearRect(0, 0, 480, 854);
      active = false;
      progress = 1;
    }
    function cancel() {
      restore();
      if (menu) menu.style.removeProperty("opacity");
      app.querySelector("#modal").classList.remove("dream-portal-modal");
      panel = null;
    }
    function point(t, side) {
      const cut = E(t / 0.4), u = E((t - 0.17) / 0.55), cx = mix(origin.x, box.x + box.w * 0.5, cut), top = mix(origin.y - 2, box.y, cut), bottom = mix(origin.y + 2, box.y + box.h, cut), half = 5 + box.w * 0.5 * u, corner = (bottom - top) * 0.13 * (1 - u) + 5 * u;
      return side < 0 ? { x: cx - half + 10 * u, y: top + corner } : { x: cx + half - 10 * u, y: bottom - corner };
    }
    function begin() {
      cancel();
      const modal = app.querySelector("#modal");
      panel = modal.querySelector(".dream-hub");
      if (!panel) return;
      modal.classList.add("dream-portal-modal");
      opens++;
      if (state.reduced || matchMedia("(prefers-reduced-motion: reduce)").matches || !(fireImage == null ? void 0 : fireImage.naturalWidth)) {
        if (menu) menu.style.opacity = "0";
        return;
      }
      const a = app.getBoundingClientRect(), b = panel.getBoundingClientRect(), button = app.querySelector("#endless").getBoundingClientRect(), map = (x, y) => ({ x: (x - a.x) / a.width * 480, y: (y - a.y) / a.height * 854 });
      box = __spreadProps(__spreadValues({}, map(b.x, b.y)), { w: b.width / a.width * 480, h: b.height / a.height * 854 });
      origin = map(button.x + button.width * 0.5, button.y + button.height * 0.5);
      safeBottom = 854 - 86 / a.height * 854;
      age = 0;
      progress = 0;
      active = true;
      settled = false;
      liftClose(modal);
      canvas.hidden = false;
      sfx("intro_fold", 0.26);
      draw();
    }
    function draw() {
      ctx.clearRect(0, 0, 480, 854);
      if (!active) return;
      const cut = E(age / 0.4), u = E((age - 0.17) / 0.55), heat = E(age / 0.1) * (1 - E((age - 0.89) / 0.31));
      progress = u;
      const cx = mix(origin.x, box.x + box.w * 0.5, cut), top = mix(origin.y - 2, box.y, cut), bottom = mix(origin.y + 2, box.y + box.h, cut), half = 5 + box.w * 0.5 * u, corner = (bottom - top) * 0.13 * (1 - u) + 5 * u, pts = [{ x: cx, y: top }, { x: cx + half, y: top + corner }, { x: cx + half - 10 * u, y: bottom - corner }, { x: cx, y: bottom }, { x: cx - half, y: bottom - corner }, { x: cx - half + 10 * u, y: top + corner }];
      const xy = (p) => (p.x - box.x) / box.w * 100 + "% " + (p.y - box.y) / box.h * 100 + "%";
      panel.style.clipPath = "polygon(" + pts.map(xy).join(",") + ")";
      if (menu) menu.style.opacity = String(1 - E((age - 0.04) / 0.25));
      for (const c of panel.querySelectorAll("#modal-body,#modal-title,#modal-kicker")) c.style.opacity = String(E((age - 0.44) / 0.3));
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, 480, safeBottom);
      ctx.clip();
      ctx.globalCompositeOperation = "screen";
      const g = ctx.createLinearGradient(cx - half, top, cx + half, bottom);
      g.addColorStop(0, "#b3c8fb");
      g.addColorStop(0.5, "#ead7f1");
      g.addColorStop(1, "#bf9fe8");
      ctx.strokeStyle = g;
      ctx.globalAlpha = heat * 0.13;
      ctx.lineWidth = 5;
      ctx.beginPath();
      pts.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
      ctx.closePath();
      ctx.stroke();
      ctx.globalAlpha = heat * 0.4;
      ctx.lineWidth = 0.95;
      ctx.stroke();
      ctx.save();
      ctx.beginPath();
      pts.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
      ctx.closePath();
      ctx.clip();
      for (const side of [-1, 1]) {
        ctx.globalAlpha = heat * (1 - u) * 0.16;
        ctx.fillStyle = side < 0 ? "#bad0ff" : "#ddb0df";
        ctx.beginPath();
        ctx.moveTo(cx, top);
        ctx.lineTo(cx + side * half, top);
        ctx.lineTo(cx + side * half, bottom);
        ctx.lineTo(cx, bottom);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      for (const side of [-1, 1]) {
        const p = point(age, side), prev = point(Math.max(0, age - 0.04), side), angle = Math.atan2(p.y - prev.y, p.x - prev.x) + Math.PI * 1.5, frame = Math.min(43, Math.floor(age * 39) + (side < 0 ? 0 : 5)), h = 174, w = h * 0.63;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(angle);
        ctx.globalAlpha = heat * 0.84;
        ctx.drawImage(fireImage, frame % 8 * 192, Math.floor(frame / 8) * 256, 192, 256, -w / 2, -h * 0.84, w, h);
        ctx.restore();
        ctx.globalAlpha = heat * 0.45;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        for (let j = 0; j <= 6; j++) {
          const q = point(Math.max(0, age - 0.13 + j * 0.13 / 6), side);
          j ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y);
        }
        ctx.stroke();
        for (let j = 0; j < 3; j++) {
          const q = point(Math.max(0, age - 0.025 - j * 0.04), side);
          ctx.globalAlpha = heat * (1 - j / 4) * 0.6;
          ctx.fillStyle = j % 2 ? "#d8b9f6" : "#d5e4ff";
          ctx.beginPath();
          ctx.moveTo(q.x - 2, q.y + 3);
          ctx.lineTo(q.x, q.y - 4);
          ctx.lineTo(q.x + 2, q.y);
          ctx.fill();
        }
      }
      ctx.restore();
    }
    return { begin, cancel, update(dt) {
      if (!active) return;
      if (!(panel == null ? void 0 : panel.classList.contains("dream-hub")) || app.querySelector("#modal").hidden) {
        cancel();
        return;
      }
      if (state.reduced || matchMedia("(prefers-reduced-motion: reduce)").matches) {
        restore();
        if (menu) menu.style.opacity = "0";
        return;
      }
      age += dt;
      if (age > 0.85 && !settled) {
        settled = true;
        sfx("intro_form", 0.18);
      }
      if (age >= 1.25) {
        restore();
        return;
      }
      draw();
    }, describe: () => ({ active, age, progress, opens, canvasPixels: canvas.width * canvas.height, particleLimit: 6, fire: { kind: "two-tip-crystal-rift", ready: !!(fireImage == null ? void 0 : fireImage.naturalWidth), frames: 48, instances: active ? 2 : 0, blend: "screen" }, styles: ["crystal-rift"], inputOverlay: false }) };
  };
})();
