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
  const app = document.getElementById("app");
  const canvas = document.getElementById("world");
  const renderer = window.createDreamRenderer(canvas, document.getElementById("shatter"));
  const ui = window.createCrystalUI(app);
  const assembly = window.createMenuAssembly(app);
  const byId = (id) => document.getElementById(id);
  const screens = ["menu", "game", "ending"];
  const state = {
    mode: "intro",
    chapter: 0,
    aligned: false,
    fragment: false,
    playerX: 104,
    walking: false,
    time: 0,
    sound: false,
    musicVolume: 0.5,
    sfxVolume: 1,
    skillSoundLayering: true,
    reduced: false,
    introSeen: false,
    ending: null,
    choices: [],
    dreamTrace: [],
    tutorialSeen: false,
    archive: [],
    particles: [],
    solvedAt: -1,
    camera: 0,
    pointer: { x: 0, y: 0 },
    introTime: 0,
    moving: false,
    moveDirection: 0,
    moveTarget: null,
    fractureTime: -1,
    fractureSwitched: false,
    guidesOpen: false,
    touchInput: matchMedia("(pointer: coarse)").matches,
    entryGlow: 0,
    lastHandoff: null
  };
  const collection = window.createDreamCollection({ app, state, openModal, sfx: (...a) => soundBank.play(...a) });
  state.collectionSession = collection.token();
  state.collectionEvent = 0;
  const audioOutput = window.createDreamAudioOutput();
  const soundBank = window.createDreamSoundBank(state, audioOutput);
  const footsteps = window.createDreamFootsteps(state, soundBank.play);
  const score = window.createDreamScore(state, audioOutput);
  const loading = window.createDreamLoading({ app, renderer, cues: window.DREAM_CUES, music: score.sources, reveal: () => {
    draw(true);
    ui.draw(state, renderer.getLighting(state), true);
  } });
  const menuPolish = window.createDreamMenuPolish({ app, state, sfx: soundBank.play });
  const menuMotion = window.createDreamMenuMotion({ app, state, sfx: soundBank.play, fireImage: renderer.levelKit.images.menuFire });
  const relicRibbon = document.createElement("aside");
  relicRibbon.id = "relic-ribbon";
  relicRibbon.setAttribute("role", "status");
  relicRibbon.hidden = true;
  app.append(relicRibbon);
  let relicNotice = null;
  const story = window.createDreamStory(__spreadProps(__spreadValues({ state, app, canvas }, renderer.levelKit), { sfx: soundBank.play }));
  let lastFrame = performance.now();
  let toastUntil = 0;
  let modalReturnFocus = null;
  let modalLocked = false;
  const keys = /* @__PURE__ */ new Set();
  byId("sound").dataset.icon = "♫";
  byId("settings").dataset.icon = "⚙";
  byId("home").dataset.icon = "⌂";
  function setSound(enabled) {
    state.sound = enabled;
    byId("sound").setAttribute("aria-pressed", String(enabled));
    byId("sound").setAttribute("aria-label", enabled ? "关闭声音" : "开启声音");
    byId("sound").style.opacity = enabled ? "1" : ".65";
    if (enabled && !document.hidden) {
      soundBank.resume();
      score.resume();
      soundBank.warm(["blade_parry", "blade_guard", "blade_swing_1", "blade_swing_2", "blade_hit_1", "blade_hit_2", "footstep_stone_a", "footstep_stone_b", "footstep_mirror_a", "footstep_mirror_b"]);
    } else {
      score.stop();
      soundBank.stop();
    }
  }
  function toast(message) {
    toastUntil = state.time + 3.2;
    byId("toast").textContent = message;
    byId("toast").classList.add("visible");
  }
  function sweep() {
    byId("transition").classList.remove("sweep");
    void byId("transition").offsetWidth;
    byId("transition").classList.add("sweep");
    soundBank.play("transition_sweep", 0.24);
  }
  function showScreen(name) {
    var _a, _b, _c;
    if (name !== "game") {
      relicNotice = null;
      relicRibbon.hidden = true;
    }
    state.mode = name;
    if (name !== "game") {
      (_a = byId("low-heart-overlay")) == null ? void 0 : _a.setAttribute("hidden", "");
      (_b = byId("ultimate-frame")) == null ? void 0 : _b.setAttribute("hidden", "");
      (_c = byId("ultimate-guide")) == null ? void 0 : _c.setAttribute("hidden", "");
      app.classList.remove("ultimate-ready", "ultimate-teaching");
    }
    if (name !== "game") byId("game").classList.remove("learning-active", "gesture-training");
    app.classList.remove("attuning");
    const learningPanel = byId("lucid-learning");
    if (learningPanel) learningPanel.hidden = true;
    for (const b of app.querySelectorAll(".skill-key")) b.classList.remove("locked", "learn-target");
    screens.forEach((id) => {
      byId(id).hidden = id !== name;
    });
    app.classList.toggle("playing", name !== "menu");
    byId("home").hidden = name === "menu";
    byId("toggle-guides").hidden = name !== "game";
    byId("hint-quick").hidden = name !== "game";
    closeModal();
  }
  function openModal(title, kicker, content, locked) {
    var _a, _b, _c;
    (_a = byId("relic-ribbon")) == null ? void 0 : _a.setAttribute("hidden", "");
    (_b = byId("low-heart-overlay")) == null ? void 0 : _b.classList.remove("active");
    modalReturnFocus = document.activeElement;
    modalLocked = Boolean(locked);
    byId("modal-title").textContent = title;
    byId("modal-kicker").textContent = kicker;
    byId("modal-body").innerHTML = content;
    byId("modal").classList.remove("route-modal");
    const choosing = content.includes('id="choose-release"'), panel = byId("modal").querySelector(".modal-panel");
    byId("modal").classList.toggle("choice-modal", choosing);
    panel.classList.remove("boss-pact-panel");
    panel.classList.toggle("choice-dialog", choosing);
    panel.classList.toggle("growth-panel", content.includes("endless-growth-sheet"));
    panel.dataset.growthMode = ((_c = state.endlessRun) == null ? void 0 : _c.kind) || "";
    if (choosing) {
      const body = byId("modal-body"), copy = document.createElement("div"), actions = document.createElement("div");
      copy.className = "story-choice-copy";
      actions.className = "story-choice-actions";
      for (const node of [...body.children]) {
        (node.tagName === "BUTTON" ? actions : copy).append(node);
      }
      body.append(copy, actions);
    }
    byId("modal").querySelector(".modal-panel").classList.remove("collection-panel", "route-panel");
    byId("modal").querySelector(".modal-panel").classList.toggle("mix-settings", kicker === "SETTINGS");
    byId("modal").querySelector(".modal-panel").classList.toggle("endless-panel", kicker.startsWith("ENDLESS"));
    byId("modal").querySelector(".modal-panel").classList.toggle("dream-hub", kicker === "ENDLESS · THREE DREAMS");
    ui.refresh();
    byId("close-modal").hidden = modalLocked;
    byId("modal").hidden = false;
    byId("modal").querySelector(".modal-panel").scrollTop = 0;
    const firstButton = byId("modal").querySelector("button:not([hidden])");
    if (firstButton) firstButton.focus({ preventScroll: true });
    byId("modal").querySelector(".modal-panel").scrollTop = 0;
    if (kicker === "ENDLESS · THREE DREAMS") menuMotion.begin();
    else menuMotion.cancel();
  }
  function closeModal() {
    menuMotion.cancel();
    byId("modal").hidden = true;
    modalLocked = false;
    if (modalReturnFocus && !modalReturnFocus.closest("[hidden]")) modalReturnFocus.focus({ preventScroll: true });
    app.scrollLeft = 0;
    app.scrollTop = 0;
    modalReturnFocus = null;
  }
  let level;
  const ritual = window.createDreamRitual(__spreadProps(__spreadValues({ state, app }, renderer.levelKit), { snapshot: () => level.describe(), lights: () => level.lighting(), sfx: soundBank.play }));
  const onboarding = window.createDreamOnboarding(app, state, () => level == null ? void 0 : level.describe());
  function recordDecision(entry) {
    if (state.endlessRun) return;
    state.dreamTrace.push(__spreadProps(__spreadValues({}, entry), { order: state.dreamTrace.length + 1 }));
  }
  const direction = { x: 0, z: 0 };
  const playHUD = window.createDreamPlayHUD({ app, state, direction, keys, command: (c) => level == null ? void 0 : level.command(c), getTutorial: () => onboarding.describe(), feedback: toast, getLighting: () => renderer.getLighting(state), sfx: soundBank.play });
  const bossCoach = window.createBossCoach({ app, state });
  const endless = window.createDreamEndless({ app, state, collection, openModal, closeModal, sfx: soundBank.play, home: goHome, launch(kind) {
    state.endingAutoReturn = null;
    state.chapter = { lucid: 3, boss: 4, flight: 2 }[kind];
    state.dreamTrace = [];
    state.dreamGifts = { wings: true };
    state.bladeTrial = kind === "boss";
    state.pursuitTrial = false;
    state.skillGestureLearned = true;
    startChapter();
  } });
  function setGuides(open) {
    var _a;
    state.guidesOpen = open;
    byId("game").classList.toggle("guides-open", open);
    if (open) relicRibbon.hidden = true;
    byId("toggle-guides").setAttribute("aria-expanded", String(open));
    byId("toggle-guides").setAttribute("aria-label", open ? "收起操作与提示" : "展开操作与提示");
    byId("toggle-guides").textContent = open ? "◇ 收起" : "◇ 操作";
    direction.x = direction.z = 0;
    keys.clear();
    if (!open && byId("game").contains(document.activeElement)) byId("toggle-guides").focus({ preventScroll: true });
    if (((_a = state.level) == null ? void 0 : _a.chapter) === state.chapter) playHUD.update(true);
    ui.draw(state, renderer.getLighting(state), true);
  }
  function startChapter() {
    const key = "chapter:" + state.chapter;
    if (!loading.ready(key)) {
      keys.clear();
      direction.x = direction.z = 0;
      const handoff = state.storyHandoff;
      loading.enter(key, () => {
        const previous = state.storyHandoff;
        state.storyHandoff = handoff;
        try {
          startChapterNow();
        } finally {
          state.storyHandoff = previous;
        }
      });
      return;
    }
    startChapterNow();
  }
  function startChapterNow() {
    ritual.reset();
    playHUD.reset();
    if (!state.storyHandoff) story.cancel();
    footsteps.reset();
    if (!state.audioTouched) setSound(true);
    toastUntil = 0;
    byId("toast").classList.remove("visible");
    soundBank.stop(state.storyHandoff ? ["story_mirror_gate", "story_lucid_fracture", "chase_wind", "chase_wingbirth", "transition_arrival"] : state.fractureTime >= 0 ? ["menu_shatter"] : []);
    byId("game").classList.remove("learning-active", "gesture-training");
    app.classList.remove("attuning");
    const learningPanel = byId("lucid-learning");
    if (learningPanel) learningPanel.hidden = true;
    for (const b of app.querySelectorAll(".skill-key")) b.classList.remove("locked", "learn-target");
    byId("lucid-upgrades").hidden = true;
    state.entryGlow = 0;
    state.worldPointer = null;
    state.pointerWorld = false;
    setGuides(false);
    byId("scene-interact").hidden = true;
    byId("game").classList.toggle("journey", state.chapter > 0);
    byId("game").classList.add("touch-controls");
    byId("game").classList.toggle("flight", state.chapter === 2);
    byId("game").classList.toggle("chase", state.chapter === 1);
    byId("game").classList.toggle("boss", state.chapter === 4);
    byId("game").classList.toggle("lucid", state.chapter === 3);
    byId("qte-panel").hidden = true;
    byId("spell-bar").hidden = state.chapter < 3;
    byId("jump").hidden = state.chapter === 0;
    byId("intro").hidden = true;
    state.fragment = false;
    state.playerX = 82;
    state.walking = false;
    state.moving = false;
    state.moveDirection = 0;
    state.moveTarget = null;
    direction.x = direction.z = 0;
    state.camera = 0;
    keys.clear();
    state.solvedAt = -1;
    state.ending = null;
    state.choices = [];
    state.particles = [];
    byId("fragment-count").textContent = "记忆 0 / 1";
    showScreen("game");
    level.reset();
    soundBank.warm(["dream_choice_" + state.chapter + "_release", "dream_choice_" + state.chapter + "_stay", "dream_choice_resolve_release", "dream_choice_resolve_stay"]);
    soundBank.warm([window.DREAM_WEAVE_CUES[state.chapter], ...state.chapter === 4 ? ["story_dream_aegis", "story_recall", "dream_regather", "dream_blade_settle", "dream_sever_shield", "dream_sever_terrain", "dream_sever_mirror", "dream_sever_pulse", "dream_sever_volley", "finale_ward_break", "finale_ward_pressure"] : []]);
    if (state.chapter === 4) soundBank.warm(["boss_cathedral_prepare", "boss_cathedral_release", "boss_cathedral", "boss_fold_prepare", "boss_fold_release", "boss_fold", "boss_moonfall_prepare", "boss_moonfall_release", "boss_moonfall", "finale_dimension_impact"]);
    if (state.chapter === 1) soundBank.warm(["transition_land", "chase_repulsion"]);
    if (state.chapter === 3) soundBank.warm(["enemy_charger_prepare", "enemy_shooter_prepare", "enemy_parrier_prepare", "enemy_dash", "enemy_projectile", "enemy_counter_shot", "enemy_parry", "enemy_charger_death", "enemy_shooter_death", "enemy_parrier_death", "lucid_unlock_terrain", "lucid_unlock_shield", "lucid_unlock_mirror", "lucid_unlock_pulse", "lucid_unlock_volley", "lucid_arrival", "lucid_wave_rest", "lucid_terrain_cast", "lucid_pillar_flight", "lucid_pillar_impact", "lucid_shield_cast", "lucid_shield_contact", "lucid_mirror_cast", "lucid_crush_start", "lucid_crush_snap", "lucid_pulse_cast", "lucid_volley_cast", "lucid_volley_shot", "lucid_volley_hit", "lucid_volley_dissolve"]);
    onboarding.start(state.chapter === 0);
    loading.prefetchNext(state.chapter);
  }
  let routePromptShown = false;
  const routeChoice = window.createDreamRouteChoice({ app, openModal, closeModal, sfx: soundBank.play, endless: () => endless.menu(), normal() {
    const b = byId("start").getBoundingClientRect();
    begin({ clientX: b.x + b.width / 2, clientY: b.y + b.height / 2 });
  } });
  function endIntro() {
    assembly.reset();
    state.introSeen = true;
    byId("intro").hidden = true;
    showScreen("menu");
    if (!routePromptShown) {
      routePromptShown = true;
      routeChoice.show();
    }
  }
  function playIntro() {
    ritual.reset();
    closeModal();
    assembly.reset();
    renderer.resetIntro();
    state.introTime = 0;
    state.walking = false;
    state.moveDirection = 0;
    state.moveTarget = null;
    state.camera = 0;
    state.fractureTime = -1;
    byId("shatter").hidden = true;
    showScreen("intro");
    app.classList.remove("playing");
    byId("home").hidden = true;
    byId("intro").hidden = false;
    soundBank.play("intro_reveal", 0.3);
  }
  function begin(event) {
    if (state.fractureTime >= 0 || state.mode !== "menu") return;
    endless.clear();
    bossCoach.reset();
    state.endingAutoReturn = null;
    state.tutorialSeen = false;
    state.bladeTrial = false;
    state.pursuitTrial = false;
    state.archive = [];
    state.chapter = 0;
    state.dreamTrace = [];
    state.dreamGifts = {};
    state.collectionSession = collection.token();
    state.lastRelics = [];
    state.skillGestureLearned = false;
    if (!state.audioTouched) setSound(true);
    soundBank.play("menu_shatter", 0.6);
    const box = app.getBoundingClientRect();
    const button = byId("start").getBoundingClientRect();
    const hasPointer = event && event.clientX > 0;
    const x = hasPointer ? event.clientX : button.x + button.width * 0.55;
    const y = hasPointer ? event.clientY : button.y + button.height * 0.5;
    ui.draw(state, renderer.getLighting(state), true);
    const snapshotElements = Array.from(byId("menu").querySelectorAll(".crystal, h1, .brand-overline, .english, .tagline, .menu-footer, .endless-entry"));
    snapshotElements.push(...Array.from(app.querySelectorAll(".utility .icon-button:not([hidden])")));
    const uiSnapshot = snapshotElements.map((element) => {
      const title = element.matches("h1");
      const utility = element.classList.contains("icon-button");
      const textOnly = !element.matches(".crystal,.endless-entry");
      let rectangle = element.getBoundingClientRect();
      if (textOnly && !utility) {
        const range = document.createRange();
        range.selectNodeContents(element);
        rectangle = range.getBoundingClientRect();
      }
      const style = getComputedStyle(element);
      const label = utility ? element.dataset.icon : textOnly ? element.textContent.trim().replace(/\s+/g, " ") : element.querySelector("span:not(.button-icon)").textContent;
      return {
        x: (rectangle.x + rectangle.width / 2 - box.x) / box.width * 480,
        y: (rectangle.y + rectangle.height / 2 - box.y) / box.height * 854,
        width: parseFloat(style.width) / box.width * 480,
        height: parseFloat(style.height) / box.height * 854,
        fontSize: (utility ? 20 : parseFloat(style.fontSize)) / box.height * 854,
        label,
        primary: element.classList.contains("primary"),
        title,
        textOnly,
        utility,
        endless: element.matches(".endless-entry"),
        angle: utility || element.matches(".menu-footer,.endless-entry") ? 0 : -7 * Math.PI / 180,
        fontFamily: utility ? "Georgia,serif" : style.fontFamily,
        fontWeight: style.fontWeight,
        fontStyle: style.fontStyle,
        color: utility ? "#e0ddf8" : style.color,
        opacity: parseFloat(style.opacity),
        letterSpacing: (parseFloat(style.letterSpacing) || 0) / box.width * 480,
        icon: element.querySelector(".button-icon") ? element.querySelector(".button-icon").textContent : "",
        parts: window.captureDreamMenuParts(element, rectangle, element.matches(".endless-entry") ? 0 : -7 * Math.PI / 180, 480 / box.width),
        surface: element.querySelector(".surface-canvas")
      };
    });
    renderer.startFracture({ x: (x - box.x) / box.width * 480, y: (y - box.y) / box.height * 854 }, uiSnapshot);
    state.fractureTime = 0;
    state.fractureSwitched = false;
    byId("start").classList.add("cracking");
    byId("start").disabled = true;
  }
  function particlesAt(x, y, count) {
    if (state.reduced) return;
    for (let i = 0; i < count; i++) {
      const angle = i / count * Math.PI * 2;
      state.particles.push({
        x,
        y,
        vx: Math.cos(angle) * (26 + i % 5 * 13),
        vy: Math.sin(angle) * (30 + i % 7 * 9),
        life: 1.3,
        maxLife: 1.3
      });
    }
  }
  function collectMemory() {
    if (state.fragment || state.walking) return;
    state.fragment = true;
    byId("memory").hidden = true;
    byId("fragment-count").textContent = "记忆 1 / 1";
    particlesAt(104, 341, 18);
    soundBank.play("memory_collect", 0.42);
    openModal(
      "一张没有寄出的信",
      "MEMORY FRAGMENT · 01",
      '<p>「如果你要去很远的地方，<br>我就把灯挂得再高一点。」</p><p>信纸边缘有折过的痕迹。<br>原来，这盏灯一直在为离开的人照路。</p><button class="crystal primary" id="keep-memory">收好这段记忆</button>'
    );
    if (state.chapter > 0) {
      byId("modal-title").textContent = state.chapter === 1 ? "一页被风磨薄的乐谱" : "月泉边的半张星图";
      byId("modal-body").querySelector("p").textContent = state.chapter === 1 ? "壁龛里的纹样写着：声音消失以后，风仍记得每一条飘带的方向。" : "星图边缘写着：让迷路的星光，沿着藻井的花瓣回家。";
      byId("modal-body").querySelectorAll("p")[1].textContent = "你把这段梦境的记忆，轻轻收好。";
    }
    byId("keep-memory").onclick = closeModal;
  }
  function arrive() {
    if (story.active || ritual.exiting || !byId("modal").hidden) return;
    if (ritual.awaitGather(arrive)) return;
    state.walking = false;
    byId("objective").textContent = "灯塔里，留下了谁的愿望？";
    byId("cross").disabled = true;
    byId("cross").lastElementChild.textContent = "梦境已修复";
    openModal(
      "你想怎样修复这个梦？",
      "THE LIGHTHOUSE",
      "<p>守灯人轻声问你：<br>「如果梦醒了，还会有人记得这盏灯吗？」</p>" + (state.fragment ? "<p>你想起了信里的话。灯光，也可以是一场告别。</p>" : "<p>塔下有一封未读的信。有些往事，仍藏在雾里。</p>") + '<button class="crystal primary" id="choose-release">让灯光照向远方</button><button class="crystal" id="choose-stay">留住这一晚的星光</button>',
      true
    );
    if (state.chapter > 0) {
      byId("modal-kicker").textContent = state.chapter === 1 ? "THE SILK ECHO" : "THE STARRY CAISSON";
      byId("modal-body").querySelector("p").innerHTML = state.chapter === 1 ? "守窟人问：这段回声，要随风远行，还是留在壁画之间？" : "巡星人问：让星光照向沙海，还是留在月泉边？";
      byId("modal-body").querySelectorAll("p")[1].textContent = state.fragment ? "你带回的记忆，让这次选择有了新的含义。" : "还有一段往事，留在门内绢铃附近。";
      byId("choose-release").textContent = state.chapter === 1 ? "让回声随风远行" : "让星光照向沙海";
      byId("choose-stay").textContent = state.chapter === 1 ? "把乐声留在洞窟" : "把星光留在月泉";
    }
    if (state.chapter === 2) {
      byId("modal-kicker").textContent = "THE WEIGHTLESS DREAM";
      byId("modal-body").querySelector("p").textContent = "九片梦重新相遇。你想让这场梦随风远行，还是留在星海之间？";
      byId("modal-body").querySelectorAll("p")[1].textContent = "你亲自飞过散落的光，看见它们重新拼成了梦。";
      byId("choose-release").textContent = "让梦随风远行";
      byId("choose-stay").textContent = "把梦留在星海";
    }
    if (state.chapter === 3) {
      byId("modal-kicker").textContent = "THE LUCID DREAM";
      byId("modal-body").querySelector("p").textContent = "当梦已经听从你的意志，你想继续造梦，还是温柔地醒来？";
      byId("modal-body").querySelectorAll("p")[1].textContent = "破碎的地形与曾经的噩梦，都曾成为你施法的光。";
      byId("choose-release").textContent = "让梦继续生长";
      byId("choose-stay").textContent = "温柔地醒来";
    }
    if (state.chapter === 4) {
      byId("modal-title").textContent = "为所有梦，选择一个归处";
      byId("modal-kicker").textContent = "THE LAST DREAM";
      byId("modal-body").querySelector("p").textContent = "无相摘下裂月面具。你看到的，是一路上未曾放下的愿望。";
      const legacy = window.computeDreamLegacy(state.dreamTrace);
      byId("modal-body").querySelectorAll("p")[1].textContent = "此前的 " + legacy.released + " 次远行、" + legacy.kept + " 次留梦、" + legacy.memories + " 段记忆，将与此刻的回答共同决定终景。";
      byId("choose-release").textContent = "让所有梦，流向黎明";
      byId("choose-stay").textContent = "为梦留一片永恒星海";
    }
    for (const [id, path] of [["choose-release", "M4 22Q12 8 27 13 M8 28Q21 16 35 19 M27 5 29 10 35 11 30 14 29 20 26 15 21 13 26 10Z"], ["choose-stay", "M23 5A15 15 0 1 0 35 26A17 17 0 0 1 23 5Z M9 13 13 17 9 21 5 17Z"]]) {
      const button = byId(id);
      button.classList.add("choice-option");
      button.insertAdjacentHTML("afterbegin", '<svg class="choice-art" viewBox="0 0 40 40" aria-hidden="true"><path d="' + path + '"/></svg>');
    }
    for (const choice of ["release", "stay"]) {
      const button = byId("choose-" + choice), def = collection.lookup(({ 0: "lantern-", 2: "mirror-", 3: "lucid-", 4: "crown-" }[state.chapter] || "lantern-") + choice), label = button.lastChild.textContent;
      button.lastChild.textContent = "";
      button.insertAdjacentHTML("beforeend", '<span class="choice-label">' + label + '</span><span class="choice-reward">' + collection.icon(def, true) + "<span>带回 · " + def.name + "</span></span>");
    }
    ui.draw(state, renderer.getLighting(state), true);
    byId("choose-release").onclick = () => finish("release");
    byId("choose-stay").onclick = () => finish("stay");
  }
  function finish(choice) {
    if (ritual.exiting || byId("modal").hidden) return;
    const button = byId(choice === "release" ? "choose-release" : "choose-stay");
    if (!ritual.beginChoice(choice, button)) return;
    soundBank.play(choice === "release" ? "choice_release" : "choice_stay", 0.45);
    toastUntil = 0;
    byId("toast").classList.remove("visible");
    closeModal();
    keys.clear();
    direction.x = direction.z = 0;
    level.playChoice(choice, () => ritual.afterChoice(() => showEnding(choice)));
  }
  function queueRelicNotice(ids, chapter, label = "获得遗物") {
    if (!ids.length) return;
    const def = collection.lookup(ids[0]);
    relicRibbon.innerHTML = collection.icon(def) + "<div><small>" + label + "</small><strong>" + def.name + "</strong></div><span>已收入图鉴</span>";
    relicNotice = { chapter, remaining: chapter === 4 ? 2.5 : 4, announced: false };
  }
  function updateRelicNotice(dt) {
    var _a;
    const notice = relicNotice;
    if (!notice) {
      relicRibbon.hidden = true;
      return;
    }
    const lessonOpen = ((_a = byId("lucid-learning")) == null ? void 0 : _a.hidden) === false || !byId("boss-coach").hidden;
    if (notice.chapter !== state.chapter || !byId("modal").hidden || !byId("qte-panel").hidden || lessonOpen) {
      relicRibbon.hidden = true;
      return;
    }
    const goal = byId("play-goal");
    const top = goal.offsetTop + goal.offsetHeight + 8;
    relicRibbon.style.top = top + "px";
    relicRibbon.hidden = false;
    if (!notice.announced) {
      notice.announced = true;
      soundBank.play("collection_unlock", 0.35);
    }
    notice.remaining -= dt;
    if (notice.remaining <= 0) {
      relicNotice = null;
      relicRibbon.hidden = true;
    }
  }
  function showEnding(choice) {
    state.dreamTrace = state.dreamTrace.filter((x) => x.kind !== "wish" || x.chapter !== state.chapter);
    state.choices.push(choice);
    recordDecision({ kind: "wish", chapter: state.chapter, choice, memory: state.fragment });
    const obtained = collection.award(state.chapter, choice, window.computeDreamLegacy(state.dreamTrace, choice), state.collectionSession + ":" + ++state.collectionEvent, !!(state.level.weaponTrial || state.level.pursuitTrial));
    if (state.chapter < 4) {
      const previous = state.chapter, next = previous + 1, kind = previous === 0 ? "beacon" : previous === 2 ? "mirror" : "fracture";
      queueRelicNotice(obtained, next);
      state.archive.push({ chapter: previous, type: "wish", title: ["灯塔的回答", "噩梦的回答", "九片梦的回答", "清醒梦的回答"][previous], text: choice === "release" ? "让梦远行" : "为梦留下归处" });
      keys.clear();
      direction.x = direction.z = 0;
      story.start(kind, () => {
        state.chapter = next;
        startChapter();
        state.lastHandoff = kind;
      });
      return;
    }
    state.ending = choice === "stay" ? "gentle" : state.fragment ? "complete" : "partial";
    let endings = {
      complete: ["天空重新有了回声", "你读懂了那封信，也为远行的人点亮了归途。", "那盏灯从未想过留住谁。它只是希望，离开的人不必害怕天黑。"],
      gentle: ["把星光留给今夜", "你选择陪守灯人，再等一场温柔的日落。", "有些告别不必着急。今夜，浮岛依然明亮，风会替你守住这段时光。"],
      partial: ["风带走了半封信", "断桥已经修好。仍有一段记忆，留在来时的岛上。", "灯亮了，天空却还少一句回答。再回去看看，那枚悬在风里的记忆碎片吧。"]
    };
    byId("next-chapter").hidden = state.chapter >= 4;
    if (state.chapter === 1) endings = { complete: ["回声随风远行", "你为沉寂的纹样找回了声音。", "曾被风沙覆盖的乐声，沿着飘带走出了洞窟。"], partial: ["沙中仍有余音", "绢桥展开，回声重新响起。", "还有一枚乐谱，留在门内的绢铃旁。"], gentle: ["把乐声留在洞窟", "你让回声在壁画间继续流转。", "今夜，每条飘带都记得那段旋律。"] };
    if (state.chapter === 2) endings = { complete: ["无重之海，重新有了梦", "你飞过破碎的夜，找回九片梦境。", "曾经没有一处可以站立的世界，如今有了容纳愿望的形状。你让它随风远行，也让梦继续生长。"], partial: ["风把碎片带回家", "九片梦境重新拼合。", "那些散落的光，终于有了相遇的地方。"], gentle: ["把梦留在星海", "你让九片梦在星海里凝成温柔的光。", "这一次不必远行。风托着你，也托着重新完整的梦。"] };
    if (state.chapter === 3) endings = { complete: ["我在梦中醒着", "你没有逃离梦，而是学会让梦境为你而生。", "护盾、碎岩与镜面都来自同一个愿望：清醒地守住自己，也让破碎的梦拥有新的形状。"], partial: ["清醒仍在微光中", "这场梦已经听见你的意志。", "愿下一次醒来，你仍记得自己可以选择。"], gentle: ["温柔地醒来", "你收起镜面，让梦境在掌心散成光。", "清醒不必轰然离去。你轻轻醒来，留下一个已经不再追逐你的世界。"] };
    if (state.chapter === 4) {
      const legacy = window.computeDreamLegacy(state.dreamTrace, choice);
      state.ending = "finale";
      const title = legacy.route, scene = title === "归航黎明" ? "镜海裂开一道晨光，飘带与碎片化作远行的鸟。" : title === "守梦星海" ? "花窗重新照亮星海，所有留下的梦都有了栖息处。" : "星光与晨曦在镜海相遇，每场梦都拥有醒来与归来的自由。";
      endings = { finale: [title, "你一路做过的选择，在万梦归处相遇。", scene + " 远行 " + legacy.released + " / 留梦 " + legacy.kept + " / 记忆 " + legacy.memories + "。最后，你选择了" + (choice === "release" ? "让梦流向黎明。" : "为梦留住星海。")] };
    }
    byId("memory-card").querySelector("h3").textContent = state.chapter === 4 ? "一路的梦，都是答案" : state.chapter === 3 ? "梦由我生" : state.chapter === 2 ? "九片风的归处" : state.chapter === 1 ? "洞窟里的风声" : "留给天空的一盏灯";
    const ending = endings[state.ending];
    byId("ending-title").textContent = ending[0];
    byId("ending-copy").textContent = ending[1];
    byId("ending-memory").textContent = ending[2];
    const relics = byId("ending-relics");
    relics.innerHTML = obtained.length ? "<small>已收入梦境图鉴</small>" + obtained.map((id) => {
      const d = collection.lookup(id);
      return "<span>" + collection.icon(d) + "<strong>" + d.name + "</strong></span>";
    }).join("") : "<small>试演完成 · 正式修复梦境后可获得遗物</small>";
    byId("ending-collection").onclick = () => collection.open(obtained[0]);
    if (!state.archive.some((item) => item.type === state.ending && item.chapter === state.chapter)) {
      state.archive.push({ chapter: state.chapter, type: state.ending, title: ending[0], text: ending[2] });
    }
    particlesAt(240, 270, 35);
    sweep();
    showScreen("ending");
    state.endingAutoReturn = state.time + 8;
    soundBank.play("ending_finale", 0.55);
    if (obtained.length) soundBank.play("collection_unlock", 0.35);
  }
  function settings() {
    openModal(
      "系统设置",
      "SETTINGS",
      '<div class="setting-row"><span>梦境音乐与音效</span><button id="toggle-audio" aria-pressed="' + state.sound + '">' + (state.sound ? "已开启" : "已关闭") + '</button></div><label class="setting-row mix-row" for="music-volume"><span>配乐 <output id="music-value">' + Math.round(state.musicVolume * 100) + '%</output></span><input id="music-volume" type="range" min="0" max="100" value="' + Math.round(state.musicVolume * 100) + '"></label><label class="setting-row mix-row" for="sfx-volume"><span>音效 <output id="sfx-value">' + Math.round(state.sfxVolume * 100) + '%</output></span><input id="sfx-volume" type="range" min="0" max="100" value="' + Math.round(state.sfxVolume * 100) + '"></label><div class="setting-row"><span>动态效果</span><button id="toggle-motion" aria-pressed="' + !state.reduced + '">' + (state.reduced ? "已关闭" : "已开启") + '</button></div><div class="setting-row"><span>梦术声音</span><button id="toggle-skill-layering" aria-pressed="' + state.skillSoundLayering + '">' + (state.skillSoundLayering ? "叠加试听" : "原混音") + '</button></div><p>所有声音均可关闭。关键线索同时以画面与文字呈现。</p><button class="crystal" id="replay-intro">重看维度序章</button>'
    );
    for (const [id, key] of [["music", "musicVolume"], ["sfx", "sfxVolume"]]) byId(id + "-volume").oninput = function() {
      state[key] = Number(this.value) / 100;
      byId(id + "-value").textContent = this.value + "%";
    };
    byId("replay-intro").onclick = playIntro;
    byId("toggle-skill-layering").onclick = function() {
      state.skillSoundLayering = !state.skillSoundLayering;
      this.textContent = state.skillSoundLayering ? "叠加试听" : "原混音";
      this.setAttribute("aria-pressed", String(state.skillSoundLayering));
    };
    byId("toggle-audio").onclick = function() {
      state.audioTouched = true;
      setSound(!state.sound);
      this.textContent = state.sound ? "已开启" : "已关闭";
      this.setAttribute("aria-pressed", String(state.sound));
    };
    byId("toggle-motion").onclick = function() {
      state.reduced = !state.reduced;
      app.classList.toggle("reduced", state.reduced);
      this.textContent = state.reduced ? "已关闭" : "已开启";
      this.setAttribute("aria-pressed", String(!state.reduced));
    };
  }
  function archive() {
    collection.open();
  }
  function codex() {
    openModal(
      "维度之册",
      "THE BOOK OF DIMENSIONS",
      '<h3>五场梦境</h3><button class="crystal" id="chapter-0">Ⅰ · 银蓝灯塔</button><button class="crystal" id="chapter-1">Ⅱ · 噩梦 · 逐光之隙</button><button class="crystal" id="chapter-2">Ⅲ · 碎梦 · 无重之海</button><button class="crystal" id="chapter-3">Ⅳ · 清醒梦 · 梦由我生</button><button class="crystal" id="chapter-4">Ⅴ · 终梦 · 万梦归处</button><button class="crystal" id="blade-trial">归梦刃 · 直接试演</button><h3>2.5D · 布置梦境</h3><p>上下左右探索，拖动悬浮平台和石块。拱门背后藏着记忆。选中物件后，也可用方向键移动，按「放下物件」结束。</p><h3>2D · 折叠距离</h3><p>侧视折叠前后距离，原本错开的平台可以连成道路。断口仍会阻止行走。走到另一座岛，唤醒灯源。</p><h3>1D · 光的顺序</h3><p>高度也被折叠，只剩左右顺序。把光送进灯塔；石块的影子也会落在光路上。回到空间，把它移到灯源后方。</p><h3>✧ 连续的梦</h3><p>三个维度共享同一片风景和物件位置。在岛上切换维度，观察同一件事物如何改变。</p>'
    );
    for (let i = 0; i < 5; i++) byId("chapter-" + i).onclick = () => {
      state.chapter = i;
      closeModal();
      startChapter();
    };
    byId("blade-trial").onclick = () => {
      state.chapter = 4;
      state.bladeTrial = true;
      closeModal();
      startChapter();
    };
  }
  function goHome() {
    endless.clear();
    bossCoach.reset();
    state.endingAutoReturn = null;
    ritual.reset();
    story.cancel();
    state.entryGlow = 0;
    state.walking = false;
    state.moveDirection = 0;
    state.moveTarget = null;
    direction.x = direction.z = 0;
    keys.clear();
    byId("intro").hidden = true;
    sweep();
    showScreen("menu");
  }
  byId("start").onclick = () => routeChoice.show();
  byId("skip").onclick = endIntro;
  byId("home").onclick = goHome;
  byId("ending-home").onclick = goHome;
  byId("sound").onclick = () => {
    state.audioTouched = true;
    setSound(!state.sound);
    soundBank.play("ui_confirm", 0.26);
  };
  byId("settings").onclick = settings;
  byId("menu-settings").onclick = settings;
  byId("archive").onclick = archive;
  byId("codex").onclick = codex;
  byId("close-modal").onclick = closeModal;
  byId("modal").onclick = (event) => {
    if (event.target === byId("modal") && !modalLocked) closeModal();
  };
  byId("memory").onclick = () => level.collect();
  byId("restart").onclick = () => {
    if (state.endlessRun) {
      endless.start(state.endlessRun.kind);
      return;
    }
    if (state.chapter === 0) state.tutorialSeen = false;
    startChapter();
  };
  byId("replay").onclick = goHome;
  byId("endless").onclick = () => {
    soundBank.play("menu_codex", 0.25);
    endless.menu();
  };
  byId("next-chapter").onclick = () => {
    state.chapter = Math.min(4, state.chapter + 1);
    startChapter();
  };
  byId("hint").onclick = () => level.hint();
  function showHint() {
    level.hint();
    const text = byId("toast").textContent;
    byId("toast").classList.remove("visible");
    toastUntil = 0;
    openModal("下一步怎么做？", "DREAM GUIDE", "<p>" + byId("goal-title").textContent + "</p><p>" + text + '</p><button id="resume-hint" class="crystal primary">明白了 · 回到梦境</button>');
    byId("resume-hint").onclick = closeModal;
    if (state.chapter === 0) {
      byId("modal-body").insertAdjacentHTML("beforeend", '<button id="replay-guide" class="crystal">重新查看逐步指引</button>');
      byId("replay-guide").onclick = () => {
        closeModal();
        onboarding.start(true);
      };
    }
  }
  byId("hint-quick").onclick = showHint;
  byId("touch-action").onclick = () => level.action();
  byId("qte-action").onclick = () => level.action();
  byId("toggle-guides").onclick = () => setGuides(!state.guidesOpen);
  byId("scene-interact").onclick = () => level.action();
  function cycleDimension() {
    if (state.chapter === 3) level.changeDimension("lucid");
    else if (state.chapter > 0) level.command("KeyQ");
    else {
      const a = state.level;
      level.changeDimension(a.dimension === "space" ? "plane" : a.dimension === "line" ? "space" : a.lamp ? "line" : "space");
    }
  }
  byId("dimension-toggle").onclick = cycleDimension;
  byId("jump").onclick = () => level.command("Space");
  byId("cross").onclick = () => level.action();
  ["space", "plane", "line"].forEach((name) => {
    const button = byId("dimension-" + name);
    let contact = null, lastTouch = -1e3;
    button.addEventListener("pointerdown", (event) => {
      contact = event.pointerType === "touch" ? { id: event.pointerId, x: event.clientX, y: event.clientY } : null;
    });
    button.addEventListener("pointercancel", () => {
      contact = null;
    });
    button.addEventListener("pointerup", (event) => {
      if (!contact || event.pointerId !== contact.id) return;
      const tap = Math.hypot(event.clientX - contact.x, event.clientY - contact.y) < 12;
      contact = null;
      if (tap) {
        event.preventDefault();
        lastTouch = performance.now();
        level.changeDimension(name);
      }
    });
    button.onclick = (event) => {
      if (event.detail && performance.now() - lastTouch < 500) return;
      level.changeDimension(name);
    };
  });
  [["move-left", -1, 0], ["move-right", 1, 0], ["move-up", 0, -1], ["move-down", 0, 1]].forEach(([id, x, z]) => {
    byId(id).addEventListener("pointerdown", (event) => {
      if (event.pointerType === "touch") level.command("TouchAssist");
      byId(id).setPointerCapture(event.pointerId);
      direction.x = x;
      direction.z = z;
    });
    ["pointerup", "pointercancel", "lostpointercapture"].forEach((name) => byId(id).addEventListener(name, () => {
      direction.x = direction.z = 0;
    }));
  });
  canvas.addEventListener("pointerdown", (event) => level.groundClick(event));
  app.addEventListener("pointermove", (event) => {
    const box = app.getBoundingClientRect();
    state.pointer.x = (event.clientX - box.x) / box.width - 0.5;
    state.pointer.y = (event.clientY - box.y) / box.height - 0.5;
    state.pointerWorld = event.target === canvas;
    state.lookPointer = __spreadValues({}, state.pointer);
    if (state.pointerWorld) state.worldPointer = __spreadValues({}, state.pointer);
  });
  function useNormalInputForAudio(event) {
    var _a, _b;
    if (!event.isTrusted || !state.sound || ((_b = (_a = event.target).closest) == null ? void 0 : _b.call(_a, "#sound,#toggle-audio"))) return;
    soundBank.resume(true);
    if (loading.ready("boot")) score.resume();
  }
  app.addEventListener("click", useNormalInputForAudio, true);
  app.addEventListener("touchend", useNormalInputForAudio, true);
  app.addEventListener("pointerdown", (event) => {
    const box = app.getBoundingClientRect();
    state.pointer.x = (event.clientX - box.x) / box.width - 0.5;
    state.pointer.y = (event.clientY - box.y) / box.height - 0.5;
    state.pointerWorld = event.target === canvas;
    state.lookPointer = __spreadValues({}, state.pointer);
    if (state.pointerWorld) state.worldPointer = __spreadValues({}, state.pointer);
    if (event.pointerType === "touch") {
      state.touchInput = true;
      byId("game").classList.add("touch-controls");
    }
    const button = event.target.closest("button");
    if (state.mode === "game" && button && !button.disabled && !state.reduced && typeof button.animate === "function") button.animate([{ filter: "brightness(1.25)" }, { filter: "brightness(1)" }], { duration: 180, easing: "ease-out" });
  });
  app.addEventListener("pointerleave", () => {
    state.pointer.x = 0;
    state.pointer.y = 0;
  });
  const moveKeys = { KeyA: "a", KeyD: "d", KeyW: "w", KeyS: "s", ArrowLeft: "ArrowLeft", ArrowRight: "ArrowRight", ArrowUp: "ArrowUp", ArrowDown: "ArrowDown" };
  document.addEventListener("keydown", (event) => {
    var _a;
    const space = event.code === "Space" || event.key === " " || event.key === "Spacebar";
    if (!space || event.isComposing || event.ctrlKey || event.metaKey || event.altKey || state.mode !== "game" || state.chapter !== 4 || !byId("modal").hidden || state.guidesOpen || loading.active || story.active || ((_a = state.level) == null ? void 0 : _a.stage) !== 2 || !["chase-ready", "chase"].includes(state.level.phase)) return;
    event.preventDefault();
    event.stopPropagation();
    if (!event.repeat) {
      useNormalInputForAudio(event);
      level.command("Space");
    }
  }, true);
  document.addEventListener("keydown", (event) => {
    if (!event.repeat && !event.ctrlKey && !event.metaKey && !event.altKey && !["Tab", "Escape", "ControlLeft", "ControlRight", "ShiftLeft", "ShiftRight", "MetaLeft", "MetaRight", "AltLeft", "AltRight"].includes(event.code)) useNormalInputForAudio(event);
    if (story.active) {
      if (event.code === "Escape") {
        event.preventDefault();
        story.finish();
      }
      return;
    }
    if (state.mode === "game" && byId("modal").hidden && playHUD.paused) {
      if (event.code === "Escape") {
        event.preventDefault();
        if (state.guidesOpen) setGuides(false);
        else playHUD.closePicker();
      }
      return;
    }
    if (state.chapter >= 3 && state.mode === "game" && byId("modal").hidden && ["Digit1", "Digit2", "Digit3", "Digit4", "Digit5", "KeyR"].includes(event.code)) {
      event.preventDefault();
      if (!event.repeat) level.command(event.code);
      return;
    }
    if (state.chapter === 0 && state.mode === "game" && byId("modal").hidden && ["KeyE", "Space"].includes(event.code)) {
      event.preventDefault();
      if (!event.repeat) level.action();
      return;
    }
    if (state.chapter === 0 && state.mode === "game" && byId("modal").hidden && event.code === "KeyQ") {
      event.preventDefault();
      if (!event.repeat) cycleDimension();
      return;
    }
    if (state.mode === "game" && byId("modal").hidden && (event.code === "KeyH" || event.code === "Escape" && state.guidesOpen)) {
      event.preventDefault();
      setGuides(!state.guidesOpen);
      return;
    }
    if (state.chapter > 0 && state.mode === "game" && byId("modal").hidden && ["Space", "KeyE", "KeyQ", "Enter"].includes(event.code)) {
      event.preventDefault();
      if (!event.repeat) level.command(event.code);
      return;
    }
    const moveKey = moveKeys[event.code];
    if (moveKey && byId("modal").hidden && !event.target.matches("input")) {
      keys.add(moveKey);
      event.preventDefault();
    }
    if (byId("modal").hidden) return;
    if (event.key === "Escape" && !modalLocked) closeModal();
    if (event.key === "Tab") {
      const controls = Array.from(byId("modal").querySelectorAll("button:not([hidden]),input")).filter((item) => !item.disabled);
      const current = controls.indexOf(document.activeElement);
      const next = event.shiftKey ? current - 1 : current + 1;
      if (next < 0 || next >= controls.length) {
        event.preventDefault();
        controls[next < 0 ? controls.length - 1 : 0].focus({ preventScroll: true });
      }
    }
  });
  document.addEventListener("keyup", (event) => keys.delete(moveKeys[event.code]));
  window.addEventListener("blur", () => {
    keys.clear();
    state.moveDirection = 0;
    direction.x = direction.z = 0;
  });
  document.addEventListener("visibilitychange", () => {
    lastFrame = performance.now();
    keys.clear();
    direction.x = direction.z = 0;
    state.moveDirection = 0;
    if (document.hidden) score.stop();
    else if (state.sound) {
      soundBank.resume();
      score.resume();
    }
  });
  function draw(force = false) {
    if (loading.active && !force) return;
    renderer.draw(state);
    ritual.draw();
    story.draw();
  }
  function update(dt) {
    var _a, _b, _c, _d, _e;
    if (loading.active || !Number.isFinite(dt) || dt <= 0) return;
    bossCoach.update();
    state.time += dt;
    if (state.mode === "ending" && state.endingAutoReturn && state.time >= state.endingAutoReturn && byId("modal").hidden) {
      goHome();
      return;
    }
    menuPolish.update(dt);
    menuMotion.update(dt);
    soundBank.tick(dt);
    score.update(dt);
    ritual.update(dt);
    if (story.active) {
      footsteps.reset();
      state.storyTime = story.describe().time;
      if (byId("modal").hidden) {
        const scene = story.describe();
        if (["beacon", "ambush", "wind"].includes(scene.kind) && scene.handoff) level.update(dt, keys, direction);
        story.update(dt);
      }
      return;
    }
    state.entryGlow = Math.max(0, state.entryGlow - dt);
    if (toastUntil && state.time >= toastUntil) {
      byId("toast").classList.remove("visible");
      toastUntil = 0;
    }
    if (state.mode === "intro" && byId("modal").hidden) {
      state.introTime += dt * 1.4;
      const t = state.introTime;
      const captions = t < 2.9 ? ["空间 / 2.5D", "梦，散落成无数风景。", "浮岛 · 断层 · 倒影"] : t < 5.4 ? ["平面 / 2D", "同一片风景，换一个角度。", "碎片之间，仍有回声"] : t < 7 ? ["光线 / 1D", "风，把梦折成一线。", "光与记忆，仍在流动"] : ["重构 / 2D", "而你，让梦重新展开。", "DREAM RESTORER"];
      byId("intro-dimension").textContent = captions[0];
      byId("intro-label").textContent = captions[1];
      byId("intro-axis").textContent = captions[2];
      if (t >= 11.2 || state.reduced && t >= 1.2) endIntro();
    }
    if (state.fractureTime >= 0) {
      state.fractureTime += dt;
      if (state.fractureTime >= (state.reduced ? 0.12 : 0.32) && !state.fractureSwitched) {
        state.fractureSwitched = true;
        startChapter();
      }
      if (state.fractureTime >= (state.reduced ? 0.32 : 2.6)) {
        state.fractureTime = -1;
        byId("shatter").hidden = true;
        byId("start").disabled = false;
        byId("start").classList.remove("cracking");
      }
    }
    state.particles.forEach((particle) => {
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.life -= dt;
    });
    state.particles = state.particles.filter((particle) => particle.life > 0);
    state.moving = false;
    if (state.mode === "game" && (state.chapter === 4 && ((_a = state.level) == null ? void 0 : _a.phase) === "arming" || state.chapter === 3 && ((_b = state.level) == null ? void 0 : _b.phase) === "unlocking") && typeof score.ready === "function" && !score.ready()) {
      footsteps.reset();
      return;
    }
    if (state.mode === "game" && playHUD.paused) {
      footsteps.reset();
      return;
    }
    level.update(dt, keys, direction);
    endless.update(dt);
    onboarding.update();
    footsteps.update(dt, state.level, byId("modal").hidden && state.fractureTime < 0);
    if (state.mode === "game") {
      const a = state.level, name = { space: "2.5D 空间", plane: "2D 侧视", line: "1D 光轨", flight: "碎梦 · 飞翔", lucid: "2.5D 清醒梦", "boss-space": "2.5D 对峙", "boss-line": "1D 追逐", "boss-plane": "2D 镜刃" }[a.dimension], button = byId("dimension-toggle");
      const label = button.querySelector("span");
      if (label.textContent !== name) {
        label.textContent = name;
        button.setAttribute("aria-label", "当前" + name + "，点击切换维度");
      }
      button.querySelector("small").textContent = state.chapter === 4 ? "一路的梦，都是答案" : state.chapter === 3 ? "梦由我生" : state.chapter === 2 ? "自由飞行" : state.chapter === 1 ? "2D ⇄ 1D · 封锁2.5D" : "⇄ 折梦";
      const actionLabel = ((_c = state.endlessRun) == null ? void 0 : _c.kind) === "flight" ? a.cooldown > 0 ? "风助 " + Math.ceil(a.cooldown) + "s" : "风助" : state.chapter === 2 ? a.solved ? "收好" : a.phase === "assembling" ? "汇拢" : a.fragments.every((f) => f.collected) ? "聚梦" : "掠风" : state.chapter === 1 ? a.phase === "pursuit" ? "跳跃" : "羽化" : a.solved ? a.rebuild < 2.6 ? "重构" : "选择" : a.selected ? "放下" : a.dimension === "line" ? "送光" : a.dimension === "plane" && !a.lamp ? "行走" : "互动";
      const actionText = byId("touch-action").querySelector("small");
      if (actionText.textContent !== actionLabel) actionText.textContent = actionLabel;
      byId("touch-action").style.setProperty("--wind-ready", ((_d = state.endlessRun) == null ? void 0 : _d.kind) === "flight" ? String(1 - a.cooldown / (a.windCooldown || 3.6)) : "1");
      byId("game").classList.toggle("wind-mode", ((_e = state.endlessRun) == null ? void 0 : _e.kind) === "flight");
      byId("touch-action").classList.toggle("wind-assisted", !!a.windAssist);
      byId("touch-action").disabled = state.chapter === 1 ? a.phase !== "pursuit" : state.chapter === 2 ? a.phase === "assembling" : a.solved && a.rebuild < 2.6;
      if (state.chapter === 0) {
        byId("game").classList.toggle("dimension-action", !a.solved && (a.dimension === "space" && !a.selected || a.dimension === "plane" && a.lamp));
        const goal = a.solved ? [a.rebuild < 2.6 ? "灯塔正在重新生长" : "选择你想留下的愿望", "重构完成后，选择会自动出现"] : a.blocked ? ["把石影移出光路", "维度键回空间 · 把石块拖到灯源左侧"] : a.lamp ? ["把光送到灯塔", "维度键进入1D · 点送出光"] : a.dimension === "space" ? ["接起两座浮岛", "拖动悬浮平台接住两端 · 维度键看侧面"] : ["走向右侧灯源", "路接通后向右走 · 没接上就回空间调整"];
        if (byId("goal-title").textContent !== goal[0]) byId("goal-title").textContent = goal[0];
        if (byId("goal-detail").textContent !== goal[1]) byId("goal-detail").textContent = goal[1];
      }
    }
    playHUD.update();
    if (state.mode === "game") updateRelicNotice(dt);
  }
  window.render_game_to_text = function() {
    const snapshot = level.describe();
    return JSON.stringify({
      mode: state.mode,
      coordinates: state.chapter === 2 && state.mode === "game" ? "viewport 480x854, origin top-left; flight world x right, y down; no ground or gravity" : "viewport 480x854, origin top-left; world x right, z depth, h up",
      aligned: state.aligned,
      fragment: state.fragment,
      player: snapshot ? snapshot.player : null,
      walking: state.walking,
      ending: state.ending,
      choices: state.choices,
      dreamTrace: state.dreamTrace,
      tutorial: onboarding.describe(),
      bossCoach: bossCoach.describe(),
      endless: endless.describe(),
      modal: byId("modal").hidden ? null : byId("modal-title").textContent,
      intro: !byId("intro").hidden,
      introTime: state.introTime,
      introPhase: byId("intro-dimension").textContent,
      introActors: 0,
      introCamera: renderer.introPose(state.introTime),
      menuAssembly: assembly.count,
      camera: state.camera,
      fracture: state.fractureTime,
      lighting: renderer.getLighting(state),
      build: "V102",
      menuMotion: menuMotion.describe(),
      endingAutoReturn: state.endingAutoReturn,
      loading: loading.describe(),
      performance: __spreadProps(__spreadValues({}, renderer.performance()), { ui: ui.describe() }),
      collection: collection.describe(),
      skillGesture: state.skillGestureLesson || null,
      playHUD: playHUD.describe(),
      ritual: ritual.describe(),
      story: story.describe(),
      storyHistory: state.storyHistory || [],
      dreamGifts: state.dreamGifts || {},
      score: score.describe(),
      sound: state.sound,
      audioOutput: audioOutput.describe(),
      audioFX: soundBank.describe(),
      footsteps: footsteps.describe(),
      reduced: state.reduced,
      guidesOpen: state.guidesOpen,
      lastHandoff: state.lastHandoff,
      entryGlow: state.entryGlow,
      sky: state.sky,
      level: snapshot
    });
  };
  window.advanceTime = function(ms) {
    const steps = Math.max(1, Math.ceil(ms / (1e3 / 60)));
    for (let i = 0; i < steps; i++) update(ms / steps / 1e3);
    draw();
    ui.draw(state, renderer.getLighting(state), true);
    if (state.mode === "intro") assembly.update(state.introTime, state.reduced);
    if (state.fractureTime >= 0) renderer.drawFracture(state.fractureTime, state.reduced);
  };
  function frame(now) {
    const dt = Math.min(Math.max(0, (now - lastFrame) / 1e3), 0.05);
    lastFrame = Number.isFinite(now) ? now : performance.now();
    if (!document.hidden) update(dt);
    draw();
    ui.draw(state, renderer.getLighting(state), false);
    if (state.mode === "intro") assembly.update(state.introTime, state.reduced);
    if (state.fractureTime >= 0) renderer.drawFracture(state.fractureTime, state.reduced);
    requestAnimationFrame(frame);
  }
  level = window.createDimensionLevel({ state, app, canvas, renderer, toast, sfx: soundBank.play, recordDecision, endlessOffer: (cb) => endless.offer(cb), endlessEnd: (reason) => endless.finish(reason), memory: collectMemory, complete: arrive, cinematic(kind, cb) {
    keys.clear();
    direction.x = direction.z = 0;
    renderer.draw(state);
    story.start(kind, cb);
  }, nextChapter(origin) {
    if (!state.archive.some((x) => x.type === "nightmare")) state.archive.push({ chapter: 1, type: "nightmare", title: "噩梦，同样是梦的一种", text: "追逐的黑暗被梦隙光束轰散，碎片又化作托起你的羽光。" });
    const feather = collection.award(1, "gift", null, state.collectionSession + ":" + ++state.collectionEvent);
    queueRelicNotice(feather, 2, "梦翼赠礼");
    state.dreamGifts = __spreadProps(__spreadValues({}, state.dreamGifts || {}), { wings: true });
    recordDecision({ kind: "gift", chapter: 1, gift: "wings" });
    recordDecision({ kind: "nightmare", chapter: 1, choice: "embrace" });
    state.captureWindBackground = true;
    renderer.draw(state);
    state.captureWindBackground = false;
    story.start("wind", () => {
      state.chapter = 2;
      startChapter();
      state.entryGlow = 0;
      state.lastHandoff = "nightmare_to_flight";
    }, origin);
  } });
  renderer.attachLevel(level);
  loading.enter("boot", () => {
    soundBank.warm(["menu_shatter", "menu_hover", "menu_start", "menu_archive", "menu_codex", "menu_settings", "collection_page", "collection_unlock", "intro_fold", "intro_thread", "intro_form"]);
    setSound(true);
    playIntro();
    if (new URLSearchParams(location.search).get("trial") === "blade") {
      endIntro();
      state.chapter = 4;
      state.bladeTrial = true;
      startChapter();
    }
    if (new URLSearchParams(location.search).get("trial") === "lucid") {
      endIntro();
      state.chapter = 3;
      startChapter();
    }
    if (new URLSearchParams(location.search).get("trial") === "pursuit") {
      endIntro();
      state.chapter = 4;
      state.pursuitTrial = true;
      startChapter();
    }
    if (new URLSearchParams(location.search).get("trial") === "finale") {
      endIntro();
      state.chapter = 4;
      startChapter();
    }
  });
  requestAnimationFrame(frame);
})();
