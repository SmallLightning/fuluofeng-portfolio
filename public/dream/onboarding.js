(function() {
  "use strict";
  window.createDreamOnboarding = function(app, state, getLevel) {
    const root = document.createElement("aside");
    root.id = "onboarding";
    root.hidden = true;
    root.setAttribute("aria-label", "逐步新手指引");
    root.innerHTML = '<svg class="guide-spotlight" width="100%" height="100%" aria-hidden="true"><defs><mask id="guide-mask"><rect width="100%" height="100%" fill="white"/><rect id="guide-hole" fill="black" rx="12"/></mask></defs><rect width="100%" height="100%" fill="#070d25" opacity=".65" mask="url(#guide-mask)"/><rect id="guide-ring" rx="12" fill="none" stroke="#f5d8f3" stroke-width="1.5"/></svg><section class="guide-card"><div><span id="guide-count"></span><button id="guide-skip">跳过指引 ›</button></div><h3 id="guide-title"></h3><p id="guide-copy"></p><button id="guide-begin">开始修复 →</button></section>';
    root.querySelector(".guide-card p").insertAdjacentHTML("beforebegin", '<svg class="guide-demo" viewBox="0 0 280 54" aria-hidden="true"><path class="demo-bank" d="M14 38h57m138 0h57"/><path class="demo-route" d="M78 38h124"/><path class="demo-object" d="M125 23h46v15h-46z"/><path class="demo-gesture" d="M183 17h-54m8-7-8 7 8 7"/><circle class="demo-finger" cx="151" cy="20" r="6"/><path class="demo-dim" d="M90 11h28v28H90z M140 25h38 M197 25h28"/></svg>');
    root.querySelector(".guide-spotlight").insertAdjacentHTML("beforeend", '<defs><marker id="guide-arrow-tip" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0L7 4 0 8" fill="none" stroke="#f4d9ed" stroke-width="1.8"/></marker></defs><path id="guide-control-link" fill="none" stroke="#f4d9ed" stroke-width="2.5" marker-end="url(#guide-arrow-tip)"/>');
    root.insertAdjacentHTML("afterbegin", '<svg class="guide-world" viewBox="0 0 480 854" preserveAspectRatio="none" aria-hidden="true"><path id="guide-drag-path"/><path id="guide-target-ghost"/><circle id="guide-drag-dot" r="6"/></svg>');
    app.append(root);
    let active = false, welcomed = false, step = "welcome", last = "", seenBlock = false, nextLayout = 0, shown = 0;
    const el = (id) => root.querySelector("#" + id);
    function stop(mark = true) {
      active = false;
      root.hidden = true;
      if (mark) state.tutorialSeen = true;
    }
    el("guide-skip").onclick = () => stop();
    el("guide-begin").onclick = () => {
      welcomed = true;
      last = "";
      update();
    };
    const info = {
      welcome: ["01", "先从这里，开始修复梦境", "点击高亮的「开始修复」。接下来会手把手带你接路、折维、点亮灯塔。", "#guide-begin"],
      returnSpace: ["02", "先回到 2.5D，把道路接好", "先点高亮的维度键回到空间，再拖动浮台。接好路以后才折成侧面。", "#dimension-toggle"],
      raft: ["02", "把浮台向左拖一段", "拖动高亮的浮台，让它的左右两端同时接住两座岛。俯视时错开，侧面也能成为路。", "#raft-handle"],
      plane: ["03", "折成 2D，看看连接", "点击高亮的维度键（键盘 Q）。同一组物件会平滑转到侧面。", "#dimension-toggle"],
      walk: ["04", "沿路走向右边的灯", "点击高亮的行走键，角色会走向灯源；也可按住右方向键。", "#touch-action"],
      line: ["05", "再折成一条光路", "点击维度键进入 1D。高度消失了，只保留物件的左右顺序。", "#dimension-toggle"],
      send: ["06", "把光送出去试试", "点击送光。观察石块的影子如何挡住光，这次尝试不会丢失进度。", "#touch-action"],
      unfold: ["07", "影子挡路？回空间改位置", "点击维度键回到 2.5D。折叠改变规则，物件的位置仍然保留。", "#dimension-toggle"],
      rock: ["08", "把石块移到灯源左边", "向左拖高亮的石块，让它在灯源后方。无需把石块拖出场景。", "#rock-handle"],
      relight: ["09", "带着新位置回到光路", "用维度键依次经过 2D、1D。空间中的移动会改变光路的顺序。", "#dimension-toggle"],
      finish: ["10", "这一次，让光抵达灯塔", "点击送光，观看梦境重建。稍后会出现愿望选择，它也会影响终章。", "#touch-action"]
    };
    function update() {
      if (!active || state.mode !== "game" || state.chapter !== 0 || state.fractureTime >= 0) {
        root.hidden = true;
        return;
      }
      const d = getLevel();
      if (!d) {
        root.hidden = true;
        return;
      }
      if (d.solved) {
        stop();
        return;
      }
      root.hidden = !app.querySelector("#modal").hidden;
      if (root.hidden) return;
      if (d.blocked) seenBlock = true;
      if (!welcomed && (d.dimension !== "space" || Math.abs(d.raft.x - 294) > 1)) welcomed = true;
      step = !welcomed ? "welcome" : !d.bridgeConnected ? d.dimension === "space" ? "raft" : "returnSpace" : !d.lamp ? d.dimension === "space" ? "plane" : "walk" : d.rock.x < 334 ? d.dimension === "line" ? "finish" : "relight" : seenBlock ? d.dimension === "space" ? "rock" : "unfold" : d.dimension === "line" ? "send" : "line";
      const i = info[step];
      if (last !== step) {
        el("guide-count").textContent = i[0] + " / 10 · 折梦入门";
        el("guide-title").textContent = i[1];
        el("guide-copy").textContent = i[2];
        el("guide-begin").hidden = welcomed;
        root.dataset.step = step;
        last = step;
        nextLayout = 0;
        shown++;
      }
      if (state.time < nextLayout && !d.transition) return;
      nextLayout = state.time + 0.05;
      const target = app.querySelector(i[3]), a = app.getBoundingClientRect(), b = target == null ? void 0 : target.getBoundingClientRect();
      const visible = b && b.width > 0 && b.height > 0 && !target.hidden;
      for (const id of ["guide-hole", "guide-ring"]) {
        const r = el(id);
        r.setAttribute("x", visible ? b.x - a.x - 6 : 0);
        r.setAttribute("y", visible ? b.y - a.y - 6 : 0);
        r.setAttribute("width", visible ? b.width + 12 : 0);
        r.setAttribute("height", visible ? b.height + 12 : 0);
      }
      const dragging = ["raft", "rock"].includes(step) && visible;
      root.classList.toggle("guide-dragging", dragging);
      if (dragging) {
        const x = (b.x + b.width / 2 - a.x) / a.width * 480, y = (b.y + b.height / 2 - a.y) / a.height * 854;
        const yaw = d.view.yaw, depth = Math.sin(d.view.pitch), amount = step === "raft" ? d.raft.x - 240 : d.rock.x - 326, tx = x - amount * Math.cos(yaw), ty = y - amount * Math.sin(yaw) * depth;
        el("guide-drag-path").setAttribute("d", `M${x} ${y} Q${(x + tx) / 2} ${(y + ty) / 2 - 16} ${tx} ${ty}`);
        el("guide-target-ghost").setAttribute("d", `M${tx - 27} ${ty - 12}h54v24h-54z`);
        el("guide-drag-dot").setAttribute("cx", tx);
        el("guide-drag-dot").setAttribute("cy", ty);
      }
      const card = root.querySelector(".guide-card").getBoundingClientRect(), link = el("guide-control-link");
      if (visible && step !== "welcome") {
        const x = b.x + b.width / 2 - a.x, y = b.y + b.height / 2 - a.y, cx = card.x + card.width * 0.72 - a.x, cy = card.bottom - a.y + 4, tx = x, ty = b.top > card.bottom ? y - b.height * 0.5 - 16 : y + b.height * 0.5 + 16;
        link.setAttribute("d", `M${cx} ${cy} Q${Math.max(14, Math.min(a.width - 14, x + 30))} ${(cy + ty) / 2} ${tx} ${ty}`);
      } else link.setAttribute("d", "");
      root.classList.toggle("projecting", !!d.transition);
    }
    return { start(force = false) {
      var _a;
      if (force) state.tutorialSeen = false;
      if (state.chapter !== 0) {
        stop(false);
        return;
      }
      if (state.tutorialSeen && !force) {
        stop(false);
        return;
      }
      active = true;
      welcomed = false;
      seenBlock = !!((_a = getLevel()) == null ? void 0 : _a.blocked);
      last = "";
      nextLayout = 0;
      update();
    }, hide() {
      root.hidden = true;
    }, update, describe: () => ({ active: active && state.mode === "game" && state.chapter === 0, visible: !root.hidden, step, shown, skippable: true, seen: !!state.tutorialSeen }) };
  };
})();
