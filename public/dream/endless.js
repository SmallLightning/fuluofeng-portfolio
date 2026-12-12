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
  const modes = { lucid: { name: "清醒梦 · 万梦潮汐", chapter: 3, icon: "✧", copy: "五种梦术 · 守阵击碎梦潮" }, boss: { name: "镜刃 · 无相轮回", chapter: 4, icon: "⟡", copy: "斩、守、跃 · 挑战无相轮回" }, flight: { name: "飞翔 · 风的回廊", chapter: 2, icon: "⋈", copy: "收集梦片续航 · 风环是加速奖励" } };
  const powers = {
    orbit: { name: "折星环", icon: "✧", copy: "新增自动环绕镜羽，切开近身敌群。每阶增加镜羽与伤害。" },
    chain: { name: "回响雷链", icon: "ϟ", copy: "每次击散梦影，雷光沿相邻梦影传递。" },
    frost: { name: "霜华花窗", icon: "❖", copy: "周期展开冰蓝花窗，迟滞、击碎近身敌群。" },
    force: { name: "万梦共鸣", icon: "◇", copy: "五种梦术伤害与压维目标提升，冷却缩短。" },
    heal: { name: "梦心回流", icon: "✿", copy: "立刻恢复25梦心；之后每波多恢复5。" },
    edge: { name: "月刃凝棱", icon: "╱", copy: "归梦刃造成的伤害提升15%。" },
    guard: { name: "听梦之守", icon: "⬡", copy: "最大格挡值提升，完美弹反额外震伤无相。" },
    wing: { name: "逐风梦翼", icon: "⋈", copy: "展翼持续更久，空中掠步冷却缩短。" },
    magnet: { name: "引梦星环", icon: "◎", copy: "连收容许时间增加0.4秒；携带游星棱晶时，拾取圈同时扩大14。" },
    wind: { name: "风的回声", icon: "≋", copy: "风助冷却略微缩短，穿环额外获得时间。" },
    shelter: { name: "浮光庇护", icon: "⬡", copy: "每段航路抵消一次梦蚀，不扣时间。" },
    time: { name: "多留一刻", icon: "◷", copy: "恢复最多12秒梦时，每级时间上限提高5秒。" }
  };
  window.createDreamEndless = function({ app, state, collection, openModal, closeModal, launch, home, sfx }) {
    const el = (id) => app.querySelector("#" + id), bar = document.createElement("aside");
    bar.id = "endless-status";
    bar.hidden = true;
    app.append(bar);
    let pending = null, last = "", records = {}, runSerial = 0, saveAt = 0;
    try {
      const raw = JSON.parse(localStorage.getItem("dream-restorer.endless.v1") || "{}");
      for (const kind of Object.keys(modes)) {
        const old = raw == null ? void 0 : raw[kind];
        records[kind] = typeof old === "number" ? { score: kind === "flight" ? Math.max(0, old) : 0, round: kind === "flight" ? 0 : Math.max(0, old), runs: 0 } : { score: Math.max(0, Math.floor(Number(old == null ? void 0 : old.score) || 0)), round: Math.max(0, Math.floor(Number(old == null ? void 0 : old.round) || 0)), runs: Math.max(0, Math.floor(Number(old == null ? void 0 : old.runs) || 0)) };
      }
    } catch (e) {
    }
    const record = (kind) => records[kind] || (records[kind] = { score: 0, round: 0, runs: 0 }), unit = (kind) => kind === "flight" ? "段" : kind === "boss" ? "胜" : "波";
    function persist() {
      try {
        localStorage.setItem("dream-restorer.endless.v1", JSON.stringify(records));
      } catch (e) {
      }
    }
    function remember(r) {
      if (!r) return;
      const b = record(r.kind);
      b.score = Math.max(b.score, Math.floor(r.score));
      b.round = Math.max(b.round, Math.max(0, r.round - 1));
      persist();
    }
    window.addEventListener("pagehide", () => remember(state.endlessRun));
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) remember(state.endlessRun);
    });
    const share = window.createDreamShare({ app, sfx }), shareIcon = '<svg viewBox="0 0 28 28" aria-hidden="true"><path d="m14 2 10 11-10 13L4 13ZM14 2v16m-5-9 5-5 5 5M7 18v5h14v-5"/></svg>';
    const loadout = window.createDreamRelicLoadout({ app, collection, openModal, closeModal, sfx });
    const endingButton = document.createElement("button");
    endingButton.id = "ending-endless";
    endingButton.className = "ending-endless crystal primary";
    endingButton.innerHTML = '<span class="ending-endless-icon" aria-hidden="true">∞</span><span><strong>前往无尽模式</strong><small>带上梦境遗物，开启三种挑战</small></span><i aria-hidden="true">↗</i>';
    el("ending-relics").after(endingButton);
    endingButton.onclick = () => {
      state.endingAutoReturn = null;
      sfx("menu_codex", 0.3);
      menu();
    };
    const endingObserver = new MutationObserver(() => {
      if (!el("ending").hidden) {
        app.classList.add("after-story");
        const menuButton = el("endless");
        if (!menuButton.querySelector(".post-story-tip")) {
          const tip = document.createElement("span");
          tip.className = "post-story-tip";
          tip.textContent = "通关后推荐";
          menuButton.append(tip);
        }
      } else if (!el("game").hidden) app.classList.remove("after-story");
    });
    endingObserver.observe(el("ending"), { attributes: true, attributeFilter: ["hidden"] });
    endingObserver.observe(el("game"), { attributes: true, attributeFilter: ["hidden"] });
    function start(kind) {
      if (!modes[kind]) return;
      const best = record(kind);
      best.runs++;
      persist();
      const r = state.endlessRun = { kind, round: 1, time: 0, score: 0, powers: {}, finished: false, relics: loadout.read(kind), seed: (Date.now() >>> 0 ^ ++runSerial * 2654435761) >>> 0, offerCount: 0, combo: 0, comboAge: 0, best: best.score, bestRound: best.round, attempt: best.runs, newRecord: false };
      r.style = window.dreamRunStyle(kind, r.relics.items);
      if (kind === "lucid") r.powers.orbit = 1;
      pending = null;
      last = "";
      saveAt = 0;
      bar.classList.remove("score-record");
      closeModal();
      sfx("menu_start", 0.3);
      launch(kind);
    }
    function menu() {
      const labels = { lucid: ["I", "守阵", "五梦守阵", "梦术连锁 · 守住月石"], boss: ["II", "镜刃", "无相轮回", "弹反追刀 · 迎战无相"], flight: ["III", "飞翔", "风的回廊", "穿风寻梦 · 自由续航"] };
      openModal("选择下一场梦", "ENDLESS · THREE DREAMS", '<p class="endless-intro">三扇梦窗，三种挑战。留下新的纪录。</p><div class="endless-modes">' + Object.entries(modes).map(([k, m]) => {
        const b = record(k), v = labels[k], has = b.runs > 0 || b.score > 0 || b.round > 0;
        return '<button class="endless-mode" data-dream="' + k + '" id="endless-' + k + '">' + window.dreamEndlessArt(k) + '<span class="mode-content"><span class="mode-eyebrow">' + v[0] + " <span>" + v[1] + "</span></span><strong>" + v[2] + "</strong><small>" + v[3] + '</small><b class="mode-record ' + (has ? "has-record" + (String(b.score).length > 7 ? " long-record" : "") : "is-empty") + '">' + (has ? '<span class="record-mark" aria-hidden="true"><svg viewBox="0 0 20 28"><path d="m10 1 7 12-7 14-7-14Z M3 13h14M10 1v26M0 7l3 7m17-7-3 7"/></svg></span><span class="record-value">' + b.score.toLocaleString("zh-CN") + "</span><em>最高分</em>" : "尚无纪录") + '</b><span class="mode-footer"><span>' + (has ? "最远 " + b.round + unit(k) + " · " + b.runs + "次挑战" : "开启首场挑战") + '</span><span class="mode-enter" aria-hidden="true">↗</span></span></span></button>';
      }).join("") + '</div><div class="endless-hub-footer"><button id="endless-share-hub" class="endless-share-button hub-share" aria-label="生成三种无尽模式的战绩分享图片">' + shareIcon + '<span>分享战绩</span></button><p class="endless-relic-reminder">遗物在普通剧情解锁。<br>也可空手入梦。</p></div>', false);
      el("endless-share-hub").onclick = () => {
        const summary = {};
        for (const k of Object.keys(modes)) summary[k] = __spreadValues({}, record(k));
        share.open({ records: summary });
      };
      for (const k in modes) {
        const button = el("endless-" + k);
        button.onclick = () => loadout.open(k, () => start(k));
        button.onpointermove = (e) => {
          const r = button.getBoundingClientRect();
          button.style.setProperty("--glint", String(((e.clientX - r.x) / r.width - 0.5) * 2));
        };
        button.onpointerleave = () => button.style.setProperty("--glint", "0");
      }
    }
    function offer(next) {
      var _a;
      const r = state.endlessRun;
      if (!r || r.finished) return;
      if (window.dreamBossPact({ app, state, openModal, closeModal, sfx }, next)) return;
      pending = next;
      r.offerCount++;
      const list = r.kind === "lucid" ? ["orbit", "chain", "frost", "force", "heal"] : r.kind === "boss" ? ["edge", "guard", "wing", "heal"] : ["magnet", "wind", "shelter", "time"];
      const affinity = { conduit: ["chain", "force"], bastion: r.kind === "boss" ? ["guard", "heal"] : ["frost", "heal"], slipstream: ["wind", "time"], safeharbor: ["magnet", "shelter"], riposte: ["edge", "wing"] }[(_a = r.style) == null ? void 0 : _a.id] || list, choices = [affinity[(r.offerCount - 1) % affinity.length]], pool = list.filter((k) => !choices.includes(k));
      while (choices.length < 3) {
        r.seed = Math.imul(r.seed, 1664525) + 1013904223 >>> 0;
        choices.push(pool.splice(r.seed % pool.length, 1)[0]);
      }
      r.lastOffer = [...choices];
      openModal("选择梦的回响", "ENDLESS · " + (r.kind === "lucid" ? "下一波" : r.kind === "boss" ? "下一场镜刃战" : "下一段风路"), window.dreamGrowthSheet(r, choices, powers), true);
      for (const card of app.querySelectorAll(".growth-card")) {
        card.onpointermove = (e) => {
          const b = card.getBoundingClientRect();
          card.style.setProperty("--glint", String((e.clientX - b.x) / b.width - 0.5));
        };
        card.onpointerleave = () => card.style.setProperty("--glint", "0");
      }
      for (const k of choices) el("endless-power-" + k).onclick = () => {
        r.powers[k] = (r.powers[k] || 0) + 1;
        const d = state.level;
        if (k === "heal") d.hp = Math.min(r.kind === "boss" ? 80 : 100, d.hp + 25);
        if (k === "time") d.remaining = Math.min(window.dreamFlightTimeCap(r), d.remaining + 12);
        if (k === "guard" && d.weapon) {
          d.weapon.guardMax += 15;
          d.weapon.guard = d.weapon.guardMax;
        }
        if (k === "force" && d.upgrades) for (const s in d.upgrades) d.upgrades[s] = Math.min(3, d.upgrades[s] + 1);
        sfx("endless_blessing", 0.4);
        closeModal();
        const cb = pending;
        pending = null;
        if (cb) cb();
      };
      el("endless-retire").onclick = () => finish("主动收梦");
    }
    function finish(reason = "梦路暂歇") {
      const r = state.endlessRun;
      if (!r || r.finished) return;
      r.finished = true;
      pending = null;
      remember(r);
      const b = record(r.kind), d = state.level, value = Math.floor(r.score);
      openModal(reason, "ENDLESS · 本次梦境", `<div class="endless-result"><i>${modes[r.kind].icon}</i><h3>${modes[r.kind].name}</h3><strong>${value.toLocaleString("zh-CN")} 分</strong>${r.newRecord ? '<b class="new-record-banner">✧ 新的个人纪录</b>' : ""}<p>完成 ${Math.max(0, r.round - 1)} ${unit(r.kind)} · 梦中 ${Math.floor(r.time)} 秒</p><p>历史最高 <b>${b.score.toLocaleString("zh-CN")} 分</b> · 最远 ${b.round}${unit(r.kind)}<br>已挑战 ${b.runs} 次${r.kind === "lucid" ? " · 击散 " + d.stats.kills + " 个梦影" : ""}</p></div><button id="endless-share-run" class="endless-share-button">${shareIcon}<span>生成本局战报</span></button><div class="endless-result-actions"><button id="endless-again">再入同一场梦</button><button id="endless-home">返回主界面</button><button id="endless-change">换一套遗物再试</button></div>`, true);
      el("endless-share-run").onclick = () => {
        var _a;
        return share.open({ run: { kind: r.kind, score: r.score, round: r.round, time: r.time, best: b.score, style: ((_a = r.style) == null ? void 0 : _a.name) || "" } });
      };
      el("endless-again").onclick = () => start(r.kind);
      el("endless-change").onclick = () => loadout.open(r.kind, () => start(r.kind));
      el("endless-home").onclick = () => {
        closeModal();
        home();
      };
      sfx("collection_page", 0.3);
    }
    function update(dt) {
      const r = state.endlessRun;
      app.classList.toggle("endless-mode-active", !!r && state.mode === "game");
      bar.hidden = !r || state.mode !== "game" || !!state.storyKind;
      if (bar.hidden) return;
      const d = state.level;
      el("game").classList.add("endless-active");
      const heading = el("chapter-kicker"), title = el("chapter-title");
      if (heading.textContent !== "ENDLESS · THREE DREAMS") heading.textContent = "ENDLESS · THREE DREAMS";
      if (title.textContent !== modes[r.kind].name) title.textContent = modes[r.kind].name;
      if (!r.finished && el("modal").hidden && !state.storyKind && !state.guidesOpen) {
        r.time += dt;
        if (d.hp <= 0) finish("梦心散去");
      }
      const b = record(r.kind), points = Math.floor(r.score);
      if (state.time >= saveAt && (points > b.score || r.round - 1 > b.round)) {
        remember(r);
        saveAt = state.time + 1.5;
      }
      if (!r.newRecord && points > r.best) {
        r.newRecord = true;
        bar.classList.add("score-record");
        sfx("endless_record", 0.42);
      }
      const markup = "<small>∞ " + { lucid: "清醒梦", flight: "风的回廊", boss: "镜刃轮回" }[r.kind] + " · 第 " + r.round + unit(r.kind) + "</small><strong>" + points.toLocaleString("zh-CN") + "<em>分</em></strong><span>历史 " + Math.max(b.score, points).toLocaleString("zh-CN") + "分 · " + Math.max(b.round, r.round - 1) + unit(r.kind) + " · 第" + r.attempt + "次</span>";
      if (last !== markup) {
        bar.innerHTML = markup;
        last = markup;
      }
    }
    return { menu, start, offer, finish, update, clear() {
      app.classList.remove("endless-mode-active");
      remember(state.endlessRun);
      bar.classList.remove("score-record");
      el("game").classList.remove("endless-active");
      state.endlessRun = null;
      pending = null;
      bar.hidden = true;
    }, describe: () => state.endlessRun ? __spreadProps(__spreadValues({}, state.endlessRun), { records: __spreadValues({}, records) }) : null };
  };
})();
