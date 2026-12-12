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
  const C = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), E = (x) => {
    x = C(x);
    return x * x * (3 - 2 * x);
  }, M = (a, b, u) => a + (b - a) * u, TAU = Math.PI * 2;
  const forms = ["lantern-light", "ink-to-feather", "ninefold-mirror", "five-sigil-ring", "dream-crown"];
  window.createDreamRitual = function(k) {
    const { ctx, app, state, polygon, star, snapshot, lights, sfx } = k, weave = window.createDreamWeave(), choiceVFX = window.createDreamChoiceVFX(k);
    let lastLevel = null, gather = null, exit = null, waiter = null, serial = 0;
    const history = [];
    function center() {
      const d = state.level || {}, n = state.chapter;
      if (n === 2) {
        const s = snapshot();
        return { x: C(s.anchor.x - d.camera, 70, 410), y: C(s.anchor.y - d.cameraY, 260, 540) };
      }
      if (n === 1) {
        const p = snapshot().screenPlayer;
        return { x: C((p == null ? void 0 : p.x) || 240, 90, 390), y: C(((p == null ? void 0 : p.y) || 470) - 20, 280, 560) };
      }
      const a = lights();
      return n === 0 && a.length ? { x: C(a[a.length - 1].x, 70, 410), y: C(a[a.length - 1].y, 230, 550) } : { x: 240, y: n === 3 ? 345 : 380 };
    }
    function phase() {
      var _a;
      const d = state.level || {}, n = state.chapter;
      if (d.choice) return (_a = gather == null ? void 0 : gather.progress) != null ? _a : 1;
      if (n === 0 && d.solved) return C(d.rebuild / 2.6);
      if (n === 1 && d.phase === "rewoven") return C(d.rebuild / 6.6);
      if (n === 2 && (d.phase === "assembling" || d.solved)) return d.solved ? 1 : C(d.rebuild / (state.reduced ? 1.8 : 5.2));
      if (n === 3 && d.solved) return C(d.rebuild / 2.8);
      if (n === 4 && ["defeated", "choice"].includes(d.phase)) return C(d.age / 3.2);
      return null;
    }
    function reset() {
      choiceVFX.reset();
      lastLevel = null;
      gather = null;
      waiter = null;
      if (exit) {
        exit.root.remove();
        exit = null;
      }
      app.classList.remove("choice-handoff");
    }
    function update(dt) {
      choiceVFX.update(dt);
      if (lastLevel !== state.level) {
        lastLevel = state.level;
        gather = null;
        waiter = null;
      }
      if (state.mode !== "game") return;
      const p = phase();
      if (p !== null) {
        if (!gather) {
          gather = { chapter: state.chapter, form: forms[state.chapter], progress: 0, completed: false, sounded: false };
          history.push({ chapter: state.chapter, form: gather.form });
        }
        gather.progress = p;
        if (!gather.sounded && p >= weave.describe().cueProgress && p < 0.98 && app.querySelector("#modal").hidden && !state.storyKind) {
          gather.sounded = true;
          gather.soundProgress = p;
          if (sfx) sfx(window.DREAM_WEAVE_CUES[state.chapter], 0.5);
        }
        if (p >= 1) gather.completed = true;
      }
      if (waiter && (gather == null ? void 0 : gather.completed) && app.querySelector("#modal").hidden) {
        const cb = waiter;
        waiter = null;
        cb();
      }
      if (!exit || !app.querySelector("#modal").hidden) return;
      exit.time += dt;
      const u = C(exit.time / exit.duration), fold = E(u / 0.58), travel = E((u - 0.15) / 0.73), thin = E((u - 0.28) / 0.52), a = app.getBoundingClientRect(), dx = (exit.target.x - exit.origin.x) * travel * a.width / 480, dy = (exit.target.y - exit.origin.y) * travel * a.height / 854;
      const half = M(exit.box.w / 2, 2, thin), x = exit.box.x + exit.box.w / 2, y = exit.box.y + exit.box.h / 2, h = M(exit.box.h / 2, 0.8, thin), l = M(0, x - half, fold), r = M(100, x + half, fold), top = M(0, y - h, fold), bottom = M(100, y + h, fold);
      const skew = Math.min(3, (r - l) * 0.08) * fold;
      exit.panel.style.clipPath = `polygon(${l + skew}% ${top}%,${r}% ${top}%,${r - skew}% ${bottom}%,${l}% ${bottom}%)`;
      exit.panel.style.transform = `translate(${dx}px,${dy}px)`;
      exit.panel.style.opacity = String(1 - E((u - 0.78) / 0.22));
      exit.panel.style.background = `rgba(21,32,57,${0.95 * (1 - E(u / 0.42))})`;
      exit.panel.style.borderColor = `rgba(130,144,181,${0.21 * (1 - E(u / 0.42))})`;
      exit.veil.style.opacity = String(1 - E(u / 0.7));
      exit.veil.style.backdropFilter = `blur(${6 * (1 - E(u / 0.6))}px)`;
      for (const item of exit.content) item.style.opacity = String(1 - E(u / 0.36));
      exit.selected.style.filter = `brightness(${1 + Math.sin(u * Math.PI) * 0.12})`;
      const label = exit.selected.querySelector("span:last-child");
      if (label) label.style.opacity = String(1 - E((u - 0.28) / 0.3));
      if (u >= 1) {
        exit.root.remove();
        exit = null;
        app.classList.remove("choice-handoff");
      }
    }
    function awaitGather(cb) {
      if (gather == null ? void 0 : gather.completed) return false;
      const p = phase();
      if (p === null || p >= 1) return false;
      if (!waiter) waiter = cb;
      return true;
    }
    function beginChoice(kind, button) {
      if (exit) return false;
      const modal = app.querySelector("#modal"), panel = modal.querySelector(".modal-panel"), a = app.getBoundingClientRect(), p = panel.getBoundingClientRect(), b = button.getBoundingClientRect(), copy = panel.cloneNode(true), buttons = [...panel.querySelectorAll("button")], index = buttons.indexOf(button), chosen = [...copy.querySelectorAll("button")][index];
      const root = document.createElement("div");
      root.className = "choice-curtain";
      root.setAttribute("aria-hidden", "true");
      root.inert = true;
      const veil = document.createElement("div");
      veil.className = "choice-curtain-veil";
      root.append(veil, copy);
      app.append(root);
      copy.classList.add("choice-exit-panel");
      for (const el of [copy, ...copy.querySelectorAll("[id]")]) el.removeAttribute("id");
      for (const el of copy.querySelectorAll("button")) el.tabIndex = -1;
      const originalCanvases = panel.querySelectorAll("canvas");
      copy.querySelectorAll("canvas").forEach((c, i) => {
        c.width = originalCanvases[i].width;
        c.height = originalCanvases[i].height;
        c.getContext("2d").drawImage(originalCanvases[i], 0, 0);
      });
      Object.assign(copy.style, { position: "absolute", left: (p.x - a.x) / a.width * 100 + "%", top: (p.y - a.y) / a.height * 100 + "%", width: p.width / a.width * 100 + "%", height: p.height / a.height * 100 + "%", maxHeight: "none", margin: "0", animation: "none", transformOrigin: "50% 50%", overflow: "hidden" });
      copy.scrollTop = panel.scrollTop;
      for (const node of [...chosen.childNodes]) if (node.nodeType === 3 && node.textContent.trim()) {
        const label = document.createElement("span");
        label.textContent = node.textContent;
        node.replaceWith(label);
      }
      const content = [...copy.querySelectorAll("h2,p,button")].filter((el) => el !== chosen && !chosen.contains(el));
      exit = { id: ++serial, kind, chapter: state.chapter, time: 0, duration: state.reduced ? 0.45 : 1.25, origin: { x: (b.x + b.width / 2 - a.x) / a.width * 480, y: (b.y + b.height / 2 - a.y) / a.height * 854 }, target: center(), box: { x: (b.x - p.x) / p.width * 100, y: (b.y - p.y) / p.height * 100, w: b.width / p.width * 100, h: b.height / p.height * 100 }, root, panel: copy, veil, selected: chosen, content };
      choiceVFX.start(state.chapter, kind, center());
      chosen.classList.add("chosen-morph");
      app.classList.add("choice-handoff");
      return true;
    }
    function line(points, c, w = 1) {
      ctx.strokeStyle = c;
      ctx.lineWidth = w;
      ctx.beginPath();
      points.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p));
      ctx.stroke();
    }
    function ring(x, y, r, ratio, c, w = 1) {
      ctx.strokeStyle = c;
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.ellipse(x, y, Math.max(0.1, r), Math.max(0.1, r * ratio), 0, 0, TAU);
      ctx.stroke();
    }
    function glyph(i, x, y, r) {
      ctx.save();
      ctx.translate(x, y);
      ctx.strokeStyle = ["#cce5f3", "#d5c9ef", "#d4dff4", "#efd3e5", "#d7c9ef"][i];
      ctx.lineWidth = 1.4;
      if (i === 0) polygon([[0, -r], [r * 0.8, -r * 0.4], [r * 0.6, r * 0.65], [0, r], [-r * 0.6, r * 0.65], [-r * 0.8, -r * 0.4]], "#c8d9ea20", ctx.strokeStyle);
      if (i === 1) polygon([[-r * 0.65, r], [-r * 0.8, -r * 0.55], [0, -r], [r * 0.75, -r * 0.4], [r * 0.6, r]], "#cccee720", ctx.strokeStyle);
      if (i === 2) {
        ctx.strokeRect(-r * 0.6, -r, r * 1.2, r * 2);
        line([[-r * 0.5, r * 0.7], [r * 0.5, -r * 0.7]], ctx.strokeStyle);
      }
      if (i === 3) for (let j = 0; j < 5; j++) {
        ctx.beginPath();
        ctx.ellipse((j - 2) * r * 0.22, 0, r * 0.27, r * 0.85, (j - 2) * 0.23, 0, TAU);
        ctx.stroke();
      }
      if (i === 4) for (let j = 0; j < 3; j++) {
        const x2 = (j - 1) * r * 0.65, y2 = j % 2 * r * 0.25;
        polygon([[x2 - r * 0.3, y2], [x2, y2 - r * 0.65], [x2 + r * 0.3, y2], [x2, y2 + r * 0.5]], "#d8caec22", ctx.strokeStyle);
      }
      ctx.restore();
    }
    function drawGather() {
      if (!gather || state.mode !== "game" || state.storyKind) return;
      const d = state.level, n = state.chapter, u = E(gather.progress), p = center(), t = state.reduced ? 0 : state.time, quiet = d.choice ? 1 - E(d.choice.time / 1.5) * 0.8 : 1, energy = Math.sin(Math.PI * C(gather.progress)) * 0.65 + 0.28;
      weave.draw(ctx, { chapter: n, progress: gather.progress, center: p, reduced: state.reduced, light: lights()[0], quiet });
      ctx.save();
      ctx.globalAlpha = quiet;
      const halo = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, 110 + u * 70);
      halo.addColorStop(0, ["#d4e5f430", "#aecde52b", "#d5c7ef2c", "#d6cce92b", "#dfcee72d"][n]);
      halo.addColorStop(1, "#bfd4e400");
      ctx.fillStyle = halo;
      ctx.fillRect(p.x - 190, p.y - 190, 380, 380);
      if (n === 0) {
        for (let i = 0; i < 14; i++) {
          const v = C((gather.progress - i * 0.02) / 0.72), a = i * 2.4, r = (1 - E(v)) * (100 + i % 4 * 27), x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r * 0.6;
          ctx.globalAlpha = quiet * energy;
          ctx.strokeStyle = i % 2 ? "#c7e3ee99" : "#e4d1ed88";
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.quadraticCurveTo(M(x, p.x, 0.5), y - 28, p.x, p.y);
          ctx.stroke();
          star(x, y, 2, 1);
        }
        ctx.globalAlpha = quiet * u;
        polygon([[p.x - 9, p.y + 22], [p.x - 6, p.y - 16], [p.x, p.y - 26], [p.x + 6, p.y - 16], [p.x + 9, p.y + 22]], "#dceaf52b", "#e8e5f4");
        for (let i = 0; i < 3; i++) ring(p.x, p.y + 32, 25 + u * 60 + i * 13, 0.22, "#c8dce780", 1);
      }
      if (n === 1) {
        const dissolve = E((gather.progress - 0.06) / 0.55), form = E((gather.progress - 0.3) / 0.62);
        for (let i = 0; i < 7; i++) {
          const side = i % 2 ? 1 : -1, spread = 40 + i * 13, x = p.x + side * spread * (1 - dissolve * 0.5), y = p.y + 35 - i * 11 - dissolve * 55;
          ctx.globalAlpha = quiet * (1 - dissolve) * 0.36;
          ctx.strokeStyle = i % 2 ? "#59506f" : "#7c7795";
          ctx.lineWidth = 1.6 - i % 3 * 0.25;
          ctx.beginPath();
          ctx.moveTo(x, y + 40);
          ctx.bezierCurveTo(x - side * 28, y + 15, p.x + side * 18, p.y - 30, p.x + side * 8, p.y - 62);
          ctx.stroke();
        }
        for (let i = 0; i < 12; i++) {
          const v = E(C((gather.progress - i * 0.014) / 0.78)), side = i % 2 ? 1 : -1, x = p.x + side * (90 + i % 4 * 12) * (1 - v) + side * (12 + i % 3 * 8) * v, y = p.y + 65 - i * 8 - v * (55 + i % 3 * 9);
          ctx.globalAlpha = quiet * Math.sin(v * Math.PI) * 0.55;
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(side * (0.4 + v * 0.5));
          polygon([[-2, 9], [0, -11], [4, -3], [2, 6]], ["#b9c8e288", "#d9c3e59a", "#e4ccdc88"][i % 3], "#e3d6e977");
          ctx.restore();
        }
        ctx.globalAlpha = quiet * form * 0.78;
        for (const side of [-1, 1]) {
          ctx.save();
          ctx.translate(p.x + side * 5, p.y - 8);
          ctx.rotate(side * (-0.18 + form * 0.2));
          const shine = ctx.createLinearGradient(0, 10, side * 75, -44);
          shine.addColorStop(0, "#c6c2e30d");
          shine.addColorStop(0.48, "#d8c8e64d");
          shine.addColorStop(1, "#d8ddec09");
          ctx.beginPath();
          ctx.moveTo(0, 8);
          ctx.bezierCurveTo(side * 18, -23, side * 50, -45, side * 76, -46);
          ctx.quadraticCurveTo(side * 57, -12, 0, 8);
          ctx.fillStyle = shine;
          ctx.fill();
          ctx.strokeStyle = side < 0 ? "#cfbce594" : "#c5d6e5a0";
          ctx.lineWidth = 0.95;
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(0, 8);
          ctx.quadraticCurveTo(side * 33, -12, side * 73, -43);
          ctx.strokeStyle = "#e5d6ec99";
          ctx.stroke();
          for (let j = 0; j < 4; j++) {
            const x = side * (15 + j * 11), y = -j * 7;
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x + side * 9, y - 18 + j * 2);
            ctx.strokeStyle = "#e2d0e65a";
            ctx.lineWidth = 0.6;
            ctx.stroke();
          }
          ctx.restore();
        }
      }
      if (n === 2) {
        const s = snapshot();
        for (let i = 0; i < 9; i++) {
          const f = s.fragments[i], v = E(C((gather.progress - i * 0.018) / 0.82)), x = f.x - d.camera, y = f.y - d.cameraY;
          ctx.globalAlpha = quiet * 0.45;
          ctx.strokeStyle = ["#d9bfe9", "#bddbec", "#edcee4"][i % 3];
          ctx.lineWidth = 0.9;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.quadraticCurveTo((x + p.x) / 2 + Math.sin(i) * 35, (y + p.y) / 2 - 55, M(x, p.x, v), M(y, p.y, v));
          ctx.stroke();
        }
        ctx.globalAlpha = quiet;
        ring(p.x, p.y, 92 * u, 0.8, "#e7d9f09a", 1.4);
        for (let i = 0; i < 9; i++) {
          const a = i * TAU / 9 - Math.PI / 2;
          star(p.x + Math.cos(a) * 92 * u, p.y + Math.sin(a) * 73 * u, 2.5, 0.7);
        }
      }
      if (n === 3) {
        for (let i = 0; i < 5; i++) {
          const a = i * TAU / 5 - Math.PI / 2, r = M(160, 57, u), x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r * 0.72;
          ctx.globalAlpha = quiet * (0.3 + 0.7 * u);
          glyph(i, x, y, 14);
          line([[x, y], [p.x, p.y]], "#c8d1e666", 0.8);
        }
        ctx.globalAlpha = quiet * u;
        ring(p.x, p.y, 73, 0.72, "#d5d7eb99", 1.5);
        ring(p.x, p.y, 83, 0.72, "#c6cde766");
        star(p.x, p.y, 11, 0.8);
      }
      if (n === 4) {
        for (let i = 0; i < 5; i++) {
          const a = i * TAU / 5 - Math.PI / 2, r = (1 - u) * 180 + 55, x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r * 0.7;
          ctx.globalAlpha = quiet * (0.35 + 0.65 * u);
          glyph(i, x, y, 12);
          ctx.strokeStyle = "#d1d8ed77";
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.quadraticCurveTo(p.x + Math.cos(a + 0.5) * r * 0.5, p.y - 55, p.x, p.y);
          ctx.stroke();
        }
        ctx.globalAlpha = quiet * u;
        polygon([[p.x - 45, p.y + 15], [p.x - 48, p.y - 23], [p.x - 22, p.y - 7], [p.x, p.y - 43], [p.x + 22, p.y - 7], [p.x + 48, p.y - 23], [p.x + 45, p.y + 15]], "#d5c9ec29", "#ebdcf2");
        ring(p.x, p.y + 22, 55, 0.28, "#ccdfee99", 1.5);
      }
      ctx.restore();
    }
    function drawExit() {
      if (!exit) return;
      const u = C(exit.time / exit.duration), v = E((u - 0.15) / 0.73), a = exit.origin, b = exit.target, x = M(a.x, b.x, v), y = M(a.y, b.y, v), alpha = Math.sin(Math.PI * u);
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < (state.reduced ? 3 : 12); i++) {
        const lag = C(v - i * 0.018), xx = M(a.x, b.x, lag), yy = M(a.y, b.y, lag) + Math.sin(i * 0.6 + v * 3) * (1 - v) * 7;
        ctx.globalAlpha = (1 - i / 13) * alpha * 0.6;
        line([[xx - 15 * (1 - v), yy], [x, y]], i % 2 ? "#c6e2ee" : "#e9cbe6", 1.1);
        star(xx, yy, 1.5, 0.8);
      }
      ctx.globalAlpha = alpha;
      ring(b.x, b.y, 12 + v * 55, 0.62, "#d9dcf1b0", 1.4);
      ctx.restore();
    }
    return { update, draw() {
      drawGather();
      drawExit();
      choiceVFX.draw();
    }, beginChoice, afterChoice: choiceVFX.after, awaitGather, reset, get exiting() {
      return !!exit;
    }, describe: () => ({ choice: choiceVFX.describe(), weave: weave.describe(), gather: gather ? __spreadValues({}, gather) : null, exit: exit ? { id: exit.id, kind: exit.kind, chapter: exit.chapter, time: exit.time, duration: exit.duration, origin: exit.origin, target: exit.target, style: "panel-to-light-to-scene" } : null, waitingForGather: !!waiter, history: [...history] }) };
  };
})();
