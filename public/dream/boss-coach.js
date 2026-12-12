(function() {
  "use strict";
  const names = { terrain: "星陨柱", shield: "环盾", mirror: "降维镜", pulse: "回梦", volley: "镜雨" };
  window.createBossCoach = function({ app, state }) {
    const bladeSteps = [
      { id: "blade-slash", name: "斩", key: "J", tip: "按住连斩", done: (d) => d.weapon.stats.swings > 0 },
      { id: "blade-guard", name: "守", key: "K", tip: "按住格挡", done: (d) => d.weapon.stats.guardStarts > 0 },
      { id: "blade-jump", name: "跃", key: "空格", tip: "轻按跳跃", done: (d) => d.stats.jumps > 0 }
    ];
    const root = document.createElement("aside");
    root.id = "boss-coach";
    root.hidden = true;
    root.innerHTML = '<svg class="coach-link" aria-hidden="true"><path/><rect class="coach-focus" fill="#d9c5ee0c" stroke="#f5d7ec" stroke-width="2"/></svg><section class="coach-card"><div class="coach-emblem"></div><div><small>跟着光，亲手试一次</small><strong></strong><p></p></div><button aria-label="跳过本关操作指引">我会了 ×</button></section><div class="coach-finger" aria-hidden="true"></div>';
    app.append(root);
    let owner = null, skipped = false, step = "", last = "", ward = -1, initialCasts = 0, runShown = false, foldShown = false, bladeSkipped = false, bladeDone = /* @__PURE__ */ new Set(), doneWards = /* @__PURE__ */ new Set(), refreshed = /* @__PURE__ */ new Set();
    const card = root.querySelector(".coach-card");
    const strip = document.createElement("div");
    strip.className = "blade-coach-steps";
    strip.hidden = true;
    card.append(strip);
    const finger = root.querySelector(".coach-finger"), path = root.querySelector("path");
    root.querySelector("svg").insertAdjacentHTML("beforeend", '<defs><marker id="coach-arrow-tip" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0L7 4 0 8" fill="none" stroke="#f0d2e8" stroke-width="1.8"/></marker></defs>');
    path.setAttribute("marker-end", "url(#coach-arrow-tip)");
    root.querySelector("button").onclick = () => {
      if ((owner == null ? void 0 : owner.stage) === 3) bladeSkipped = true;
      else skipped = true;
      hide();
    };
    function hide() {
      root.hidden = true;
      app.classList.remove("boss-coaching");
      app.querySelectorAll(".boss-coach-target").forEach((e) => e.classList.remove("boss-coach-target"));
      if (owner) owner.coachSafety = false;
    }
    function reset(d) {
      owner = d;
      skipped = false;
      step = last = "";
      ward = -1;
      runShown = foldShown = bladeSkipped = false;
      bladeDone = /* @__PURE__ */ new Set();
      doneWards = /* @__PURE__ */ new Set();
      refreshed = /* @__PURE__ */ new Set();
    }
    function update() {
      var _a, _b, _c;
      const d = state.level;
      if (d !== owner) reset(d);
      if (state.mode !== "game" || state.chapter !== 4 || (d == null ? void 0 : d.endless) || ((d == null ? void 0 : d.stage) === 3 ? bladeSkipped : skipped) || state.storyKind || !app.querySelector("#modal").hidden || state.guidesOpen) {
        hide();
        return;
      }
      let target = null, title = "", copy = "", skill = null, id = "", blade = null;
      if (d.phase === "reveal" && d.age >= 2.6) {
        id = "wake";
        target = app.querySelector("#boss-action");
        title = "先点这里，唤醒无相";
        copy = "再跟着盾旁的图标，施放对应梦术。";
      }
      if (d.stage === 1 && d.ward && !d.ward.active) doneWards.add(d.ward.index);
      if (d.stage === 1 && d.phase === "battle" && d.ward.active && !doneWards.has(d.ward.index)) {
        const c2 = window.DREAM_WARD_CONFIG[d.ward.index];
        skill = c2.skill;
        const progress = d.ward.pressure;
        id = "ward:" + d.ward.index + ":" + (progress > 0 ? "again" : "first");
        if (ward !== d.ward.index) {
          ward = d.ward.index;
          initialCasts = d.stats.casts[skill];
        }
        const credit = ward + ":" + progress;
        if (!refreshed.has(credit)) {
          refreshed.add(credit);
          d.cooldowns[skill] = 0;
          d.coachRefills = (d.coachRefills || 0) + 1;
        }
        target = app.querySelector('#play-action-cues [data-cue="' + skill + '"]') || app.querySelector("#dream-spell-main");
        title = skill === "terrain" ? progress > 0 ? "第一道裂痕已出现，再放一柱" : "两次星陨柱，击破层岩盾" : "点亮的图标：" + names[skill];
        copy = skill === "terrain" ? progress > 0 ? "教学已为第二柱恢复冷却。再点一次高亮图标，直到梦壳碎开。" : "先点高亮的星陨柱。石柱命中后，会继续带你完成第二次。" : skill === "shield" ? "展开环盾，接住无相的一次攻击。护盾碎开后就能反击。" : c2.instruction + "。护盾碎开后，五种梦术都会展开。";
        if (skill === "shield" && d.stats.casts.shield > initialCasts && !refreshed.has("reflect-attack")) {
          refreshed.add("reflect-attack");
          d.attackTimer = Math.min(d.attackTimer, 0.15);
        }
      }
      if (d.stage === 2 && ["chase-ready", "chase"].includes(d.phase)) {
        if (!runShown && !((_a = d.pursuit) == null ? void 0 : _a.taps)) {
          id = "run";
          target = app.querySelector("#boss-action");
          title = "点一下「追光」冲刺";
          copy = "键盘轻按空格。";
        } else {
          runShown = true;
          if (!foldShown && (((_b = d.pursuit) == null ? void 0 : _b.folds) || 0) === 0) {
            id = "fold";
            skill = "terrain";
            target = app.querySelector("#dream-spell-main");
            title = "继续追光，右手滑放梦术";
            copy = "按住右下符印 → 滑向发亮图标 → 松手。折短梦路才能追上无相。";
          } else foldShown = true;
        }
      }
      if (d.stage === 3 && d.phase === "enraged" && ((_c = d.weapon) == null ? void 0 : _c.armed)) {
        for (const item of bladeSteps) if (item.done(d)) bladeDone.add(item.id);
        blade = bladeSteps.find((item) => !bladeDone.has(item.id));
        if (blade) {
          id = blade.id;
          target = app.querySelector("#" + id);
          title = blade.tip;
          copy = "";
        }
      }
      if (!target || target.hidden || !target.getBoundingClientRect().width) {
        hide();
        step = "";
        return;
      }
      step = id;
      d.coachSafety = !(skill === "shield" && d.stats.casts.shield > initialCasts);
      root.hidden = false;
      app.classList.add("boss-coaching");
      app.querySelectorAll(".boss-coach-target").forEach((e) => e.classList.toggle("boss-coach-target", e === target));
      target.classList.add("boss-coach-target");
      card.classList.toggle("blade-coach-card", !!blade);
      strip.hidden = !blade;
      if (blade && strip.dataset.step !== id + "|" + bladeDone.size) {
        const view = bladeSteps.map((item) => {
          const icon = app.querySelector("#" + item.id + " svg").outerHTML;
          const status = bladeDone.has(item.id) ? "done" : item === blade ? "next" : "later";
          return '<span data-status="' + status + '">' + icon + "<b>" + item.name + "</b><kbd>" + item.key + "</kbd></span>";
        }).join("");
        strip.dataset.step = id + "|" + bladeDone.size;
        strip.innerHTML = view;
      }
      if (last !== id) {
        card.querySelector("strong").textContent = title;
        card.querySelector("p").textContent = copy;
        card.querySelector(".coach-emblem").innerHTML = skill ? '<svg viewBox="0 0 64 64" aria-hidden="true"><use href="#sigil-' + skill + '"/></svg>' : "<span>" + (id === "run" ? "➜" : "◇") + "</span>";
        last = id;
      }
      const a = app.getBoundingClientRect(), b = target.getBoundingClientRect(), x = b.x - a.x + b.width * 0.5, y = b.y - a.y + b.height * 0.5, w = a.width;
      const focus = root.querySelector(".coach-focus");
      for (const [k, v] of Object.entries({ x: b.x - a.x - 5, y: b.y - a.y - 5, width: b.width + 10, height: b.height + 10 })) focus.setAttribute(k, v);
      finger.style.left = x + "px";
      finger.style.top = y + "px";
      root.dataset.step = id.startsWith("ward") ? "ward" : id;
      card.style.top = (blade ? Math.min(a.height * 0.4, b.top - a.y - card.offsetHeight - 20) : id.startsWith("ward") ? Math.min(a.height - card.offsetHeight - 130, b.bottom - a.y + 24) : Math.min(Math.max(110, a.height * 0.32), Math.max(84, b.top - a.y - card.offsetHeight - 24))) + "px";
      const c = card.getBoundingClientRect(), above = b.bottom <= c.top, sx = c.x - a.x + c.width * 0.3, sy = (above ? c.top : c.bottom) - a.y, ey = (above ? b.bottom + 13 : b.top - 13) - a.y;
      path.setAttribute("d", `M${sx},${sy} Q${Math.min(w - 16, x + 24)},${(sy + ey) / 2} ${x},${ey}`);
    }
    return { update, reset: () => {
      owner = null;
      hide();
    }, describe: () => ({ active: !root.hidden, step, skipped, protected: !!(owner == null ? void 0 : owner.coachSafety), cooldownRefills: (owner == null ? void 0 : owner.coachRefills) || 0 }) };
  };
})();
