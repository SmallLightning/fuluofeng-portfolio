(function() {
  "use strict";
  const C = (x) => Math.max(0, Math.min(1, x)), E = (x) => {
    x = C(x);
    return x * x * (3 - 2 * x);
  };
  window.createLucidLearning = function(k) {
    var _a;
    const { app, state, ctx, getData, metadata, onSkip } = k, order = ["terrain", "shield", "mirror", "pulse", "volley"];
    const copy = { terrain: "不用移动或选怪。点击高亮的星陨柱，梦外碎片会凝成巨柱，自动撞向敌群。", shield: "点击高亮的环盾。让梦影撞上护环，或用它把来袭的弹幕反射回去。", mirror: "镜甲会挡住石柱与晶雨。点击降维镜，看它从立体被压成平面，再收成一线。", pulse: "被包围时点击回梦。向外扩散的梦潮会清弹、打断招架，并恢复梦心。", volley: "点击镜雨。碎片先织成镜扉，再逐枚射向梦影；让它与其他梦术接续。" };
    const root = document.createElement("aside");
    root.id = "lucid-learning";
    root.hidden = true;
    root.setAttribute("aria-label", "清醒梦逐步指引");
    root.innerHTML = '<svg class="lucid-spotlight" width="100%" height="100%" aria-hidden="true"><defs><mask id="lucid-guide-mask"><rect width="100%" height="100%" fill="white"/><rect id="lucid-guide-hole" rx="12" fill="black"/></mask></defs><rect width="100%" height="100%" fill="#0a1128" opacity=".34" mask="url(#lucid-guide-mask)"/><rect id="lucid-guide-ring" rx="12" fill="none" stroke="#e8d0f5" stroke-width="1.5"/></svg><section class="lucid-lesson-card"><div><span id="lucid-lesson-count"></span><button id="lucid-lesson-skip">我会了，继续 ›</button></div><h3 id="lucid-lesson-title"></h3><p id="lucid-lesson-copy"></p><small id="lucid-lesson-status"></small></section>';
    (_a = app.querySelector("#lucid-learning")) == null ? void 0 : _a.remove();
    app.querySelector("#game").append(root);
    const el = (id) => root.querySelector("#" + id);
    el("lucid-lesson-skip").onclick = () => {
      state.skillGestureLearned = true;
      if (state.skillGestureLesson) state.skillGestureLesson.active = false;
      onSkip();
    };
    root.querySelector("svg").insertAdjacentHTML("beforeend", '<path id="lucid-gesture-route" fill="none" stroke="#edd7f4" stroke-width="2" stroke-dasharray="5 7"/><g id="lucid-gesture-hand"><circle r="12" fill="#d4c9f348" stroke="#f5e5fa" stroke-width="2"/><circle r="4" fill="#fff0fa"/></g>');
    root.querySelector("svg").insertAdjacentHTML("beforeend", '<defs><marker id="lucid-link-tip" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0L7 4 0 8" fill="none" stroke="#f1d4eb" stroke-width="1.7"/></marker></defs><path id="lucid-card-link" fill="none" stroke="#e7d0ed" stroke-width="2.5" marker-end="url(#lucid-link-tip)"/>');
    root.querySelector("mask").insertAdjacentHTML("beforeend", '<rect id="lucid-guide-skill-hole" rx="18" fill="black"/>');
    root.querySelector(".lucid-lesson-card").insertAdjacentHTML("beforeend", '<ol class="gesture-steps"><li data-step="hold">1 按住</li><li data-step="slide">2 滑选</li><li data-step="release">3 松手</li></ol>');
    function gestureEvent(event) {
      const d = getData(), guide = state.skillGestureLesson;
      if (!d || !guide || !guide.active && event.detail.type !== "cast") return;
      const e = event.detail;
      if (e.type === "open") guide.step = "slide";
      if (e.type === "hover") guide.step = e.skill === guide.kind ? "release" : "slide";
      if (e.type === "close") guide.step = "hold";
      if (e.type === "tap-nudge") guide.nudge = state.time;
      if (e.type === "cast" && e.skill === guide.kind) {
        guide.step = "success";
        guide.active = false;
        guide.method = e.method;
        state.skillGestureLearned = true;
      }
    }
    if (app._lucidGestureListener) app.removeEventListener("dream-wheel-gesture", app._lucidGestureListener);
    app._lucidGestureListener = gestureEvent;
    app.addEventListener("dream-wheel-gesture", gestureEvent);
    const shapes = {};
    for (const kind of order) {
      const m = metadata[kind], c = document.createElement("canvas");
      c.width = c.height = 64;
      const g = c.getContext("2d");
      g.fillStyle = "white";
      g.strokeStyle = "white";
      g.lineWidth = 1.7;
      g.fill(new Path2D(m.fill));
      g.stroke(new Path2D(m.path));
      const pixels = g.getImageData(0, 0, 64, 64).data, pts = [];
      for (let y = 2; y < 62; y += 2) for (let x = 2; x < 62; x += 2) if (pixels[(y * 64 + x) * 4 + 3] > 80) pts.push({ x: (x - 32) * 2.5, y: (y - 32) * 2.5 });
      shapes[kind] = Array.from({ length: 160 }, (_, i) => pts[Math.floor(i * pts.length / 160)]);
    }
    function target(kind, wheel = false) {
      const a = app.getBoundingClientRect(), slot = app.querySelector('#dream-wheel [data-wheel-skill="' + kind + '"]'), root2 = app.querySelector("#dream-wheel");
      const visible = wheel && root2 && !root2.hidden && slot && slot.getClientRects().length && getComputedStyle(slot).display !== "none";
      const button = visible ? slot : app.querySelector("#dream-spell-main:not([hidden])") || app.querySelector("#spell-" + kind), b = button.getBoundingClientRect();
      return { x: (b.x + b.width / 2 - a.x) / a.width * 480, y: (b.y + b.height * 0.35 - a.y) / a.height * 854, center: { x: b.x + b.width / 2 - a.x, y: b.y + b.height / 2 - a.y }, box: { x: b.x - a.x - 5, y: b.y - a.y - 5, w: b.width + 10, h: b.height + 10 }, inWheel: !!visible };
    }
    function update() {
      const d = getData(), lesson = d.lesson, show = state.chapter === 3 && state.mode === "game" && (d.phase === "unlocking" || lesson && !lesson.done);
      root.hidden = !show;
      app.querySelector("#game").classList.toggle("learning-active", show);
      if (!show) app.querySelector("#game").classList.remove("gesture-training");
      if (!show) {
        if (state.skillGestureLesson) state.skillGestureLesson.active = false;
        for (const key of order) app.querySelector("#spell-" + key).classList.remove("learn-target");
        return;
      }
      const kind = d.phase === "unlocking" ? d.unlocking.kind : lesson.kind, m = metadata[kind], forming = d.phase === "unlocking", q = target(kind);
      if (!forming && lesson !== root._lesson) {
        root._lesson = lesson;
        state.skillGestureLesson = { active: true, kind, step: "hold", method: null };
      }
      const guide = state.skillGestureLesson, training = !forming && (guide == null ? void 0 : guide.active) && !lesson.used;
      if (!forming && lesson.used && (guide == null ? void 0 : guide.active)) {
        guide.active = false;
        guide.step = "success";
        guide.method = "keyboard";
        state.skillGestureLearned = true;
      }
      root.dataset.forming = String(forming);
      root.dataset.used = String(!!(lesson == null ? void 0 : lesson.used));
      root.dataset.gesture = String(training);
      app.querySelector("#game").classList.toggle("gesture-training", training);
      el("lucid-lesson-count").textContent = "梦力 " + (order.indexOf(kind) + 1) + " / 5 · 第" + d.upgradeFor + "波";
      el("lucid-lesson-title").textContent = forming ? "梦境正在唤醒 · " + m.name : lesson.used ? "梦已回应你" : training ? { hold: "按住右下的梦术符印", slide: "保持按住，滑向" + m.name, release: m.name + "亮了，现在松手" }[guide.step] : "试试新梦术 · " + m.name;
      el("lucid-lesson-copy").textContent = forming ? kind === "terrain" ? "守住月石，击退六波梦影。先唤醒星陨柱，让梦境替你战斗。" : m.copy : training ? { hold: "按住符印，等轮盘出现。手指先别松开。", slide: "沿亮线滑到「" + m.name + "」。滑错就回中心重选。", release: "符印亮了。保持指向它，松手就会自动施法。" }[guide.step] : copy[kind].replaceAll("点击", "轻点，或按住滑选");
      el("lucid-lesson-status").textContent = forming ? "光尘正在织成新的符印" : lesson.used ? "施法成功 · 梦影即将恢复行动" : training ? "敌人等你完成 · 可跳过或按数字 " + (["shield", "terrain", "mirror", "pulse", "volley"].indexOf(kind) + 1) : "敌人暂缓行动 · 试试下方高亮梦术";
      el("lucid-lesson-skip").hidden = forming;
      for (const id of ["lucid-guide-hole", "lucid-guide-ring"]) {
        const r = el(id);
        r.setAttribute("x", q.box.x);
        r.setAttribute("y", q.box.y);
        r.setAttribute("width", q.box.w);
        r.setAttribute("height", q.box.h);
      }
      const hole = el("lucid-guide-skill-hole"), hand = el("lucid-gesture-hand"), route = el("lucid-gesture-route");
      hole.setAttribute("width", 0);
      hole.setAttribute("height", 0);
      hand.style.display = route.style.display = training ? "" : "none";
      root.querySelector(".gesture-steps").hidden = !training;
      let linkBox = q.box;
      if (training) {
        const center = q.center, actual = target(kind, true), opened = guide.step !== "hold" && actual.inWheel, to = actual.center;
        if (opened) {
          linkBox = actual.box;
          hole.setAttribute("x", linkBox.x);
          hole.setAttribute("y", linkBox.y);
          hole.setAttribute("width", linkBox.w);
          hole.setAttribute("height", linkBox.h);
        }
        const progress = state.reduced || guide.step === "release" ? 1 : E(state.time % 1.8 / 1.2), point = opened ? { x: center.x + (to.x - center.x) * progress, y: center.y + (to.y - center.y) * progress } : center;
        hand.setAttribute("transform", "translate(" + point.x + "," + point.y + ")");
        hand.style.opacity = state.reduced ? ".65" : String(0.5 + 0.4 * Math.sin(state.time * 4) ** 2);
        route.setAttribute("d", opened ? "M" + center.x + "," + center.y + "Q" + (center.x - 55) + "," + (center.y - 10) + " " + to.x + "," + to.y : "");
        for (const chip of root.querySelectorAll("[data-step]")) chip.classList.toggle("current", chip.dataset.step === guide.step);
      }
      const a = app.getBoundingClientRect(), card = root.querySelector(".lucid-lesson-card").getBoundingClientRect(), sx = card.right - a.x - 24, sy = card.bottom - a.y + 5, wheelTarget = training && guide.step !== "hold", tx = wheelTarget ? linkBox.x + linkBox.w + 4 : linkBox.x + linkBox.w * 0.5, ty = wheelTarget ? linkBox.y + linkBox.h * 0.5 : linkBox.y - 14;
      el("lucid-card-link").setAttribute("d", forming || lesson.used ? "" : `M${sx} ${sy} Q${a.width - 12} ${(sy + ty) / 2} ${tx} ${ty}`);
      for (const key of order) app.querySelector("#spell-" + key).classList.toggle("learn-target", key === kind && !forming && !lesson.used);
    }
    function draw() {
      const d = getData();
      if (d.phase !== "unlocking") return;
      const { kind, age } = d.unlocking, pts = shapes[kind], color = metadata[kind].color, q = target(kind), gather = E(age / 1.25), travel = E((age - 1.5) / 1.05), count = state.reduced ? 40 : 160;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const positions = [];
      for (let i = 0; i < count; i++) {
        const p = pts[Math.floor(i * 160 / count)], a = i * 2.399, r = 135 + i * 17 % 90, start = { x: 240 + Math.cos(a) * r, y: 460 + Math.sin(a) * r * 0.65 }, formed = { x: 240 + p.x, y: 460 + p.y }, x0 = start.x + (formed.x - start.x) * gather, y0 = start.y + (formed.y - start.y) * gather, control = { x: (x0 + q.x) / 2 + Math.sin(i) * 60, y: (y0 + q.y) / 2 - 60 };
        const x = (1 - travel) ** 2 * x0 + 2 * (1 - travel) * travel * control.x + travel ** 2 * q.x, y = (1 - travel) ** 2 * y0 + 2 * (1 - travel) * travel * control.y + travel ** 2 * q.y;
        positions.push({ x, y });
        ctx.fillStyle = i % 3 === 0 ? "#f0d7e9" : color;
        ctx.globalAlpha = (0.3 + 0.6 * gather) * (1 - 0.8 * travel);
        ctx.beginPath();
        ctx.arc(x, y, (i % 4 === 0 ? 2 : 1.1) * (1 - 0.3 * travel), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.save();
      ctx.translate(240, 460);
      ctx.scale(2.5, 2.5);
      ctx.translate(-32, -32);
      ctx.globalAlpha = E((age - 0.9) / 0.4) * (1 - travel) * 0.85;
      ctx.strokeStyle = color;
      ctx.fillStyle = color + "18";
      ctx.lineWidth = 0.65;
      ctx.fill(new Path2D(metadata[kind].fill));
      ctx.stroke(new Path2D(metadata[kind].path));
      ctx.restore();
      ctx.lineWidth = 0.6;
      ctx.strokeStyle = color;
      for (let i = 0; i < positions.length - 1; i += 3) {
        const a = positions[i], b = positions[i + 1];
        if (Math.hypot(a.x - b.x, a.y - b.y) < 35) {
          ctx.globalAlpha = 0.35 * (1 - travel) * gather;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
      ctx.restore();
    }
    return { update, draw, order, describe() {
      const d = getData();
      return { styles: ["B3", "B4"], particles: state.reduced ? 40 : 160, unlockOrder: order, unlocked: [...d.unlocked], lesson: d.lesson, unlocking: d.unlocking };
    } };
  };
})();
