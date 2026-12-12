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
  const C = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), E = (x) => {
    x = C(x);
    return x * x * (3 - 2 * x);
  }, M = (a, b, u) => a + (b - a) * u;
  window.drawDreamWings = function(ctx, polygon, x, y, time, spread = 1, alpha = 1) {
    ctx.save();
    ctx.translate(x, y - 13);
    ctx.globalAlpha *= alpha;
    const phase = time * 4.4;
    for (const side of [-1, 1]) {
      const beat = Math.sin(phase + side * 0.17), lag = Math.sin(phase - 0.65 + side * 0.17), span = 36 + 17 * spread, elbow = { x: side * (20 + spread * 8), y: -22 - beat * 11 }, tip = { x: side * span, y: -5 - lag * 22 };
      ctx.beginPath();
      ctx.moveTo(side * 4, -12);
      ctx.bezierCurveTo(side * 11, -30, elbow.x, elbow.y - 8, tip.x, tip.y);
      ctx.quadraticCurveTo(side * (span * 0.6), tip.y + 14, side * 4, -7);
      ctx.fillStyle = side < 0 ? "#d3b9e81d" : "#b8d1ef1d";
      ctx.fill();
      ctx.strokeStyle = side < 0 ? "#e5c2efb0" : "#c2d8f3b0";
      ctx.lineWidth = 1.4;
      ctx.stroke();
      for (let i = 0; i < 4; i++) {
        const u = (i + 1) / 5, fx = side * (span * (1 - u) + 7 * u), fy = tip.y * (1 - u) - 7 * u;
        ctx.beginPath();
        ctx.moveTo(fx, fy);
        ctx.quadraticCurveTo(fx - side * 8, fy + 12 + Math.sin(phase - i * 0.23) * 3, side * (8 + u * 8), -3 + u * 4);
        ctx.strokeStyle = i % 2 ? "#e2c2e66b" : "#c9d9ec77";
        ctx.lineWidth = 0.7;
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(tip.x, tip.y);
      ctx.bezierCurveTo(tip.x + side * 8, tip.y + 12, tip.x - side * 14, tip.y + 20, tip.x - side * 6, tip.y + 30 + Math.sin(phase - 0.8) * 5);
      ctx.strokeStyle = "#d7c5e64d";
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }
    ctx.restore();
  };
  window.drawDreamHero = function(ctx, polygon, x, y, opts = {}) {
    const phase = opts.phase || 0, step = opts.walk ? Math.cos(phase) * 4 : 0, bob = opts.walk ? Math.abs(Math.sin(phase)) * 1.1 : 0, lean = opts.lean || 0;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(opts.face || 1, 1);
    ctx.strokeStyle = "#d9d7ef";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-4, -5);
    ctx.lineTo(-5 + step, opts.walk ? -Math.max(0, Math.sin(phase)) * 3 : 0);
    ctx.moveTo(4, -5);
    ctx.lineTo(5 - step, opts.walk ? -Math.max(0, -Math.sin(phase)) * 3 : 0);
    ctx.stroke();
    polygon([[lean, -27 - bob], [-5 + lean, -21 - bob], [-10 + lean, -3 - bob], [0, 0 - bob], [10 + lean, -3 - bob], [5 + lean, -21 - bob]], opts.hurt ? "#ddc9e3" : "#171f39", "#ddd7ed");
    ctx.fillStyle = "#f1e7f3";
    ctx.beginPath();
    ctx.arc(lean * 0.3, -32 - bob, 4.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-3, -22 - bob);
    ctx.quadraticCurveTo(-16, -26 - bob, -22, -18 + Math.sin(opts.time || 0) * 2);
    ctx.strokeStyle = "#cfb9df";
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();
  };
  window.createDreamStory = function(k) {
    const { ctx, canvas, app, state, polygon, star, images, sfx } = k;
    let d = null, done = null;
    const shot = document.createElement("canvas");
    shot.width = canvas.width;
    shot.height = canvas.height;
    const skip = document.createElement("button");
    skip.id = "story-skip";
    skip.textContent = "跳过演出 ›";
    skip.hidden = true;
    app.append(skip);
    const scripts = { wind: ["没有选择的梦，也值得被接住。", "那团黑暗，化成了托起你的风。", "展开双翼，去寻找散落的梦。"], beacon: ["灯光送向远方，你化作一线光。", "黑暗折断了归途。", "这一次，梦还会接住你。"], mirror: ["九片梦，拼成通向上方的镜面。", "你带着风，穿过自己修复的梦。", "清醒，不是从梦中逃离。"], fracture: ["清醒梦已听从你的意志。", "空间开始碎裂——更深处，有人在等你。", "万梦归处。"], ambush: ["无相：难道追上来，就能打败我吗？", "无相攥住了五道梦术。", "五道梦术，被黑暗逐一侵蚀。", "没有回应。无相举起了断梦之刃。", "必杀将至——但那些梦，还记得你。", "灯塔、噩梦、碎梦与清醒，护在你的身前。", "四场梦，为你汇成最后的力量。"] };
    const durations = { beacon: 9.6, wind: 5.4, mirror: 5.2, fracture: 5.4, ambush: 19.6 };
    const windCurtain = document.createElement("canvas");
    windCurtain.width = 480;
    windCurtain.height = 854;
    const windContext = windCurtain.getContext("2d");
    function finish(skipNow = false) {
      if (!d) return;
      if (!skipNow && !d.handoff) {
        if (d.kind === "wind") {
          d.backgroundOnly = true;
          state.windArrivalPose = windPose(d.time, d.origin);
        }
        draw();
        d.backgroundOnly = false;
        const out = document.createElement("canvas");
        out.width = 480;
        out.height = 854;
        out.getContext("2d").drawImage(canvas, 0, 0, 480, 854);
        d.out = out;
        d.handoff = true;
        d.arrival = 0;
        const cb2 = done;
        done = null;
        state.storyHandoff = true;
        try {
          if (cb2) cb2();
        } finally {
          state.storyHandoff = false;
        }
        state.storyKind = d.kind;
        cue("arrival", "transition_arrival");
        return;
      }
      const cb = done, record = d;
      done = null;
      d = null;
      state.storyHistory = state.storyHistory || [];
      state.storyHistory.push({ kind: record.kind, completed: true, skipped: !!record.skipped, arrivalAnimated: !!record.handoff });
      state.storyKind = null;
      state.storyTime = 0;
      skip.hidden = true;
      app.classList.remove("story-active");
      if (cb) cb();
    }
    skip.onclick = () => {
      if (d) d.skipped = true;
      finish(true);
    };
    function start(kind, cb, origin) {
      var _a, _b;
      if (d) return false;
      shot.getContext("2d").drawImage(canvas, 0, 0);
      d = { kind, time: 0, duration: durations[kind], phase: 0, cues: [], origin: origin || { x: ((_a = state.level) == null ? void 0 : _a.chapter) === 2 ? state.level.player.x - state.level.camera : 334, y: ((_b = state.level) == null ? void 0 : _b.chapter) === 2 ? state.level.player.y - state.level.cameraY : 470 } };
      done = cb;
      skip.hidden = false;
      app.classList.add("story-active");
      state.storyKind = kind;
      return true;
    }
    function cue(id, sound) {
      if (d.cues.includes(id)) return;
      d.cues.push(id);
      sfx(sound, 0.5);
    }
    const ambushVFX = window.createDreamAmbushVFX({ ctx, state, images, polygon, star, glyph, hero, line });
    function update(dt) {
      if (!d) return;
      if (d.handoff) {
        d.arrival += dt;
        if (d.arrival >= (d.kind === "wind" ? 2.6 : d.kind === "ambush" ? 1.8 : 1.8)) finish(true);
        return;
      }
      d.time += dt;
      const t = d.time;
      if (d.kind === "beacon") {
        d.phase = t < 5.6 ? 0 : t < 7.1 ? 1 : 2;
        if (t > 4.1) cue("omen", "transition_omen");
        if (t > 6.1) cue("strike", "story_beacon_strike");
      }
      if (d.kind === "wind") {
        d.phase = t < 1 ? 0 : t < 3.6 ? 1 : 2;
        if (t > 0.7) cue("updraft", "wind_ascent");
      }
      if (d.kind === "mirror") {
        d.phase = t < 2.1 ? 0 : t < 3.8 ? 1 : 2;
        if (t > 2.5) cue("door", "story_mirror_gate");
      }
      if (d.kind === "fracture") {
        d.phase = t < 1.5 ? 0 : t < 3.1 ? 1 : 2;
        if (t > 1.4) cue("break", "story_lucid_fracture");
      }
      if (d.kind === "ambush") {
        const B = window.DREAM_AMBUSH_BEATS;
        d.phase = t < B.bind ? 0 : t < B.drain ? 1 : t < B.alone ? 2 : t < B.execution ? 3 : t < B.recall ? 4 : t < B.gather ? 5 : 6;
        if (t > 1.45) cue("ambush", "story_ambush");
        for (let j = 0; j < 5; j++) if (t > B.drain + j * 0.78 + 0.35) cue("cut-" + j, "dream_sever_" + ["shield", "terrain", "mirror", "pulse", "volley"][j]);
        if (t > B.execution) cue("execution", "boss_cathedral_prepare");
        if (t > B.recall) cue("gifts", "story_recall");
        if (t > B.impact) cue("protected", "story_dream_aegis");
        if (t > B.gather) cue("gather", "dream_regather");
      }
      if (t >= d.duration) finish();
    }
    function hero(x, y, alpha = 1) {
      ctx.save();
      ctx.globalAlpha *= alpha;
      window.drawDreamHero(ctx, polygon, x, y, { time: state.time });
      ctx.restore();
    }
    function line(points, c, w = 1) {
      ctx.strokeStyle = c;
      ctx.lineWidth = w;
      ctx.beginPath();
      points.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p));
      ctx.stroke();
    }
    function shards(u, up = false) {
      for (let i = 0; i < 26; i++) {
        const x = i * 97 % 510 - 15, y = 270 + i * 73 % 280, dx = Math.sin(i * 2.4) * (50 + u * 110), dy = (up ? -1 : 1) * u * u * (180 + i % 4 * 70);
        ctx.save();
        ctx.translate(x + dx, y + dy);
        ctx.rotate(state.reduced ? 0 : (i % 2 ? 1 : -1) * u);
        const r = 18 + i % 4 * 10;
        ctx.beginPath();
        ctx.moveTo(-r, -r * 0.3);
        ctx.lineTo(r, -r);
        ctx.lineTo(r * 0.7, r);
        ctx.closePath();
        ctx.clip();
        ctx.drawImage(shot, 0, 0, shot.width, shot.height, -x - r, -y - r, 480, 854);
        ctx.fillStyle = ["#bdcde52b", "#d0b6d92b", "#c1afd52b"][i % 3];
        ctx.fillRect(-r, -r, r * 2, r * 2);
        ctx.restore();
      }
    }
    function mirror(x, y, u) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(0.12 + 0.88 * u, 1);
      const pts = [[-60, -85], [0, -122], [60, -85], [60, 62], [0, 100], [-60, 62]];
      polygon(pts, "#18243d99", "#ecdfed");
      ctx.save();
      ctx.beginPath();
      pts.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p));
      ctx.closePath();
      ctx.clip();
      const im = images.lucid;
      if (im == null ? void 0 : im.naturalWidth) ctx.drawImage(im, -180, -180, 360, 330);
      else ctx.drawImage(shot, -180, -180, 360, 330);
      ctx.fillStyle = "#cbc6e62b";
      ctx.fillRect(-60, -122, 120, 230);
      ctx.restore();
      polygon(pts.map(([a, b]) => [a * 1.09, b * 1.05]), null, "#aebfd6bb");
      for (let i = 0; i < 9; i++) {
        const a = i * 2.4, r = (1 - u) * 115 + 82;
        polygon([[Math.cos(a) * r, Math.sin(a) * r], [Math.cos(a) * r + 8, Math.sin(a) * r - 9], [Math.cos(a) * r + 13, Math.sin(a) * r + 6]], "#cfb9d970", "#e5d8ec");
      }
      ctx.restore();
    }
    function draw() {
      if (!d) return;
      const t = d.time, kind = d.kind;
      if (d.handoff) {
        drawArrival();
        return;
      }
      ctx.save();
      ctx.fillStyle = "#10182e";
      ctx.fillRect(0, 0, 480, 854);
      ctx.drawImage(shot, 0, 0, 480, 854);
      ctx.fillStyle = "#121a3544";
      ctx.fillRect(0, 0, 480, 854);
      if (kind === "beacon") {
        const strike = 6.2, fall = E((t - strike) / 3.4), travel = E(t / strike), x = t < strike ? M(175, 346, travel) : M(346, 268, fall), y = 405 + fall * 510;
        const sky = ctx.createLinearGradient(0, 0, 480, 854);
        sky.addColorStop(0, "#19283f");
        sky.addColorStop(0.55, "#111d32");
        sky.addColorStop(1, "#0b1426");
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, 480, 854);
        if (t < 1.55) {
          const leave = E(t / 1.55);
          ctx.save();
          ctx.globalAlpha = 1 - leave;
          ctx.translate(240, 405);
          ctx.scale(1 - leave * 0.8, 1 - leave * 0.8);
          ctx.drawImage(shot, -240, -405, 480, 854);
          ctx.restore();
        }
        const speed = state.reduced ? 0 : t * 96, cut = (yy) => 346 - (yy - 405) * 0.5;
        for (let i = 0; i < 36; i++) {
          const xx = ((i * 73 - speed * 1.4) % 560 + 560) % 560 - 40, yy = 140 + i * 97 % 490, dim = 1 - E((t - 4.6) / 1.5) * C((xx - 260) / 220) * 0.8;
          star(xx, yy, 0.8 + i % 3, dim * 0.22);
          if (t > 1.6) line([[xx + 10, yy], [xx - 14, yy]], "#c3d5e221");
        }
        for (let j = 0; j < 3; j++) {
          ctx.strokeStyle = ["#e2e3ef", "#bbd8e877", "#d2cce444"][j];
          ctx.lineWidth = j === 0 ? 1.6 : 0.7;
          ctx.beginPath();
          let start2 = true;
          for (let xx = -30; xx < 520; xx += 5) {
            const yy = 405 + Math.sin((xx + speed) * 9e-3 + j * 0.2) * 5 + j * 3, split = t > strike && Math.abs(xx - cut(yy)) < 8 + fall * 75;
            if (split) {
              start2 = true;
              continue;
            }
            if (start2) {
              ctx.moveTo(xx, yy);
              start2 = false;
            } else ctx.lineTo(xx, yy);
          }
          ctx.stroke();
        }
        if (t < strike) {
          for (let i = 1; i < 10; i++) star(x - i * 10, 405 + Math.sin(t * 3 - i * 0.2) * 2, 2, (1 - i / 10) * 0.55);
          ctx.save();
          ctx.shadowColor = "#dce8ef";
          ctx.shadowBlur = 16;
          star(x, 405, 7, 1);
          ctx.restore();
        }
        if (t > strike) {
          const sweep = E((t - strike) / 0.24), tipY = M(-100, 980, sweep), tipX = cut(tipY), width = 20 + E((t - strike) / 2.3) * 64;
          polygon([[cut(-130) - width, -130], [cut(-130) + width, -130], [tipX + width * 0.14, tipY - 45], [tipX, tipY]], "#02050a");
          if (sweep > 0.6) line([[cut(-50) + width * 0.7, -50], [tipX, tipY]], "#a9bed349", 0.8);
          const hit = E((t - strike - 0.04) / 0.28);
          if (t < strike + 0.42) {
            ctx.save();
            ctx.globalAlpha = Math.sin(hit * Math.PI) * 0.8;
            line([[x - 24, 405], [x + 28, 405]], "#e0e8ef", 2);
            ctx.restore();
          }
          if (sweep >= 1) {
            const edge = width + E((t - 7.7) / 1.9) * 730;
            polygon([[cut(-80) - edge, -80], [cut(-80) + edge, -80], [cut(934) + edge, 934], [cut(934) - edge, 934]], "#02050a");
          }
          hero(x, y, hit * (1 - E((t - 8.1) / 1.1)));
          for (let i = 0; i < 7; i++) line([[x - 30 + i * 10, y - 90 - i % 3 * 16], [x - 31 + i * 10, y - 56 - i % 3 * 16]], "#cadbe033");
        }
      }
      if (kind === "wind") {
        const lift = E(t / 4.8), cover = E((t - 3) / 2.1), pose = windPose(t, d.origin), x = pose.x, y = pose.y;
        const sky = ctx.createLinearGradient(0, 0, 0, 854);
        sky.addColorStop(0, "#161a37");
        sky.addColorStop(0.45, "#3c355e");
        sky.addColorStop(0.78, "#665275");
        sky.addColorStop(1, "#292742");
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, 480, 854);
        ctx.save();
        ctx.globalAlpha = 1 - cover;
        if (lift < 1e-3) ctx.drawImage(shot, 0, 0, 480, 854);
        else {
          const c = windContext, edge = lift * 600;
          c.clearRect(0, 0, 480, 854);
          c.drawImage(shot, 0, edge, 480, 854);
          c.globalCompositeOperation = "destination-in";
          const feather = c.createLinearGradient(0, edge, 0, edge + Math.min(140, 40 + lift * 250));
          feather.addColorStop(0, "#ffffff00");
          feather.addColorStop(1, "#ffffffff");
          c.fillStyle = feather;
          c.fillRect(0, 0, 480, 854);
          c.globalCompositeOperation = "source-over";
          ctx.drawImage(windCurtain, 0, 0);
        }
        ctx.restore();
        const veil = ctx.createLinearGradient(0, 0, 0, 650);
        veil.addColorStop(0, "#211f4100");
        veil.addColorStop(0.3, "#343052dd");
        veil.addColorStop(0.75, "#53456600");
        ctx.save();
        ctx.globalAlpha = lift;
        ctx.fillStyle = veil;
        ctx.fillRect(0, 0, 480, 650);
        ctx.restore();
        for (let i = 0; i < 28; i++) {
          const xx = i * 79 % 490, yy = 60 + i * 53 % 520 + lift * 35;
          star(xx, yy, i % 7 === 0 ? 2 : 1, 0.12 + lift * 0.35);
        }
        ctx.save();
        ctx.globalAlpha = lift * 0.45;
        ctx.strokeStyle = "#efdcf1";
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.arc(355, 150 + lift * 45, 46, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(355, 150 + lift * 45, 53, -2.3, 0.7);
        ctx.stroke();
        ctx.restore();
        for (let j = 0; j < 5; j++) {
          const yy = 120 + j * 135 + lift * (85 + j * 12), sway = state.reduced ? 0 : Math.sin(t * 0.6 + j) * 18, g = ctx.createLinearGradient(0, yy - 35, 0, yy + 100);
          g.addColorStop(0, ["#d4b5e200", "#c4bee900", "#e3bfd600"][j % 3]);
          g.addColorStop(0.35, ["#d4b5e233", "#c4bee938", "#e3bfd62a"][j % 3]);
          g.addColorStop(1, "#c4bee900");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.moveTo(-50, yy + 70);
          ctx.bezierCurveTo(90, yy - 95 + sway, 300, yy + 100, 530, yy - 30);
          ctx.lineTo(530, yy + 120);
          ctx.bezierCurveTo(280, yy + 160, 120, yy + 15, -50, yy + 150);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = j % 2 ? "#e2c5e333" : "#d1cdef35";
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.moveTo(-20, yy + 68);
          ctx.bezierCurveTo(100, yy - 80 + sway, 320, yy + 95, 510, yy - 20);
          ctx.stroke();
        }
        if (!d.backgroundOnly) {
          updraft(pose, t, E((t - 0.35) / 1.4));
          window.drawDreamWings(ctx, polygon, x, y, pose.phase / 4.4, pose.spread, 1);
          hero(x, y);
        }
      }
      if (kind === "mirror") {
        const u = E(t / 2.2), fly = E((t - 1.3) / 2.4), y = M(d.origin.y, 320, fly);
        ctx.fillStyle = "#131b3655";
        ctx.fillRect(0, 0, 480, 854);
        mirror(240, 330, u);
        for (let i = 0; i < 9; i++) {
          const a = i * 2.4, r = (1 - u) * 230;
          const x = 240 + Math.cos(a) * r, yy = 330 + Math.sin(a) * r;
          gem(x, yy, 9, "#d4c5e0");
        }
        window.drawDreamWings(ctx, polygon, 240, y, t, 1, 1 - E((t - 3.3) / 0.8));
        hero(240, y, 1 - E((t - 3.3) / 0.8));
        if (t > 3.4) {
          const r = 40 + E((t - 3.4) / 1.8) * 600;
          ctx.strokeStyle = "#d8d7e6";
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.ellipse(240, 330, r, r * 0.75, 0, 0, Math.PI * 2);
          ctx.stroke();
          for (let i = 0; i < 8; i++) line([[240 - r * 0.6, 330 + i * 6], [240 + r * 0.6, 330 + i * 6]], "#d2d5e52b");
        }
      }
      if (kind === "fracture") {
        const u = E((t - 0.8) / 3);
        ctx.fillStyle = "#111831aa";
        ctx.fillRect(0, 0, 480, 854);
        shards(u, true);
        for (let i = 0; i < 10; i++) {
          const a = i * 2.4, r2 = 20 + u * 250;
          line([[240, 430], [240 + Math.cos(a) * r2, 430 + Math.sin(a) * r2]], "#c7b7d78a");
        }
        const r = 15 + u * 135;
        ctx.fillStyle = "#111628";
        ctx.beginPath();
        ctx.ellipse(240, 430, r, r * 0.7, 0, 0, Math.PI * 2);
        ctx.fill();
        hero(240, 445 + u * 85, 1 - E((t - 2.2) / 1.3));
        if (t > 3) {
          for (let i = 0; i < 20; i++) star(240 + Math.sin(i * 2.4) * r, 430 + Math.cos(i * 2.4) * r * 0.7, 2, 0.4);
        }
      }
      if (kind === "ambush") {
        ambushVFX.draw(t);
        if (t < 1) {
          ctx.save();
          ctx.globalAlpha = 1 - E(t);
          ctx.drawImage(shot, 0, 0, 480, 854);
          ctx.restore();
        }
      }
      ctx.fillStyle = "#f0e4f2";
      ctx.textAlign = "center";
      ctx.font = "16px Microsoft YaHei";
      ctx.shadowColor = "#10152b";
      ctx.shadowBlur = 5;
      if (kind === "wind") ctx.globalAlpha = 1 - E((t - 4.6) / 0.8);
      if (!(kind === "wind" && d.backgroundOnly)) ctx.fillText(kind === "wind" ? ["梦接住你。", "黑暗，也成为风。", "飞吧。"][d.phase] : scripts[kind][d.phase], 240, 635);
      ctx.shadowBlur = 0;
      ctx.restore();
    }
    function drawArrival() {
      if (d.kind === "ambush") {
        ctx.save();
        ctx.globalAlpha = 1 - E(d.arrival / 1.8);
        ctx.drawImage(d.out, 0, 0);
        ctx.restore();
        return;
      }
      if (d.kind === "wind") {
        drawWindArrival();
        return;
      }
      if (d.kind === "beacon") {
        drawBeaconArrival();
        return;
      }
      const u = E(d.arrival / 1.8), wind = false, cx = 240, cy = d.kind === "mirror" ? 330 : 430;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, 480, 854);
      ctx.moveTo(cx + Math.max(0.1, u * 710), cy);
      ctx.ellipse(cx, cy, Math.max(0.1, u * 710), Math.max(0.1, u * 780), wind ? -0.2 : 0, 0, Math.PI * 2, true);
      ctx.clip("evenodd");
      ctx.drawImage(d.out, 0, 0);
      ctx.restore();
      if (u < 0.98) {
        for (let i = 0; i < 18; i++) {
          const a = i * 2.4, r = 70 + u * 650, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(a + u);
          polygon([[-9, -24], [12, -15], [5, 25]], ["#c3d6e755", "#d9bfd955", "#c6b9df66"][i % 3], "#dfd6eb99");
          ctx.restore();
        }
        ctx.save();
        ctx.globalAlpha = (1 - u) * 0.65;
        ctx.strokeStyle = "#d9d8ec";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(cx, cy, Math.max(1, u * 710), Math.max(1, u * 780), wind ? -0.2 : 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }
    function windPose(t, origin) {
      const u = E(t / 4.8);
      return { x: M(origin.x, 180, u), y: M(origin.y, 443, u), phase: t * 2.4, spread: 0.8 };
    }
    function updraft(pose, time, strength) {
      window.drawDreamUpdraft(ctx, pose, time, strength, state.reduced);
    }
    function drawWindArrival() {
      const u = E(d.arrival / 2.6), edge = -230 + u * 2030, veil = 1 - E((d.arrival / 2.6 - 0.66) / 0.28), c = windContext;
      c.clearRect(0, 0, 480, 854);
      c.save();
      c.translate(-u * 12, u * 35);
      c.scale(1 + u * 0.025, 1 + u * 0.025);
      c.drawImage(d.out, 0, 0);
      c.restore();
      c.globalCompositeOperation = "destination-in";
      const mask = c.createLinearGradient(0, edge - 100, 480, edge + 110);
      mask.addColorStop(0, "#ffffff00");
      mask.addColorStop(1, "#ffffffff");
      c.fillStyle = mask;
      c.fillRect(0, 0, 480, 854);
      c.globalCompositeOperation = "source-over";
      ctx.save();
      ctx.globalAlpha = veil;
      ctx.drawImage(windCurtain, 0, 0);
      ctx.restore();
      const f = state.level;
      if (f.chapter === 2) {
        const z = f.viewZoom || 1, a = { x: 240 + (f.player.x - f.camera - 240) * z, y: 430 + (f.player.y - f.cameraY - 430) * z }, pose = { x: a.x, y: a.y + 13 * z };
        ctx.save();
        ctx.translate(pose.x, pose.y);
        const windScale = 1 - 0.5 * E(d.arrival / 1.1);
        ctx.scale(windScale, windScale);
        updraft({ x: 0, y: 0 }, d.time + d.arrival, 1 - E(d.arrival / 1.7));
        ctx.restore();
        if (edge < pose.y + 210) {
          ctx.save();
          ctx.translate(a.x, a.y);
          ctx.scale(z, z);
          ctx.rotate(f.wings.tilt);
          window.drawDreamWings(ctx, polygon, 0, 13, f.wings.phase / 4.4, f.wings.spread, 1);
          hero(0, 13);
          ctx.restore();
        }
      }
    }
    function drawBeaconArrival() {
      const u = E(d.arrival / 1.8), gap = u * 740, cut = (y) => 346 - (y - 405) * 0.5;
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.translate(side * gap, side * gap * 0.12);
        ctx.beginPath();
        ctx.moveTo(cut(-120), -120);
        ctx.lineTo(cut(974), 974);
        ctx.lineTo(side < 0 ? -900 : 1400, 974);
        ctx.lineTo(side < 0 ? -900 : 1400, -120);
        ctx.closePath();
        ctx.clip();
        ctx.drawImage(d.out, 0, 0);
        ctx.restore();
      }
      if (u < 0.85) {
        ctx.save();
        ctx.globalAlpha = (1 - u) * 0.25;
        for (const side of [-1, 1]) line([[cut(-40) + side * gap, -40 + side * gap * 0.12], [cut(894) + side * gap, 894 + side * gap * 0.12]], "#c9d6e2", 0.8);
        ctx.restore();
      }
    }
    function gem(x, y, r, c) {
      polygon([[x - r, y], [x, y - r * 1.5], [x + r, y], [x, y + r]], c + "55", c);
    }
    function glyph(j, x, y) {
      ctx.save();
      ctx.translate(x, y);
      ctx.strokeStyle = ["#cfcee8", "#d5c3d9", "#c3d3e4", "#d9c9e1", "#c6bedc"][j];
      ctx.lineWidth = 1.5;
      if (j === 0) polygon([[0, -24], [18, -13], [14, 12], [0, 25], [-14, 12], [-18, -13]], "#c3c5df22", "#e1d4e8");
      if (j === 1) polygon([[-12, 20], [-16, -12], [0, -27], [17, -10], [10, 20]], "#c4d2e322", "#ddcbdc");
      if (j === 2) {
        ctx.strokeRect(-17, -23, 34, 46);
        line([[-12, 17], [12, -17]], "#d3c4e4");
      }
      if (j === 3) {
        for (let i = 0; i < 5; i++) {
          ctx.beginPath();
          ctx.ellipse((i - 2) * 6, 0, 8, 21, (i - 2) * 0.25, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      if (j === 4) {
        gem(0, 0, 13, "#d4c6e2");
        gem(-17, 10, 6, "#b8d3e8");
        gem(17, -9, 6, "#e2c0da");
      }
      ctx.restore();
    }
    return { start, update, draw, finish: () => {
      if (d) d.skipped = true;
      finish(true);
    }, cancel() {
      d = null;
      done = null;
      skip.hidden = true;
      app.classList.remove("story-active");
      state.storyKind = null;
    }, get active() {
      return !!d;
    }, describe: () => d ? __spreadProps(__spreadValues({}, d), { out: void 0, sceneIdentity: d.kind === "beacon" ? d.handoff ? "chase-cut-revealing" : d.time < 1.55 ? "leaving-lighthouse" : "between-dreams" : d.kind === "wind" ? d.handoff ? "flight-revealing" : "echo-departure" : void 0, interception: d.kind === "beacon" ? { style: "single-black-downcut", strikeTime: 6.2, fragments: 0, arrival: "continuous-diagonal-sheets" } : void 0, arrivalDuration: d.kind === "wind" ? 2.6 : 1.8, windVeilOpacity: d.kind === "wind" && d.handoff ? 1 - E((d.arrival / 2.6 - 0.66) / 0.28) : void 0, windPose: d.kind === "wind" ? d.handoff ? { x: state.level.player.x - state.level.camera, y: state.level.player.y - state.level.cameraY + 13, phase: state.level.wings.phase } : windPose(d.time, d.origin) : void 0, ambushBeats: d.kind === "ambush" ? window.DREAM_AMBUSH_BEATS : void 0, caption: scripts[d.kind][d.phase] }) : null };
  };
})();
