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
  const order = ["shield", "terrain", "mirror", "pulse", "volley"], angles = [-185, -160, -135, -110, -85], rad = (d) => d * Math.PI / 180;
  const esc = (s) => String(s).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;");
  window.createDreamSkillWheel = function({ app, state, main, getSelected, setSelected, cast, feedback, getLighting }) {
    const el = (id) => app.querySelector("#" + id), root = document.createElement("aside");
    root.id = "dream-wheel";
    root.hidden = true;
    root.setAttribute("aria-label", "梦术轮盘，滑向技能，松手释放；回中心取消");
    root.innerHTML = '<svg class="wheel-glass" aria-hidden="true"><defs><linearGradient id="wheel-reflection"><stop stop-color="#c8e4f836"/><stop offset=".38" stop-color="#c9b9ef08"/><stop offset=".49" stop-color="#fff0fb80"/><stop offset=".54" stop-color="#e1bfe95c"/><stop offset=".64" stop-color="#acdbef0a"/><stop offset="1" stop-color="#edc8df25"/></linearGradient></defs><g class="wheel-plates"></g><path class="wheel-hand"/></svg><div class="wheel-nodes">' + order.map((k) => '<button type="button" data-wheel-skill="' + k + '" class="wheel-node"><span class="wheel-icon"></span><strong></strong><small></small></button>').join("") + '</div><div class="wheel-status" role="status"><strong></strong><small></small></div>';
    el("game").append(root);
    let opened = false, hover = null, mode = "pointer", gesture = null, layout = null, lastMaterial = "", lastHover = "", mainPreview = "", pressAge = 0, echo = null;
    const stats = { opens: 0, casts: 0, cancels: 0, quickCasts: 0, blocked: 0, last: null };
    function notify(type, skill = null, method = null) {
      app.dispatchEvent(new CustomEvent("dream-wheel-gesture", { detail: { type, skill, method, open: opened, hover } }));
    }
    function slot(k) {
      var _a, _b;
      const b = el("spell-" + k), d = state.level, locked = !!(d == null ? void 0 : d.unlocked) && !d.unlocked.includes(k) || (b == null ? void 0 : b.classList.contains("locked")), cd = ((_a = d == null ? void 0 : d.cooldowns) == null ? void 0 : _a[k]) || 0;
      return { k, b, locked, cd, ready: !!b && !b.disabled && !locked, name: ((_b = b == null ? void 0 : b.querySelector("strong")) == null ? void 0 : _b.textContent) || k, color: (b == null ? void 0 : b.style.getPropertyValue("--skill-color")) || "#d9c4ed" };
    }
    function geometry() {
      const a = app.getBoundingClientRect(), b = main.getBoundingClientRect(), x = b.x - a.x + b.width / 2, y = b.y - a.y + b.height / 2, r = Math.min(184, Math.max(160, a.width * 0.46));
      return { x, y, r, w: a.width, h: a.height, appX: a.x, appY: a.y, targets: order.map((k, i) => ({ k, x: x + Math.cos(rad(angles[i])) * r, y: y + Math.sin(rad(angles[i])) * r })) };
    }
    function sectorPath(i, offset = 0) {
      const g = layout, point = (r, a2) => [g.x + Math.cos(rad(a2)) * r + offset, g.y + Math.sin(rad(a2)) * r + offset], a = angles[i] - 12.5, b = angles[i] + 12.5, ro = g.r + 34, ri = g.r - 48, p = point(ro, a), q = point(ro, b), v = point(ri, b), u = point(ri, a);
      return `M${p}A${ro},${ro} 0 0 1 ${q}L${v}A${ri},${ri} 0 0 0 ${u}Z`;
    }
    function render() {
      var _a, _b, _c, _d, _e, _f, _g;
      if (!opened) return;
      layout = geometry();
      root.querySelector("svg").setAttribute("viewBox", `0 0 ${layout.w} ${layout.h}`);
      const materials = order.map((k) => slot(k)), key = [layout.x, layout.y, layout.r, ...materials.map((s) => s.name + ":" + s.locked)].join("|");
      if (key !== lastMaterial) {
        lastMaterial = key;
        root.querySelector(".wheel-plates").innerHTML = order.map((k, i) => '<g data-wheel-plate="' + k + '"><path class="wheel-under" d="' + sectorPath(i, 4) + '"/><path class="wheel-face" d="' + sectorPath(i) + '"/><path class="wheel-sheen" d="' + sectorPath(i) + '"/></g>').join("");
        for (const t of layout.targets) {
          const s = slot(t.k), b = root.querySelector("[data-wheel-skill=" + t.k + "]");
          b.style.left = t.x + "px";
          b.style.top = t.y + "px";
          b.style.setProperty("--wheel-color", s.color);
          b.querySelector(".wheel-icon").innerHTML = ((_b = (_a = s.b) == null ? void 0 : _a.querySelector(".skill-core")) == null ? void 0 : _b.outerHTML) || "";
          b.querySelector("strong").textContent = s.name;
        }
      }
      const light = ((_c = getLighting == null ? void 0 : getLighting()) == null ? void 0 : _c[0]) || { x: 240 + state.pointer.x * 240, y: 300 + state.pointer.y * 180 }, gradient = root.querySelector("#wheel-reflection"), lx = light.x / 480 * layout.w, ly = light.y / 854 * layout.h;
      gradient.setAttribute("gradientUnits", "userSpaceOnUse");
      gradient.setAttribute("x1", lx - 120);
      gradient.setAttribute("y1", ly - 130);
      gradient.setAttribute("x2", lx + 170);
      gradient.setAttribute("y2", ly + 210);
      for (const s of materials) {
        const b = root.querySelector("[data-wheel-skill=" + s.k + "]"), plate = root.querySelector("[data-wheel-plate=" + s.k + "]");
        b.classList.toggle("locked", s.locked);
        b.classList.toggle("cooling", !s.locked && !s.ready);
        b.classList.toggle("selected", hover === s.k);
        plate.classList.toggle("selected", hover === s.k);
        plate.classList.toggle("unavailable", !s.ready);
        plate.classList.toggle("locked", s.locked);
        const lesson = ((_d = state.skillGestureLesson) == null ? void 0 : _d.active) && state.skillGestureLesson.kind === s.k;
        b.classList.toggle("lesson-target", !!lesson);
        plate.classList.toggle("lesson-target", !!lesson);
        plate.style.setProperty("--wheel-color", s.color);
        b.querySelector("small").textContent = lesson ? hover === s.k ? "松手释放" : "滑到这里" : s.locked ? "未唤醒" : s.cd > 0 ? Math.ceil(s.cd) + "秒" : s.ready ? "就绪" : "蓄势中";
        b.setAttribute("aria-label", s.name + "，" + b.querySelector("small").textContent);
        b.setAttribute("aria-pressed", String(hover === s.k));
        const progress = b.querySelector(".spell-progress");
        if (progress) progress.style.strokeDashoffset = s.b.querySelector(".spell-progress").style.strokeDashoffset;
      }
      const focus = hover ? slot(hover) : null, status = root.querySelector(".wheel-status");
      status.style.left = Math.max(12, layout.x - 195) + "px";
      status.style.top = Math.min(layout.h - 98, layout.y + 48) + "px";
      status.querySelector("strong").textContent = focus ? focus.ready ? "松手 · " + focus.name : focus.name + " · " + (focus.locked ? "尚未唤醒" : "暂不可用") : "回到中心 · 取消";
      status.querySelector("small").textContent = mode === "keys" ? "方向键选择 · Enter释放 · Esc取消" : "战斗继续 · 滑到符印后松手";
      main.querySelector("strong").textContent = ((_e = state.skillGestureLesson) == null ? void 0 : _e.active) ? focus ? "保持指向" : "按住别松手" : focus ? focus.ready ? "松手释放" : focus.locked ? "尚未唤醒" : "冷却中" : "滑动选术";
      main.querySelector("small").textContent = focus ? focus.name + (focus.cd > 0 ? " · " + Math.ceil(focus.cd) + "秒" : "") : "回到中心取消";
      main.setAttribute("aria-label", status.textContent);
      const preview = focus || slot(getSelected());
      if (mainPreview !== preview.k) {
        mainPreview = preview.k;
        const source = (_f = preview.b) == null ? void 0 : _f.querySelector(".skill-core");
        if (source) (_g = main.querySelector(".skill-core")) == null ? void 0 : _g.replaceWith(source.cloneNode(true));
      }
      main.style.setProperty("--skill-color", preview.color);
      const mainProgress = main.querySelector(".spell-progress");
      if (mainProgress) mainProgress.style.strokeDashoffset = preview.b.querySelector(".spell-progress").style.strokeDashoffset;
      const target = hover ? layout.targets.find((t) => t.k === hover) : null, hand = root.querySelector(".wheel-hand");
      hand.setAttribute("d", target ? `M${layout.x},${layout.y}Q${layout.x - 45},${layout.y - 25} ${target.x},${target.y}` : "");
      hand.classList.toggle("ready", !!(focus == null ? void 0 : focus.ready));
    }
    function open(input = "pointer") {
      if (main.hidden || main.disabled || !el("modal").hidden || state.guidesOpen) return false;
      opened = true;
      mode = input;
      hover = input === "keys" ? getSelected() : null;
      root.dataset.input = input;
      root.hidden = false;
      el("game").classList.add("spell-wheel-open");
      state.skillPickerOpen = true;
      lastMaterial = "";
      mainPreview = "";
      stats.opens++;
      render();
      notify("open");
      return true;
    }
    function close() {
      const wasOpen = opened;
      opened = false;
      hover = null;
      root.hidden = true;
      el("game").classList.remove("spell-wheel-open");
      state.skillPickerOpen = false;
      lastHover = "";
      if (wasOpen) {
        setSelected(getSelected());
        notify("close");
      }
    }
    function cancel(reason = "cancel") {
      var _a;
      if (opened || gesture) {
        stats.cancels++;
        stats.last = { kind: "cancel", reason };
      }
      const old = gesture;
      gesture = null;
      close();
      if (old && ((_a = main.hasPointerCapture) == null ? void 0 : _a.call(main, old.id))) main.releasePointerCapture(old.id);
    }
    function fire(k, kind) {
      const s = slot(k), guide = state.skillGestureLesson;
      if ((guide == null ? void 0 : guide.active) && kind === "tap") {
        echo = { text: "先按住，再滑向" + slot(guide.kind).name + "，松手释放", until: state.time + 1.6 };
        notify("tap-nudge", k);
        return false;
      }
      if (!s.ready) {
        stats.blocked++;
        stats.last = { kind: "blocked", skill: k, locked: s.locked, cd: s.cd };
        echo = { text: s.locked ? "这份梦术尚未唤醒" : s.cd > 0 ? s.name + "还需" + Math.ceil(s.cd) + "秒" : "梦术正在蓄势", until: state.time + 1.2 };
        main.querySelector("small").textContent = echo.text;
        return false;
      }
      setSelected(k);
      cast(k);
      stats.casts++;
      if (kind === "tap") stats.quickCasts++;
      stats.last = { kind, skill: k, at: state.time };
      echo = null;
      notify("cast", k, kind);
      return true;
    }
    function pick(clientX, clientY) {
      var _a;
      if (!layout) return null;
      const x = clientX - layout.appX, y = clientY - layout.appY, dx = x - layout.x, dy = y - layout.y, distance = Math.hypot(dx, dy);
      if (x < 0 || x > layout.w || y < 0 || y > layout.h || distance < 60 || distance > layout.r + 98) return null;
      let a = Math.atan2(dy, dx) * 180 / Math.PI;
      if (a > 0) a -= 360;
      const chosen = a >= -197.5 && a <= -72.5 ? order[Math.min(4, Math.floor((a + 197.5) / 25))] : null;
      return ((_a = state.skillGestureLesson) == null ? void 0 : _a.active) && chosen !== state.skillGestureLesson.kind ? null : chosen;
    }
    function move(e) {
      if (!gesture || e.pointerId !== gesture.id) return;
      gesture.clientX = e.clientX;
      gesture.clientY = e.clientY;
      if (!opened && Math.hypot(e.clientX - gesture.startX, e.clientY - gesture.startY) > 16) open();
      if (opened) {
        hover = pick(e.clientX, e.clientY);
        render();
        notify("hover", hover);
      }
    }
    main.onpointerdown = (e) => {
      if (e.button !== 0 || gesture || main.hidden || main.disabled || state.guidesOpen || !el("modal").hidden) return;
      e.preventDefault();
      if (opened) close();
      gesture = { id: e.pointerId, at: state.time, startX: e.clientX, startY: e.clientY, clientX: e.clientX, clientY: e.clientY };
      pressAge = 0;
      main.setPointerCapture(e.pointerId);
      main.classList.add("wheel-pressed");
    };
    main.onpointermove = move;
    main.onpointerup = (e) => {
      if (!gesture || gesture.id !== e.pointerId) return;
      e.preventDefault();
      move(e);
      const wasOpen = opened, chosen = hover;
      gesture = null;
      close();
      main.classList.remove("wheel-pressed");
      if (main.hasPointerCapture(e.pointerId)) main.releasePointerCapture(e.pointerId);
      if (wasOpen) {
        if (chosen) fire(chosen, "slide");
        else {
          stats.cancels++;
          stats.last = { kind: "cancel", reason: "center-or-outside" };
        }
      } else fire(getSelected(), "tap");
    };
    for (const event of ["pointercancel", "lostpointercapture"]) main.addEventListener(event, (e) => {
      if ((gesture == null ? void 0 : gesture.id) === e.pointerId) {
        cancel(event);
        main.classList.remove("wheel-pressed");
      }
    });
    main.oncontextmenu = (e) => e.preventDefault();
    main.onclick = (e) => {
      if (e.detail === 0 && !gesture && !opened) fire(getSelected(), "keyboard-click");
    };
    main.addEventListener("keydown", (e) => {
      if (!["Enter", "Space", "Escape", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.code) || e.code.startsWith("Arrow") && !opened) return;
      e.preventDefault();
      e.stopPropagation();
      if (e.repeat) return;
      if (e.code === "Escape") {
        cancel("escape");
        return;
      }
      if (e.code === "Space") {
        const k = opened ? hover : getSelected();
        cancel("keyboard-cast");
        if (k) fire(k, "keyboard");
        return;
      }
      if (e.code === "Enter") {
        if (opened) {
          const k = hover;
          close();
          if (k) fire(k, "keyboard");
        } else open("keys");
        return;
      }
      if (opened) {
        const index = Math.max(0, order.indexOf(hover || getSelected()));
        hover = order[(index + (["ArrowRight", "ArrowDown"].includes(e.code) ? 1 : 4)) % 5];
        render();
      }
    });
    for (const b of root.querySelectorAll("button")) b.onclick = () => {
      const k = b.dataset.wheelSkill;
      cancel("wheel-button");
      fire(k, "keyboard");
      main.focus({ preventScroll: true });
    };
    document.addEventListener("keydown", (e) => {
      if (e.code === "Escape" && opened) {
        e.preventDefault();
        e.stopImmediatePropagation();
        cancel("escape");
        return;
      }
      if (/^Digit[1-5]$/.test(e.code) && opened) {
        setSelected(order[+e.code.slice(5) - 1]);
        cancel("shortcut");
      }
    }, true);
    window.addEventListener("blur", () => cancel("blur"));
    window.addEventListener("resize", () => cancel("resize"));
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) cancel("hidden");
    });
    return { update() {
      if (main.hidden || main.disabled || state.mode !== "game" || state.guidesOpen || state.storyKind || !el("modal").hidden) {
        cancel("unavailable");
        return;
      }
      if (gesture) {
        pressAge = state.time - gesture.at;
        if (!opened && pressAge >= 0.16) open();
        if (opened) {
          layout = geometry();
          hover = pick(gesture.clientX, gesture.clientY);
          notify("hover", hover);
        }
      }
      if (opened) render();
      const showFeedback = !!echo && echo.until > state.time && !opened;
      main.classList.toggle("wheel-feedback", showFeedback);
      if (showFeedback) main.querySelector("small").textContent = echo.text;
      if (!gesture) main.classList.remove("wheel-pressed");
    }, cancel, toggleKeys() {
      if (opened) cancel("toggle");
      else open("keys");
    }, get active() {
      return opened || !!gesture;
    }, get open() {
      return opened;
    }, describe: () => ({ open: opened, mode, hover, holding: !!gesture, pressAge, paused: false, targets: opened ? layout == null ? void 0 : layout.targets : [], center: opened ? { x: layout.x, y: layout.y } : null, slots: opened ? order.map((k) => {
      const s = slot(k);
      return { key: k, name: s.name, ready: s.ready, locked: s.locked, cooldown: s.cd };
    }) : [], feedback: echo && echo.until > state.time ? echo.text : null, stats: __spreadValues({}, stats) }) };
  };
})();
