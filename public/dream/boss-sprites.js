(function() {
  "use strict";
  const poses = {
    idle: ["bossTachi", 0, 0.5, 0.948, 155],
    sheath: ["bossTachi", 1, 0.5, 0.948, 155],
    oldCut: ["bossTachi", 2, 0.5, 0.948, 155],
    fallen: ["bossTachi", 3, 0.5, 0.948, 155],
    stride: ["bossBlades", 0, 0.53, 0.915, 180],
    cut: ["bossBlades", 1, 0.54, 0.915, 180],
    returnCut: ["bossBlades", 2, 0.52, 0.89, 180],
    thrust: ["bossBlades", 3, 0.6, 0.89, 180],
    crouch: ["bossAerial", 0, 0.52, 0.925, 180],
    rise: ["bossAerial", 1, 0.5, 0.9, 180],
    dive: ["bossAerial", 2, 0.64, 0.89, 180],
    land: ["bossAerial", 3, 0.49, 0.89, 180],
    guard: ["bossRitual", 0, 0.53, 0.955, 165],
    cast: ["bossRitual", 1, 0.52, 0.955, 165],
    storm: ["bossRitual", 2, 0.53, 0.955, 165],
    hurt: ["bossRitual", 3, 0.52, 0.93, 165]
  };
  window.createBossSprites = function(ctx, images, state) {
    const motion = window.DreamActorMotion;
    let rig = motion.create(1);
    const seen = /* @__PURE__ */ new Set();
    function select(d) {
      var _a;
      const a = (_a = d.duel) == null ? void 0 : _a.action, b = d.boss;
      if (d.phase === "defeated" || d.phase === "choice" || d.choice) return "fallen";
      if (a == null ? void 0 : a.global) {
        const t2 = a.time - a.wind;
        return a.kind === "fold" ? t2 < 0 ? "sheath" : t2 % 1.05 < 0.35 ? "cut" : "returnCut" : t2 < 0 ? "cast" : t2 > a.duration - 0.4 ? "land" : "storm";
      }
      if (b.stun > 0.08) return b.flash > 0 ? "hurt" : "crouch";
      if (d.phase === "arming") return "idle";
      if (!a) return Math.abs(d.player.x - b.x) > 102 ? "stride" : "idle";
      const t = a.time - a.wind;
      if (a.kind === "refraction") return t < 0 ? "guard" : t < 0.8 ? "cast" : "storm";
      if (a.kind === "reversal") return t < 0 ? "sheath" : t < 0.7 ? "cut" : t < 1 ? "crouch" : t < 1.6 ? "returnCut" : "stride";
      if (a.kind === "riposte") return t < 0 ? "returnCut" : t < 0.28 ? "cut" : t < 0.59 ? "returnCut" : t < 0.9 ? "thrust" : "stride";
      if (a.kind === "pursuit") return t < 0 ? "guard" : t < 0.24 ? "stride" : t < 0.48 ? "crouch" : t < 0.75 ? "thrust" : "returnCut";
      if (a.kind === "rising") return t < 0 ? "crouch" : t < 0.3 ? "rise" : t < 0.6 ? "returnCut" : t < 0.85 ? "land" : "stride";
      if (a.kind === "cross") return t < -0.25 ? "sheath" : t < 0 ? "returnCut" : t < 0.28 ? "cut" : t < 0.62 ? "returnCut" : "stride";
      if (a.kind === "iaido") return t < 0 ? "sheath" : t < 0.3 ? "thrust" : t < 0.46 ? "crouch" : t < 0.7 ? "returnCut" : "stride";
      if (a.kind === "crescent") return t < 0 ? "returnCut" : t < 0.25 ? "cut" : t < 0.55 ? "returnCut" : "stride";
      if (a.kind === "mirrors") return t < -0.25 ? "guard" : "cast";
      if (a.kind === "dive") return t < -a.wind * 0.55 ? "crouch" : t < 0 ? "rise" : t < 0.25 ? "dive" : t < 0.65 ? "land" : "crouch";
      if (a.kind === "guard") return t < 0.18 ? "guard" : "thrust";
      if (a.kind === "storm") return t < -0.25 ? "cast" : "storm";
      return "idle";
    }
    function usable(name) {
      const def = poses[name], im = images[def[0]];
      return !!((im == null ? void 0 : im.complete) && im.naturalWidth);
    }
    function region(def, im) {
      if (def[0] === "bossBlades") {
        const row = def[1] >> 1, split = row ? 0.462 : 0.486, left = def[1] % 2 === 0;
        return [left ? 0 : split * im.naturalWidth, row * im.naturalHeight / 2, (left ? split : 1 - split) * im.naturalWidth, im.naturalHeight / 2];
      }
      return [def[1] % 2 * im.naturalWidth / 2, Math.floor(def[1] / 2) * im.naturalHeight / 2, im.naturalWidth / 2, im.naturalHeight / 2];
    }
    function paint(name, x, y, face, alpha, animated = false) {
      const def = poses[name], im = images[def[0]];
      if (!(im == null ? void 0 : im.naturalWidth)) return;
      const box = region(def, im), h = def[4], w = h * box[2] / box[3];
      ctx.save();
      ctx.globalAlpha *= alpha;
      ctx.translate(x, y);
      if (animated) motion.transform(ctx, rig, -1);
      else ctx.scale(face > 0 ? -1 : 1, 1);
      motion.paint(ctx, im, box, [-def[2] * w, -def[3] * h, w, h], animated ? rig : { cloth: 0 }, state.reduced || !animated);
      ctx.restore();
    }
    function update(d, dt) {
      var _a;
      const b = d.boss, a = (_a = d.duel) == null ? void 0 : _a.action, t = a ? a.time - a.wind : 0, selected = select(d), face = (a == null ? void 0 : a.dir) || (Math.abs(d.player.x - b.x) > 22 ? d.player.x > b.x ? 1 : -1 : rig.face);
      let lean = 0, sx = 1, sy = 1, lift = 0, mode = "idle";
      const breath = Math.sin(d.visualTime * 2.1);
      if (!a && d.phase === "enraged" && Math.abs(d.player.x - b.x) > 102) {
        mode = "stride";
        const gait = rig.distance * 0.14;
        lift = -Math.abs(Math.sin(gait)) * 1.6;
        lean = -face * 0.025;
        sy = 1 + Math.sin(gait * 2) * 8e-3;
      } else if (a) {
        mode = t < 0 ? "anticipation" : t > a.duration - 0.22 ? "recovery" : "release";
        const charge = smooth(a.time / a.wind), pulse = t < 0 ? 0 : Math.sin(Math.PI * clamp(t / 0.24));
        lean = face * (t < 0 ? 0.027 * charge : -0.055 * pulse);
        sy = t < 0 ? 1 - 0.023 * charge : 1 + 0.025 * pulse;
        sx = t < 0 ? 1 + 0.015 * charge : 1 - 0.012 * pulse;
        if (["cross", "riposte", "storm", "fold"].includes(a.kind) && t > 0) {
          const interval = a.kind === "cross" ? 0.32 : a.kind === "riposte" ? 0.31 : a.kind === "storm" ? 0.22 : 1.05;
          lean = -face * 0.045 * Math.sin(Math.PI * clamp(t % interval / 0.22));
        }
        if (["dive", "rising"].includes(a.kind)) {
          const land = a.kind === "dive" ? 0.25 : 0.8, k = t - land;
          if (k >= 0 && k < 0.28) {
            const settle = Math.sin(Math.PI * k / 0.28);
            sy = 1 - 0.055 * settle;
            sx = 1 + 0.025 * settle;
            mode = "landing";
          }
        }
      }
      if (b.stun > 0) {
        mode = "recoil";
        lean = face * 0.04 * clamp(b.stun / 0.3);
        sy = 0.985;
      }
      if (!a && b.stun <= 0) {
        sy += breath * 6e-3;
      }
      if (["defeated", "choice"].includes(d.phase)) {
        mode = "fallen";
        lean = 0;
        sy = 1;
        lift = 0;
      }
      const cloth = state.reduced ? 0 : Math.sin(d.visualTime * 2.8) * 0.6 + Math.sin(d.visualTime * 4.1 - 1) * 0.35 + (mode === "release" ? -face * 1.5 : 0);
      const name = usable(selected) ? selected : "idle";
      motion.step(rig, { x: b.x, z: b.z, pose: name, face, lean, sx, sy, lift, cloth, mode, blendDuration: mode === "release" ? 0.075 : mode === "fallen" ? 0.26 : 0.125 }, dt, state.reduced);
    }
    const clamp = (x) => Math.max(0, Math.min(1, x)), smooth = (x) => {
      x = clamp(x);
      return x * x * (3 - 2 * x);
    };
    function draw(d, x, y, ghost = false) {
      var _a, _b;
      const selected = select(d), name = usable(selected) ? selected : d.boss.stun > 0 ? "fallen" : d.boss.pose === 1 ? "sheath" : d.boss.pose === 2 ? "oldCut" : "idle", face = ((_b = (_a = d.duel) == null ? void 0 : _a.action) == null ? void 0 : _b.dir) || (d.player.x >= d.boss.x ? 1 : -1);
      if (ghost) {
        paint(name, x, y, face, 1);
        return;
      }
      seen.add(name);
      d.boss.sprite = { pose: name, wanted: selected, atlas: poses[name][0], frame: poses[name][1], face, anchor: poses[name].slice(2, 4), size: poses[name][4], ready: usable(selected), blend: rig.blend, motion: motion.describe(rig) };
      const weights = Object.entries(rig.weights);
      if (!weights.length) paint(name, x, y, face, 1);
      else for (const [pose, weight] of weights) if (usable(pose)) paint(pose, x, y, face, weight, true);
    }
    return { draw, update, select, paint, definitions: poses, region, describe: () => ({ seen: [...seen], poseCount: Object.keys(poses).length, motion: motion.describe(rig), newReady: ["bossBlades", "bossAerial", "bossRitual"].every((key) => {
      var _a;
      return !!((_a = images[key]) == null ? void 0 : _a.naturalWidth);
    }) }), reset() {
      rig = motion.create(1);
      seen.clear();
    } };
  };
})();
