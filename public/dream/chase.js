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
  window.createDreamChase = function(kit) {
    const { state, app, canvas, toast } = kit, { ctx, images, polygon, star } = kit.renderer.levelKit, el = (id) => app.querySelector("#" + id);
    const floors = [{ a: 0, b: 360, h: 0 }, { a: 445, b: 820, h: 0 }, { a: 900, b: 1290, h: 18 }, { a: 1380, b: 1880, h: 18 }];
    let d, line = 0, shift = null, lastUI = "", jumpBuffer = 0, coyote = 0, upHeld = false;
    const floorAt = (x) => floors.find((f) => x >= f.a && x <= f.b);
    const p = (x, h = 0) => ({ x: 240 + (x - d.camera - 240) * d.lens.zoom + d.lens.shakeX, y: 440 + (500 - h * (1 - line) - 440) * d.lens.zoom + d.lens.y + d.lens.shakeY });
    function reset() {
      d = { chapter: 1, dimension: "plane", player: { x: 110, z: 0, h: 540, vy: 0, grounded: false }, monster: { x: -340, h: 210, vy: 0, expelled: false }, camera: -160, cameraVelocity: 0, lens: { zoom: 1, y: 0, shakeX: 0, shakeY: 0 }, shot: "establish", phase: "arrival", solved: false, rebuild: 0, grace: 1.4, veilPassed: false, inkFront: 0, finalLeap: false, jumpOrigin: null, target: null, checkpoint: 0, catches: 0, effects: [], feedback: null, hintTime: 0, choice: null, visited: ["plane"], transferred: false, age: 0, motionAge: 0, qte: null, qteRebound: null, misses: 0, monsterSpeed: 0, paceWave: 1, autoRunning: false, slowMotion: 1, beamTime: 0, floorDestroyed: false, floorTiles: [], arrivalBeat: "fall", repulsion: 0, leapQueued: false };
      d.floorTiles = floors.flatMap((f) => Array.from({ length: Math.ceil((f.b - f.a) / 52) }, (_, i) => ({ a: f.a + i * 52, b: Math.min(f.b, f.a + (i + 1) * 52), h: f.h, id: f.a + i * 17 })));
      line = 0;
      shift = null;
      lastUI = "";
      jumpBuffer = coyote = 0;
      upHeld = false;
      state.level = d;
      state.camera = d.camera;
      el("chapter-title").textContent = "噩梦 · 逐光之隙";
      el("chapter-kicker").textContent = "CHAPTER II · EVEN NIGHTMARES ARE DREAMS";
      sync();
      return d;
    }
    function free() {
      return state.mode === "game" && el("modal").hidden && state.fractureTime < 0;
    }
    function signal(text, kind = "light", x = d.player.x, h = d.player.h) {
      d.feedback = { text, kind, time: 0 };
      d.effects.push({ x, h, kind, time: 0 });
    }
    function ask(kind, title, label, detail) {
      kit.sfx("chase_warning", 0.32);
      d.phase = "qte";
      d.age = 0;
      d.qte = { kind, title, label, detail, duration: 5.5, remaining: 5.5 };
      d.slowMotion = 0.12;
      signal(title);
      sync();
    }
    function hint() {
      toast(d.qte ? d.qte.detail + "。点击画面中放大的「" + d.qte.label + "」，或按" + (d.qte.kind.startsWith("fold") ? "Q / E" : "空格 / E") + "。预警期间是慢动作；错过会在这一刻重试，不会重开全关。" : d.phase === "run" ? "角色正在自动逃跑。观察前方断裂处，维度切换和跳跃都会出现预警框，按提示即可。" : "先看身后的黑暗。梦境会在关键时刻放慢时间、给出明确按键；最后一跃和光束轰击后，噩梦也会重新成为梦。");
    }
    function confirmQTE() {
      if (!free() || !d.qte || d.qteRebound) return;
      const kind = d.qte.kind;
      kit.sfx({ "fold-in": "chase_fold_in", "fold-out": "chase_fold_out", run: "chase_run", leap: "chase_jump" }[kind], 0.42);
      d.qte = null;
      d.slowMotion = 1;
      d.age = 0;
      if (kind === "fold-in" || kind === "fold-out") {
        d.dimension = kind === "fold-in" ? "line" : "plane";
        shift = { time: 0, from: line, to: kind === "fold-in" ? 1 : 0, next: kind === "fold-in" ? "run-prompt" : "look-back" };
        d.phase = "folding";
        signal(kind === "fold-in" ? "化为光，逃出黑暗！" : "回到2D，前方光轨已断");
      } else if (kind === "run") {
        d.phase = "run";
        d.autoRunning = true;
        signal("跑！");
      } else {
        d.phase = "last-instant";
        d.leapQueued = true;
        d.autoRunning = false;
        signal("别怕，跳过来。", "dream");
      }
      sync();
    }
    function changeDimension(name) {
      var _a;
      if (d.qteRebound) return;
      if (name === "space") {
        signal("2.5D被噩梦封锁", "blocked");
        return;
      }
      if ((_a = d.qte) == null ? void 0 : _a.kind.startsWith("fold")) confirmQTE();
      else if (free()) signal("等预警出现，再按提示折维");
    }
    function command(code) {
      if (code === "KeyQ") changeDimension();
      else if (["Space", "KeyE", "Enter"].includes(code)) confirmQTE();
    }
    function action() {
      confirmQTE();
    }
    function recover(reason) {
      d.catches++;
      const x = d.checkpoint ? 1030 : 110, f = floorAt(x);
      Object.assign(d.player, { x, h: f.h, vy: 0, grounded: true });
      d.monster.x = x - 220;
      d.monster.h = f.h;
      d.inkFront = x - 250;
      d.grace = 2;
      d.target = null;
      d.dimension = "plane";
      line = 0;
      shift = null;
      d.finalLeap = false;
      jumpBuffer = 0;
      signal(reason + " · 梦把你送回安全处", "blocked");
      sync();
    }
    function reboundDarkness(dt) {
      const recoil = d.qteRebound;
      recoil.time += dt;
      const contact = 0.3, duration = 0.88;
      const approach = ease(recoil.time / contact);
      const progress = clamp((recoil.time - contact) / (duration - contact), 0, 1);
      if (recoil.time < contact) {
        d.monster.x = recoil.from + (recoil.contactX - recoil.from) * approach;
        d.inkFront = recoil.inkFrom + (recoil.contactX - recoil.inkFrom) * approach;
        return;
      }
      if (!recoil.hit) {
        recoil.hit = true;
        kit.sfx("chase_repulsion", 0.4);
      }
      const push = 1 - Math.pow(1 - progress, 3);
      d.monster.x = recoil.contactX + (d.player.x - 142 - recoil.contactX) * push;
      d.monster.h = state.reduced ? 0 : Math.sin(progress * Math.PI) * 29;
      d.inkFront = d.monster.x;
      if (progress === 1) {
        kit.sfx("chase_retry", 0.25);
        d.qte.remaining = d.qte.duration;
        d.qteRebound = null;
      }
    }
    function update(dt) {
      var _a, _b, _c, _d, _e, _f;
      if (!free()) return;
      d.age += dt;
      d.effects.forEach((e) => e.time += dt);
      d.effects = d.effects.filter((e) => e.time < 1.1);
      if (d.feedback) {
        d.feedback.time += dt;
        if (d.feedback.time > 1.5) d.feedback = null;
      }
      const worldDt = dt * (((_a = d.qte) == null ? void 0 : _a.remaining) > 0 ? 0.12 : 1);
      d.motionAge += worldDt;
      d.paceWave = 0.9 + Math.sin(d.motionAge * 2.1) * 0.15 + Math.sin(d.motionAge * 4.3) * 0.07;
      const target = (d.phase === "arrival" ? 0.22 : 1) * (165 + clamp((d.player.x - d.monster.x - 100) * 1.1, 0, 230)) * (1 - Math.exp(-d.motionAge / 3)) * d.paceWave;
      d.monsterSpeed += (target - d.monsterSpeed) * (1 - Math.exp(-worldDt * 3));
      if (d.phase === "arrival") {
        const t = d.age;
        d.arrivalBeat = t < 1.2 ? "fall" : t < 2.2 ? "rise" : t < 4.25 ? "look-dark" : "turn-run";
        d.player.h = 540 * (1 - ease(t / 1.2));
        d.player.grounded = t >= 1.2;
        d.monster.h = 210 * (1 - ease((t - 1.15) / 1.1));
        d.repulsion = t > 1.7 ? 1 : 0;
        d.monster.x += d.monsterSpeed * dt * (t > 2 ? 1 : 0.1);
        d.inkFront = d.monster.x;
        if (t > 1.18 && !d.landCue) {
          d.landCue = true;
          kit.sfx("transition_land", 0.36);
          signal("梦境接住了你", "dream");
        }
        if (t > 2.15 && !d.repelCue) {
          d.repelCue = true;
          kit.sfx("chase_repulsion", 0.38);
        }
        if (t >= 5.4) ask("fold-in", "黑暗来了！化为光", "切换维度", "梦境正在排斥黑暗——趁现在化为光逃离");
      } else if (d.phase === "qte") {
        if (d.qteRebound) reboundDarkness(dt);
        else {
          d.qte.remaining = Math.max(0, d.qte.remaining - dt);
          const distance = d.player.x - d.monster.x;
          d.monster.x += Math.min(d.monsterSpeed * worldDt, Math.max(0, distance - 12) * (1 - Math.exp(-dt * 0.42)));
          d.monster.h = 0;
          d.repulsion = Math.max(0, d.repulsion - dt * 0.3);
          d.inkFront = Math.max(d.inkFront, d.monster.x);
          if (d.qte.remaining === 0) {
            d.misses++;
            d.qteRebound = { time: 0, from: d.monster.x, inkFrom: d.inkFront, contactX: Math.max(d.monster.x, d.player.x - 32), hit: false };
          }
        }
      } else if (d.phase === "folding") {
        d.monster.x += Math.min(d.monsterSpeed * dt * 0.18, Math.max(0, d.player.x - d.monster.x - 14) * dt * 0.4);
        d.inkFront = d.monster.x;
        shift.time += dt;
        line = shift.from + (shift.to - shift.from) * ease(shift.time / (state.reduced ? 0.15 : 0.6));
        if (shift.time >= (state.reduced ? 0.15 : 0.6)) {
          const next = shift.next;
          shift = null;
          if (next === "run-prompt") ask("run", "光轨已经打开——", "跑！", "点击跑，角色会自动向前逃离");
          else {
            d.phase = "look-back";
            d.age = 0;
            kit.sfx("chase_whisper", 0.35);
          }
        }
      } else if (d.phase === "run") {
        d.player.x = Math.min(1240, d.player.x + 235 * dt);
        d.monster.x = Math.min(d.player.x - 70, d.monster.x + d.monsterSpeed * dt);
        d.inkFront = Math.max(d.inkFront, d.monster.x);
        state.moving = true;
        if (d.player.x >= 1240) {
          d.autoRunning = false;
          ask("fold-out", "前方光轨断裂！", "回到2D", "按下维度键，恢复形体准备跳跃");
        }
      } else if (d.phase === "look-back") {
        d.monster.x += Math.min(d.monsterSpeed * dt * 0.34, Math.max(0, d.player.x - d.monster.x - 16) * dt * 0.7);
        d.inkFront = Math.max(d.inkFront, d.monster.x);
        if (d.age > 2.5) ask("leap", "梦境深处：别怕，跳过来。", "跳！", "现在按下跳跃，梦境会帮你越过断口");
      } else if (d.phase === "last-instant") {
        const gap2 = d.player.x - d.monster.x;
        d.monster.x += Math.min(d.monsterSpeed * dt * 0.35, Math.max(0, gap2 - 8) * dt * 3.2);
        d.inkFront = d.monster.x;
        if (gap2 < 29 || d.age > 1) {
          d.phase = "jumping";
          d.age = 0;
          d.jumpFrom = d.player.x;
          d.player.grounded = false;
          kit.sfx("chase_jump", 0.36);
        }
      } else if (d.phase === "jumping") {
        const k = clamp(d.age / 1.15, 0, 1);
        d.player.x = d.jumpFrom + (1420 - d.jumpFrom) * ease(k);
        d.player.h = 18 + Math.sin(k * Math.PI) * 145;
        d.monster.x = Math.min(1260, d.monster.x + d.monsterSpeed * dt);
        d.inkFront = Math.max(d.inkFront, d.monster.x);
        if (k === 1) {
          d.player.grounded = true;
          d.finalLeap = true;
          d.phase = "dark-approach";
          d.age = 0;
          signal("你已越过梦隙 · 黑暗正试图跟来");
        }
      } else if (d.phase === "dark-approach") {
        d.monster.x = Math.min(1260, d.monster.x + 260 * dt);
        d.inkFront = Math.max(d.inkFront, d.monster.x);
        if (d.monster.x >= 1260) {
          d.phase = "dark-leap";
          d.age = 0;
          kit.sfx("chase_dark_leap", 0.4);
        }
      } else if (d.phase === "dark-leap") {
        const k = clamp(d.age / 0.95, 0, 1);
        d.monster.x = 1260 + k * 170;
        d.monster.h = 18 + Math.sin(k * Math.PI) * 110;
        if (k > 0.56) {
          d.phase = "beam";
          d.age = 0;
          d.fractureCount = 18;
          signal("梦境正在轰开裂隙！", "dream");
          kit.sfx("chase_beam", 0.6);
        }
      } else if (d.phase === "beam") {
        d.beamTime = d.age;
        d.floorDestroyed = d.age > 0.55;
        if (d.age > 0.5 && !d.floorCue) {
          d.floorCue = true;
          kit.sfx("chase_floor_break", 0.6);
        }
        d.player.grounded = false;
        d.player.h = 18 - ease((d.age - 0.65) / 1.35) * 145;
        if (d.age > 2) {
          d.monster.expelled = true;
          kit.sfx("chase_dream_accept", 0.45);
          d.phase = "rewoven";
          d.solved = true;
          d.rebuild = 0;
          d.age = 0;
          signal("噩梦，同样是梦的一种。", "dream");
        }
      } else if (d.phase === "rewoven") {
        d.rebuild += dt;
        d.storyBeat = d.rebuild < 1.5 ? "fall" : d.rebuild < 3.2 ? "wind" : d.rebuild < 5 ? "wingbirth" : "wing-hover";
        d.player.h = d.rebuild < 1.5 ? -127 - ease(d.rebuild / 1.5) * 60 : d.rebuild < 3.2 ? -187 + ease((d.rebuild - 1.5) / 1.7) * 82 : -105 + ease((d.rebuild - 3.2) / 1.8) * 20;
        if (d.rebuild > 1.5 && !d.windCue) {
          d.windCue = true;
          kit.sfx("chase_wind", 0.48);
        }
        if (d.rebuild > 3.2 && !d.wingCue) {
          d.wingCue = true;
          kit.sfx("chase_wingbirth", 0.5);
        }
        if (d.rebuild >= 6.6 && !d.transferred) {
          d.transferred = true;
          kit.nextChapter(p(d.player.x, d.player.h));
          return;
        }
      }
      const gap = d.player.x - d.monster.x;
      d.urgency = clamp((170 - gap) / 110, 0, 1);
      let anchor = 285, zoom = 0.9 + ease(d.age / 2.2) * 0.2, y = 0, center = d.player.x - anchor + 240;
      d.shot = "establish";
      if (d.phase === "arrival") {
        const t = d.age;
        if (t < 2.2) {
          center = d.player.x;
          zoom = 1.38;
          y = 65 * (1 - ease(t / 1.7));
          d.shot = t < 1.2 ? "fall-close" : "rise-close";
        } else if (t < 4.25) {
          center = d.player.x + (d.monster.x - d.player.x) * ease((t - 2.2) / 1);
          zoom = 1.02;
          d.shot = "darkness-reveal";
        } else {
          center = d.monster.x + (d.player.x - d.monster.x) * ease((t - 4.25) / 0.85);
          zoom = 1.3;
          d.shot = "return-to-run";
        }
      }
      if (d.phase === "run" || ((_b = d.qte) == null ? void 0 : _b.kind) === "run") {
        anchor = 178;
        zoom = 1.1 + d.urgency * 0.12 + Math.sin(d.motionAge * 2) * 0.018;
        center = d.player.x - (anchor - 240) / zoom;
        d.shot = "lead-run";
      } else if (d.phase === "look-back" || ((_c = d.qte) == null ? void 0 : _c.kind) === "leap" || ((_d = d.qte) == null ? void 0 : _d.kind) === "fold-out" || d.phase === "last-instant") {
        center = (Math.max(d.monster.x, d.player.x - 180) + d.player.x) / 2;
        zoom = ((_e = d.qte) == null ? void 0 : _e.kind) === "fold-out" ? 0.94 : 1.16;
        d.shot = "look-back";
      } else if (d.phase === "jumping") {
        const u = clamp(d.age / 1.15, 0, 1);
        center = 1240 + ease(u) * 115;
        zoom = 0.94 + ease(u) * 0.14;
        y = Math.sin(u * Math.PI) * 20;
        d.shot = "follow-arc";
      } else if (["dark-approach", "dark-leap", "beam"].includes(d.phase)) {
        center = 1340;
        zoom = d.phase === "beam" ? 1.18 : 0.98;
        y = -5;
        d.shot = "frame-impact";
      } else if (d.phase === "rewoven") {
        center = 1450;
        zoom = 0.96;
        y = 8;
        d.shot = "release";
      } else if (d.dimension === "line") {
        center = d.player.x + 30;
        zoom = 1.1;
        d.shot = "fold-light";
      }
      if (d.qteRebound) {
        center = d.player.x - 72;
        zoom = 1;
        d.shot = "dream-rebound";
      }
      if (state.reduced) {
        zoom = 1;
        y = 0;
      }
      d.lens.zoom += (zoom - d.lens.zoom) * (1 - Math.exp(-dt * 3.8));
      d.lens.y += (y - d.lens.y) * (1 - Math.exp(-dt * 4));
      d.cameraTarget = clamp(center - 240, d.phase === "arrival" ? -700 : -210, 1400);
      const omega = state.reduced ? 9 : 7, decay = Math.exp(-omega * dt), offset = d.camera - d.cameraTarget, temp = (d.cameraVelocity + omega * offset) * dt;
      d.camera = d.cameraTarget + (offset + temp) * decay;
      d.cameraVelocity = (d.cameraVelocity - omega * temp) * decay;
      const hitTime = ((_f = d.qteRebound) == null ? void 0 : _f.hit) ? d.qteRebound.time - 0.3 : null;
      const impact = state.reduced ? 0 : d.phase === "beam" ? Math.exp(-d.age * 5) : hitTime !== null ? Math.exp(-hitTime * 11) * 1.3 : 0;
      const shakeTime = hitTime != null ? hitTime : d.age;
      d.lens.shakeX = Math.sin(shakeTime * 47) * impact * 3;
      d.lens.shakeY = Math.sin(shakeTime * 59) * impact * 2;
      state.camera = d.camera;
      state.playerX = d.player.x;
      sync();
    }
    function guidance() {
      return d.qte ? [d.qte.title, d.qte.detail] : d.phase === "arrival" ? ["身后的黑暗正在苏醒", "看清预警 · 关键操作会放慢时间提示你"] : d.phase === "run" ? ["跑！角色正在自动逃离", "黑暗从零起速，并在风中不断波动"] : d.phase === "look-back" ? ["你回头，看见黑暗逐渐涌来", "梦境深处传来声音：「别怕，跳过来。」"] : d.phase === "beam" ? ["梦境之光，轰裂黑暗的追途", "黑暗也会化为梦 · 看碎片重新汇聚"] : d.phase === "rewoven" ? ["噩梦，同样是梦的一种。", "羽光会带你进入下一场梦"] : ["向前，梦境会接住你", "最后一跃后，回望这场噩梦"];
    }
    function sync() {
      var _a, _b, _c;
      ["raft", "rock", "relay"].forEach((n) => el(n + "-handle").hidden = true);
      el("memory").hidden = true;
      el("scene-interact").hidden = true;
      el("jump").hidden = true;
      el("game").classList.remove("dimension-action");
      el("move-up").disabled = el("move-down").disabled = true;
      el("qte-panel").hidden = !d.qte;
      el("game").dataset.qte = ((_a = d.qte) == null ? void 0 : _a.kind) || "";
      el("qte-action").disabled = !!d.qteRebound;
      el("qte-action").hidden = !!d.qteRebound;
      if (d.qte) {
        el("qte-title").textContent = d.qteRebound ? "梦光震退了黑暗" : d.qte.title;
        el("qte-detail").textContent = d.qteRebound ? "重新抓住时机，再试一次" : d.qte.detail;
        el("qte-label").textContent = d.qte.label;
        el("qte-key").textContent = d.qte.kind.startsWith("fold") ? "Q / E" : "空格 / E";
        el("qte-progress").style.transform = "scaleX(" + Math.max(0, d.qte.remaining / d.qte.duration) + ")";
      }
      const g = guidance(), key = [d.phase, d.dimension, (_b = d.qte) == null ? void 0 : _b.kind, !!d.qteRebound].join("|");
      if (key === lastUI) return;
      lastUI = key;
      el("goal-title").textContent = g[0];
      el("goal-detail").textContent = g[1];
      el("objective").textContent = g[0];
      el("narration").textContent = "看预警，按放大的按钮";
      el("dimension-status").textContent = "电影式追逐 · QTE期间慢动作";
      el("fragment-count").textContent = "噩梦也是梦";
      el("cross").lastElementChild.textContent = ((_c = d.qte) == null ? void 0 : _c.label) || "等待预警";
      el("cross").disabled = !d.qte || !!d.qteRebound;
    }
    function draw() {
      var _a, _b;
      const t = state.reduced ? 0 : state.time;
      ctx.fillStyle = "#141a31";
      ctx.fillRect(0, 0, 480, 854);
      if (((_a = images.echo) == null ? void 0 : _a.complete) && images.echo.naturalWidth) ctx.drawImage(images.echo, -80 - d.camera * 0.12, 80, 950, 540);
      const haze = ctx.createLinearGradient(0, 270, 0, 680);
      haze.addColorStop(0, "#151b3200");
      haze.addColorStop(1, "#10182f");
      ctx.fillStyle = haze;
      ctx.fillRect(0, 230, 480, 624);
      const u = d.phase === "rewoven" ? ease(d.rebuild / (state.reduced ? 2 : 4.5)) : 0;
      const breaking = ["beam", "rewoven"].includes(d.phase), fractureAge = d.phase === "beam" ? d.age - 0.55 : 1.45 + d.rebuild;
      for (const tile of breaking ? d.floorTiles : floors.map((f) => __spreadProps(__spreadValues({}, f), { id: f.a }))) {
        const original = floors.find((f) => tile.a >= f.a && tile.a < f.b), delay = Math.abs((tile.a + tile.b) / 2 - 1340) / 1400, fall = breaking && tile.a >= 900 ? Math.max(0, fractureAge - delay) : 0;
        const a2 = p(tile.a, tile.h), b = p(tile.b, tile.h), deep = (1 - line) * (35 + original.a % 3 * 9), cx = (a2.x + b.x) / 2, cy = a2.y;
        ctx.save();
        if (fall) {
          ctx.translate(cx + (tile.id % 2 ? 1 : -1) * fall * 26, cy + fall * fall * 170);
          ctx.rotate((tile.id % 2 ? 0.27 : -0.22) * fall);
          ctx.translate(-cx, -cy);
        }
        if (fall > 2.4) {
          ctx.restore();
          continue;
        }
        polygon([[a2.x, a2.y], [b.x, b.y], [b.x - 4, b.y + deep * 0.7], [a2.x + 5, a2.y + deep]], "#5a6387", "#bfc3de88");
        ctx.strokeStyle = "#e5d5ef";
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(a2.x, a2.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
        if (breaking && tile.a >= 900 && fall < 0.35) {
          ctx.strokeStyle = "#f1daef";
          ctx.beginPath();
          ctx.moveTo(b.x, b.y);
          ctx.lineTo(b.x - 7, b.y + deep * 0.6);
          ctx.stroke();
        }
        ctx.restore();
      }
      const railA = p(0), railB = p(1260);
      if (line > 0.01) {
        ctx.save();
        ctx.globalAlpha = line;
        ctx.strokeStyle = "#e8d7f1";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(railA.x, railA.y);
        ctx.lineTo(railB.x, railB.y);
        ctx.stroke();
        const q = p(1304);
        star(q.x, q.y, 4, 0.6);
        ctx.restore();
      }
      if (!d.veilPassed) {
        const q = p(280);
        ctx.save();
        ctx.globalAlpha = 1 - line * 0.9;
        ctx.strokeStyle = "#c0b6d4";
        ctx.lineWidth = 2;
        for (let i = 0; i < 4; i++) {
          ctx.beginPath();
          ctx.moveTo(q.x - 5 + i * 7, q.y);
          ctx.lineTo(q.x - 10 + i * 11, q.y - 120);
          ctx.stroke();
        }
        ctx.restore();
      }
      const front = clamp(p(d.inkFront).x, -150, 500);
      if (front > -100) {
        ctx.save();
        ctx.globalAlpha = d.monster.expelled ? 0 : d.phase === "beam" ? 1 - ease((d.age - 0.16) / 1.65) : 1;
        const ink = ctx.createLinearGradient(front - 90, 0, front + 28, 0);
        ink.addColorStop(0, "#03040bf2");
        ink.addColorStop(0.76, "#080912ed");
        ink.addColorStop(1, "#11142100");
        ctx.fillStyle = ink;
        ctx.fillRect(0, 80, Math.max(1, front + 28), 680);
        for (let i = 0; i < 12; i++) {
          const y = 130 + i * 47 % 520;
          ctx.beginPath();
          ctx.moveTo(front - 38, y);
          ctx.quadraticCurveTo(front + 12 + Math.sin(t + i) * 7, y - 13, front - 6, y - 40);
          ctx.strokeStyle = "#171220aa";
          ctx.lineWidth = 8 + i % 3 * 3;
          ctx.stroke();
        }
        const r = p(d.inkFront);
        ctx.strokeStyle = "#020309";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(-30, r.y);
        ctx.lineTo(r.x, r.y);
        ctx.stroke();
        ctx.restore();
      }
      for (const x of [1248, 1385]) {
        const q = p(x, 18);
        star(q.x, q.y - 20, 4, 0.8);
        ctx.strokeStyle = "#e6d2eaaa";
        ctx.beginPath();
        ctx.moveTo(q.x, q.y - 8);
        ctx.lineTo(q.x, q.y - 1);
        ctx.stroke();
      }
      const m = p(d.monster.x, d.monster.h);
      if (!d.monster.expelled) {
        const drawInk = () => {
          const g = ctx.createRadialGradient(-4, -18, 2, 0, -15, 54);
          g.addColorStop(0, "#04040d");
          g.addColorStop(0.6, "#0b0919e6");
          g.addColorStop(1, "#18112700");
          ctx.fillStyle = g;
          ctx.fillRect(-60, -72, 120, 115);
          if (line > 0.85) {
            ctx.fillStyle = "#010209";
            ctx.beginPath();
            ctx.arc(0, 0, 12, 0, Math.PI * 2);
            ctx.fill();
            star(0, 0, 2, 0.5);
          } else {
            polygon([[-28, 0], [-19, -24], [-4, -49], [15, -34], [30, -5], [14, 6], [-5, -2]], "#070710", "#302344");
            for (let i = 0; i < 3; i++) {
              ctx.beginPath();
              ctx.moveTo(-10, -30 + i * 10);
              ctx.bezierCurveTo(-34, -35 + i * 12, -48, -8 + Math.sin(t * 3 + i) * 9, -65, 9 + i * 4);
              ctx.strokeStyle = "#100b1de0";
              ctx.lineWidth = 5 - i;
              ctx.stroke();
            }
            ctx.fillStyle = "#cf9cce";
            ctx.fillRect(4, -31, 4, 2);
          }
        };
        const burst = d.phase === "beam" ? Math.max(0, d.age - 0.16) : 0;
        ctx.save();
        ctx.translate(m.x, m.y);
        if (!burst) drawInk();
        else {
          const pieces = state.reduced ? 6 : 12;
          for (let i = 0; i < pieces; i++) {
            const a2 = i / pieces * Math.PI * 2, b = (i + 1) / pieces * Math.PI * 2, mid = (a2 + b) / 2, travel = burst * burst * (85 + i % 3 * 31);
            ctx.save();
            ctx.translate(Math.cos(mid) * travel, Math.sin(mid) * travel * 0.7 + burst * burst * 16);
            ctx.rotate((i % 2 ? 1 : -1) * burst * 0.45);
            ctx.globalAlpha = Math.max(0, 1 - burst / 1.65);
            ctx.beginPath();
            ctx.moveTo(0, -18);
            ctx.lineTo(Math.cos(a2) * 100, -18 + Math.sin(a2) * 100);
            ctx.lineTo(Math.cos(b) * 100, -18 + Math.sin(b) * 100);
            ctx.closePath();
            ctx.clip();
            drawInk();
            ctx.restore();
            if (burst < 1.35) {
              const x = Math.cos(mid) * travel, y = -18 + Math.sin(mid) * travel * 0.7;
              ctx.save();
              ctx.globalAlpha = Math.max(0, 1 - burst / 1.35);
              ctx.strokeStyle = i % 3 ? "#bdb4d8" : "#f7e7ff";
              ctx.lineWidth = i % 3 ? 0.7 : 1.4;
              ctx.beginPath();
              ctx.moveTo(x, y);
              ctx.lineTo(x + Math.cos(mid) * (12 + burst * 17), y + Math.sin(mid) * 20);
              ctx.stroke();
              ctx.restore();
            }
          }
        }
        ctx.restore();
      }
      if (d.repulsion > 0 && !d.monster.expelled) {
        const q = p(d.monster.x + 22, 0);
        ctx.save();
        ctx.globalAlpha = d.repulsion * 0.7;
        for (let i = 0; i < 5; i++) {
          const u2 = (d.motionAge * 0.7 + i * 0.2) % 1;
          ctx.beginPath();
          ctx.ellipse(q.x + u2 * 28, q.y - 20, 13 + u2 * 26, 34 + u2 * 42, -0.3, -1.5, 1.5);
          ctx.strokeStyle = i % 2 ? "#d6c5df" : "#b5cee4";
          ctx.lineWidth = 1.3;
          ctx.stroke();
        }
        for (let i = 0; i < 10; i++) {
          const u2 = (d.motionAge + i * 0.1) % 1;
          star(q.x - 20 - u2 * 60, q.y - 65 + i * 9, 1.5, (1 - u2) * 0.5);
        }
        ctx.restore();
      }
      const a = p(d.player.x, d.player.h);
      if (!state.captureWindBackground) {
        if (line > 0.85) {
          star(a.x, a.y, 8, 0.95);
          const glow = ctx.createRadialGradient(a.x, a.y, 1, a.x, a.y, 26);
          glow.addColorStop(0, "#e5d4f099");
          glow.addColorStop(1, "#cabfe500");
          ctx.fillStyle = glow;
          ctx.fillRect(a.x - 28, a.y - 28, 56, 56);
        } else {
          const back = d.phase === "look-back" || ((_b = d.qte) == null ? void 0 : _b.kind) === "leap" || d.phase === "last-instant" || d.phase === "arrival" && d.age > 2.05 && d.age < 4.6;
          ctx.save();
          ctx.translate(a.x, a.y);
          const crouch = d.phase === "arrival" ? Math.sin(clamp((d.age - 1.15) / 0.95, 0, 1) * Math.PI) : d.phase === "last-instant" ? 0.7 : 0;
          ctx.translate(0, crouch * 5);
          ctx.scale(1, 1 - crouch * 0.2);
          window.drawDreamHero(ctx, polygon, 0, 0, { face: back ? -1 : 1, time: t });
          ctx.restore();
        }
      }
      if (d.phase === "rewoven") {
        const rise = ease((d.rebuild - 1.5) / 3.5), wing = ease((d.rebuild - 3.2) / 1.8);
        window.drawDreamUpdraft(ctx, a, d.rebuild, ease((d.rebuild - 1.35) / 1.25), state.reduced);
        if (!state.captureWindBackground) window.drawDreamWings(ctx, polygon, a.x, a.y - 5, state.reduced ? 0 : d.rebuild, 1, wing);
        ctx.font = "14px Microsoft YaHei";
        ctx.textAlign = "center";
        ctx.fillStyle = "#e7d7e9";
        if (!state.captureWindBackground) ctx.fillText(d.rebuild < 1.5 ? "地面碎了——" : d.rebuild < 3.2 ? "来不及选择——" : d.rebuild < 5 ? "梦，接住你。" : "展开双翼。", 240, 290);
      }
      if (d.qteRebound) {
        const kick = d.qteRebound;
        const u2 = clamp((kick.time - 0.23) / 0.65, 0, 1);
        const strength = (1 - u2) * ease(kick.time / 0.16);
        const contact = p(kick.contactX, d.player.h);
        const x = a.x + (contact.x - a.x) * ease(kick.time / 0.3) - u2 * u2 * 120, y = a.y - (line > 0.85 ? 0 : 25);
        ctx.save();
        ctx.globalAlpha = strength;
        ctx.beginPath();
        ctx.ellipse(a.x, y, 12 + u2 * 14, 20 + u2 * 16, 0.14, 0, Math.PI * 2);
        ctx.fillStyle = "#b9d7ff33";
        ctx.fill();
        ctx.strokeStyle = "#fff0fb";
        ctx.lineWidth = 2;
        ctx.stroke();
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.ellipse(x + i * 10, y, 7 + u2 * 17, 19 + u2 * 62 + i * 7, 0.3, 1.95, 4.15);
          ctx.strokeStyle = ["#fff1fb", "#adcaef", "#dfb9f4"][i];
          ctx.lineWidth = 3 - i * 0.75;
          ctx.stroke();
        }
        for (let i = 0; i < (state.reduced ? 3 : 14); i++) {
          const angle = i * 2.399;
          star(x - Math.abs(Math.cos(angle)) * u2 * (55 + i * 4), y + Math.sin(angle) * u2 * 78, 1.1 + i % 3 * 0.6, 0.55);
        }
        ctx.restore();
      }
      if (d.phase === "run") {
        ctx.save();
        ctx.globalAlpha = 0.28;
        for (let i = 0; i < 18; i++) {
          const x = ((i * 77 - t * 370) % 600 + 600) % 600 - 60, y = 290 + i * 23 % 240;
          ctx.strokeStyle = i % 3 ? "#dcc6ee" : "#bfd2ee";
          ctx.lineWidth = 0.5 + i % 2;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + 32 + i % 4 * 8, y - 3);
          ctx.stroke();
        }
        ctx.restore();
      }
      if (d.phase === "look-back" && !d.qte) {
        ctx.font = '12px "Microsoft YaHei"';
        ctx.textAlign = "center";
        ctx.fillStyle = "#eeddee";
        ctx.fillText("梦境深处的声音：别怕，跳过来。", 240, 296);
      }
      if (d.phase === "dark-leap" || d.phase === "beam") {
        const q = p(1340, 0), b = d.phase === "beam" ? Math.min(1, d.age / 0.15) : 0.12, u2 = d.phase === "beam" ? d.age : 0;
        ctx.save();
        const glow = ctx.createLinearGradient(q.x - 70, 0, q.x + 70, 0);
        glow.addColorStop(0, "#d7bcf000");
        glow.addColorStop(0.35, "#c8a5f088");
        glow.addColorStop(0.5, "#fff3ffff");
        glow.addColorStop(0.65, "#c6ddf3aa");
        glow.addColorStop(1, "#c4b7ed00");
        ctx.globalAlpha = b * (u2 > 1.3 ? 1 - (u2 - 1.3) / 0.7 : 1);
        ctx.fillStyle = glow;
        ctx.fillRect(q.x - 70, 65, 140, 680);
        ctx.fillStyle = "#fcf4ff";
        ctx.fillRect(q.x - 5 * b, 65, 10 * b, 670);
        if (d.phase === "beam") for (let i = 0; i < 18; i++) {
          const angle = i * 2.4, r = 22 + u2 * (55 + i % 4 * 10), x = q.x + Math.cos(angle) * r, y = q.y + Math.sin(angle) * r * 0.7 + u2 * u2 * 26;
          polygon([[x - 7, y - 3], [x + 8, y - 8], [x + 5, y + 9]], i % 3 ? "#a4add36b" : "#e0c1ed99", "#e6d5ed88");
          ctx.beginPath();
          ctx.moveTo(q.x, q.y);
          ctx.lineTo(q.x + Math.cos(angle) * (120 + i * 7), q.y + Math.sin(angle) * (80 + i * 9));
          ctx.strokeStyle = "#ebd0ef55";
          ctx.lineWidth = 0.9;
          ctx.stroke();
        }
        ctx.restore();
      }
      for (const e of d.effects) {
        const q = p(e.x, e.h), v = e.time / 1.1;
        ctx.save();
        ctx.globalAlpha = 1 - v;
        ctx.strokeStyle = e.kind === "blocked" ? "#d5a1c1" : "#e6cdeb";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(q.x, q.y, 7 + v * 30, 3 + v * 14, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      if (d.feedback && !d.qte && !state.captureWindBackground) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, (1.5 - d.feedback.time) * 2);
        ctx.font = '11px "Microsoft YaHei"';
        ctx.textAlign = "center";
        ctx.fillStyle = "#ecdaef";
        ctx.shadowColor = "#10152b";
        ctx.shadowBlur = 5;
        ctx.fillText(d.feedback.text, clamp(a.x, 110, 370), a.y - 58 - d.feedback.time * 5);
        ctx.restore();
      }
    }
    function groundClick() {
    }
    function describe() {
      var _a;
      return __spreadProps(__spreadValues({}, d), { screenPlayer: p(d.player.x, d.player.h), screenMonster: p(d.monster.x, d.monster.h), line, transition: shift, platforms: d.floorDestroyed ? floors.filter((f) => f.a < 900) : floors, darknessDestruction: d.phase === "beam" ? { style: "laser-cut outward plates", bodyScale: 1, pieces: state.reduced ? 6 : 12, age: d.age } : null, spaceLocked: true, finalGap: [1290, 1380], guidance: guidance(), darknessDistance: d.player.x - d.monster.x, headLookingBack: d.phase === "look-back" || ((_a = d.qte) == null ? void 0 : _a.kind) === "leap" || d.phase === "arrival" && d.age > 2.05 && d.age < 4.6, sceneIdentity: "echo", earlyFlightBackground: false, floorState: d.floorDestroyed ? "broken / no support" : "intact", remainingRightSupport: d.floorDestroyed ? [] : floors.filter((f) => f.a >= 900), controls: {}, gravity: 0, jumpMotion: "scripted QTE arc" });
    }
    return { reset, update, draw, action, hint, command, changeDimension, groundClick, describe, lighting: () => {
      const q = p(d.player.x, d.player.h);
      return [__spreadProps(__spreadValues({}, q), { depth: 90, power: 0.25 })];
    }, collect: action, playChoice: () => {
    }, select: () => {
    }, dragStart: () => {
    }, dragMove: () => {
    }, dragEnd: () => {
    } };
  };
})();
