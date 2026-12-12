(function() {
  "use strict";
  const palette = ["#b1d9f0", "#dfb5db", "#bab0e9", "#ecd2c1"], clamp = (x) => Math.max(0, Math.min(1, x));
  function poly(c, p, fill, stroke) {
    c.beginPath();
    p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
    c.closePath();
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.stroke();
    }
  }
  window.drawDreamMenuAtmosphere = function(c, state) {
    var _a;
    const t = state.reduced ? 0 : state.time, px = state.reduced ? 0 : state.pointer.x, py = state.reduced ? 0 : state.pointer.y;
    c.save();
    c.globalCompositeOperation = "screen";
    for (let i = 0; i < 3; i++) {
      const x = 62 + i * 163 + Math.sin(t * 0.13 + i) * 14 + px * 9, y = 579 + i * 43 + py * 4;
      c.save();
      c.translate(x, y);
      c.rotate(-0.28 + i * 0.06);
      const g = c.createRadialGradient(0, 0, 2, 0, 0, 78);
      g.addColorStop(0, palette[i] + "15");
      g.addColorStop(0.6, palette[i] + "08");
      g.addColorStop(1, palette[i] + "00");
      c.scale(1, 0.19);
      c.fillStyle = g;
      c.fillRect(-85, -85, 170, 170);
      c.restore();
    }
    for (let i = 0; i < 9; i++) {
      const edge = i % 2 === 0, x = (edge ? 22 : 449) + Math.sin(i * 3.1) * 19 + px * (19 + i % 3 * 6), y = 246 + i * 83 % 506 + Math.sin(t * 0.55 + i) * 7 + py * 22, size = 8 + i % 4 * 4;
      c.save();
      c.translate(x, y);
      c.rotate(i * 0.7 + Math.sin(t * 0.3 + i) * 0.12);
      const light = 0.13 + 0.12 * Math.max(0, Math.sin(t * 0.65 + i));
      poly(c, [[-size, -size * 0.7], [size * 0.8, -size * 0.2], [size * 0.2, size], [-size * 0.6, size * 0.4]], palette[i % 4] + Math.round(light * 255).toString(16).padStart(2, "0"), palette[i % 4] + "55");
      poly(c, [[-size, -size * 0.7], [size * 0.8, -size * 0.2], [0, 0]], "#f6e8f526");
      c.restore();
    }
    for (let i = 0; i < 12; i++) {
      const x = (i * 143.7 + t * 2) % 520 - 20 + px * 6, y = 310 + i * 71 % 450 + Math.sin(t * 0.3 + i) * 8;
      c.globalAlpha = 0.18 + 0.12 * Math.sin(t + i) ** 2;
      c.fillStyle = palette[i % 4];
      c.fillRect(x, y, i % 4 === 0 ? 1.5 : 0.8, i % 4 === 0 ? 1.5 : 0.8);
    }
    (_a = window.drawDreamMenuVeils) == null ? void 0 : _a.call(window, c, state);
    c.restore();
  };
  window.drawDreamIntroAccents = function(c, state, project, cam) {
    var _a;
    const t = state.reduced ? 0 : state.introTime, turn = cam.turn;
    c.save();
    c.globalCompositeOperation = "screen";
    for (let i = 0; i < 7; i++) {
      const angle = i * 0.52 + t * 0.16, a = project([Math.cos(angle) * 126, -40 + Math.sin(angle) * 85, 85 + Math.sin(i + t * 0.5) * 7]), b = project([Math.cos(angle + 0.2) * 126, -40 + Math.sin(angle + 0.2) * 85, 85 + Math.sin(i + t * 0.5) * 7]);
      c.strokeStyle = palette[i % 4] + (turn > 0.8 ? "44" : "66");
      c.lineWidth = 1.3;
      c.beginPath();
      c.moveTo(...a);
      c.lineTo(...b);
      c.stroke();
    }
    for (let i = 0; i < 15; i++) {
      const h = -((t * 26 + i * 8) % 118), p = project([-12 + (i % 3 - 1) * 2, 62, h]);
      c.fillStyle = palette[i % 4] + "99";
      c.fillRect(p[0], p[1], 1, 3);
    }
    (_a = window.drawDreamOpeningVeils) == null ? void 0 : _a.call(window, c, state, project, cam);
    c.restore();
  };
  window.createDreamMenuPolish = function({ app, state, sfx }) {
    var _a;
    const paths = { start: '<path d="M7 44V18L25 3 43 18v26M13 43V21L25 10 37 21v22"/><path class="window-light" d="m20 21 12 9-12 10Z"/><path d="M3 47h43M25 7v-7"/>', archive: '<path class="window-light" d="m6 18 13-7 7 6 9-6 10 7v25L29 36 8 44Z"/><path d="m26 17 3 19M11 23l9-5m-8 11 9-4m14-7 5 3M5 6l4-4 4 4-4 4Z"/>', codex: '<path class="window-light" d="M6 26 24 7 44 23 27 44Z"/><path d="M24 7 27 44M6 26l38-3M6 26l21 18M13 19 35 36M5 44h13m19-38h9"/>', "menu-settings": '<path class="window-light" d="m25 4 17 10v20L25 45 8 34V14Z"/><path d="m25 11 11 7v12l-11 8-11-8V18Z M25 4v10m17 0-9 5m9 15-9-5m-8 16V35M8 34l9-5M8 14l9 5"/><circle cx="25" cy="25" r="5"/>' }, subtitles = { start: "BEGIN A NEW DREAM", archive: "RELICS & MEMORIES", codex: "FOLD THE DIMENSIONS", "menu-settings": "LIGHT & SOUND" };
    for (const [id, path] of Object.entries(paths)) {
      const b = app.querySelector("#" + id), icon = b.querySelector(".button-icon"), label = b.querySelector("span:not(.button-icon)"), title = label.textContent;
      icon.innerHTML = '<svg class="menu-window-icon" viewBox="0 0 50 50" aria-hidden="true">' + path + "</svg>";
      label.className = "menu-label";
      label.innerHTML = "<strong>" + title + "</strong><small>" + subtitles[id] + "</small>";
      b.setAttribute("aria-label", title);
    }
    const endless = app.querySelector("#endless");
    endless.innerHTML = '<svg class="endless-window-icon" viewBox="0 0 40 34" aria-hidden="true"><path d="M2 30 13 3l8 16 7-17 10 28-11-9-6 11-7-12ZM12 13l17 9"/></svg><span>无尽梦境</span><small>越过梦的边界 ↗</small>';
    const canvas = document.createElement("canvas");
    canvas.id = "menu-interactions";
    const ratio = ((_a = window.DREAM_PERF) == null ? void 0 : _a.ratio) || 2;
    canvas.width = Math.round(480 * ratio);
    canvas.height = Math.round(854 * ratio);
    canvas.hidden = true;
    canvas.setAttribute("aria-hidden", "true");
    app.append(canvas);
    const c = canvas.getContext("2d");
    c.setTransform(ratio, 0, 0, ratio, 0, 0);
    let events = [], hovered = null, lastIntro = -1, lastVisible = false;
    const beats = /* @__PURE__ */ new Set(), map = { start: "menu_start", archive: "menu_archive", codex: "menu_codex", "menu-settings": "menu_settings" };
    function button(e) {
      return e.target.closest("#menu .menu-actions button:not([data-assembly-piece])");
    }
    app.addEventListener("pointerover", (e) => {
      const b = button(e);
      if (!b || hovered === b || state.mode !== "menu") return;
      hovered = b;
      if (e.pointerType !== "touch") sfx("menu_hover", 0.17);
    });
    app.addEventListener("pointermove", (e) => {
      const b = button(e);
      if (!b || state.reduced || state.mode !== "menu") return;
      const r = b.getBoundingClientRect();
      b.style.setProperty("--press-x", String(((e.clientX - r.x) / r.width - 0.5) * 2));
      b.style.setProperty("--press-y", String(((e.clientY - r.y) / r.height - 0.5) * 2));
    });
    app.addEventListener("pointerout", (e) => {
      const b = button(e);
      if (b && !b.contains(e.relatedTarget)) {
        hovered = null;
        b.style.setProperty("--press-x", 0);
        b.style.setProperty("--press-y", 0);
      }
    });
    app.addEventListener("pointerdown", (e) => {
      const b = button(e);
      if (!b || b.disabled || state.mode !== "menu") return;
      b.classList.add("menu-pressed");
      const r = app.getBoundingClientRect();
      events.push({ x: (e.clientX - r.x) / r.width * 480, y: (e.clientY - r.y) / r.height * 854, age: 0 });
      events = events.slice(-4);
    });
    for (const name of ["pointerup", "pointercancel"]) window.addEventListener(name, () => {
      for (const b of app.querySelectorAll(".menu-pressed")) b.classList.remove("menu-pressed");
    });
    app.addEventListener("click", (e) => {
      const b = button(e);
      if (b && map[b.id]) sfx(map[b.id], b.id === "start" ? 0.26 : 0.29);
    });
    return { update(dt) {
      const visible = state.mode === "menu" || state.mode === "intro" && state.introTime > 7.7;
      if (canvas.hidden === visible) canvas.hidden = !visible;
      if (visible || lastVisible) c.clearRect(0, 0, 480, 854);
      lastVisible = visible;
      if (state.mode === "intro") {
        const t = state.introTime;
        if (t < lastIntro) {
          beats.clear();
        }
        for (const [at, name] of [[1.6, "intro_fold"], [5.15, "intro_thread"], [8.1, "intro_form"]]) if (t >= at && !beats.has(name)) {
          beats.add(name);
          sfx(name, 0.26);
        }
        lastIntro = t;
      }
      for (const e of events) {
        e.age += dt;
        if (!visible) continue;
        const u = clamp(e.age / 0.55), fade = 1 - u;
        c.save();
        c.globalCompositeOperation = "screen";
        c.globalAlpha = fade * 0.8;
        c.strokeStyle = "#ead8f2";
        c.lineWidth = 1.2;
        const r = 5 + u * (state.reduced ? 10 : 35);
        c.beginPath();
        c.ellipse(e.x, e.y, r, r * 0.4, -0.12, 0, Math.PI * 2);
        c.stroke();
        if (!state.reduced) for (let i = 0; i < 6; i++) {
          const a = i * Math.PI / 3 + 0.25, x = e.x + Math.cos(a) * u * 32, y = e.y + Math.sin(a) * u * 16, size = (1 - u) * 3;
          poly(c, [[x - size, y], [x, y - size * 2], [x + size, y], [x, y + size]], palette[i % 4] + "aa");
        }
        c.restore();
      }
      events = events.filter((e) => e.age < 0.55);
    } };
  };
})();
