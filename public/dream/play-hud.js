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
  const C = (x, a = -1, b = 1) => Math.max(a, Math.min(b, x)), order = ["shield", "terrain", "mirror", "pulse", "volley"];
  window.createDreamPlayHUD = function({ app, state, direction, keys, command, getTutorial, feedback, getLighting, sfx }) {
    const el = (id) => app.querySelector("#" + id), text = (e, v) => {
      if (e.textContent !== v) e.textContent = v;
    }, game = el("game");
    let selected = "terrain", lastAuto = "", lastMarkup = "", pointer = null, chapter = -1, lastUpdate = -1;
    const goal = document.createElement("section");
    goal.id = "play-goal";
    goal.setAttribute("aria-live", "polite");
    goal.innerHTML = '<small id="play-goal-chapter"></small><strong id="play-goal-title"></strong><p id="play-goal-detail"></p>';
    goal.insertAdjacentHTML("beforeend", '<svg id="play-ward-icon" viewBox="0 0 64 64" aria-hidden="true" hidden><use/></svg>');
    game.append(goal);
    const vital = window.createDreamVital({ app, state, goal, sfx });
    const controls = document.createElement("section");
    controls.id = "play-controls";
    controls.innerHTML = '<div id="dream-stick" role="group" aria-label="拖动移动区控制方向，松手停止；键盘WASD或方向键也可移动"><div class="stick-orbit"></div><span class="stick-axis">✧</span><i id="stick-thumb"></i><span class="stick-label">拖动移动</span></div><button id="dream-spell-main" class="dream-spell-main" hidden></button><button id="dream-spell-select" aria-expanded="false" aria-controls="spell-bar" hidden><span>◇</span><strong>换梦术</strong></button>';
    game.append(controls);
    const tools = document.createElement("section");
    tools.id = "play-tools";
    tools.hidden = true;
    tools.innerHTML = '<header><strong>梦境行囊</strong><button id="tools-close" aria-label="关闭行囊">×</button></header><p>梦境已暂停，准备好再继续。</p><div><button id="tools-hint">下一步怎么做</button><button id="tools-settings">声音与设置</button><button id="tools-sound">声音开关</button><button id="tools-restart">重新修复本关</button></div><details><summary>查看键盘操作</summary><p>WASD / 方向键移动，Q切换维度，E互动，空格跳跃。梦术用1—5，决战J斩、K守、L共鸣，Shift掠步。</p></details>';
    app.append(tools);
    const hintPrefs = { lucid: false, flight: false, boss: false };
    try {
      Object.assign(hintPrefs, JSON.parse(localStorage.getItem("dream-restorer.hints.v1") || "{}"));
    } catch (e) {
    }
    const hintSeen = {}, hintEpisodes = {};
    let lastHintEpisode = "", hintNudged = false;
    const hintOption = document.createElement("button");
    hintOption.id = "tools-endless-hints";
    hintOption.hidden = true;
    tools.querySelector("div").append(hintOption);
    function toggleEndlessHints() {
      var _a;
      const kind = (_a = state.endlessRun) == null ? void 0 : _a.kind;
      if (!kind) return;
      hintPrefs[kind] = hintPrefs[kind] === false;
      try {
        localStorage.setItem("dream-restorer.hints.v1", JSON.stringify(hintPrefs));
      } catch (e) {
      }
      lastUpdate = -1;
      sfx == null ? void 0 : sfx("menu_hover", 0.14);
      update(true);
    }
    hintOption.onclick = toggleEndlessHints;
    const panelHint = document.createElement("button");
    panelHint.id = "endless-hint-toggle";
    panelHint.hidden = true;
    panelHint.onclick = toggleEndlessHints;
    goal.append(panelHint);
    const flightTime = document.createElement("span");
    flightTime.id = "endless-flight-time";
    flightTime.hidden = true;
    goal.append(flightTime);
    el("hint-quick").addEventListener("click", (e) => {
      if (!state.endlessRun) return;
      e.stopImmediatePropagation();
      toggleEndlessHints();
    }, true);
    el("tools-close").onclick = () => el("toggle-guides").click();
    for (const [id, target] of [["tools-hint", "hint-quick"], ["tools-settings", "settings"], ["tools-sound", "sound"], ["tools-restart", "restart"]]) el(id).onclick = () => {
      if (state.guidesOpen) el("toggle-guides").click();
      if (id === "tools-hint") el(target).onclick();
      else el(target).click();
    };
    function release(clearKeyboard = true) {
      pointer = null;
      direction.x = direction.z = 0;
      if (clearKeyboard !== false) keys.clear();
      el("dream-stick").classList.remove("held");
      el("stick-thumb").style.transform = "translate(-50%,-50%)";
    }
    const wheel = window.createDreamSkillWheel({ app, state, main: el("dream-spell-main"), getSelected: () => selected, setSelected: (k) => {
      selected = k;
      lastMarkup = "";
    }, cast: (k) => {
      var _a;
      return (_a = el("spell-" + k)) == null ? void 0 : _a.click();
    }, feedback, getLighting, sfx });
    el("dream-spell-select").onclick = () => wheel.toggleKeys();
    controls.addEventListener("keydown", (e) => {
      if (["Enter", "Space"].includes(e.code) && e.target.tagName === "BUTTON") e.stopPropagation();
    });
    function stick(e) {
      const d = state.level, b = el("dream-stick").getBoundingClientRect(), radius = b.width * 0.34, dx = C((e.clientX - b.x - b.width / 2) / radius), dy = C((e.clientY - b.y - b.height / 2) / radius), length = Math.max(1, Math.hypot(dx, dy));
      direction.x = Math.abs(dx) < 0.13 ? 0 : dx / length;
      direction.z = d.dimension === "plane" || d.stage === 3 ? 0 : Math.abs(dy) < 0.13 ? 0 : dy / length;
      el("stick-thumb").style.transform = `translate(calc(-50% + ${direction.x * radius * 0.65}px),calc(-50% + ${direction.z * radius * 0.65}px))`;
    }
    el("dream-stick").onpointerdown = (e) => {
      if (pointer !== null || e.button !== 0 || state.guidesOpen || !el("modal").hidden || state.storyKind) return;
      e.preventDefault();
      pointer = e.pointerId;
      el("dream-stick").setPointerCapture(e.pointerId);
      el("dream-stick").classList.add("held");
      command("TouchAssist");
      stick(e);
    };
    el("dream-stick").onpointermove = (e) => {
      if (pointer === e.pointerId) stick(e);
    };
    for (const ev of ["pointerup", "pointercancel", "lostpointercapture"]) el("dream-stick").addEventListener(ev, (e) => {
      if (e.pointerId === pointer) release(false);
    });
    window.addEventListener("blur", release);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) release();
    });
    const cueRail = document.createElement("div");
    cueRail.id = "play-action-cues";
    cueRail.hidden = true;
    goal.append(cueRail);
    let cueKey = "", cueView = null;
    const cueNames = { shield: "环盾", terrain: "星陨柱", mirror: "降维镜", pulse: "回梦", volley: "镜雨", guard: "守", slash: "斩", ring: "穿环", fragment: "梦片", wind: "风助", wing: "展翼", dive: "俯冲" };
    const cueColors = { shield: "#b9dfec", terrain: "#ddc9df", mirror: "#d3b7e8", pulse: "#e5bcd7", volley: "#b2dae6", guard: "#b7dce8", slash: "#e5cedf", ring: "#b7dfe8", fragment: "#c6ddf0", wind: "#d9c5e6", wing: "#c7dce9", dive: "#e2c7df" };
    function cueModel(d) {
      var _a, _b, _c, _d, _e, _f, _g;
      if (state.chapter === 4 && d.stage === 1 && d.ward && ["reveal", "battle"].includes(d.phase)) {
        const w = d.ward, c = window.DREAM_WARD_CONFIG[w.index];
        return w.active ? { kind: "ward", skills: [c.skill, "mirror"], heading: "破盾 · 选一招", join: "/", note: c.name, number: "命中 " + Math.min(w.pressure, c.need) + " / " + c.need, clock: "四重梦壳 " + (w.index + 1) + "/4", next: c.skill } : { kind: "open", skills: order, heading: "破盾！五梦齐攻", clock: Math.ceil(w.exposed) + " 秒破绽", next: "all" };
      }
      if (state.chapter === 3 && d.phase === "battle" && d.endless) {
        const r = d.rhythm, o = r == null ? void 0 : r.offer, done = r == null ? void 0 : r.comboDone;
        if (done && done.life > 0.55) return { kind: "combo-done", skills: [done.from, done.to], heading: "接招完成", join: "✓", note: "", next: "done" };
        if (o && Math.max(d.cooldowns[o.to] || 0, Math.max(0, d.castPose - 0.34)) <= Math.max(0, o.remaining - 0.2)) return { kind: "combo", skills: [o.from, o.to], heading: o.name, join: "→", note: d.cooldowns[o.to] > 0 ? "冷却后接第二招" : "现在接第二招", clock: o.remaining.toFixed(1) + " 秒", next: o.to };
        if (done) return { kind: "combo-done", skills: [done.from, done.to], heading: "接招完成", join: "✓", note: "", next: "done" };
        if ((r == null ? void 0 : r.battleTime) < 5 && !r.castCount) return { kind: "combo-intro", skills: ["terrain", "volley"], heading: "试试这样接招", join: "→", note: "石柱击中敌群后接镜雨", clock: "", next: "terrain" };
        if (d.castPose > 0 && d.castKind) return { kind: "cast", skills: [d.castKind], heading: "梦术发动", note: "", next: d.castKind };
        return null;
      }
      if (state.chapter === 4 && d.stage === 3 && d.phase === "enraged" && ((_a = d.weapon) == null ? void 0 : _a.flight) > 0) return { kind: "wing", skills: ["wing", "dive"], heading: "梦翼 · 贴近再俯冲", join: "→", note: "空中移位 · 再按跃俯冲", clock: d.weapon.flight.toFixed(1) + " 秒", next: "dive" };
      if (state.chapter === 4 && d.stage === 3 && d.phase === "enraged" && !((_b = d.weapon) == null ? void 0 : _b.dive)) {
        const ready = ((_c = d.rhythm) == null ? void 0 : _c.opening) > 0 || !d.endless && ((_d = d.weapon) == null ? void 0 : _d.parryFollow), a = (_e = d.duel) == null ? void 0 : _e.action, near = a && a.time >= a.wind - 0.65 && a.time < a.wind + a.duration;
        if (!ready && !near && d.age > 5) return null;
        return { kind: "counter", skills: ["guard", "slash"], heading: ready ? "弹反蓄刃 · 追刀" : "弹反 → 追刀", join: "→", note: ready ? "现在接斩" : "刀光将至时按守", clock: ((_f = d.rhythm) == null ? void 0 : _f.opening) > 0 ? d.rhythm.opening.toFixed(1) + " 秒" : "", next: ready ? "slash" : "guard" };
      }
      if (state.chapter === 4 && d.stage === 2 && d.phase === "chase") return { kind: "chase", skills: ["terrain", "volley"], heading: "追光 · 梦术折路", join: "→", note: "点按追光，接梦术", number: Math.min(2, ((_g = d.pursuit) == null ? void 0 : _g.folds) || 0) + " / 2", next: "terrain" };
      if (state.chapter === 2 && d.endless && d.phase === "collecting") return { kind: "wind", skills: ["fragment", "wind"], heading: "收梦续航 · 随心飞翔", join: "+", note: "收齐本段梦片 · 风环可选", number: d.fragments.filter((f) => f.collected).length + " / " + d.fragments.length, next: "fragment" };
      return null;
    }
    function cueGlyph(k) {
      if (order.includes(k)) return '<svg viewBox="0 0 64 64" aria-hidden="true"><use href="#sigil-' + k + '"/></svg>';
      const paths = { fragment: "M32 6 51 28 36 57 12 34Z M32 6 27 30 51 28 M27 30 36 57 M12 34 27 30", guard: "M32 5 53 17 49 44 32 58 15 44 11 17Z M32 5V58 M11 17 32 31 53 17", slash: "M10 55 24 36 42 9 56 5 50 21 29 43Z M20 32 34 45", ring: "M19 54C1 37 10 7 32 6 55 7 63 37 45 54 M16 31H48 M39 22 48 31 39 40", wind: "M7 43Q19 9 56 16L35 31 32 52 M15 40 37 23 M8 50 22 48", wing: "M32 35Q12 7 4 12L11 36 29 45 M32 35Q52 7 60 12L53 36 35 45 M32 28V54", dive: "M16 8 28 27 32 55 36 27 48 8 M18 43 32 57 46 43" };
      return '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="' + paths[k] + '" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round"/></svg>';
    }
    function renderCues(d) {
      var _a, _b, _c, _d, _e;
      let v = ((_a = state.endlessRun) == null ? void 0 : _a.kind) === "boss" ? null : cueModel(d);
      const kind = (_b = state.endlessRun) == null ? void 0 : _b.kind;
      if (kind && v) {
        const episode = v.kind + ":" + v.skills.join(",") + ":" + (v.next || "") + ":" + (kind === "flight" ? (d.gates || []).filter((g) => g.passed).length : "");
        if (episode !== lastHintEpisode) {
          lastHintEpisode = episode;
          if (!hintEpisodes[kind]) hintEpisodes[kind] = /* @__PURE__ */ new Set();
          if (!hintEpisodes[kind].has(episode)) {
            hintEpisodes[kind].add(episode);
            hintSeen[kind] = (hintSeen[kind] || 0) + 1;
          }
        }
        if (hintPrefs[kind] === false) v = null;
      }
      cueView = v;
      cueRail.hidden = !v;
      goal.classList.toggle("has-action-cues", !!v);
      if (!v) {
        cueKey = "";
        return;
      }
      const key = v.kind + ":" + v.skills.join(",");
      if (key !== cueKey) {
        cueKey = key;
        cueRail.innerHTML = '<div class="action-cue-heading"><strong></strong><small class="cue-clock"></small></div><div class="action-cue-track ' + (v.skills.length === 5 ? "all-spells" : "") + '">' + v.skills.map((k, i) => (i && v.join ? '<span class="cue-connector" aria-hidden="true">' + v.join + "</span>" : "") + "<" + (["ring", "wing", "fragment"].includes(k) ? "span" : "button") + ' class="action-cue" data-cue="' + k + '" style="--cue-color:' + cueColors[k] + '" ' + (["ring", "wing", "fragment"].includes(k) ? 'role="img"' : 'type="button"') + ' aria-label="' + cueNames[k] + '"><span class="cue-face">' + cueGlyph(k) + '<i class="cue-timer"></i></span><strong>' + cueNames[k] + "</strong></" + (["ring", "wing", "fragment"].includes(k) ? "span" : "button") + ">").join("") + (v.note ? '<div class="cue-side-note"><b></b><span></span></div>' : "") + "</div>";
        for (const b of cueRail.querySelectorAll("button")) b.onclick = () => {
          var _a2;
          const k = b.dataset.cue;
          if (order.includes(k)) {
            selected = k;
            lastMarkup = "";
            el("spell-" + k).click();
          } else (_a2 = el(k === "guard" ? "blade-guard" : k === "slash" ? "blade-slash" : k === "dive" ? "blade-jump" : "cross")) == null ? void 0 : _a2.click();
        };
      }
      cueRail.dataset.cueKind = v.kind;
      text(cueRail.querySelector(".action-cue-heading strong"), v.heading);
      text(cueRail.querySelector(".cue-clock"), v.clock || "");
      const note = cueRail.querySelector(".cue-side-note");
      if (note) {
        text(note.querySelector("b"), v.number || "");
        text(note.querySelector("span"), v.note || "");
      }
      for (const b of cueRail.querySelectorAll("[data-cue]")) {
        const k = b.dataset.cue, source = el(order.includes(k) ? "spell-" + k : k === "guard" ? "blade-guard" : k === "slash" ? "blade-slash" : ["dive", "wing"].includes(k) ? "blade-jump" : "cross"), cd = order.includes(k) ? d.cooldowns[k] || 0 : 0;
        b.disabled = ["ring", "wing", "fragment"].includes(k) ? false : !source || source.disabled || state.guidesOpen || !el("modal").hidden;
        b.classList.toggle("is-next", v.next === "all" || v.next === k);
        b.classList.toggle("is-done", v.kind === "combo-done" || v.kind === "combo" && v.skills[0] === k);
        text(b.querySelector(".cue-timer"), cd > 0 ? Math.ceil(cd) + "s" : v.kind === "ward" ? k === "mirror" ? "通破" : "" : "");
        b.style.setProperty("--cue-ready", v.kind === "combo" && v.next === k ? String((((_d = (_c = d.rhythm) == null ? void 0 : _c.offer) == null ? void 0 : _d.remaining) || 0) / 3.2) : "1");
        b.style.setProperty("--cue-light", String(Math.max(-1, Math.min(1, state.pointer.x))));
      }
      (_e = cueRail.querySelector(".cue-connector")) == null ? void 0 : _e.classList.toggle("is-live", v.kind === "combo" || v.next === "slash" || v.next === "dive");
    }
    function guidance(d) {
      var _a, _b, _c, _d, _e, _f;
      const n = state.chapter;
      if (state.endlessRun) {
        const r = state.endlessRun;
        if (r.kind === "lucid") return ["击碎梦潮 · 第 " + (d.wave || 1) + " 波", ((_a = d.rhythm) == null ? void 0 : _a.rainReady) > 0 ? "破阵余力！" + d.rhythm.rainReady.toFixed(1) + "秒内接镜雨，前两发折穿" : "按威胁选梦术 · 接招机会出现时图标会亮起"];
        if (r.kind === "flight") return ["穿风续梦 · 剩余 " + Math.ceil(d.remaining || 0) + " 秒", "梦片 " + d.fragments.filter((f) => f.collected).length + "/" + d.fragments.length + " · 风环为奖励 · " + (((_b = r.relics) == null ? void 0 : _b.items.includes("mirror-release")) ? "风路 " + (((_c = d.rhythm) == null ? void 0 : _c.chain) || 0) + "/3 · 引梦灵 " + (d.helperCollected || 0) + "片" : "贴近收梦")];
        return ["无相轮回 · 第 " + r.round + " 场", ((_d = d.rhythm) == null ? void 0 : _d.opening) > 0 ? "蓝色破绽！现在按斩反击" : "弹反积压镜壳 " + Math.floor(((_e = d.rhythm) == null ? void 0 : _e.pressure) || 0) + "/100 · 红色危险"];
      }
      if (n === 0) {
        if (d.solved) return ["灯塔已亮，让这场梦拥有归处", "接下来选择：送它远行，或留下星光。"];
        if (d.blocked) return ["把挡光的石块，移到灯源左侧", "切回2.5D，拖动石块；再回1D送光。"];
        if (d.lamp) return ["折成1D，把光送到灯塔", "右下维度键切换；再点「送光」。"];
        if (!d.bridgeConnected) return ["向左拖动浮台，接住两座岛", "场景里发亮的◇可以拖动。接好后切到2D。"];
        if (d.dimension === "space") return ["切成2D，沿浮台走向灯源", "轻触右下「2.5D」换一个角度。"];
        return ["向右走，点亮灯源", "拖动左下移动区，或点右下「行走」。"];
      }
      if (n === 1) return [((_f = d.qte) == null ? void 0 : _f.title) || el("goal-title").textContent, d.qte ? "只需按下方发亮的大按键。" : d.phase === "run" ? "角色正在自动奔跑，留意下一次预警。" : el("goal-detail").textContent];
      if (n === 2) {
        const got = d.fragments.filter((x) => x.collected).length;
        return got < 9 ? ["飞向亮点，找回梦境碎片", `已找回 ${got} / 9 · 贴近梦片收集，拖动左下飞翔。`] : d.solved ? ["梦已完整，决定它的归处", "靠近星环后，点右下「收好」。"] : ["飞回中央星环，聚合九片梦", "靠近后点右下「聚梦」，观看碎片重组。"];
      }
      if (n === 3) {
        if (d.solved) return ["梦影散去，为清醒梦作出选择", "点击场景中发亮的符印继续。"];
        if (d.phase === "unlocking") return ["梦境正在唤醒一份新力量", "守住月石，击退六波梦影。"];
        if (d.lesson && !d.lesson.done) return ["先试一次：" + el("spell-" + d.lesson.kind).querySelector("strong").textContent, "敌人暂缓行动，点下方发亮的大符印。"];
        return [`守住月石 · 第 ${d.wave || 1} / 6 波`, "轻点施放 · 按住展开轮盘，滑向梦术后松手。"];
      }
      if (d.phase === "reveal") return ["唤醒终梦，准备拆解四重梦壳", "轻触右下「唤醒终梦」。对应梦术会自动选好。"];
      if (d.stage === 1 && d.ward) return d.ward.active ? [d.ward.instruction, `${d.ward.name} ${d.ward.index + 1}/4 · 已压迫 ${Math.min(d.ward.pressure, d.ward.need)} / ${d.ward.need}，降维镜也能破盾。`] : ["梦壳已破，释放梦术进攻", `破绽剩余 ${Math.ceil(d.ward.exposed)} 秒 · 右下符印施放，左下移动躲避。`];
      if (d.stage === 2) {
        if (d.phase === "chase-ready") return ["开始追光，折短梦的距离", "点一下追光或轻按空格，接两次梦术。"];
        if (d.phase !== "chase") return ["让两道光，撞开梦的边界", "维度正在展开，准备最后的战斗。"];
        const p = d.pursuit, folds = Math.min(2, p.folds), percent = Math.round(p.progress * 100);
        return [p.hint, "追近 " + percent + "% · 折路 " + folds + "/2｜" + (folds < 2 ? "用梦术解开逃逸结" : p.windAid > 2 ? "梦风正在托住你" : p.window ? "空隙中梦术效果更强" : "点按追光，滑放梦术")];
      }
      if (d.phase === "arming") return ["梦境之力，正在汇聚于此身", "稍后用「斩」进攻，红色预警时「守」或「跃」。"];
      if (d.solved) return ["无相已散，选择万梦最后的归处", "你一路作出的选择，将在这里汇合。"];
      const warning = el("boss-warning").textContent;
      return ["靠近无相，斩开最后的梦魇", el("boss-warning").classList.contains("urgent") ? warning : "左手移动 · 右手按斩，可滑向守／跃 · 再跃展翼。"];
    }
    function update(force = false) {
      var _a, _b, _c, _d, _e, _f, _g;
      if (!force && lastUpdate === state.time) return;
      lastUpdate = state.time;
      vital.update();
      app.classList.toggle("endless-boss-bare", state.mode === "game" && ((_a = state.endlessRun) == null ? void 0 : _a.kind) === "boss");
      const d = state.level;
      if (!d || state.mode !== "game") {
        controls.hidden = goal.hidden = tools.hidden = true;
        app.classList.remove("endless-hints-off", "qte-focused");
        wheel.cancel();
        return;
      }
      controls.hidden = false;
      const qteFocus = state.chapter === 1 && !!d.qte;
      game.classList.toggle("qte-focused", qteFocus);
      app.classList.toggle("qte-focused", qteFocus);
      const tutorial = !!(getTutorial == null ? void 0 : getTutorial().active), cinematic = !!state.storyKind || !!d.choice || app.classList.contains("choice-handoff") || app.classList.contains("choice-performing");
      app.classList.toggle("tutorial-active", tutorial);
      app.classList.toggle("tools-open", state.guidesOpen);
      tools.hidden = !state.guidesOpen || cinematic;
      goal.hidden = qteFocus || cinematic || tutorial || state.chapter === 3 && !!d.lesson && !d.lesson.done || state.chapter === 3 && ["unlocking", "upgrade", "preparing"].includes(d.phase);
      if (chapter !== state.chapter) {
        chapter = state.chapter;
        release(false);
        wheel.cancel();
        lastAuto = "";
      }
      if (cinematic || !el("modal").hidden) {
        release();
        wheel.cancel();
      }
      const skillMode = state.chapter === 3 && ["battle", "unlocking", "preparing"].includes(d.phase) || state.chapter === 4 && d.stage < 3 && ["reveal", "battle", "chase-ready", "chase"].includes(d.phase);
      let auto = state.chapter === 3 ? d.phase === "unlocking" ? "unlock:" + d.unlocking.kind : d.lesson && !d.lesson.done ? "lesson:" + d.lesson.kind : "" : d.stage === 1 ? "ward:" + d.ward.index + ":" + d.ward.active : d.stage === 2 && (((_b = d.pursuit) == null ? void 0 : _b.folds) || 0) === 0 ? "chase-first" : "";
      if (auto && auto !== lastAuto && !wheel.active) {
        selected = state.chapter === 3 ? ((_c = d.unlocking) == null ? void 0 : _c.kind) || ((_d = d.lesson) == null ? void 0 : _d.kind) || selected : d.stage === 1 && d.ward.active ? window.DREAM_WARD_CONFIG[d.ward.index].skill : "terrain";
        lastAuto = auto;
        lastMarkup = "";
      }
      if (state.chapter === 3 && d.unlocked && !d.unlocked.includes(selected) && d.unlocked.length) selected = d.unlocked[0];
      el("dream-spell-main").hidden = el("dream-spell-select").hidden = !skillMode || cinematic;
      if (!skillMode && wheel.active) wheel.cancel();
      game.classList.toggle("compact-spells", skillMode);
      const learning = state.chapter === 3 && (d.phase === "unlocking" || d.lesson && !d.lesson.done);
      el("dream-spell-main").classList.toggle("learning-target", !!learning);
      el("dream-spell-select").disabled = !!learning;
      if (skillMode) {
        const b = el("spell-" + selected), name = b.querySelector("strong").textContent, core = b.querySelector(".skill-core"), cool = d.cooldowns[selected] || 0, key = selected + ":" + name;
        if (key !== lastMarkup) {
          el("dream-spell-main").innerHTML = ((core == null ? void 0 : core.outerHTML) || "") + "<strong>" + name + "</strong><small></small>";
          lastMarkup = key;
        }
        el("dream-spell-main").disabled = !["battle", "chase"].includes(d.phase) || state.guidesOpen || !el("modal").hidden;
        el("dream-spell-main").classList.toggle("cooling", cool > 0 || b.disabled);
        el("dream-spell-main").setAttribute("aria-label", "轻点施放" + name + "，按住滑动选择其他梦术" + (cool > 0 ? "，当前冷却" + Math.ceil(cool) + "秒" : ""));
        text(el("dream-spell-main").querySelector("small"), cool > 0 ? Math.ceil(cool) + "秒 · 长按换术" : "轻点放 · 长按选");
        el("dream-spell-main").style.setProperty("--skill-color", b.style.getPropertyValue("--skill-color"));
        el("dream-spell-main").classList.toggle("casting", d.castPose > 0 && d.castKind === selected);
        const progress = el("dream-spell-main").querySelector(".spell-progress");
        if (progress) progress.style.strokeDashoffset = b.querySelector(".spell-progress").style.strokeDashoffset;
      }
      el("dream-stick").hidden = cinematic || state.chapter === 1 || state.chapter === 3 || d.solved || state.chapter === 4 && !["battle", "enraged"].includes(d.phase) || state.chapter === 0 && ["line"].includes(d.dimension);
      el("dream-stick").classList.toggle("horizontal", d.dimension === "plane" || d.stage === 3);
      const wardIcon = el("play-ward-icon"), wardSkill = state.chapter === 4 && d.stage === 1 && ((_e = d.ward) == null ? void 0 : _e.active) ? window.DREAM_WARD_CONFIG[d.ward.index].skill : null;
      wardIcon.toggleAttribute("hidden", !wardSkill);
      goal.classList.toggle("with-ward-icon", !!wardSkill);
      if (wardSkill) wardIcon.querySelector("use").setAttribute("href", "#sigil-" + wardSkill);
      const [title, detail] = guidance(__spreadProps(__spreadValues({}, d), { ward: d.ward ? __spreadValues(__spreadValues({}, d.ward), ((_f = window.DREAM_WARD_CONFIG) == null ? void 0 : _f[d.ward.index]) || {}) : null }));
      text(el("play-goal-title"), title);
      text(el("play-goal-detail"), detail);
      text(el("play-goal-chapter"), state.endlessRun ? "∞ " + { lucid: "清醒梦", boss: "镜刃轮回", flight: "风的回廊" }[state.endlessRun.kind] + (state.endlessRun.kind === "flight" ? " · " + Math.floor(state.endlessRun.score) + " 分" : "") : ["Ⅰ · 灯塔", "Ⅱ · 逐光", "Ⅲ · 碎梦", "Ⅳ · 清醒梦", "Ⅴ · 终梦"][state.chapter]);
      goal.classList.toggle("danger", state.chapter === 4 && el("boss-warning").classList.contains("urgent") || !!d.qte);
      renderCues(d);
      const endlessKind = (_g = state.endlessRun) == null ? void 0 : _g.kind, hintsOn = !endlessKind || hintPrefs[endlessKind] !== false;
      app.classList.toggle("endless-hints-off", !!endlessKind && !hintsOn);
      hintOption.hidden = !endlessKind;
      panelHint.hidden = !endlessKind;
      flightTime.hidden = endlessKind !== "flight";
      if (endlessKind === "flight") text(flightTime, "梦时 " + Math.ceil(d.remaining || 0) + " 秒");
      panelHint.setAttribute("aria-expanded", String(hintsOn));
      text(panelHint, hintsOn ? "收起提示 ⌃" : "操作提示 ⌄");
      text(hintOption, hintsOn ? "收起操作提示" : "展开操作提示");
      el("hint-quick").setAttribute("aria-pressed", String(!!endlessKind && hintsOn));
      el("hint-quick").setAttribute("aria-label", endlessKind ? hintsOn ? "收起无尽提示，保留梦心和危险预警" : "展开无尽操作提示" : "查看下一步");
      if (endlessKind && (hintSeen[endlessKind] || 0) >= 3 && !hintNudged) {
        hintNudged = true;
        el("hint-quick").classList.add("hint-toggle-ready");
        el("hint-quick").title = "提示已展示多次，可随时收起";
      }
      text(el("hint-quick"), endlessKind ? hintsOn ? "收起提示" : "展开提示" : "下一步 ?");
      text(el("toggle-guides"), state.guidesOpen ? "收起" : "···");
      el("toggle-guides").setAttribute("aria-label", state.guidesOpen ? "收起行囊" : "打开行囊与设置");
      game.dataset.playHud = "radial";
      wheel.update();
    }
    return { update, closePicker() {
      wheel.cancel("escape");
    }, reset() {
      release();
      wheel.cancel();
      lastAuto = "";
      lastUpdate = -1;
    }, get paused() {
      return state.guidesOpen;
    }, describe: () => {
      var _a, _b;
      return { hints: { kind: ((_a = state.endlessRun) == null ? void 0 : _a.kind) || null, enabled: ((_b = state.endlessRun) == null ? void 0 : _b.kind) === "boss" ? false : !state.endlessRun || hintPrefs[state.endlessRun.kind] !== false, shown: __spreadValues({}, hintSeen) }, actionCues: cueView ? __spreadProps(__spreadValues({}, cueView), { buttons: [...cueRail.querySelectorAll("[data-cue]")].map((b) => ({ kind: b.dataset.cue, disabled: !!b.disabled, rect: { x: b.offsetLeft, y: b.offsetTop, width: b.offsetWidth, height: b.offsetHeight } })) }) : null, vital: vital.describe(), selected, drawer: wheel.open, wheel: wheel.describe(), paused: state.guidesOpen, goal: el("play-goal-title").textContent, detail: el("play-goal-detail").textContent, stick: !el("dream-stick").hidden, direction: __spreadValues({}, direction), minActionTarget: 52, minUtilityTarget: 48 };
    } };
  };
})();
