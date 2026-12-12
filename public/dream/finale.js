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
  const setText = (node, value) => {
    value = String(value);
    if (node.textContent !== value) node.textContent = value;
  };
  const clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n)), mix = (a, b, k) => a + (b - a) * k, ease = (k) => {
    k = clamp(k);
    return k * k * (3 - 2 * k);
  };
  const order = ["shield", "terrain", "mirror", "pulse", "volley"], baseCD = { shield: 5, terrain: 2.8, mirror: 4.5, pulse: 7, volley: 5.6 };
  window.computeDreamLegacy = function(trace, finalChoice) {
    const wishes = trace.filter((x) => x.kind === "wish" && x.chapter < 4), upgrades = { shield: 0, terrain: 0, mirror: 0, pulse: 0, volley: 0 };
    for (const x of trace) if (["upgrade", "unlock"].includes(x.kind) && order.includes(x.skill)) upgrades[x.skill] = clamp(Math.max(upgrades[x.skill], x.level), 0, 3);
    const wishDirection = (x) => x.chapter === 3 ? x.choice === "stay" ? "release" : "stay" : x.choice;
    const released = wishes.filter((x) => wishDirection(x) === "release").length, kept = wishes.filter((x) => wishDirection(x) === "stay").length, memories = wishes.filter((x) => x.memory).length, nightmare = trace.some((x) => x.kind === "nightmare");
    const score = released - kept + (finalChoice === "release" ? 1 : finalChoice === "stay" ? -1 : 0), route = score > 0 ? "归航黎明" : score < 0 ? "守梦星海" : "共梦之境";
    return { released, kept, memories, nightmare, upgrades, practice: !wishes.length && !trace.some((x) => ["upgrade", "unlock"].includes(x.kind)) && !nightmare, damageBonus: Math.min(0.24, released * 0.04), shieldBonus: Math.min(2.4, kept * 0.4), windowBonus: Math.min(0.5, memories * 0.15), chaseBonus: nightmare ? 15 : 0, route, score, decisionCount: wishes.length + trace.filter((x) => x.kind === "upgrade").length + (nightmare ? 1 : 0), finalChoice: finalChoice || null };
  };
  window.dreamClashPose = (age, unfold = false) => {
    if (unfold) {
      const t = Math.max(0, age - 0.035), g = 7, w = 8, body = (end, velocity) => {
        const a = -end, b2 = (velocity - g * end) / w, e = Math.exp(-g * t), c = Math.cos(w * t), s = Math.sin(w * t);
        return { pos: age < 0.035 ? 0 : end + e * (a * c + b2 * s), velocity: age < 0.035 ? 0 : e * ((-g * a + w * b2) * c + (-g * b2 - w * a) * s) };
      }, p = body(-140, -1400), b = body(140, 1120), arc = Math.sin(Math.PI * clamp(t / 0.48)) * Math.exp(-2 * t);
      return { player: p.pos, boss: b.pos, playerVelocity: p.velocity, bossVelocity: b.velocity, playerLift: -34 * arc, bossLift: 23 * arc, opening: ease((age - 0.05) / 0.55), impact: Math.max(0, 1 - age / 0.26) };
    }
    const cycle = Math.min(6, Math.floor(age / 0.55)), u = (age - cycle * 0.55) / 0.55, approach = 1 - clamp(u / 0.45) ** 2.6, away = cycle === 6 ? 0 : ease((u - 0.48) / 0.52), distance = u < 0.45 ? (cycle === 0 ? 52 : 43) * approach : 43 * away;
    return { player: 240 - distance, boss: 240 + distance, cycle, u, impact: 1 - clamp(Math.abs(u - 0.45) / 0.16) };
  };
  window.createDreamFinale = function(kit) {
    var _a, _b, _c;
    const { state, app, canvas, toast } = kit, { ctx, images, polygon, star, ambient } = kit.renderer.levelKit, el = (id) => app.querySelector("#" + id), sfx = kit.sfx || (() => {
    });
    let d, choiceDone = null, seq = 0;
    const hud = document.createElement("section");
    hud.id = "boss-hud";
    hud.innerHTML = '<div class="boss-name"><span id="boss-phase"></span><strong>无相 · 织梦者</strong><small id="boss-inheritance"></small></div><div class="boss-meter-caption"><strong id="boss-meter-label"></strong><span id="boss-meter-value"></span></div><div class="boss-health" role="meter" aria-valuemin="0" aria-valuemax="100"><i id="boss-health-trail"></i><i id="boss-health-fill"></i></div><div class="dream-heart"><span id="boss-heart"></span><i id="boss-heart-fill"></i></div><p id="boss-warning" role="status"></p>';
    (_a = el("boss-hud")) == null ? void 0 : _a.remove();
    el("game").append(hud);
    const meter = hud.querySelector(".boss-health");
    let meterStage = 0, meterPercent = -1;
    hud.querySelector(".boss-meter-caption").insertAdjacentHTML("afterbegin", '<svg class="boss-life-sigil" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 21 12 12 22 3 12Z M13 4 9 12 15 12 11 20"/></svg>');
    const actionButton = document.createElement("button");
    actionButton.id = "boss-action";
    actionButton.className = "boss-action";
    (_b = el("boss-action")) == null ? void 0 : _b.remove();
    el("game").append(actionButton);
    actionButton.onclick = action;
    const cue = document.createElement("p");
    cue.id = "duel-cue";
    (_c = el("duel-cue")) == null ? void 0 : _c.remove();
    el("game").append(cue);
    const interfaceView = window.createLucidInterface(app, state, () => {
    }, () => {
    }, cast);
    const sprites = window.createBossSprites(ctx, images, state);
    const bossVFX = window.createBossSpellVFX({ ctx, state, getData: () => d, project, polygon, star, images, ghost: (x, y) => sprites.draw(d, x, y, true) });
    const duel = window.createMirrorDuel({ vfx: bossVFX, ctx, state, getData: () => d, project, polygon, star, images, hurt, sfx, say, ghost: (x, y) => sprites.draw(d, x, y, true) });
    const wards = window.createBossWards({ ctx, state, getData: () => d, say, sfx, burst, point: () => bossPoint(), polygon, star });
    const pursuit = window.createDreamPursuit({ state, getData: () => d, ctx, polygon, star, say });
    const marks = window.createDreamCombatFeedback({ ctx, state, project, sfx, label: "连斩" });
    const relics = window.createDreamRelicEffects({ state, getData: () => d, ctx, project, polygon, star, sfx, targets: () => d.boss.hp > 0 ? [d.boss] : [], damage: (e, n) => hitBoss(n, "relic"), clear: () => {
      d.crystals = [];
    } });
    const actionFX = window.createDreamActionFeedback({ ctx, state, project });
    const presentation = window.createDreamCombatPresentation({ ctx, state, project, app });
    const rhythm = window.createEndlessRhythm({ mode: "boss", state, getData: () => d, ctx, project, polygon, star, sfx });
    const pillarVFX = window.createLucidVFX(ctx, images, state, project, polygon, star);
    const weapon = window.createDreamBlade({ app, state, relics, rhythm, presentation, feedback: actionFX.emit, ctx, project, polygon, star, getData: () => d, damage: hitBoss, execute: startExecution, burst, sfx, say, jump: action, impact: (...args) => duel.emit(...args) });
    function project(x, z = 0, h = 0) {
      const fold = (d == null ? void 0 : d.fold) || 0, side = (d == null ? void 0 : d.side) || 0;
      return { x: 240 + x * 0.86 + z * 0.12 * (1 - side) * (1 - fold), y: mix(472 + z * 0.4 * (1 - side) - h * 0.85, 430, fold) };
    }
    const bossPoint = () => {
      const p = project(d.boss.x, d.boss.z, d.stage === 1 ? 14 : d.boss.h || 0);
      if (d.stage === 1) p.y += 95 * (1 - d.fold);
      return p;
    };
    function say(text) {
      if (d.endless) text = text.split(" · ")[0];
      d.feedback = { text, time: 0 };
    }
    function burst(x, z, h, n = 22) {
      for (let i = 0; i < n; i++) {
        const a = i * 2.4;
        d.particles.push({ x, z, h, vx: Math.cos(a) * (25 + i % 7 * 11), vz: Math.sin(a) * 35, vh: 20 + i % 6 * 11, life: 0.6 + i % 5 * 0.12, max: 1.1, color: ["#bedff5", "#e8bfdf", "#c8b7ef", "#ead8b7"][i % 4] });
      }
      if (d.particles.length > 180) d.particles.splice(0, d.particles.length - 180);
    }
    function reset() {
      var _a2;
      const legacy = window.computeDreamLegacy(state.dreamTrace);
      d = { chapter: 4, dimension: "boss-space", stage: 1, phase: "reveal", age: 0, visualTime: 0, fold: 0, side: 0, player: { x: 0, z: 110, h: 0, vy: 0, grounded: true }, boss: { x: 0, z: -125, hp: 132, maxHP: 132, pose: 0, stun: 0, flash: 0, guard: false }, hp: 100, shield: 0, dash: 0, dashCD: 0, invulnerable: 0, upgrades: __spreadValues({}, legacy.upgrades), legacy, cooldowns: Object.fromEntries(order.map((k) => [k, 0])), castPose: 0, castKind: null, castDuration: 0.7, castQueue: [], upgradeSelection: "shield", effects: [], hazards: [], crystals: [], particles: [], attackTimer: 2.3, attackIndex: 0, target: null, solved: false, rebuild: 0, choice: null, feedback: null, trauma: 0, gap: 240, playerDistance: 0, bossDistance: 240, boost: 0, speed: 0, curve: 0, riftTimer: 1.8, collisions: 0, collisionAge: 0, retries: 0, stats: { casts: Object.fromEntries(order.map((k) => [k, 0])), hits: 0, blocked: 0, jumps: 0, damageTaken: 0, collisions: 0, tears: 0 }, stageHistory: [1], attackHistory: [] };
      d.endless = ((_a2 = state.endlessRun) == null ? void 0 : _a2.kind) === "boss";
      if (d.endless) {
        for (const k of order) d.upgrades[k] = 3;
        d.hp = 80;
      }
      state.level = d;
      marks.reset();
      rhythm.reset();
      relics.reset();
      actionFX.reset();
      presentation.reset();
      wards.reset();
      sprites.reset();
      bossVFX.reset();
      state.camera = 0;
      choiceDone = null;
      seq = 0;
      el("game").removeAttribute("data-lucid-phase");
      setText(el("chapter-title"), "终梦 · 万梦归处");
      setText(el("chapter-kicker"), "CHAPTER V · THE LAST MIRROR SEA");
      for (const n of ["raft", "rock", "relay"]) el(n + "-handle").hidden = true;
      el("memory").hidden = el("scene-interact").hidden = el("jump").hidden = el("qte-panel").hidden = true;
      el("game").classList.remove("dimension-action");
      if (state.bladeTrial) {
        state.bladeTrial = false;
        enterStage(3, true);
        d.stageHistory = [3];
        d.weaponTrial = true;
      } else if (state.pursuitTrial) {
        state.pursuitTrial = false;
        enterStage(2, true);
        d.phase = "chase-ready";
        d.stageHistory = [2];
        d.pursuitTrial = true;
      }
      sync();
      return d;
    }
    function free() {
      return state.mode === "game" && el("modal").hidden && state.fractureTime < 0;
    }
    function tuning(k) {
      if (d.stage === 2) return { cd: pursuit.tuning(k) };
      return { cd: k === "mirror" ? Math.max(11, 14 - d.upgrades[k] * 0.5) : Math.max(1.2, baseCD[k] - d.upgrades[k] * 0.35) };
    }
    function startExecution(lethal = false) {
      if (!d.endless || d.stage !== 3 || d.phase !== "enraged" || !lethal && d.boss.hp > d.boss.maxHP * 0.05) return false;
      const pose = sprites.select(d), face = d.player.x >= d.boss.x ? 1 : -1, remaining = d.boss.hp, dir = d.boss.x >= d.player.x ? 1 : -1;
      if (remaining > 0) state.endlessRun.score += Math.max(1, Math.round(remaining * 10));
      d.boss.hp = 0;
      d.phase = "execution";
      d.execution = { time: 0, pose, face, from: d.player.x, fromH: d.player.h, bx: d.boss.x, dir, to: clamp(d.boss.x + dir * 62, -220, 220), beats: ["rush"], duration: state.endlessRun.round % 3 === 0 ? 1.22 : 1.08 };
      d.hazards = [];
      d.crystals = [];
      d.effects = [];
      d.castQueue = [];
      d.target = null;
      d.duel.action = null;
      d.duelFreeze = 0;
      d.boss.guard = false;
      d.boss.pose = 3;
      d.boss.stun = 2;
      d.trauma = 0;
      weapon.release();
      Object.assign(d.weapon, { attack: null, dive: null, flight: 0, buffer: false, ultimateQueued: false, lunge: 0 });
      d.player.vx = 0;
      d.player.vy = 0;
      state.moving = false;
      d.executionCount = (d.executionCount || 0) + 1;
      sfx("blade_execute_rush", 0.55);
      return true;
    }
    function updateExecution(dt) {
      const f = d.execution, previous = executionTime(f);
      f.time += dt;
      const t = executionTime(f);
      d.visualTime += t - previous;
      d.trauma = Math.max(0, d.trauma - dt * 3);
      const u = ease(t / 0.28), through = ease((t - 0.28) / 0.2);
      d.player.x = t <= 0.28 ? mix(f.from, f.bx, u) : mix(f.bx, f.to, through);
      d.player.h = f.fromH * (1 - u);
      d.player.grounded = t >= 0.28;
      d.weapon.attack = { kind: "execution", combo: 2, time: Math.min(t, 0.55), duration: 0.65, face: f.dir, hit: true };
      for (const [at, beat] of [[0.28, "cut"], [0.39, "break"], [0.72, "return"]]) if (t >= at && !f.beats.includes(beat)) {
        f.beats.push(beat);
        sfx("blade_execute_" + beat, beat === "cut" ? 0.7 : 0.5);
        if (beat === "cut") d.trauma = state.reduced ? 0 : 0.5;
      }
      if (t >= f.duration) {
        d.weapon.attack = null;
        d.phase = "endless-rest";
        d.lastExecution = { beats: f.beats.slice(), duration: f.duration };
        d.execution = null;
        d.trauma = 0;
        state.endlessRun.score += 1e3;
        state.endlessRun.round++;
        d.hp = Math.min(80, d.hp + 8 + (state.endlessRun.powers.heal || 0) * 5);
        kit.endlessOffer(() => enterStage(3, true));
      }
    }
    function executionTime(f) {
      const t = f.time;
      return state.reduced ? t : t <= 0.28 ? t : t < 0.345 ? 0.28 : 0.28 + (t - 0.345) * (f.duration - 0.28) / (f.duration - 0.345);
    }
    function executionCamera() {
      const f = d.execution;
      if (!f || d.phase !== "execution" || state.reduced) return { zoom: 1, x: 240, y: 350, hold: false };
      const inOut = ease(f.time / 0.28) * (1 - ease((f.time - 0.68) / (f.duration - 0.68))), b = project(f.bx, 0);
      const zoom = 1 + 0.28 * inOut, marginX = 240 * (1 - 1 / zoom), marginY = 350 * (1 - 1 / zoom);
      return { zoom, x: clamp(mix(240, clamp(b.x, 130, 350), inOut), 240 - marginX, 240 + marginX), y: clamp(mix(350, b.y - 55, inOut), 350 - marginY, 350 + marginY), hold: f.time >= 0.28 && f.time < 0.345 };
    }
    function drawExecution() {
      const f = d.execution;
      if (!f || d.phase !== "execution") return;
      const t = executionTime(f), b = project(f.bx, 0), p = project(d.player.x, 0), cy = b.y - 62;
      const cut = ease((t - 0.27) / 0.12), split = ease((t - 0.34) / 0.27), recall = ease((t - 0.72) / (f.duration - 0.72));
      const veil = ease(t / 0.21) * (1 - ease((t - 0.68) / (f.duration - 0.68)));
      const slope = -f.dir * 0.28;
      ctx.save();
      const aperture = ctx.createRadialGradient(b.x, cy, 42, b.x, cy, 340);
      aperture.addColorStop(0, "#09061800");
      aperture.addColorStop(0.65, "#07051569");
      aperture.addColorStop(1, "#050513df");
      ctx.globalAlpha = veil * 0.74;
      ctx.fillStyle = aperture;
      ctx.fillRect(-100, -100, 680, 910);
      ctx.globalAlpha = 1;
      if (t < 0.29) {
        const a = project(f.from, 0, f.fromH), tail = ease(t / 0.28);
        ctx.globalAlpha = Math.sin(clamp(t / 0.29) * Math.PI) * 0.65;
        ctx.strokeStyle = "#d4eafe";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(mix(a.x, b.x, tail * 0.55), a.y - 18);
        ctx.quadraticCurveTo(mix(a.x, p.x, 0.65), p.y - 46, p.x, p.y - 30);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
      if (t >= 0.28) {
        for (const side of [-1, 1]) {
          ctx.save();
          const separation = side * split * (state.reduced ? 8 : 25);
          ctx.globalAlpha = (1 - recall) * (0.96 - split * 0.12);
          ctx.translate(b.x + (p.x - b.x) * recall - f.dir * separation * 0.58, cy + separation + recall * 44);
          ctx.rotate(side * split * 0.16 * (1 - recall));
          const size = 1 - recall * 0.55;
          ctx.scale(size, size);
          const top = -220, low = 220;
          ctx.beginPath();
          ctx.moveTo(-215, -215 * slope);
          ctx.lineTo(215, 215 * slope);
          ctx.lineTo(215, side < 0 ? top : low);
          ctx.lineTo(-215, side < 0 ? top : low);
          ctx.closePath();
          ctx.clip();
          ctx.translate(-b.x, -cy);
          sprites.paint(f.pose, b.x, b.y, f.face, 1);
          ctx.restore();
        }
        const flash = (1 - ease((t - 0.28) / 0.2)) * (state.reduced ? 0.35 : 0.85);
        if (flash > 0) {
          const glint = ctx.createRadialGradient(b.x, cy, 0, b.x, cy, 110);
          glint.addColorStop(0, "#fff7eede");
          glint.addColorStop(0.18, "#f6dfff9e");
          glint.addColorStop(1, "#c19bfd00");
          ctx.fillStyle = glint;
          ctx.globalAlpha = flash;
          ctx.fillRect(b.x - 110, cy - 110, 220, 220);
          ctx.globalAlpha = 1;
        }
        const streak = 1 - ease((t - 0.49) / 0.33);
        if (streak > 0) {
          ctx.save();
          ctx.translate(b.x, cy);
          ctx.rotate(Math.atan(slope));
          ctx.scale(f.dir, 1);
          ctx.globalAlpha = streak;
          ctx.globalCompositeOperation = "screen";
          const span = 80 + cut * 132;
          const prism = ctx.createLinearGradient(-span, 0, span, 0);
          prism.addColorStop(0, "#cbeaff00");
          prism.addColorStop(0.29, "#9bd4ed");
          prism.addColorStop(0.55, "#fff1e8");
          prism.addColorStop(0.76, "#eac5fa");
          prism.addColorStop(1, "#f6c4ec00");
          ctx.fillStyle = prism;
          ctx.beginPath();
          ctx.moveTo(-span, 2);
          ctx.quadraticCurveTo(-25, -10 - cut * 6, span, -2);
          ctx.quadraticCurveTo(10, 7 + cut * 6, -span, 2);
          ctx.fill();
          ctx.strokeStyle = "#fff6f1";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(-span * 0.73, 0);
          ctx.lineTo(span * 0.8, 0);
          ctx.stroke();
          ctx.restore();
        }
        const open = ease((t - 0.39) / 0.34), arc = Math.sin(recall * Math.PI);
        for (let i = 0; i < (state.reduced ? 7 : 20); i++) {
          const a = i * 2.399, spread = 36 + i % 5 * 14;
          const x = mix(b.x + Math.cos(a) * spread * open, p.x - f.dir * 14, recall);
          const y = mix(cy + Math.sin(a) * spread * open, p.y - 29, recall) - arc * (36 + i % 4 * 10);
          ctx.save();
          ctx.globalAlpha = open * (1 - recall) * 0.86;
          ctx.translate(x, y);
          ctx.rotate(a + open - recall);
          polygon([[-3, -8], [4, -1], [1, 6], [-2, 2]], ["#a9dff8", "#d9b1f6", "#ffe5c2"][i % 3]);
          ctx.restore();
        }
        if (recall > 0 && recall < 1) star(p.x - f.dir * 14, p.y - 29, 4 + arc * 7, arc * 0.8);
      }
      ctx.restore();
    }
    function hitBoss(amount, kind) {
      if (!["battle", "enraged"].includes(d.phase) || d.boss.hp <= 0) return;
      if (d.stage !== 1 && d.boss.guard && kind === "volley") {
        sfx("blade_boss_guard", 0.4);
        burst(d.boss.x, d.boss.z, 60, 8);
        say("镜刃招架 · 用星陨柱或回梦打断");
        return;
      }
      const dealt = wards.receive(amount * rhythm.counterScale(kind) * (1 + d.legacy.damageBonus) * (d.endless ? 1 + (state.endlessRun.powers.edge || 0) * 0.15 : 1), kind);
      if (dealt <= 0) return;
      marks.damage({ id: "boss", x: d.boss.x, z: d.boss.z, h: d.stage === 1 ? 45 : 42 }, Math.min(d.boss.hp, dealt), kind);
      if (d.endless) {
        marks.combo(null, "连斩");
        state.endlessRun.score += Math.max(1, Math.round(Math.min(d.boss.hp, dealt) * 10));
      }
      d.boss.hp = Math.max(0, d.boss.hp - dealt);
      rhythm.bossHit(kind, dealt);
      actionFX.emit("hit", { x: d.boss.x, z: d.boss.z, h: 35 });
      relics.onHit(d.boss, kind);
      wards.afterDamage();
      d.boss.flash = 0.16;
      d.stats.hits++;
      d.trauma = Math.max(d.trauma, 0.32);
      if (kind !== "relic" && kind !== "blade" && !(d.stage === 1 && kind === "terrain")) sfx(d.stage === 3 ? "blade_rain_hit" : "god_hit_" + kind, 0.38);
      burst(d.boss.x, d.boss.z, d.stage === 1 ? 70 : 35, 12);
      if (d.boss.hp === 0) {
        if (d.duel) d.duel.action = null;
        if (d.weapon) d.weapon.attack = null;
        d.hazards = [];
        d.crystals = [];
        d.effects = [];
        d.boss.guard = false;
        if (d.stage === 1) {
          d.phase = "fold";
          d.age = 0;
          sfx("finale_god_break", 0.55);
          d.foldOrigin = { px: d.player.x, bx: d.boss.x };
          say("无相正在逃向梦的尽头——跟上那道光！");
        } else {
          if (d.endless) {
            startExecution(true);
            return;
          }
          d.phase = "defeated";
          d.age = 0;
          sfx("finale_victory", 0.65);
          d.boss.pose = 3;
          d.solved = true;
          burst(d.boss.x, d.boss.z, 60, 55);
          say("你带来的每一场梦，都在此刻回应了你。");
        }
      }
    }
    function hurt(amount) {
      if (d.coachSafety) return;
      if (d.invulnerable > 0) relics.nearMiss();
      if (d.endless) amount *= 1.3 + state.endlessRun.round * 0.07;
      if (d.stage === 3 && d.invulnerable <= 0 && weapon.defend(amount)) return;
      if (d.invulnerable > 0 || !["battle", "enraged", "chase"].includes(d.phase)) return;
      if (d.shield > 0 || d.dash > 0) {
        d.stats.blocked++;
        sfx("finale_shield_contact", 0.4);
        burst(d.player.x, d.player.z, 22, 12);
        if (d.stage !== 2 && d.shield > 0) hitBoss(2, "shield");
        return;
      }
      if (relics.shieldHit()) return;
      relics.onHurt();
      d.hp = Math.max(0, d.hp - amount);
      if (d.stage === 3) {
        duel.emit("hurt", d.player.x, 24, 0.8);
        d.player.x = clamp(d.player.x + (d.player.x > d.boss.x ? 1 : -1) * 14, -205, 205);
        d.weapon.attack = null;
        if (d.weapon.dive) {
          d.weapon.dive = null;
          d.player.vy = -60;
        }
        d.weapon.stagger = 0.11;
      }
      d.invulnerable = d.stage === 3 ? 0.65 : 0.75;
      d.stats.damageTaken += amount;
      d.trauma = 0.6;
      presentation.emit("hurt", d.player);
      sfx("finale_hurt", 0.47);
      burst(d.player.x, d.player.z, 20, 14);
      if (d.hp === 0 && relics.preventDeath()) return;
      if (d.hp === 0) {
        if (d.endless) {
          d.phase = "endless-over";
          kit.endlessEnd("镜刃止于此梦");
          return;
        }
        d.phase = "retry";
        d.age = 0;
        d.hazards = [];
        d.crystals = [];
        d.effects = [];
        say("梦会接住你 · 稍后从本阶段重新开始");
      }
    }
    function cast(k) {
      if (d.stage === 3) return;
      if (!free() || !order.includes(k) || !["battle", "enraged", "chase"].includes(d.phase) || d.cooldowns[k] > 0 || d.castQueue.includes(k)) return;
      if (d.castPose > 0.25) {
        d.castQueue.push(k);
        return;
      }
      d.cooldowns[k] = tuning(k).cd;
      d.castKind = k;
      d.castPose = d.castDuration = d.stage === 2 ? 0.42 : 0.7;
      d.stats.casts[k]++;
      if (d.stage === 2) {
        d.chaseSkillUses = (d.chaseSkillUses || 0) + 1;
        d.chaseFlash = { kind: k, time: 0 };
        pursuit.fold(k);
      }
      sfx(d.stage === 2 ? "line_" + k : "lucid_" + k + "_cast", 0.44);
      const l = d.upgrades[k], b = d.boss, p = d.player;
      if (k === "shield") {
        d.shield = 3.3 + l * 0.6 + d.legacy.shieldBonus;
        d.hp = Math.min(100, d.hp + l * 2);
      }
      if (k === "pulse") {
        d.hp = Math.min(100, d.hp + 12 + l * 4);
        d.hazards = [];
        d.boss.stun = 1.2;
        d.boss.guard = false;
        d.effects.push({ kind: k, time: 0, x: p.x, z: p.z, duration: 1.1 });
        if (d.stage !== 2) hitBoss(5 + l * 2, k);
      }
      if (k === "terrain") {
        d.effects.push({ kind: k, time: 0, x: b.x, z: b.z, duration: 1.9, damage: 11 + l * 3, hit: false });
        if (d.stage === 2) {
          d.boost = Math.max(d.boost, 1);
        }
      }
      if (k === "mirror") {
        d.effects.push({ kind: k, time: 0, x: b.x, z: b.z, duration: 1.5, damage: 7 + l * 2, hit: false });
        d.boss.stun = 1.6;
        d.boss.guard = false;
      }
      if (k === "volley") d.effects.push({ kind: k, time: 0, x: p.x - 45, z: p.z - 10, duration: 1.5, shots: 0, total: 5 + l * 2 });
      if (d.stage === 2 && k === "volley") {
        d.boost = Math.max(d.boost, 0.9);
      }
      if (d.stage !== 2) burst(p.x, p.z, 28, 10);
      sync();
    }
    function action() {
      var _a2;
      if (!free()) return;
      if (d.stage === 3) {
        weapon.jump();
        return;
      }
      if (["chase-ready", "chase"].includes(d.phase)) {
        if (d.phase === "chase-ready") {
          d.phase = "chase";
          d.age = 0;
        }
        pursuit.boost();
        d.trauma = 0.16;
        sfx("finale_chase_boost", 0.31);
        say("追光加速 · 梦路松动时施放梦术");
        sync();
        return;
      }
      if (d.phase === "reveal" && d.age >= 2.6) {
        d.phase = "battle";
        d.age = 0;
        sfx("finale_awaken", 0.5);
        say("四重梦壳 · 看盾名与高亮技能，破盾后输出");
      } else if (["battle", "enraged"].includes(d.phase) && d.dashCD <= 0) {
        if (d.stage === 3 && d.player.grounded) {
          d.player.vy = 340;
          d.player.grounded = false;
          d.stats.jumps++;
          sfx("blade_jump", 0.3);
        } else if (d.stage === 1) {
          d.dash = 0.3;
          d.invulnerable = 0.4;
          d.player.x = clamp(d.player.x + (((_a2 = d.target) == null ? void 0 : _a2.x) > d.player.x ? 1 : -1) * 55, -205, 205);
          d.trauma = 0.15;
          sfx("finale_dash", 0.35);
        }
        d.dashCD = 0.9;
      }
    }
    function command(code) {
      if (/^Digit[1-5]$/.test(code)) cast(order[Number(code.slice(5)) - 1]);
      else if (code === "Space" || d.stage !== 2 && ["KeyE", "Enter"].includes(code)) action();
      else if (code === "KeyQ") hint();
    }
    function groundClick(e) {
      if (!free() || !["battle", "enraged"].includes(d.phase)) return;
      const r = canvas.getBoundingClientRect(), x = (e.clientX - r.x) / r.width * 480, y = (e.clientY - r.y) / r.height * 854;
      d.target = { x: clamp((x - 240) / 0.86, -205, 205), z: d.stage === 3 ? 0 : clamp((y - 472) / 0.4, 5, 170) };
      burst(d.target.x, d.target.z, 0, 6);
    }
    function attack() {
      const kinds = d.stage === 1 ? ["rain", "beam", "orbs"] : ["iaido", "moon", "guard"];
      const kind = kinds[d.attackIndex++ % 3], p = d.player;
      const h = { id: ++seq, kind, time: 0, tx: p.x, tz: p.z, wind: 1.05 + d.legacy.windowBonus, done: false };
      if (kind === "iaido") {
        h.from = d.boss.x;
        h.to = clamp(p.x + (p.x > d.boss.x ? 55 : -55), -155, 155);
        d.boss.pose = 1;
      }
      if (kind === "guard") {
        d.boss.guard = true;
        d.boss.pose = 0;
        h.wind = 1.45;
      }
      d.hazards.push(h);
      d.attackHistory.push(kind);
      if (d.attackHistory.length > 30) d.attackHistory.shift();
      sfx("boss_" + kind + "_prepare", 0.32);
    }
    function enterStage(stage, trial = false) {
      d.execution = null;
      rhythm.reset();
      d.stage = stage;
      d.stageHistory.push(stage);
      d.age = 0;
      d.hazards = [];
      d.effects = [];
      d.crystals = [];
      d.castQueue = [];
      d.castPose = 0;
      d.shield = 0;
      for (const k of order) d.cooldowns[k] = 0;
      d.hp = Math.min(d.endless ? 80 : 100, d.hp + (d.endless ? 0 : 25));
      d.target = null;
      d.dashCD = 0;
      if (stage === 2) {
        d.phase = "chase";
        d.dimension = "boss-line";
        d.fold = 1;
        pursuit.reset();
        d.riftTimer = 3.5;
        say("点按追光，用两次梦术折路");
      } else {
        d.phase = "enraged";
        d.dimension = "boss-plane";
        d.fold = 0;
        d.side = 1;
        d.player = { x: -140, z: 0, h: 0, vy: 0, grounded: true };
        d.boss = { x: 140, z: 0, hp: 300, maxHP: 300, pose: 0, stun: 0, flash: 0, guard: false };
        d.attackTimer = 2.1;
        duel.reset();
        if (trial) {
          if (d.endless) {
            d.boss.hp = d.boss.maxHP = 360 + state.endlessRun.round * 100;
            d.hp = Math.min(80, d.hp);
            weapon.start(false);
            if (state.endlessRun.pactResonance) {
              d.weapon.resonance = state.endlessRun.pactResonance;
              state.endlessRun.pactResonance = 0;
            }
            d.invulnerable = 1.5;
            d.stageHistory = d.stageHistory.slice(-16);
          } else weapon.start(true);
        } else {
          d.phase = "betrayal";
          d.skillsCorrupted = true;
          d.regathered = false;
          kit.cinematic("ambush", () => {
            d.regathered = true;
            weapon.start(true);
            if (state.storyHandoff) {
              d.age = 3.25;
              d.weapon.gatherCues = ["gather"];
              d.invulnerable = 2.4;
            }
          });
        }
        say("梦境之力，正汇聚于此身。");
      }
    }
    function update(dt, keys, dir) {
      var _a2;
      if (!free()) return;
      if (d.phase === "execution") {
        updateExecution(dt);
        sync();
        return;
      }
      rhythm.update(dt);
      marks.update(dt);
      relics.update(dt);
      actionFX.update(dt);
      presentation.update(dt);
      duel.feedback(dt);
      if (d.stage === 3 && d.duelFreeze > 0) {
        d.duelFreeze = Math.max(0, d.duelFreeze - dt);
        sync();
        return;
      }
      d.age += dt;
      d.visualTime += dt;
      wards.update(dt);
      if (d.chaseFlash) d.chaseFlash.time += dt;
      d.trauma = Math.max(0, d.trauma - dt * 1.8);
      d.invulnerable = Math.max(0, d.invulnerable - dt);
      d.dash = Math.max(0, d.dash - dt);
      d.dashCD = Math.max(0, d.dashCD - dt);
      d.shield = Math.max(0, d.shield - dt);
      d.boss.stun = Math.max(0, d.boss.stun - dt);
      d.boss.flash = Math.max(0, d.boss.flash - dt);
      d.castPose = Math.max(0, d.castPose - dt);
      if (d.feedback && (d.feedback.time += dt) > 2.2) d.feedback = null;
      if (d.choice) {
        d.choice.time += dt;
        if (d.choice.time > 3.5) {
          const cb = choiceDone;
          choiceDone = null;
          d.choice = null;
          if (cb) cb();
        }
        sync();
        return;
      }
      for (const k of order) d.cooldowns[k] = Math.max(0, d.cooldowns[k] - dt);
      if (d.castPose <= 0.25 && d.castQueue.length) {
        const k = d.castQueue.shift();
        cast(k);
      }
      const p = d.player;
      weapon.update(dt);
      if (d.phase === "fold") {
        d.fold = ease(d.age / 1.7);
        d.player.x = mix(d.foldOrigin.px, -110, d.fold);
        d.boss.x = mix(d.foldOrigin.bx, 127, d.fold);
        if (d.age > 1.9) enterStage(2);
      } else if (d.phase === "chase") {
        pursuit.step(dt);
        d.riftTimer -= dt;
        if (d.riftTimer <= 0) {
          d.riftTimer = 4.8;
          d.stats.tears++;
          d.hazards.push({ kind: "rift", time: 0, wind: 1.25, done: false });
          sfx("boss_rift_prepare", 0.32);
        }
        for (const h of d.hazards) {
          h.time += dt;
          if (h.time >= h.wind && !h.done) {
            h.done = true;
            sfx("boss_rift", 0.4);
            if (d.shield > 0 || d.pursuit.powered) {
              d.stats.blocked++;
              burst(0, 0, 0, 8);
            } else {
              hurt(6);
              d.gap = Math.min(300, d.gap + 14);
            }
          }
        }
        d.hazards = d.hazards.filter((h) => h.time < h.wind + 0.6);
        if (d.gap <= 22 && d.pursuit.folds >= 2) {
          d.phase = "collide";
          d.age = 0;
          d.collisionAge = 0;
          d.hazards = [];
          say("两道光，不愿再各自远行");
        }
      } else if (d.phase === "collide") {
        const count = Math.min(7, Math.max(0, Math.floor((d.age - 0.2475) / 0.55) + 1));
        if (count > d.collisions) {
          d.collisions = count;
          d.stats.collisions = count;
          d.trauma = 0.85;
          burst(0, 0, 0, 28);
          sfx(count === 7 ? "finale_dimension_impact" : "finale_line_collision", count === 7 ? 0.55 : 0.52);
          if (count === 7) {
            d.phase = "unfold";
            d.age = 0;
            d.player.x = d.boss.x = 0;
          }
        }
      } else if (d.phase === "unfold") {
        d.side = 1;
        d.fold = 1 - ease((d.age - 0.08) / 0.62);
        const recoil = window.dreamClashPose(d.age, true);
        d.player.x = recoil.player;
        d.boss.x = recoil.boss;
        d.player.z = d.boss.z = 0;
        if (d.age > 0.85) enterStage(3);
      } else if (["battle", "enraged"].includes(d.phase)) {
        let dx = (keys.has("ArrowRight") || keys.has("d") ? 1 : 0) - (keys.has("ArrowLeft") || keys.has("a") ? 1 : 0) + ((dir == null ? void 0 : dir.x) || 0) + (d.stage === 3 ? weapon.direction() : 0), dz = d.stage === 1 ? (keys.has("ArrowDown") || keys.has("s") ? 1 : 0) - (keys.has("ArrowUp") || keys.has("w") ? 1 : 0) + ((dir == null ? void 0 : dir.z) || 0) : 0;
        if (dx || dz) d.target = null;
        else if (d.target) {
          const xx = d.target.x - p.x, zz = d.target.z - p.z, len = Math.hypot(xx, zz);
          if (len > 4) {
            dx = xx / len;
            dz = zz / len;
          } else d.target = null;
        }
        const norm = Math.max(1, Math.hypot(dx, dz));
        const speed = d.stage === 3 ? d.weapon.flight > 0 ? 260 : 185 : 155;
        if (d.stage === 3 && d.weapon.dive) {
          const f = d.weapon.dive, k = ease(f.time / 0.38);
          p.x = mix(f.fromX, f.toX, k);
          p.h = f.fromH * (1 - k * k);
          p.vy = 0;
          if (f.time >= 0.38) weapon.landDive();
        } else if (d.stage === 3) {
          const desired = dx / norm * speed;
          p.vx = (p.vx || 0) + (desired - (p.vx || 0)) * (1 - Math.exp(-dt * 25));
          p.x = clamp(p.x + p.vx * dt, -205, 205);
        } else p.x = clamp(p.x + dx / norm * speed * dt, -205, 205);
        p.z = d.stage === 3 ? 0 : clamp(p.z + dz / norm * 155 * dt, 5, 170);
        state.moving = !!(dx || dz);
        if (d.stage === 3 && d.weapon.dive) {
        } else if (d.stage === 3 && d.weapon.flight > 0) {
          p.h += (118 - p.h) * (1 - Math.exp(-dt * 7));
          p.vy = 0;
          p.grounded = false;
        } else if (!p.grounded) {
          p.h += p.vy * dt;
          p.vy -= 760 * dt;
          if (p.h <= 0) {
            p.h = 0;
            p.vy = 0;
            p.grounded = true;
            if ((_a2 = d.weapon) == null ? void 0 : _a2.wingFall) {
              d.weapon.wingFall = false;
              sfx("blade_wing_land", 0.3);
            }
            burst(p.x, p.z, 0, 8);
          }
        }
        if (d.stage === 3) duel.update(dt);
        else {
          if (!d.coachSafety) d.attackTimer -= dt;
          if (d.attackTimer <= 0 && d.boss.stun <= 0) {
            attack();
            d.attackTimer = d.stage === 1 ? 3.5 : 2.7;
          }
          for (const h of d.hazards) {
            h.time += dt;
            const a = h.time - h.wind;
            if (h.kind === "iaido" && a >= 0 && a < 0.38 && d.boss.stun <= 0) {
              d.boss.pose = 2;
              d.boss.x = mix(h.from, h.to, ease(a / 0.38));
              if (!h.contact && Math.abs(p.x - d.boss.x) < 48 && p.h < 38) {
                h.contact = true;
                hurt(14);
              }
            }
            if (a >= 0 && !h.done) {
              h.done = true;
              sfx("boss_" + h.kind, 0.5);
              if (h.kind === "rain" && Math.hypot(p.x - h.tx, p.z - h.tz) < 58) hurt(13);
              if (h.kind === "beam" && Math.abs(p.x - h.tx) < 30) hurt(15);
              if (h.kind === "orbs" && Math.hypot(p.x - h.tx, p.z - h.tz) < 75) hurt(11);
              if (h.kind === "moon" && p.h < 32) hurt(12);
              if (h.kind === "guard") d.boss.guard = false;
            }
            if (a > 0.5 && h.kind === "iaido") d.boss.pose = 0;
          }
          d.hazards = d.hazards.filter((h) => h.time < h.wind + 0.85);
        }
      } else if (d.phase === "retry" && d.age > 2.3) {
        const stage = d.stage, retries = d.retries + 1;
        if (stage === 1) {
          d.phase = "battle";
          d.boss.hp = d.boss.maxHP = 132;
          wards.reset();
          d.player = { x: 0, z: 110, h: 0, vy: 0, grounded: true };
          d.boss.guard = false;
        } else if (stage === 2) {
          d.phase = "chase";
          pursuit.reset();
          d.riftTimer = 3.5;
          d.boost = 0;
        } else {
          d.phase = "enraged";
          d.boss.hp = 300;
          d.boss.maxHP = 300;
          d.boss.x = 140;
          d.boss.guard = false;
          d.player = { x: -140, z: 0, h: 0, vy: 0, grounded: true };
          duel.reset();
          weapon.start(false);
        }
        d.hp = 100;
        d.age = 0;
        d.retries = retries;
        d.castQueue = [];
        d.castPose = 0;
        d.attackTimer = 2.3;
        d.invulnerable = 1;
        for (const k of order) d.cooldowns[k] = 0;
      } else if (d.phase === "defeated" && d.age > 3.2) {
        d.phase = "choice";
        d.rebuild = 3;
        kit.complete();
      }
      for (const f of d.effects) {
        f.time += dt;
        if (f.kind === "terrain" && f.time > 0.42 && !f.flightCue) {
          f.flightCue = true;
          if (d.stage !== 2) sfx("lucid_pillar_flight", 0.55);
        }
        if (f.kind === "terrain" && f.time > 1.02 && !f.hit) {
          f.hit = true;
          if (d.stage !== 2) {
            d.boss.guard = false;
            d.boss.stun = 0.8;
            d.hazards = [];
            hitBoss(f.damage, f.kind);
            sfx("lucid_pillar_impact", 0.65);
          }
          if (d.stage !== 2) {
            d.trauma = 0.55;
            burst(f.x, f.z, 30, 28);
          }
        }
        if (f.kind === "mirror" && f.time > 1 && !f.hit) {
          f.hit = true;
          if (d.stage !== 2) hitBoss(f.damage, f.kind);
          d.trauma = d.stage === 2 ? 0.12 : 0.35;
        }
        if (f.kind === "volley" && f.time > 0.4 && f.shots < f.total && f.time > 0.4 + f.shots * 0.09) {
          f.shots++;
          if (d.stage !== 2) d.crystals.push({ x: f.x, z: f.z, h: 50, age: 0, damage: 1.6 + d.upgrades.volley * 0.5 });
          sfx("lucid_volley_shot", 0.28);
        }
      }
      d.effects = d.effects.filter((f) => f.time < f.duration);
      for (const c of d.crystals) {
        c.age += dt;
        const dx = d.boss.x - c.x, dz = d.boss.z - c.z, len = Math.max(1, Math.hypot(dx, dz));
        c.x += dx / len * 380 * dt;
        c.z += dz / len * 380 * dt;
        if (len < 18) {
          hitBoss(c.damage, "volley");
          c.age = 3;
        }
      }
      d.crystals = d.crystals.filter((c) => c.age < 2.5);
      for (const f of d.particles) {
        f.life -= dt;
        f.x += f.vx * dt;
        f.z += f.vz * dt;
        f.h += f.vh * dt;
        f.vh -= 35 * dt;
      }
      d.particles = d.particles.filter((f) => f.life > 0);
      sprites.update(d, dt);
      sync();
    }
    function hint() {
      toast(d.stage === 1 ? "四种护盾依次变化：层岩→星陨柱两次，流光→镜雨六枚，噪梦→回梦，反照→环盾挡下一击。当前：" + wards.hint() + "。降维镜可直接破任何盾，基础冷却14秒。破盾后8秒内用梦术输出；点地面或WASD躲攻击。" : d.stage === 2 ? "点一下追光或空格，短暂冲刺。光条耗尽后再点可续上。右手滑放星陨柱、降维镜、回梦或镜雨，至少折路两次来解开逃逸结。梦路松动时同一技能能追近更多；1D降维镜基础冷却10秒，第一阶段仍14秒。裂隙前点按追光或用环盾。" : "双弧、返斩、高低月刃、镜刺、坠斩都有预告。左右移动靠近BOSS，按住斩/J连击，第三斩凝棱破架。跃/空格跨过低刀，空中再按可掠步（键盘Shift也可），守/K挡刀；及时格挡或四次有效命中奖励归线。共鸣满后点万梦归一/L，靠近释放。");
    }
    function sync() {
      var _a2, _b2;
      el("game").dataset.bossStage = String(d.stage);
      const phaseNames = { execution: "镜刃终式 · 收梦", "chase-ready": "Ⅱ · 一线逐光", betrayal: "梦术失联 · 无相的伏击", arming: "万梦聚于此身 · 归梦刃", reveal: "Ⅰ · 空壳神像", battle: "Ⅰ · 空壳神像", fold: "折梦 · 追上他", chase: "Ⅱ · 一线逐光", collide: "Ⅱ · 光与暗相撞", unfold: "破线 · 展开平面", enraged: "Ⅲ · 镜刃人形", defeated: "万梦正在相遇", choice: "万梦正在相遇", retry: "梦会接住你" };
      setText(el("boss-phase"), phaseNames[d.phase]);
      setText(el("boss-inheritance"), d.legacy.practice ? "试演 · 尚无往事，五技使用基础形态" : "携梦 " + d.legacy.decisionCount + " · 远行 " + d.legacy.released + " / 留梦 " + d.legacy.kept + " · 记忆 " + d.legacy.memories);
      const pursuing = d.stage === 2;
      const portion = clamp(pursuing ? ((_a2 = d.pursuit) == null ? void 0 : _a2.progress) || 0 : d.boss.hp / d.boss.maxHP, 0, 1);
      const percent = portion > 0 && portion < 1 ? Math.min(99, Math.ceil(portion * 100)) : Math.round(portion * 100);
      const meterLabel = pursuing ? "追近无相" : "无相 · 生命";
      if (meterStage !== d.stage || meterPercent !== percent) {
        hud.classList.toggle("pursuit-meter", pursuing);
        meter.classList.toggle("delayed-loss", meterStage === d.stage && !pursuing && percent < meterPercent);
        meterStage = d.stage;
        meterPercent = percent;
        setText(el("boss-meter-label"), meterLabel);
        setText(el("boss-meter-value"), percent + "%");
        meter.setAttribute("aria-label", meterLabel);
        meter.setAttribute("aria-valuenow", String(percent));
      }
      meter.style.setProperty("--boss-meter", String(portion));
      setText(el("boss-heart"), "梦心 " + Math.ceil(d.hp));
      el("boss-heart-fill").style.transform = "scaleX(" + d.hp / 100 + ")";
      const warning = d.hazards.find((h) => !h.done), names = { reversal: "归鞘回轮 · 跃过低刃，落地避开回刃", refraction: "折射弧雨 · 看红色弧线，移动或守住镜晶", eclipse: "蚀月三重奏 · 按节奏跃过地面光环", afterimage: "无相残响 · 连续守 / 掠出交叉刀圈", shatterfield: "坠镜星庭 · 移入蓝色镜隙", cathedral: "花窗审判 · 沿蓝色镜隙移动", fold: "折界横断 · 跃 → 落 → 跃", moonfall: "镜海蚀月 · 靠近蓝色月心", riposte: "回身三连 · 连续守 / 退出刀圈", pursuit: "镜步换位 · 换位后跃 / 守", rising: "升月挑斩 · 横移离开 / 守", rain: "镜雨将至 · 离开光圈 / 环盾", beam: "断梦光束 · 横向躲避 / 环盾", orbs: "暗潮追忆 · 移动离开 / 回梦", cross: "双弧连斩 · 守住两刀 / 空中掠", crescent: "高低月刃 · 跃过低刃，留意高刃", mirrors: "镜棱追刺 · 离开预告落点", dive: "踏空坠斩 · 移出落点，再跃过震波", storm: "碎界剑雨 · 移动穿过镜隙", iaido: "居合返斩 · 跃 / 守后反击", moon: "月轮横扫 · 跃过地面刀光", guard: "镜刃招架 · 第三斩凝棱破架", rift: "时空撕裂 · 追光加速 / 环盾" };
      setText(el("boss-warning"), warning ? names[warning.kind] : ((_b2 = d.feedback) == null ? void 0 : _b2.text) || "");
      el("boss-warning").classList.toggle("urgent", !!warning);
      cue.hidden = d.stage !== 3 || d.phase === "arming";
      setText(cue, el("boss-warning").textContent);
      cue.classList.toggle("urgent", !!warning);
      const playable = ["battle", "enraged", "chase"].includes(d.phase);
      actionButton.hidden = d.stage === 3 || !["chase-ready", "reveal", "battle", "enraged", "chase"].includes(d.phase);
      actionButton.disabled = d.phase === "reveal" && d.age < 2.6 || playable && d.stage !== 2 && d.dashCD > 0;
      const actionMarkup = d.phase === "chase-ready" ? '<span>开始追光</span><small>点按 · 空格</small><i class="pursuit-charge" aria-hidden="true"></i>' : d.phase === "reveal" ? "<span>唤醒终梦</span><small>往事，会成为你的力量</small>" : d.stage === 2 ? '<span>追光！</span><small>点按 · 空格</small><i class="pursuit-charge" aria-hidden="true"></i>' : d.stage === 3 ? "<span>跃</span><small>SPACE · 避刀</small>" : "<span>闪身</span><small>闪避来袭</small>";
      if (actionButton.innerHTML !== actionMarkup) actionButton.innerHTML = actionMarkup;
      actionButton.style.setProperty("--pursuit-charge", String(clamp(d.boost / (window.DREAM_PURSUIT_CONFIG.boostSeconds || 1), 0, 1)));
      if (el("game").dataset.bossStage !== String(d.stage)) el("game").dataset.bossStage = String(d.stage);
      if (el("game").dataset.bossPhase !== d.phase) el("game").dataset.bossPhase = d.phase;
      if (d.stage !== 3) interfaceView.render(d, tuning, () => "");
      for (const [i, k] of order.entries()) {
        const b = el("spell-" + k);
        b.classList.remove("locked", "learn-target");
        b.setAttribute("aria-label", String(i + 1) + " " + interfaceView.metadata[k].name);
        b.disabled = !playable || d.cooldowns[k] > 0 || d.castQueue.includes(k);
        b.classList.toggle("casting", d.castPose > 0 && d.castKind === k);
        setText(b.querySelector("small"), d.castQueue.includes(k) ? "蓄势" : d.cooldowns[k] > 0 ? d.cooldowns[k].toFixed(1) + "秒" : String(i + 1) + " · 就绪");
      }
      el("spell-bar").hidden = d.stage === 3;
      weapon.sync();
      wards.sync();
      if (d.stage !== 1) for (const k of order) el("spell-" + k).classList.remove("ward-answer", "ward-universal");
      setText(el("goal-title"), phaseNames[d.phase]);
      setText(el("goal-detail"), d.stage === 1 ? "辨认梦壳 · 高亮技能破盾 · 抓住破绽" : d.stage === 2 ? "点按追光 · 迎着裂隙追上无相" : "左右移动 · 跃过刀光 · 打断招架");
      setText(el("fragment-count"), "梦心 " + Math.ceil(d.hp));
      setText(el("dimension-status"), "2.5D → 1D → 2D · 终梦");
      setText(el("objective"), "让所有来过的梦，拥有归处");
    }
    function ring(x, y, r, ratio = 1, color = "#d2c6e9", width = 1) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.ellipse(x, y, Math.max(0.01, r), Math.max(0.01, r * ratio), 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    function drawBackground() {
      ctx.fillStyle = "#151e39";
      ctx.fillRect(0, 0, 480, 854);
      const im = images.finale;
      if ((im == null ? void 0 : im.complete) && im.naturalWidth) {
        const h = 880, w = h * im.naturalWidth / im.naturalHeight, x = (480 - w) / 2 + state.pointer.x * 6;
        ctx.drawImage(im, x, -13, w, h);
      }
      const shade = ctx.createLinearGradient(0, 0, 0, 854);
      shade.addColorStop(0, "#121c3650");
      shade.addColorStop(0.52, "#121c3600");
      shade.addColorStop(1, "#0c1735e0");
      ctx.fillStyle = shade;
      ctx.fillRect(0, 0, 480, 854);
      const t = state.reduced ? 0 : d.visualTime;
      for (let i = 0; i < 18; i++) {
        const yy = 540 + i * 12;
        ctx.strokeStyle = i % 3 ? "#b7d7eb0d" : "#e5bfdc16";
        ctx.beginPath();
        ctx.moveTo(0, yy);
        ctx.bezierCurveTo(110, yy - 6 * Math.sin(t * 0.8 + i), 330, yy + 4 * Math.cos(t + i), 480, yy);
        ctx.stroke();
      }
      ambient(state, 0.6);
    }
    function arena() {
      const side = d.side || 0, fold = d.fold || 0;
      for (let i = 0; i < 12; i++) {
        const a = i * Math.PI / 6, b = a + Math.PI / 6 - 0.05, pts = [[Math.cos(a) * 223, Math.sin(a) * 168], [Math.cos(b) * 223, Math.sin(b) * 168], [Math.cos(b) * 179, Math.sin(b) * 127], [Math.cos(a) * 179, Math.sin(a) * 127]].map(([x, z]) => project(x, z, 0));
        polygon(pts.map((q) => [q.x, q.y]), ["#6f81a52b", "#d4bbd72a", "#8aa3bd26"][i % 3], "#e0d1ef66");
        const bottom = pts.map((q) => [q.x, q.y + 12 * (1 - fold)]);
        polygon([pts[0], pts[1]].map((q) => [q.x, q.y]).concat([bottom[1], bottom[0]]), "#17264488", "#bcc9e522");
      }
      if (side > 0.5) {
        const a = project(-225), b = project(225);
        ctx.strokeStyle = "#e5d8f0";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
        for (let i = 0; i < 9; i++) {
          const x = -220 + i * 54, p = project(x);
          polygon([[p.x, p.y], [p.x + 43, p.y], [p.x + 20, p.y + 18 * (1 - fold)]], "#94a4ce25", "#d6c5ea44");
        }
      }
    }
    function bossSprite() {
      if (d.endless && d.phase === "endless-rest" && d.boss.hp <= 0) return;
      if (d.phase === "execution") {
        const f = d.execution, b = project(f.bx, 0);
        if (executionTime(f) < 0.28) sprites.paint(f.pose, b.x, b.y, f.face, 1);
        return;
      }
      const q = bossPoint(), im = d.stage === 3 ? images.bossTachi : images.boss, pose = d.boss.stun > 0 ? 3 : d.boss.pose || 0;
      ctx.save();
      if (["defeated", "choice"].includes(d.phase)) ctx.globalAlpha = d.phase === "choice" ? 0 : 1 - ease(d.age / 1.6);
      else if (d.phase === "fold") ctx.globalAlpha = 1 - ease(d.age / 1.4);
      if (d.boss.flash > 0) {
        ctx.shadowColor = "#f4d9f5";
        ctx.shadowBlur = 18;
      }
      const squeeze = d.effects.find((f) => f.kind === "mirror"), collapse = squeeze ? Math.sin(clamp(squeeze.time / 1.25) * Math.PI) : 0;
      ctx.translate(q.x, q.y - 65);
      ctx.scale(Math.max(0.08, 1 - collapse * 0.9), 1);
      ctx.translate(-q.x, -q.y + 65);
      const size = d.stage === 3 ? 155 : 200, hover = d.stage === 1 ? Math.sin((state.reduced ? 0 : d.visualTime) * 1.7) * 5 : 0;
      if ((im == null ? void 0 : im.complete) && im.naturalWidth) {
        if (d.stage === 3) {
          sprites.draw(d, q.x, q.y);
        } else {
          const h = size * im.naturalHeight / im.naturalWidth;
          const m = sprites.describe().motion;
          window.DreamActorMotion.paint(ctx, im, [0, 0, im.naturalWidth, im.naturalHeight], [q.x - size / 2, q.y - h + hover, size, h], m, state.reduced);
        }
      } else {
        ring(q.x, q.y - 115, 35, 1, "#dbc3e9", 2);
        polygon([[q.x, q.y - 100], [q.x - 55, q.y], [q.x + 55, q.y]], "#8b79a5", "#dbc3e9");
      }
      ctx.restore();
      if (d.phase === "fold") {
        const f = d.fold;
        for (let i = 0; i < 22; i++) {
          const a = i * 2.4, r = (1 - f) * (38 + i % 6 * 12), x = q.x + Math.cos(a) * r, y = q.y - 80 * (1 - f) + Math.sin(a) * r;
          polygon([[x - 3 * (1 - f) - 1, y], [x, y - 8 * (1 - f) - 2], [x + 5 * (1 - f) + 1, y + 3]], ["#bddcf0aa", "#e4bfdbaa", "#c7b8ecaa"][i % 3]);
        }
        ctx.save();
        ctx.globalAlpha = f;
        ctx.fillStyle = "#281931";
        ctx.strokeStyle = "#dbc1f0";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(q.x, q.y, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      if (d.stage === 1) {
        const t = state.reduced ? 0 : d.visualTime;
        for (let i = 0; i < 4; i++) {
          ctx.strokeStyle = ["#e9bfdb66", "#b7dcf47a"][i % 2];
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(q.x + (i - 1.5) * 27, q.y - 130);
          ctx.bezierCurveTo(q.x + Math.sin(t + i) * 80, q.y - 70, q.x + Math.cos(t + i) * 100, q.y - 15, q.x + (i - 1.5) * 35, q.y + 25);
          ctx.stroke();
        }
      }
      if (d.boss.guard) {
        ring(q.x, q.y - 58, 57, 0.9, "#b7dff4aa", 2);
        for (let i = 0; i < 5; i++) star(q.x + Math.cos(i * 1.26) * 58, q.y - 58 + Math.sin(i * 1.26) * 52, 3, 0.8);
      }
    }
    function hero() {
      var _a2, _b2;
      const p = d.player, q = project(p.x, p.z, p.h);
      ctx.save();
      if (d.phase === "fold") {
        ctx.globalAlpha = d.fold;
        ctx.fillStyle = "#e1e8ff";
        ctx.beginPath();
        ctx.arc(q.x, q.y, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1 - d.fold;
      }
      if (d.invulnerable > 0) ctx.globalAlpha = 0.6 + Math.sin(d.visualTime * 25) * 0.25;
      ring(q.x, q.y + p.h * 0.85, 16, 0.3, "#bbcce84a");
      if (d.dash > 0) {
        for (let i = 1; i < 5; i++) {
          ctx.globalAlpha = 0.12;
          polygon([[q.x + i * 9, q.y - 25], [q.x + i * 8 - 9, q.y], [q.x + i * 8 + 8, q.y]], "#d2cee7");
        }
        ctx.globalAlpha = 1;
      }
      window.drawDreamHero(ctx, polygon, q.x, q.y, { walk: (_a2 = state.gait) == null ? void 0 : _a2.active, phase: (_b2 = state.gait) == null ? void 0 : _b2.phase, time: d.visualTime });
      if (d.castPose > 0) {
        const a = Math.sin((1 - d.castPose / 0.7) * Math.PI), to = bossPoint(), vx = (to.x - q.x) / Math.max(1, Math.abs(to.x - q.x));
        ctx.strokeStyle = "#e5d5f1";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(q.x - 4, q.y - 19);
        ctx.lineTo(q.x - 10 - a * 7, q.y - 17 - a * 11);
        ctx.moveTo(q.x + 4, q.y - 19);
        ctx.lineTo(q.x + vx * 15, q.y - 20 - a * 12);
        ctx.stroke();
        ring(q.x + vx * 15, q.y - 20 - a * 12, 4 + a * 5, 1, "#d2c8f5");
      }
      if (d.shield > 0) {
        for (let i = 0; i < 8; i++) {
          const a = i * Math.PI / 4, b = a + Math.PI / 4;
          polygon([[q.x + Math.cos(a) * 35, q.y - 16 + Math.sin(a) * 36], [q.x + Math.cos(b) * 35, q.y - 16 + Math.sin(b) * 36], [q.x, q.y - 16]], i % 2 ? "#bcdef410" : "#e4bde71c", "#d1d3f17d");
        }
      }
      ctx.restore();
    }
    function effects() {
      for (const f of d.effects) {
        const q = project(f.x, f.z, 0), u = clamp(f.time / f.duration);
        ctx.save();
        if (f.kind === "terrain") pillarVFX.effect(__spreadProps(__spreadValues({}, f), { tx: f.x, tz: f.z + 60, sx: -70, sy: 270, radius: 90, level: d.upgrades.terrain }));
        if (f.kind === "mirror") {
          const v = 1 - ease(f.time / 1.05), bp = bossPoint();
          for (const side of [-1, 1]) {
            const x = bp.x + side * (65 * v + 5);
            polygon([[x, bp.y - 165], [x + side * 16, bp.y - 150], [x + side * 16, bp.y - 14], [x, bp.y]], side < 0 ? "#a7d4f66b" : "#e1bce370", "#f4dcff");
          }
          if (f.time > 0.5) {
            ctx.globalCompositeOperation = "screen";
            ctx.strokeStyle = "#f1dcfc";
            ctx.lineWidth = 1;
            for (let i = 0; i < 8; i++) {
              ctx.beginPath();
              ctx.moveTo(bp.x - 65 * v, bp.y - 145 + i * 18);
              ctx.lineTo(bp.x + 65 * v, bp.y - 145 + i * 18);
              ctx.stroke();
            }
          }
        }
        if (f.kind === "pulse") {
          const p = project(d.player.x, d.player.z);
          for (let i = 0; i < 3; i++) ring(p.x, p.y, Math.max(2, u * 180 - i * 20), 0.45, ["#bddff2", "#dfbadd", "#c9b7ef"][i], 2 * (1 - u));
          for (let i = 0; i < 8; i++) {
            const a = i * Math.PI / 4;
            polygon([[p.x, p.y], [p.x + Math.cos(a) * u * 100, p.y + Math.sin(a) * u * 50], [p.x + Math.cos(a + 0.5) * u * 60, p.y + Math.sin(a + 0.5) * u * 30]], "#dabee323");
          }
        }
        if (f.kind === "volley") {
          const birth = ease(f.time / 0.4), death = f.time > 1.1 ? 1 - ease((f.time - 1.1) / 0.4) : 1, v = birth * death;
          for (let i = 0; i < 7; i++) {
            const a = i * 2.4, r = (1 - birth) * 55;
            polygon([[q.x + Math.cos(a) * r - 5, q.y - 48 + Math.sin(a) * r], [q.x + Math.cos(a) * r + 4, q.y - 54 + Math.sin(a) * r], [q.x + Math.cos(a) * r + 5, q.y - 40 + Math.sin(a) * r]], "#cccfed88");
          }
          ctx.globalAlpha = v;
          polygon([[q.x - 24, q.y - 20], [q.x - 24, q.y - 77], [q.x, q.y - 100], [q.x + 24, q.y - 77], [q.x + 24, q.y - 20]], "#8dabc050", "#e5d0f3");
          const im = images.finale;
          if ((im == null ? void 0 : im.complete) && im.naturalWidth) {
            ctx.save();
            ctx.beginPath();
            ctx.moveTo(q.x - 20, q.y - 24);
            ctx.lineTo(q.x - 20, q.y - 74);
            ctx.lineTo(q.x, q.y - 93);
            ctx.lineTo(q.x + 20, q.y - 74);
            ctx.lineTo(q.x + 20, q.y - 24);
            ctx.clip();
            ctx.drawImage(im, q.x - 70 - f.time * 8, q.y - 120, 140, 160);
            ctx.fillStyle = "#d4d3f24d";
            ctx.fillRect(q.x - 20, q.y - 90, 40, 75);
            ctx.restore();
          }
        }
        ctx.restore();
      }
      for (const c of d.crystals) {
        const q = project(c.x, c.z, c.h);
        polygon([[q.x - 3, q.y], [q.x, q.y - 12], [q.x + 4, q.y], [q.x, q.y + 6]], "#dde8ff", "#d4bce8");
      }
    }
    function lineScene() {
      var _a2;
      ctx.fillStyle = "#11183568";
      ctx.fillRect(0, 280, 480, 265);
      const t = state.reduced ? 0 : d.visualTime, collision = d.phase === "collide", u = collision ? Math.min(d.age, 3.8499) % 0.55 / 0.55 : 0, opening = d.phase === "unfold" ? window.dreamClashPose(d.age, true).opening : 0, curve = (state.reduced ? 0.12 : d.curve) * (1 - opening);
      const pathY = (x) => mix(430, 472, opening) + Math.sin(x * 0.012 - t * 3) * 42 * curve + Math.sin(x * 0.029 + t) * 17 * curve;
      if (collision || d.phase === "unfold") {
        const impact = window.dreamClashPose(d.age, d.phase === "unfold").impact;
        if (impact > 0) {
          ctx.save();
          ctx.globalAlpha = impact * 0.8;
          ring(240, pathY(240), 8 + (1 - impact) * 70, impact, "#ebd5ee", 2.5);
          ctx.restore();
        }
      }
      pursuit.back(pathY, 145, 145 + Math.min(250, d.gap * 0.85));
      for (let j = 0; j < 3; j++) {
        ctx.strokeStyle = ["#efd7ff", "#a8d9ff", "#c197ed"][j];
        ctx.globalAlpha = j === 0 ? 0.9 : 0.22;
        ctx.lineWidth = j === 0 ? 2 : 1;
        ctx.beginPath();
        for (let x = -30; x <= 510; x += 5) {
          const y = pathY(x) + j * 5;
          if (x === -30) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      const recoil = d.phase === "unfold" ? window.dreamClashPose(d.age, true) : null, px = recoil ? 240 + recoil.player * 0.86 : collision ? window.dreamClashPose(d.age).player : 145, bx = recoil ? 240 + recoil.boss * 0.86 : collision ? window.dreamClashPose(d.age).boss : 145 + Math.min(250, d.gap * 0.85);
      for (const [actor, x, color, r] of [["hero", px, "#e3e9ff", 6], ["boss", bx, "#bd91d0", 8]]) {
        const hero2 = actor === "hero", key = hero2 ? "player" : "boss";
        if ((collision || recoil) && !state.reduced) for (let lag = 4; lag > 0; lag--) {
          const past = window.dreamClashPose(Math.max(0, d.age - lag * 0.018), !!recoil), xx = recoil ? 240 + past[key] * 0.86 : past[key], yy = pathY(xx) + (recoil ? past[key + "Lift"] : Math.sin(clamp(u - lag * 0.035) * Math.PI) * Math.sin(d.collisions * 2.4) * (hero2 ? 48 : -48));
          ctx.save();
          ctx.fillStyle = color;
          ctx.globalAlpha = 0.11 * (5 - lag);
          ctx.beginPath();
          ctx.ellipse(xx, yy, r * 0.7, r * 0.4, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        const y = pathY(x) + (recoil ? recoil[key + "Lift"] : collision ? Math.sin(Math.min(1, u / 0.45) * Math.PI) * Math.sin(d.collisions * 2.4) * (hero2 ? 48 : -48) : 0), stretch = recoil && !state.reduced ? 1 + Math.min(1.1, Math.abs(recoil[key + "Velocity"]) / 1100) : 1;
        ctx.save();
        ctx.shadowColor = color;
        ctx.shadowBlur = 22;
        ctx.fillStyle = hero2 ? "#eef1ff" : "#271536";
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.ellipse(x, y, r * stretch, r / Math.sqrt(stretch), 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ring(x, y, r + 6, 0.9, color);
        ctx.shadowBlur = 0;
        ctx.fillStyle = "#e5d6f3";
        ctx.font = "14px Microsoft YaHei";
        ctx.textAlign = "center";
        ctx.fillText(Math.abs(px - bx) < 24 ? "" : hero2 ? "你" : "无相", x, y - 20);
        ctx.restore();
      }
      if (d.phase === "chase" && ((_a2 = d.chaseFlash) == null ? void 0 : _a2.time) < 1.25) {
        const f = d.chaseFlash, v = clamp(f.time / 1.25), fade = 1 - v, y = pathY(px), target = bx;
        ctx.save();
        ctx.globalAlpha = fade;
        if (f.kind === "shield") {
          for (let i = 0; i < 3; i++) ring(px, y, 17 + i * 6, 0.9, ["#bed6e7", "#d8c7df", "#c1b7d6"][i], 1.5);
        }
        if (f.kind === "terrain") {
          for (let i = 0; i < 6; i++) {
            const x = mix(px, target, (i + ease(v)) / 7), yy = pathY(x);
            polygon([[x - 11, yy], [x, yy - 25 * fade], [x + 12, yy], [x, yy + 13 * fade]], "#b9c9de55", "#d8c7df");
          }
        }
        if (f.kind === "mirror") {
          const x = mix(px, target, 0.6), yy = pathY(x);
          polygon([[x, yy - 63], [x + 16, yy], [x, yy + 63], [x - 16, yy]], "#c4badc55", "#e2d5e9");
          ctx.beginPath();
          ctx.moveTo(px, y);
          ctx.quadraticCurveTo(x, yy - 80 * fade, target, pathY(target));
          ctx.strokeStyle = "#d7bfdc";
          ctx.lineWidth = 2;
          ctx.stroke();
        }
        if (f.kind === "pulse") {
          for (let i = 0; i < 3; i++) ring(px, y, 18 + v * 95 + i * 12, 0.6, ["#d8c4df", "#b9d1e2", "#bdb4d5"][i], 1.5);
        }
        if (f.kind === "volley") {
          for (let i = 0; i < 5; i++) {
            const u2 = clamp(v * 1.6 - i * 0.09), x = mix(px, target, u2), yy = pathY(x) - Math.sin(u2 * Math.PI) * (24 + i * 8);
            star(x, yy, 3, fade);
          }
        }
        ctx.restore();
      }
      pursuit.front(pathY, px, bx);
      for (let i = 0; i < 16; i++) {
        const x = 480 - (t * (d.speed || 200) * 1.1 + i * 51) % 580, y = 260 + i * 23;
        ctx.strokeStyle = i % 2 ? "#b9d4ee24" : "#e4bddb24";
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - 20 - (d.boost > 0 ? 45 : 0), y);
        ctx.stroke();
      }
      for (const h of d.hazards) {
        const x = 320 - h.time * 110, y = pathY(x);
        bossVFX.rift(h, x, y);
      }
      if (collision) {
        pursuit.clash(240, pathY(240), u);
        ring(240, pathY(240), 15 + u * 85, 0.7, "#e5cfee" + Math.round((1 - u) * 255).toString(16).padStart(2, "0"), 2);
      }
    }
    function outcome() {
      var _a2;
      if (!d.finalLegacy) return;
      const route = d.finalLegacy.route, u = state.mode === "ending" ? 1 : ease((((_a2 = d.choice) == null ? void 0 : _a2.time) || 0) / 3.5), t = state.reduced ? 0 : state.time;
      if (route !== "守梦星海") {
        ctx.save();
        ctx.globalAlpha = u;
        const dawn = ctx.createRadialGradient(240, 340, 4, 240, 340, 340);
        dawn.addColorStop(0, "#ffe3edbd");
        dawn.addColorStop(0.3, "#edc5e15a");
        dawn.addColorStop(1, "#b7d7f000");
        ctx.fillStyle = dawn;
        ctx.fillRect(0, 120, 480, 580);
        for (let i = 0; i < 12; i++) {
          const x = 50 + i * 35, y = 380 - (t * 12 + i * 29) % 230;
          ctx.strokeStyle = "#e7d9fb99";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(x - 6, y + 2);
          ctx.quadraticCurveTo(x - 3, y - 3, x, y);
          ctx.quadraticCurveTo(x + 4, y - 5, x + 9, y - 2);
          ctx.stroke();
        }
        for (let i = 0; i < 7; i++) {
          ctx.strokeStyle = "#efd4ec29";
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.moveTo(240, 335);
          ctx.lineTo(i * 90 - 30, 90);
          ctx.stroke();
        }
        ctx.restore();
      }
      if (route !== "归航黎明") {
        ctx.save();
        ctx.globalAlpha = u;
        for (let i = 0; i < 26; i++) {
          const a = i * 2.4 + t * 0.02, r = 70 + i % 6 * 25, x = 240 + Math.cos(a) * r, y = 365 + Math.sin(a) * r * 0.65;
          star(x, y, 2 + i % 3, 0.65);
          if (i % 3 === 0) {
            ring(x, y, 7, 0.6, "#cbbdf066");
            ctx.strokeStyle = "#cbc5ed44";
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(240 + Math.cos(a + 2.4) * r, 365 + Math.sin(a + 2.4) * r * 0.65);
            ctx.stroke();
          }
        }
        ring(240, 365, 190, 0.6, "#bbd9ee55");
        ctx.restore();
      }
    }
    function draw() {
      bossVFX.beginFrame();
      ctx.save();
      const camera = executionCamera();
      ctx.translate(240, 350);
      ctx.scale(camera.zoom, camera.zoom);
      ctx.translate(-camera.x, -camera.y);
      drawBackground();
      if (state.mode === "ending") {
        ctx.restore();
        outcome();
        return;
      }
      ctx.save();
      const shake = state.reduced ? 0 : d.trauma * d.trauma;
      ctx.translate(Math.sin(d.visualTime * 43) * shake * 5, Math.sin(d.visualTime * 53) * shake * 3);
      if (d.stage === 2 && d.phase !== "unfold") {
        lineScene();
      } else {
        arena();
        if (d.stage === 3) duel.drawArena();
        else for (const h of d.hazards) bossVFX.legacy(h, "back");
        if (d.phase === "unfold") {
          lineScene();
        } else {
          bossSprite();
          wards.draw();
          if (d.phase === "defeated") bossVFX.dissolve(d.age);
          if (d.phase === "reveal") {
            const q = project(d.player.x, d.player.z);
            const u = ease(d.age / 2.2);
            for (let i = 0; i < 9; i++) {
              const a = i * 2.4;
              star(q.x + Math.cos(a) * (1 - u) * 90, q.y - 15 + Math.sin(a) * (1 - u) * 55, 2, (1 - u) * 0.7);
            }
            ctx.strokeStyle = "#c9c7df88";
            ctx.beginPath();
            ctx.ellipse(q.x, q.y, 20 + u * 80, 6 + u * 22, 0, 0, Math.PI * 2);
            ctx.stroke();
          }
          if (d.stage === 3) {
            weapon.draw();
            duel.draw();
          } else {
            hero();
            for (const h of d.hazards) bossVFX.legacy(h, "front");
          }
          effects();
        }
      }
      for (const f of d.particles) {
        const q = project(f.x, f.z, f.h);
        ctx.globalAlpha = clamp(f.life / f.max);
        polygon([[q.x - 2, q.y], [q.x, q.y - 5], [q.x + 3, q.y + 2]], f.color);
      }
      ctx.globalAlpha = 1;
      ctx.restore();
      drawExecution();
      ctx.restore();
      rhythm.draw();
      marks.draw();
      relics.draw();
      actionFX.draw();
      presentation.draw();
      outcome();
      if (d.choice || d.phase === "defeated") {
        const u = d.choice ? ease(d.choice.time / 3.5) : ease(d.age / 3.2), t = state.reduced ? 0 : d.visualTime;
        for (let i = 0; i < 40; i++) {
          const a = i * 2.4 + t * 0.16, r = 150 * (1 - u) + 35;
          star(240 + Math.cos(a) * r, 415 + Math.sin(a) * r * 0.55, 2 + i % 4, u);
        }
      }
    }
    function describe() {
      var _a2, _b2, _c2;
      return __spreadProps(__spreadValues({}, d), { executionCamera: executionCamera(), executionActionTime: d.execution ? executionTime(d.execution) : null, executionReturn: d.execution ? ease((executionTime(d.execution) - 0.72) / 0.34) : null, presentation: presentation.describe(), rhythm: rhythm.describe(), actionFeedback: actionFX.describe(), relics: relics.describe(), combatFeedback: marks.describe(), ward: wards.describe(), pursuit: d.pursuit ? pursuit.describe() : null, particles: void 0, particleCount: d.particles.length, heroScreen: project(d.player.x, d.player.z, d.player.h), bossScreen: bossPoint(), projection: "shared world: x right, z depth, h up; fold=1 projects world to 1D", autoAim: true, clash: ["collide", "unfold"].includes(d.phase) ? window.dreamClashPose(d.age, d.phase === "unfold") : null, controls: {}, bossAnimation: sprites.describe(), bossVFX: bossVFX.describe(), assetsReady: { boss: !!((_a2 = images.boss) == null ? void 0 : _a2.naturalWidth), tachi: !!((_b2 = images.bossTachi) == null ? void 0 : _b2.naturalWidth), background: !!((_c2 = images.finale) == null ? void 0 : _c2.naturalWidth) }, mechanics: { movement: !["chase", "collide"].includes(d.phase), jump: d.stage === 3, legacy: d.legacy, choiceModel: "session local deterministic" } });
    }
    return { reset, update, draw, describe, command, groundClick, action, hint, cast, changeDimension: hint, collect: action, select: () => {
    }, dragStart: () => {
    }, dragMove: () => {
    }, dragEnd: () => {
    }, lighting: () => {
      const p = project(d.player.x, d.player.z, 20);
      return [__spreadProps(__spreadValues({}, p), { depth: 120, power: d.castPose > 0 ? 0.8 : 0.3 })];
    }, playChoice(kind, cb) {
      d.choice = { kind, time: 0 };
      d.finalLegacy = window.computeDreamLegacy(state.dreamTrace, kind);
      choiceDone = cb;
      burst(d.player.x, d.player.z, 20, 50);
    } };
  };
})();
