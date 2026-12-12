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
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n)), ease = (n) => {
    n = clamp(n, 0, 1);
    return n * n * (3 - 2 * n);
  };
  window.createLucidDream = function(kit) {
    const { state, app, canvas, toast, sfx = () => {
    } } = kit, { ctx, images, polygon, star } = kit.renderer.levelKit, el = (id) => app.querySelector("#" + id);
    const types = ["charger", "shooter", "parrier"], names = { charger: "碎晶鹿", shooter: "帷灯", parrier: "镜甲守卫" }, cooldown = { shield: 5, terrain: 2.4, mirror: 4, pulse: 7, volley: 5.6 };
    const B = window.DREAM_EFFECT_BEATS;
    let d, seq = 0, choiceDone = null;
    const spellNames = { shield: "环盾", terrain: "星陨柱", mirror: "降维镜", pulse: "回梦", volley: "镜雨" }, waveCounts = [4, 5, 6, 7, 8, 9];
    const project = (x, z, h = 0) => ({ x: 240 + x * 0.8 + z * 0.12, y: 440 + z * 0.42 - h * 0.9 });
    const vfx = window.createLucidVFX(ctx, images, state, project, polygon, star);
    const interfaceView = window.createLucidInterface(app, state, previewUpgrade, () => upgrade(d.upgradeSelection), cast);
    const learning = window.createLucidLearning({ app, state, ctx, getData: () => d, metadata: interfaceView.metadata, onSkip: () => {
      if (d.lesson) {
        d.lesson.done = true;
        d.invulnerable = Math.max(d.invulnerable, 1.8);
        sync();
      }
    } });
    const frenzy = window.createEndlessLucid({ state, getData: () => d, ctx, project, polygon, star, active, damage, particles, punch, sfx });
    const dist = (a, b = { x: 0, z: 0 }) => Math.hypot(a.x - b.x, a.z - b.z);
    const relics = window.createDreamRelicEffects({ state, getData: () => d, ctx, project, polygon, star, sfx, targets: active, damage, clear: () => {
      d.bullets = [];
    } });
    const actionFX = window.createDreamActionFeedback({ ctx, state, project });
    const presentation = window.createDreamCombatPresentation({ ctx, state, project, app });
    const rhythm = window.createEndlessRhythm({ mode: "lucid", state, getData: () => d, ctx, project, polygon, star, sfx, active, damage });
    function reset() {
      var _a;
      d = { chapter: 3, dimension: "lucid", player: { x: 0, z: 0, h: 175, grounded: true }, aim: { x: 125, z: -70, assigned: false }, look: { x: 0, y: -1 }, phase: "awakening", age: 0, wave: 0, hp: 100, shield: 0, invulnerable: 0, castPose: 0, castKind: null, castTarget: null, cooldowns: { shield: 0, terrain: 0, mirror: 0, pulse: 0, volley: 0 }, enemies: [], bullets: [], mirrors: [], crystals: [], wakes: [], effects: [], particles: [], tiles: Array.from({ length: 10 }, (_, id) => ({ id, angle: id * Math.PI / 5, radius: 130 + id % 3 * 22, broken: 0 })), solved: false, rebuild: 0, choice: null, feedback: null, stats: { casts: { shield: 0, terrain: 0, mirror: 0, pulse: 0, volley: 0 }, blocked: 0, parries: 0, crushed: 0, terrainHits: 0, kills: 0, shots: 0, damageTaken: 0, restores: 0, pressureSnaps: 0, volleyShots: 0, volleyHits: 0, wakeCount: 0 }, gap: 0, visualTime: 0, trauma: 0, hitStop: 0, totalWaves: 6, autoAim: true, targetId: null, upgrades: { shield: 0, terrain: 0, mirror: 0, pulse: 0, volley: 0 }, upgradeHistory: [], upgradeFor: 1, prepareTime: 0, castDuration: 0.85, castQueue: [], audioTimeline: [], upgradeSelection: "terrain", unlocked: [], unlocking: null, lesson: null, unlockHistory: [] };
      d.endless = ((_a = state.endlessRun) == null ? void 0 : _a.kind) === "lucid";
      if (d.endless) {
        d.unlocked = Object.keys(spellNames);
        for (const k of d.unlocked) d.upgrades[k] = 1;
        d.totalWaves = Infinity;
      }
      frenzy.reset();
      rhythm.reset();
      relics.reset();
      actionFX.reset();
      presentation.reset();
      seq = 0;
      choiceDone = null;
      el("spell-terrain").querySelector("strong").textContent = "星陨柱";
      state.level = d;
      state.camera = 0;
      el("chapter-title").textContent = "清醒梦 · 梦由我生";
      el("chapter-kicker").textContent = "CHAPTER IV · THE LUCID SANCTUM";
      sync();
      return d;
    }
    function free() {
      return state.mode === "game" && el("modal").hidden && state.fractureTime < 0;
    }
    function soundAt(name, volume, effect, beat, age = 0) {
      sfx(name, volume);
      d.audioTimeline.push({ name, effect, beat, age, time: state.time });
      d.audioTimeline = d.audioTimeline.slice(-45);
    }
    function say(text, kind = "light") {
      d.feedback = { text, kind, time: 0 };
    }
    function punch(amount, stop = 0) {
      if (state.reduced) return;
      d.trauma = Math.min(0.8, d.trauma + amount);
      d.hitStop = Math.max(d.hitStop, stop);
    }
    function particles(x, z, h, color = "#d9c4ed", n = 12) {
      for (let i = 0; i < n; i++) {
        const a = i * 2.4, palette = [color, "#a8d8f2", "#dfabd5", "#c1acf0", "#f1d1a3", "#9bd9d7"];
        d.particles.push({ x, z, h, vx: Math.cos(a) * (25 + i % 4 * 14), vz: Math.sin(a) * (20 + i % 3 * 12), vh: 30 + i % 5 * 13, life: 1.1, max: 1.1, color: palette[i % palette.length] });
      }
    }
    function tuning(kind) {
      const l = d.upgrades[kind];
      return { level: l, cd: Math.max(d.endless ? 0.65 : 1.2, (d.endless ? 0.8 : 1) * cooldown[kind] - l * { shield: 0.4, terrain: 0.2, mirror: 0.35, pulse: 0.65, volley: 0.45 }[kind]), duration: 3.7 + l * 0.7, damage: kind === "terrain" ? 3 + l : kind === "pulse" ? 1 + Math.floor(l / 2) : 1 + Math.floor(l / 2), radius: kind === "terrain" ? 65 + l * 12 + (d.endless ? 24 : 0) : 270, targets: (d.endless ? 3 : 1) + Math.max(0, l - 1), heal: 12 + l * 4, shards: 5 + l * 2 };
    }
    function upgradeText(k) {
      const a = tuning(k), l = d.upgrades[k] + 1;
      if (k === "volley") return "晶片 " + (a.shards + 2) + "枚 · 冷却 " + Math.max(1.2, a.cd - 0.45).toFixed(1) + "秒";
      if (k === "shield") return "持续 " + (a.duration + 0.7).toFixed(1) + "秒 · 冷却 " + Math.max(1.2, a.cd - 0.4).toFixed(1) + "秒";
      if (k === "terrain") return "伤害 " + (a.damage + 1) + " · 冲击范围 " + (a.radius + 12);
      if (k === "mirror") return "同时压维 " + (1 + Math.max(0, l - 1)) + "个 · 冷却 " + Math.max(1.2, a.cd - 0.35).toFixed(1) + "秒";
      return "恢复 " + (a.heal + 4) + "梦心 · 冷却 " + Math.max(1.2, a.cd - 0.65).toFixed(1) + "秒";
    }
    function offerUpgrade() {
      if (d.endless) {
        if (!d.wave) {
          spawnWave();
          return;
        }
        d.phase = "endless-rest";
        state.endlessRun.round = d.wave + 1;
        kit.endlessOffer(() => spawnWave());
        return;
      }
      d.castQueue = [];
      d.phase = "upgrade";
      d.age = 0;
      sfx("lucid_wave_rest", 0.25);
      d.upgradeFor = d.wave + 1;
      d.enemies = [];
      d.bullets = [];
      d.mirrors = [];
      d.effects = [];
      d.crystals = [];
      d.wakes = [];
      d.gap = 0;
      if (d.upgrades[d.upgradeSelection] >= 3) d.upgradeSelection = Object.keys(spellNames).find((k) => d.upgrades[k] < 3);
      const next = learning.order[d.wave];
      if (next && !d.unlocked.includes(next)) {
        d.phase = "unlocking";
        d.unlocking = { kind: next, age: 0, sounded: false };
        say("新的梦力正在与你相遇");
      } else say("五种梦力已齐 · 最后一波前再强化一次");
      sync();
    }
    function completeUnlock() {
      var _a;
      const u = d.unlocking;
      if (!u) return;
      const kind = u.kind;
      d.unlocked.push(kind);
      d.upgrades[kind] = 1;
      const record = { beforeWave: d.upgradeFor, kind, level: 1, unlock: true };
      d.upgradeHistory.push(record);
      d.unlockHistory.push({ wave: d.upgradeFor, kind });
      (_a = kit.recordDecision) == null ? void 0 : _a.call(kit, { kind: "unlock", skill: kind, level: 1, chapter: 3, wave: d.upgradeFor });
      d.unlocking = null;
      d.lesson = { kind, used: false, done: false, age: 0, usedTime: 0 };
      spawnWave();
      d.invulnerable = 3;
      say("点击高亮符印，试试" + spellNames[kind]);
    }
    function upgrade(kind) {
      if (!free() || d.phase !== "upgrade" || !d.unlocked.includes(kind) || d.upgrades[kind] >= 3) return;
      d.upgrades[kind]++;
      d.upgradeHistory.push({ beforeWave: d.upgradeFor, kind, level: d.upgrades[kind] });
      if (kit.recordDecision) kit.recordDecision({ kind: "upgrade", skill: kind, level: d.upgrades[kind], chapter: 3, wave: d.upgradeFor });
      d.phase = "preparing";
      d.prepareTime = 0;
      d.castKind = kind;
      d.castDuration = d.castPose = 0.85;
      d.castTarget = { x: 100, z: -60 };
      particles(0, 0, 35, "#ebc9e6", 24);
      sfx("upgrade_attune", 0.4);
      say(spellNames[kind] + " · 强化至 " + d.upgrades[kind] + "级");
      sync();
    }
    function previewUpgrade(kind) {
      if (!free() || d.phase !== "upgrade" || !d.unlocked.includes(kind)) return;
      d.upgradeSelection = kind;
      sync();
    }
    function spawnWave() {
      var _a;
      d.wave++;
      rhythm.waveStart();
      d.castQueue = [];
      d.phase = "battle";
      d.crystals = [];
      d.wakes = [];
      d.age = 0;
      d.gap = 0;
      d.cooldowns = { shield: 0, terrain: 0, mirror: 0, pulse: 0, volley: 0 };
      const n = d.endless ? Math.min(((_a = window.DREAM_PERF) == null ? void 0 : _a.mobile) ? 32 : 42, 14 + d.wave * 4) : waveCounts[d.wave - 1], pool = d.wave === 1 ? ["charger", "shooter", "charger", "shooter"] : d.wave === 2 ? ["shooter", "charger", "shooter", "charger", "charger"] : ["parrier", "charger", "shooter"];
      for (let i = 0; i < n; i++) {
        const angle = i * Math.PI * 2 / n + d.wave * 0.63, type = pool[i % pool.length];
        d.enemies.push({ id: seq++, type, x: Math.cos(angle) * 220, z: Math.sin(angle) * 175, h: 0, hp: type === "parrier" ? 4 : type === "charger" ? 3 : 2, age: -i * (d.endless ? 0.075 : d.wave <= 2 ? 1.25 : 0.6), phase: "spawn", timer: 0, flash: 0, stun: 0, wakeDistance: 0, crush: 0, dead: false, crushing: false, cycle: -1, hitCooldown: 0, guard: false, attackDir: null });
      }
      if (d.endless) for (const e of d.enemies) e.hp += Math.floor(d.wave / 5);
      d.hp = Math.min(100, d.hp + (d.endless ? 5 + (state.endlessRun.powers.heal || 0) * 5 : 15));
      say("第" + d.wave + "波 · " + n + "个梦影 · 招式自动瞄准");
    }
    function active() {
      return d.enemies.filter((e) => !e.dead && !e.crushing && e.age >= 0);
    }
    function target(kind = "terrain") {
      const all = active();
      return all.sort((a, b) => score(b) - score(a))[0];
      function score(e) {
        const danger = 280 - dist(e) + (e.phase === "dash" ? 80 : 0);
        return danger + (kind === "volley" ? (e.guard ? -170 : 35) + (4 - e.hp) * 20 : 0) + (kind === "mirror" && e.type === "parrier" ? 150 : 0) + (kind === "terrain" ? all.filter((o) => dist(e, o) < tuning("terrain").radius).length * 90 - (e.guard ? 140 : 0) : 0);
      }
    }
    function hurtPlayer(amount) {
      if (d.invulnerable > 0) return;
      if (relics.shieldHit()) return;
      relics.onHurt();
      presentation.emit("hurt", d.player);
      sfx("lucid_hurt", 0.48);
      punch(0.22, 0.035);
      d.hp -= amount;
      d.stats.damageTaken += amount;
      d.invulnerable = 0.65;
      d.effects.push({ kind: "hurt", x: 0, z: 0, time: 0 });
      say("梦心受击 · 开盾或打断预备动作", "hurt");
      if (d.hp <= 0 && relics.preventDeath()) return;
      if (d.hp <= 0) {
        d.hp = 0;
        if (d.endless) {
          d.phase = "endless-over";
          kit.endlessEnd("梦心散去");
          return;
        }
        d.phase = "recover";
        d.age = 0;
        say("清醒没有消失 · 这一波重新开始", "hurt");
      }
    }
    function deathSound(e) {
      if (e.deathSounded) return;
      e.deathSounded = true;
      soundAt("enemy_" + e.type + "_death", e.crushing ? 0.25 : 0.36, "enemy-" + e.type, "death", e.crush || 0);
    }
    function kill(e) {
      if (e.dead) return;
      e.dead = true;
      e.deathAge = 0;
      d.stats.kills++;
      if (e.crushing) frenzy.number(e, 0, "mirror", "湮灭");
      frenzy.onKill(e);
      if (d.endless && actionFX.emit("kill", e)) punch(0.18, 0.018);
      if (d.endless) relics.onKill(d.combo);
      particles(e.x, e.z, 35, "#ddc8ee", 15);
      deathSound(e);
    }
    function damage(e, n, kind) {
      if (e.dead || e.crushing || e.age < 0) return;
      if (e.guard && ["terrain", "volley"].includes(kind)) {
        d.stats.parries++;
        sfx("enemy_parry", 0.5);
        punch(0.13, 0.025);
        e.flash = 0.3;
        shoot(e, 1, true);
        d.effects.push({ kind: "parry", x: e.x, z: e.z, time: 0 });
        say("镜甲招架！用降维镜绕过防御", "block");
        return;
      }
      const amount = n * (d.endless ? 1 + (state.endlessRun.powers.force || 0) * 0.18 : 1);
      frenzy.number(e, Math.min(Math.max(0, e.hp), amount), kind);
      e.hp -= amount;
      actionFX.emit("hit", e);
      relics.onHit(e, kind);
      e.flash = 0.18;
      if (kind === "volley") soundAt("lucid_volley_hit", 0.44, "volley", "projectile-hit", 0);
      if (kind === "pulse") {
        e.stun = 1.7;
        e.guard = false;
      }
      if (kind === "terrain") {
        e.stun = 0.65;
        d.stats.terrainHits++;
      }
      particles(e.x, e.z, 38, "#e3c8e8", 6);
      if (e.hp <= 0) kill(e);
    }
    function shoot(e, n = 3, fast = false) {
      e.attackPulse = 0.48;
      sfx(fast ? "enemy_counter_shot" : "enemy_projectile", 0.34);
      const angle = Math.atan2(-e.z, -e.x);
      for (let i = 0; i < n; i++) {
        const a = angle + (i - (n - 1) / 2) * 0.16;
        d.bullets.push({ x: e.x, z: e.z, vx: Math.cos(a) * (fast ? 145 : 100), vz: Math.sin(a) * (fast ? 145 : 100), life: 5, friendly: false, source: e.id });
        d.stats.shots++;
      }
      d.effects.push({ kind: "shot", x: e.x, z: e.z, time: 0 });
    }
    function cast(kind) {
      var _a, _b, _c;
      if (!free() || d.choice || d.phase !== "battle") return;
      if (!d.unlocked.includes(kind)) {
        say("这份梦力将在第" + (learning.order.indexOf(kind) + 1) + "波苏醒");
        return;
      }
      if (d.cooldowns[kind] > 0) {
        say("招式正在回响 · " + d.cooldowns[kind].toFixed(1) + "秒");
        return;
      }
      if (d.castPose > 0.34) {
        if (!d.castQueue.includes(kind)) {
          d.castQueue.push(kind);
          say("接续施法 · " + spellNames[kind]);
          sync();
        }
        return;
      }
      if (d.lesson && !d.lesson.done && !d.lesson.used && kind === d.lesson.kind) {
        d.lesson.used = true;
        d.lesson.usedTime = 0;
        d.invulnerable = Math.max(d.invulnerable, 3);
      }
      const spec = tuning(kind), enemy = target(kind), point = enemy ? { x: enemy.x, z: enemy.z } : { x: 100, z: -70 };
      rhythm.noteCast(kind);
      soundAt("lucid_" + kind + "_cast", kind === "terrain" ? 0.52 : 0.48, kind, kind === "pulse" ? "wave-expands" : "formation");
      d.cooldowns[kind] = spec.cd;
      d.stats.casts[kind]++;
      d.castDuration = d.castPose = 0.85;
      d.castKind = kind;
      actionFX.emit(kind, d.player);
      relics.onCast(kind, point);
      d.castTarget = point;
      d.targetId = (_a = enemy == null ? void 0 : enemy.id) != null ? _a : null;
      punch(kind === "terrain" ? 0.1 : 0.06);
      if (kind === "shield") {
        d.shield = spec.duration;
        d.shieldDuration = spec.duration;
        d.hp = Math.min(100, d.hp + d.upgrades.shield * 4);
        d.effects.push({ kind: "shield", x: 0, z: 0, time: 0 });
        say("环盾 · 守住四周");
      }
      if (kind === "terrain") {
        const to = project(point.x, point.z, 24), side = to.x >= 240 ? 1 : -1;
        d.effects.push({ kind: "terrain", x: point.x, z: point.z, tx: point.x, tz: point.z, sx: side > 0 ? 550 : -70, sy: to.y - 100, time: 0, hit: false, targetId: (_b = enemy == null ? void 0 : enemy.id) != null ? _b : null, locked: false, damage: spec.damage, radius: spec.radius + rhythm.takeTerrain(), level: spec.level });
        say("星陨柱 · 屏外碎片正在凝结");
      }
      if (kind === "mirror") {
        d.mirrors.push({ x: point.x, z: point.z, nx: 1, nz: 0, age: 0, life: 0.85, targetId: (_c = enemy == null ? void 0 : enemy.id) != null ? _c : null, captured: false, targets: spec.targets + rhythm.takeMirror() });
        say("降维镜 · 自动锁定梦影");
      }
      if (kind === "volley") {
        const length = Math.max(1, Math.hypot(point.x, point.z));
        d.effects.push({ kind: "volley", rhythmShots: rhythm.takeRain(), x: point.x / length * 68, z: point.z / length * 68, time: 0, fired: 0, shards: spec.shards, damage: spec.damage, duration: 0.85 + spec.shards * 0.09, vanished: false });
        say("镜雨 · 碎片正在织成镜扉");
      }
      if (kind === "pulse") {
        d.hp = Math.min(100, d.hp + spec.heal);
        d.effects.push({ kind: "pulse", x: 0, z: 0, time: 0, hitIds: [], damage: spec.damage });
        say("回梦 · 震散弹幕，打断招架");
      }
      sync();
    }
    function command(code) {
      const map = { Digit1: "shield", Digit2: "terrain", Digit3: "mirror", Digit4: "pulse", Digit5: "volley", KeyQ: "mirror", KeyE: "terrain", Space: "terrain", KeyR: "pulse" };
      if (d.phase === "upgrade") {
        if (code.startsWith("Digit") && map[code]) previewUpgrade(map[code]);
        else if (["Enter", "Space"].includes(code)) upgrade(d.upgradeSelection);
        return;
      }
      if (map[code]) cast(map[code]);
    }
    function hint() {
      if (d.phase === "unlocking" || d.lesson && !d.lesson.done) {
        toast("新符印正被点亮。点击高亮技能试用；敌人会等待你。也可点「我会了，继续」。");
        return;
      }
      toast(d.solved ? "点中央符记，决定清醒梦的归处。" : d.phase === "upgrade" ? "每波开始前选择一项强化，数字1—5或点击符印预览，再按赋能/回车确认。每技最多3级，强化会保留到本轮结束；重试当前波不重复领取强化。" : "不需要点选怪物，招式会自动锁定。1环盾抵挡四周，2星陨柱优先冲击敌群，3降维优先镜甲与近身威胁，4回梦打断、清弹并恢复，5镜雨聚镜连射。波间可强化；注意怪物的冲刺预备和弹幕。");
    }
    function crush(e, echo = false) {
      if (e.dead || e.crushing) return;
      e.rhythmEcho = echo;
      e.crushFrame = vfx.frame(e);
      e.crushing = true;
      e.crush = 0;
      e.snapped = false;
      e.phase = "flattening";
      soundAt("lucid_crush_start", 0.5, "mirror", "compression-start", 0);
      punch(0.12);
      e.guard = false;
      d.effects.push({ kind: "crush", x: e.x, z: e.z, time: 0 });
      say("降维 · 梦影正在收束", "block");
    }
    function update(dt, keys, dir) {
      var _a;
      if (!free()) return;
      d.visualTime += dt;
      if (d.phase === "unlocking") {
        d.unlocking.age += dt;
        if (d.unlocking.age >= 1.15 && !d.unlocking.sounded) {
          d.unlocking.sounded = true;
          soundAt("lucid_unlock_" + d.unlocking.kind, 0.48, d.unlocking.kind, "sigil-formed", d.unlocking.age);
        }
        if (d.unlocking.age >= 2.7) completeUnlock();
        sync();
        return;
      }
      if (d.lesson && !d.lesson.done) {
        d.lesson.age += dt;
        if (d.lesson.used) {
          d.lesson.usedTime += dt;
          if (d.lesson.usedTime > 1.6) d.lesson.done = true;
        }
      }
      if (d.phase === "upgrade") {
        sync();
        return;
      }
      if (d.phase === "preparing") {
        d.prepareTime += dt;
        d.castPose = Math.max(0, d.castPose - dt);
        if (d.prepareTime > 0.45) spawnWave();
        sync();
        return;
      }
      rhythm.update(dt);
      frenzy.update(dt);
      relics.update(dt);
      actionFX.update(dt);
      presentation.update(dt);
      const rawDt = dt, held = d.hitStop > 0;
      d.trauma = Math.max(0, d.trauma - rawDt * 1.8);
      d.hitStop = Math.max(0, d.hitStop - rawDt);
      if (held && !state.reduced) dt *= 0.08;
      d.age += dt;
      d.shield = Math.max(0, d.shield - dt);
      d.invulnerable = Math.max(0, d.invulnerable - dt);
      d.castPose = Math.max(0, d.castPose - dt);
      for (const k in d.cooldowns) d.cooldowns[k] = Math.max(0, d.cooldowns[k] - dt);
      d.tiles.forEach((t) => t.broken = Math.max(0, t.broken - dt));
      if (d.feedback) {
        d.feedback.time += dt;
        if (d.feedback.time > 2) d.feedback = null;
      }
      const pointer = state.lookPointer || state.pointer, sx = (pointer.x + 0.5) * 480, sy = (pointer.y + 0.5) * 854, head = project(0, 0, 64);
      d.look = { x: sx - head.x, y: sy - head.y };
      const tracked = target();
      if (tracked) {
        d.targetId = tracked.id;
        d.aim = { x: tracked.x, z: tracked.z, assigned: false };
      }
      if (d.choice) {
        d.choice.time += dt;
        if (d.choice.time >= (state.reduced ? 1.3 : 4.8)) {
          const cb = choiceDone;
          choiceDone = null;
          if (cb) cb();
        }
        sync();
        return;
      }
      if (d.phase === "awakening") {
        d.arrivalBeat = d.age < 1.8 ? "landing" : d.age < 3.2 ? "settling" : "invitation";
        d.player.h = 25 + 150 * (1 - ease(d.age / 1.8));
        if (d.age > 1.8 && !d.arrivalCue) {
          d.arrivalCue = true;
          sfx("lucid_arrival", 0.3);
        }
        if (d.age > 3.2 && !d.inviteCue) {
          d.inviteCue = true;
          say("梦已听见你 · 选择让它成形的力量");
        }
      }
      if (d.phase === "awakening" && d.age > (d.endless ? 2.6 : 4.6)) offerUpgrade();
      if (d.phase === "recover" && d.age > 2.5) {
        d.enemies = [];
        d.bullets = [];
        d.mirrors = [];
        d.crystals = [];
        d.wakes = [];
        d.wave--;
        d.hp = 100;
        d.cooldowns = { shield: 0, terrain: 0, mirror: 0, pulse: 0, volley: 0 };
        d.stats.restores++;
        spawnWave();
      }
      if (d.phase === "battle" && d.castQueue.length && d.castPose <= 0.34) cast(d.castQueue.shift());
      if (d.phase === "battle" && (!d.lesson || d.lesson.done || d.lesson.used && d.lesson.usedTime > 0.45)) {
        for (const e of d.enemies) {
          if (e.dead) continue;
          const ox = e.x, oz = e.z, previous = e.phase;
          e.attackPulse = Math.max(0, (e.attackPulse || 0) - dt);
          e.age += dt;
          e.flash = Math.max(0, e.flash - dt);
          e.hitCooldown = Math.max(0, e.hitCooldown - dt);
          if (e.crushing) {
            e.crush += rawDt;
            e.phase = vfx.stage(e.crush);
            if (e.crush >= B.mirror.snap && !e.snapped) {
              e.snapped = true;
              for (const other of rhythm.collapse(e)) crush(other, true);
              d.stats.pressureSnaps++;
              deathSound(e);
              soundAt("lucid_crush_snap", 0.6, "mirror", "line-snaps", e.crush);
              particles(e.x, e.z, 42, "#edc8ef", 24);
              punch(0.56, 0.085);
            }
            if (e.crush >= 1.95) {
              d.stats.crushed++;
              kill(e);
            }
            continue;
          }
          if (e.age < 0) continue;
          if (e.stun > 0) {
            e.stun -= dt;
            e.phase = "stunned";
            e.guard = false;
            continue;
          }
          const length = Math.max(1, dist(e)), nx = -e.x / length, nz = -e.z / length;
          if (e.type === "charger") {
            e.timer += dt;
            if (e.timer < 0.9) {
              e.phase = "windup";
              e.attackDir = { x: nx, z: nz };
            } else if (e.timer < 1.6) {
              e.phase = "dash";
              e.x += e.attackDir.x * 205 * dt;
              e.z += e.attackDir.z * 205 * dt;
            } else {
              e.phase = "recovering";
              e.x += nx * 20 * dt;
              e.z += nz * 20 * dt;
              if (e.timer > 2.6) e.timer = 0;
            }
          } else if (e.type === "shooter") {
            e.phase = "aim";
            if (length < 145) {
              e.x -= nx * 19 * dt;
              e.z -= nz * 19 * dt;
            }
            e.timer += dt;
            if (e.timer > 2) {
              shoot(e);
              e.timer = 0;
              e.phase = "fire";
            }
          } else {
            const cycle = Math.floor(e.age / 3.8), part = e.age % 3.8;
            e.guard = part < 1.8;
            e.phase = e.guard ? "guard" : "strike";
            e.x += nx * 24 * dt;
            e.z += nz * 24 * dt;
            if (!e.guard && e.cycle !== cycle) {
              e.cycle = cycle;
              shoot(e, 3, true);
            }
          }
          if (e.phase === "windup" && previous !== "windup") sfx("enemy_charger_prepare", 0.25);
          if (e.type === "shooter" && e.timer >= 1.45 && !e.chargeCue) {
            e.chargeCue = true;
            sfx("enemy_shooter_prepare", 0.24);
          }
          if (e.type === "shooter" && e.timer < 0.1) e.chargeCue = false;
          if (e.phase === "guard" && previous !== "guard") sfx("enemy_parrier_prepare", 0.24);
          e.wakeDistance += Math.hypot(e.x - ox, e.z - oz);
          if (e.wakeDistance > 12) {
            e.wakeDistance = 0;
            d.wakes.push({ x: e.x, z: e.z, time: 0, type: e.type });
            d.stats.wakeCount++;
          }
          if (e.phase === "dash" && previous !== "dash") {
            sfx("enemy_dash", 0.32);
            particles(e.x, e.z, 2, "#a9bbdf", 6);
          }
          if (dist(e) < 70 && d.shield > 0 && e.hitCooldown <= 0) {
            soundAt("lucid_shield_contact", 0.5, "shield", "enemy-contact", 0);
            punch(0.12, 0.02);
            d.stats.blocked++;
            relics.block();
            rhythm.shieldBlock();
            actionFX.emit("guard", d.player);
            e.hitCooldown = 1.1;
            e.x -= nx * 35;
            e.z -= nz * 35;
            e.stun = 0.55;
            d.effects.push({ kind: "block", x: e.x, z: e.z, time: 0 });
            damage(e, tuning("shield").damage, "shield");
            say("格挡 · 冲势被梦之盾推回", "block");
          } else if (dist(e) < 35 && e.hitCooldown <= 0) {
            e.hitCooldown = 1.4;
            hurtPlayer(e.type === "charger" ? 15 : 9);
            e.x -= nx * 30;
            e.z -= nz * 30;
          }
        }
        for (const b of d.bullets) {
          b.x += b.vx * dt;
          b.z += b.vz * dt;
          b.life -= dt;
          relics.intercept(b);
          if (b.life <= 0) continue;
          if (!b.friendly && dist(b) > 24 && dist(b) < 65) relics.nearMiss();
          if (!b.friendly && d.shield > 0 && dist(b) < 73) {
            b.friendly = true;
            b.vx = -b.vx;
            b.vz = -b.vz;
            d.stats.blocked++;
            relics.block();
            rhythm.shieldBlock();
            actionFX.emit("guard", d.player);
            d.effects.push({ kind: "block", x: b.x, z: b.z, time: 0 });
            sfx("lucid_projectile_reflect", 0.39);
          }
          if (!b.friendly && dist(b) < 22) {
            hurtPlayer(8);
            b.life = 0;
          }
          if (b.friendly) {
            for (const e of active()) if (dist(b, e) < 24) {
              damage(e, 2 + Math.floor(d.upgrades.shield / 2), "reflected");
              b.life = 0;
              break;
            }
          }
        }
        if (d.enemies.length && d.enemies.every((e) => e.dead)) {
          rhythm.waveClear();
          d.gap += dt;
          if (d.gap > 1.6) {
            d.gap = 0;
            d.enemies = [];
            d.bullets = [];
            if (d.wave < d.totalWaves) offerUpgrade();
            else {
              d.phase = "restored";
              d.solved = true;
              d.rebuild = 0;
              state.fragment = true;
              say("清醒梦，已经成为你的世界。");
            }
          }
        }
      }
      d.bullets = d.bullets.filter((b) => b.life > 0);
      d.mirrors.forEach((m) => {
        m.age += dt;
        m.life -= dt;
        if (!m.captured) {
          const e = d.enemies.find((e2) => e2.id === m.targetId && !e2.dead && !e2.crushing);
          if (e) {
            m.x = e.x;
            m.z = e.z;
          }
          if (m.age > B.mirror.capture) {
            m.captured = true;
            const group = active().sort((a, b) => dist(a, m) - dist(b, m)).slice(0, m.targets);
            for (const e2 of group) crush(e2);
          }
        }
      });
      d.mirrors = d.mirrors.filter((m) => m.life > 0);
      for (const fx of d.effects) {
        fx.time += rawDt;
        if (fx.kind === "terrain") {
          if (fx.time >= B.pillar.launch && !fx.flightCue) {
            fx.flightCue = true;
            soundAt("lucid_pillar_flight", 0.57, "terrain", "launch", fx.time);
          }
          if (!fx.locked) {
            let e = d.enemies.find((e2) => e2.id === fx.targetId && !e2.dead && !e2.crushing);
            if (!e) e = target("terrain");
            if (e) {
              fx.targetId = e.id;
              fx.tx = e.x;
              fx.tz = e.z;
              if (d.castKind === "terrain" && d.castPose > 0) d.castTarget = { x: e.x, z: e.z };
            }
            if (fx.time >= 0.82) fx.locked = true;
          }
          if (!fx.hit && fx.time >= B.pillar.impact) {
            fx.hit = true;
            const group = active().filter((e) => dist(e, { x: fx.tx, z: fx.tz }) < fx.radius);
            for (const e of group) damage(e, fx.damage, "terrain");
            rhythm.breach(fx.tx, fx.tz, group);
            particles(fx.tx, fx.tz, 22, "#edceb4", 24);
            if (!d.endless || group.length < 2) soundAt("lucid_pillar_impact", 0.65, "terrain", "impact", fx.time);
            punch(0.46, 0.07);
          }
        }
        if (fx.kind === "volley") {
          while (fx.fired < fx.shards && fx.time >= B.volley.firstShot + fx.fired * B.volley.interval) {
            const e = target("volley"), angle = e ? Math.atan2(e.z - fx.z, e.x - fx.x) : Math.atan2(d.aim.z - fx.z, d.aim.x - fx.x);
            d.crystals.push({ x: fx.x, z: fx.z, h: 34, vx: Math.cos(angle) * 300, vz: Math.sin(angle) * 300, targetId: (_a = e == null ? void 0 : e.id) != null ? _a : null, damage: fx.damage, rhythmPierce: fx.fired < (fx.rhythmShots || 0), life: 2.3, color: fx.fired % 6 });
            fx.fired++;
            d.stats.volleyShots++;
            soundAt("lucid_volley_shot", 0.4, "volley", "projectile-launch", fx.time);
          }
          if (fx.time > fx.duration - 0.25 && !fx.vanished) {
            fx.vanished = true;
            particles(fx.x, fx.z, 35, "#c8dce9", 12);
            soundAt("lucid_volley_dissolve", 0.4, "volley", "mirror-dissolves", fx.time);
          }
        }
        if (fx.kind === "pulse") {
          const radius = ease(fx.time / 0.8) * 270;
          for (const e of active()) if (dist(e) < radius && !fx.hitIds.includes(e.id)) {
            fx.hitIds.push(e.id);
            damage(e, fx.damage || 1, "pulse");
            const len = Math.max(1, dist(e));
            e.x += e.x / len * 28;
            e.z += e.z / len * 28;
          }
          d.bullets = d.bullets.filter((b) => dist(b) > radius);
        }
      }
      for (const c of d.crystals) {
        const e = d.enemies.find((e2) => e2.id === c.targetId && !e2.dead && !e2.crushing) || target("volley");
        if (e) {
          c.targetId = e.id;
          const angle = Math.atan2(e.z - c.z, e.x - c.x), blend = 1 - Math.exp(-dt * 9);
          c.vx += (Math.cos(angle) * 300 - c.vx) * blend;
          c.vz += (Math.sin(angle) * 300 - c.vz) * blend;
        }
        c.x += c.vx * dt;
        c.z += c.vz * dt;
        c.life -= dt;
        if (e && dist(c, e) < 22) {
          rhythm.pierce(e, c);
          damage(e, c.damage, "volley");
          c.life = 0;
          d.stats.volleyHits++;
          d.effects.push({ kind: "crystal-hit", x: e.x, z: e.z, time: 0, color: c.color });
        }
      }
      d.crystals = d.crystals.filter((c) => c.life > 0).slice(-45);
      for (const w of d.wakes) w.time += dt;
      d.wakes = d.wakes.filter((w) => w.time < 1.1).slice(-64);
      for (const e of d.enemies) if (e.dead) e.deathAge = (e.deathAge || 0) + dt;
      d.effects = d.effects.filter((e) => e.time < (e.kind === "terrain" ? 1.9 : e.kind === "pulse" ? 1.2 : e.kind === "volley" ? e.duration : 1));
      for (const p of d.particles) {
        p.x += p.vx * dt;
        p.z += p.vz * dt;
        p.h += p.vh * dt;
        p.vh -= dt * 100;
        p.life -= dt;
      }
      d.particles = d.particles.filter((p) => p.life > 0).slice(-220);
      if (d.solved) d.rebuild += dt;
      vfx.animate(d, dt);
      sync();
    }
    function sync() {
      ["raft", "rock", "relay"].forEach((n) => el(n + "-handle").hidden = true);
      el("memory").hidden = true;
      el("jump").hidden = true;
      el("game").classList.remove("dimension-action");
      el("goal-title").textContent = d.phase === "awakening" ? d.age < 1.8 ? "梦翼带你抵达清醒梦" : d.age < 3.2 ? "风停在月石上" : "让梦境回应你的意志" : d.solved ? "清醒梦已为你成形" : d.phase === "upgrade" ? "第" + d.upgradeFor + "波前 · 选择一项强化" : "第" + Math.max(1, d.wave) + " / " + d.totalWaves + "波 · 自动瞄准";
      el("goal-detail").textContent = d.phase === "awakening" ? "落定之后，再选择你的梦境之力" : d.solved ? "点中央符记，决定梦境的归处" : "梦心 " + Math.ceil(d.hp) + " / 100 · 只需选择招式与时机";
      for (const k in cooldown) {
        const b2 = el("spell-" + k);
        b2.style.setProperty("--spell-ready", String(1 - d.cooldowns[k] / tuning(k).cd));
        b2.classList.toggle("casting", d.castPose > 0 && d.castKind === k);
        b2.classList.toggle("locked", !d.unlocked.includes(k));
        b2.setAttribute("aria-label", spellNames[k] + (d.unlocked.includes(k) ? "" : " · 第" + (learning.order.indexOf(k) + 1) + "波解锁"));
        b2.disabled = !d.unlocked.includes(k) || d.cooldowns[k] > 0 || d.phase !== "battle" || !!d.choice || d.castQueue.includes(k);
        b2.querySelector("small").textContent = !d.unlocked.includes(k) ? "第" + (learning.order.indexOf(k) + 1) + "波苏醒" : d.castQueue.includes(k) ? "蓄势" : d.cooldowns[k] > 0 ? d.cooldowns[k].toFixed(1) + "秒" : { shield: "1 · 挡弹冲", terrain: "2 · 凝柱", mirror: "3 · 压维", pulse: "4 · 打断", volley: "5 · 连射" }[k];
      }
      el("game").dataset.lucidPhase = d.phase;
      interfaceView.render(d, tuning, upgradeText);
      learning.update();
      const b = el("scene-interact");
      b.hidden = !d.solved || !!d.choice || d.rebuild < 1.6;
      if (!b.hidden) {
        const q = project(0, 0, 100);
        b.style.left = q.x / 4.8 + "%";
        b.style.top = q.y / 8.54 + "%";
        b.disabled = false;
        b.dataset.kind = "goal";
        b.lastElementChild.textContent = "收好清醒梦";
        b.setAttribute("aria-label", "收好清醒梦");
        el("interaction-symbol").setAttribute("d", "M20 3 34 20 20 37 6 20Z M20 11V29 M11 20H29");
      }
      el("fragment-count").textContent = "消散 " + d.stats.kills + " · 压维 " + d.stats.crushed;
    }
    let backdrop = null, backdropKey = "";
    function draw() {
      var _a, _b;
      const t = state.reduced ? 0 : state.time, key = ctx.canvas.width + ":" + ctx.canvas.height + ":" + (((_a = images.lucid) == null ? void 0 : _a.naturalWidth) || 0);
      if (backdrop && backdropKey === key) ctx.drawImage(backdrop, 0, 0, 480, 854);
      else {
        ctx.fillStyle = "#10192f";
        ctx.fillRect(0, 0, 480, 854);
        const sky = ctx.createRadialGradient(245, 270, 20, 240, 390, 430);
        sky.addColorStop(0, "#53466a");
        sky.addColorStop(0.5, "#29334f");
        sky.addColorStop(1, "#10172e");
        ctx.fillStyle = sky;
        ctx.fillRect(0, 70, 480, 784);
        if (((_b = images.lucid) == null ? void 0 : _b.complete) && images.lucid.naturalWidth) {
          ctx.save();
          ctx.globalAlpha = 0.82;
          const im = images.lucid, w = 790 * im.naturalWidth / im.naturalHeight;
          ctx.drawImage(im, (480 - w) / 2, 64, w, 790);
          ctx.restore();
          const veil = ctx.createLinearGradient(0, 80, 0, 854);
          veil.addColorStop(0, "#17213b55");
          veil.addColorStop(0.48, "#1a234135");
          veil.addColorStop(1, "#101b32c0");
          ctx.fillStyle = veil;
          ctx.fillRect(0, 64, 480, 790);
        }
        for (let i = 0; i < 80; i++) star(i * 97 % 480, 110 + i * 43 % 420, 1 + i % 3 * 0.3, 0.15 + i % 4 * 0.05);
        for (let i = 0; i < 5; i++) {
          ctx.strokeStyle = "#cbb7df15";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.ellipse(240, 320, 80 + i * 43, 30 + i * 19, -0.15 + i * 0.1, 0, Math.PI * 2);
          ctx.stroke();
        }
        if (!backdrop) backdrop = document.createElement("canvas");
        backdrop.width = ctx.canvas.width;
        backdrop.height = ctx.canvas.height;
        backdrop.getContext("2d").drawImage(ctx.canvas, 0, 0);
        backdropKey = key;
      }
      ctx.save();
      const trauma = state.reduced ? 0 : d.trauma * d.trauma;
      ctx.translate(Math.sin(d.visualTime * 39) * trauma * 5, Math.sin(d.visualTime * 47) * trauma * 3);
      vfx.terrain(d);
      rhythm.draw("back");
      const aim = project(d.aim.x, d.aim.z, 1);
      ctx.strokeStyle = "#ecd1ec77";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(aim.x, aim.y, 18, 7, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(aim.x - 24, aim.y);
      ctx.lineTo(aim.x - 17, aim.y);
      ctx.moveTo(aim.x + 17, aim.y);
      ctx.lineTo(aim.x + 24, aim.y);
      ctx.stroke();
      for (const m of d.mirrors) if (!m.captured) vfx.mirror(m);
      const visible = d.enemies.filter((e) => !e.dead || !e.crushing && e.deathAge < 0.42).sort((a, b) => a.z - b.z);
      const focus = d.enemies.find((e) => e.crushing && !e.dead);
      const enemySprite = (e) => {
        ctx.save();
        if (focus && e !== focus) ctx.globalAlpha = 0.62;
        vfx.enemy(e);
        ctx.restore();
      };
      for (const e of visible.filter((e2) => e2.z < 0)) enemySprite(e);
      if (d.phase === "awakening") {
        const q = project(0, 0, d.player.h);
        window.drawDreamWings(ctx, polygon, q.x, q.y, t, 1, 1 - ease((d.age - 1.5) / 1.7));
        for (let i = 0; i < 3; i++) {
          ctx.strokeStyle = ["#bbd2e777", "#d7bfdc77", "#c3b8df66"][i];
          ctx.beginPath();
          ctx.ellipse(240, 440, 20 + ease(d.age / 3) * (50 + i * 20), 6 + ease(d.age / 3) * (15 + i * 6), 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      vfx.player(d);
      for (const e of visible.filter((e2) => e2.z >= 0)) enemySprite(e);
      for (const b of d.bullets) {
        const q = project(b.x, b.z, 24);
        star(q.x, q.y, b.friendly ? 5 : 3.5, 0.9);
        ctx.strokeStyle = b.friendly ? "#c8dff1" : "#e2b7da";
        ctx.beginPath();
        const a = project(b.x - b.vx * 0.05, b.z - b.vz * 0.05, 24);
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(q.x, q.y);
        ctx.stroke();
      }
      for (const c of d.crystals) {
        if (!c.rhythmPierce) {
          vfx.crystal(c);
          continue;
        }
        const q = project(c.x, c.z, c.h), angle = Math.atan2(c.vz * 0.42, c.vx * 0.8 + c.vz * 0.12);
        ctx.save();
        ctx.translate(q.x, q.y);
        ctx.rotate(angle);
        polygon([[-25, -4], [9, -7], [24, 0], [9, 7], [-25, 4]], "#bcdde9b0", "#e0e7ee");
        polygon([[-19, -3], [11, -4], [5, 0]], "#e0bedf99");
        ctx.strokeStyle = "#c3dce599";
        ctx.beginPath();
        ctx.moveTo(-45, -8);
        ctx.lineTo(-7, -7);
        ctx.moveTo(-45, 8);
        ctx.lineTo(-7, 7);
        ctx.stroke();
        ctx.restore();
      }
      vfx.shield(d);
      for (const fx of d.effects) vfx.effect(fx);
      rhythm.draw("front");
      for (const f of d.particles) {
        const q = project(f.x, f.z, f.h);
        ctx.globalAlpha = f.life / f.max;
        polygon([[q.x - 2, q.y], [q.x, q.y - 4], [q.x + 3, q.y + 2]], f.color);
      }
      ctx.globalAlpha = 1;
      if (d.solved) {
        for (let i = 0; i < 35; i++) {
          const q = project(Math.cos(i * 2.4) * 150, Math.sin(i * 2.4) * 120, 40 + Math.sin(t + i) * 5);
          star(q.x, q.y, 2 + i % 3, 0.55);
        }
      }
      ctx.restore();
      frenzy.draw();
      relics.draw();
      actionFX.draw();
      presentation.draw();
      learning.draw();
      if (d.feedback && d.phase !== "unlocking" && !(d.lesson && !d.lesson.done)) {
        ctx.font = (d.endless ? "13px" : "11px") + " Microsoft YaHei";
        ctx.textAlign = "center";
        const y = d.endless ? 556 : 300;
        if (d.endless) {
          const width = Math.min(440, ctx.measureText(d.feedback.text).width + 20);
          ctx.fillStyle = "#15213bc9";
          ctx.fillRect(240 - width / 2, y - 18, width, 26);
        }
        ctx.fillStyle = d.feedback.kind === "hurt" ? "#efb5ce" : "#e6d3ee";
        ctx.shadowColor = "#10172e";
        ctx.shadowBlur = 5;
        ctx.fillText(d.feedback.text, 240, y, d.endless ? 420 : 460);
        ctx.shadowBlur = 0;
      }
    }
    function groundClick() {
    }
    function action() {
      if (d.solved && d.rebuild > 1.6) kit.complete();
      else cast("terrain");
    }
    function describe() {
      return __spreadProps(__spreadValues({}, d), { presentation: presentation.describe(), rhythm: rhythm.describe(), actionFeedback: actionFX.describe(), relics: relics.describe(), learning: learning.describe(), particles: void 0, wakes: void 0, wakeCount: d.wakes.length, particleCount: d.particles.length, particleColors: [...new Set(d.particles.map((p) => p.color))], frenzy: frenzy.describe(), stationary: true, enemyTypes: types, visuals: { atlases: vfx.ready(), shake: state.reduced ? 0 : d.trauma * d.trauma, hitStop: d.hitStop, crushDuration: 1.95, arena: "moonstone / mist-water", ripples: d.wakes.length }, projection: "x=240+.8x+.12z; y=440+.42z-.9h", enemies: d.enemies.map((e) => __spreadProps(__spreadValues({}, e), { animationFrame: vfx.frame(e), motion: vfx.motion(e), crushStage: e.crushing ? vfx.stage(e.crush) : null, dimensionStage: e.crushing ? e.crush < 0.85 ? "2D" : e.crush < 1.5 ? "1D" : "shatter" : "2.5D" })), skillStats: Object.fromEntries(Object.keys(cooldown).map((k) => [k, tuning(k)])), controls: {} });
    }
    return { reset, update, draw, describe, groundClick, action, collect: action, hint, cast, command, changeDimension() {
      toast("清醒梦保持2.5D。你不可移动，但可以让梦境为自己而战。");
    }, playChoice(kind, cb) {
      d.choice = { kind, time: 0 };
      choiceDone = cb;
    }, lighting: () => [{ x: 240, y: 370, depth: 150, power: d.castPose > 0 ? 0.8 : 0.35 }], select: () => {
    }, dragStart: () => {
    }, dragMove: () => {
    }, dragEnd: () => {
    } };
  };
})();
