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
  const C = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), E = (v) => {
    v = C(v);
    return v * v * (3 - 2 * v);
  }, M = (a, b, u) => a + (b - a) * u;
  const config = { cycle: 7.2, surge: 1.4, windowEnd: 4, boostSeconds: 1.85, startGap: 240, maxGap: 300, catchGap: 22, escapeFloor: 44, requiredFolds: 2, runSpeed: 315, restSpeed: 220, windAfter: 16, windRate: 0.9, windMax: 18, windowBonus: 1.35, cooldowns: { shield: 5, terrain: 3.4, mirror: 10, pulse: 7, volley: 5.6 }, foldGain: { terrain: 28, mirror: 48, pulse: 14, volley: 20 } };
  window.DREAM_PURSUIT_CONFIG = config;
  window.createDreamPursuit = function({ state, getData, ctx, polygon, star, say }) {
    function reset() {
      const d = getData();
      d.pursuit = { time: 0, effort: 0, momentum: 220, speed: 220, bossSpeed: 346, taps: 0, powered: false, phase: "surge", window: false, windows: 0, folds: 0, progress: 0, bestProgress: 0, windAid: 0, legacyWind: Math.min(6, d.legacy.chaseBonus || 0), flash: null, history: [], hint: "点按追光，用两次梦术折路。" };
      d.gap = config.startGap;
      d.playerDistance = 0;
      d.bossDistance = d.gap;
    }
    function tuning(k) {
      const d = getData();
      return Math.max(k === "mirror" ? 8.5 : 1.6, config.cooldowns[k] - (d.upgrades[k] || 0) * 0.25);
    }
    function fold(k) {
      if (!config.foldGain[k]) return;
      const d = getData(), p = d.pursuit, level = d.upgrades[k] || 0, amount = (config.foldGain[k] + Math.min(3, level) * 2) * (p.window ? config.windowBonus : 1);
      p.folds++;
      const before = d.gap;
      d.gap = Math.max(p.folds < config.requiredFolds ? config.escapeFloor : config.catchGap - 2, d.gap - amount);
      d.bossDistance = d.playerDistance + d.gap;
      p.flash = { kind: k, time: 0, amount: before - d.gap, window: p.window };
      p.history.push({ time: +p.time.toFixed(2), kind: k, gain: +p.flash.amount.toFixed(1), window: p.window });
      if (p.history.length > 32) p.history.shift();
      say(p.flash.amount < 1 ? "破开一重逃逸结" : (p.window ? "顺着折点 · " : "梦术折路 · ") + "追近 " + Math.round(p.flash.amount));
    }
    function boost() {
      const d = getData(), p = d.pursuit;
      p.taps++;
      d.boost = config.boostSeconds;
      p.powered = true;
      p.momentum = Math.max(p.momentum, config.runSpeed - 26);
    }
    function step(dt) {
      const d = getData(), p = d.pursuit;
      p.time += dt;
      if (p.flash) p.flash.time += dt;
      d.boost = Math.max(0, d.boost - dt);
      p.powered = d.boost > 0;
      if (p.powered) p.effort += dt;
      p.windAid = Math.min(config.windMax, Math.max(0, p.effort - config.windAfter) * config.windRate);
      const desired = p.powered ? config.runSpeed + p.legacyWind + p.windAid : config.restSpeed;
      p.momentum += (desired - p.momentum) * (1 - Math.exp(-dt * (desired > p.momentum ? 7 : 2.4)));
      const beat = p.time % config.cycle, phase = beat < config.surge ? "surge" : beat < config.windowEnd ? "window" : "glide";
      if (phase !== p.phase) {
        p.phase = phase;
        if (phase === "window") {
          p.windows++;
          say("梦路松动 · 此刻梦术能折短更多距离");
        }
      }
      p.window = phase === "window";
      p.speed = p.momentum;
      p.bossSpeed = (phase === "surge" ? 346 : p.window ? 294 : 328) + Math.sin(p.time * 2.8) * 7;
      if (d.gap > 240) p.bossSpeed -= Math.min(18, (d.gap - 240) * 0.3);
      d.speed = p.speed;
      d.bossSpeed = p.bossSpeed;
      d.playerDistance += p.speed * dt;
      d.bossDistance += p.bossSpeed * dt;
      const floor = p.folds < config.requiredFolds ? config.escapeFloor : 0;
      d.gap = C(d.gap + (p.bossSpeed - p.speed) * dt, floor, config.maxGap);
      d.bossDistance = d.playerDistance + d.gap;
      p.progress = C((config.startGap - d.gap) / (config.startGap - config.catchGap));
      p.bestProgress = Math.max(p.bestProgress, p.progress);
      d.curve = 0.22 + p.progress * 0.42 + (phase === "surge" ? 0.12 : 0);
      p.hint = d.gap < 65 && p.folds < 2 ? "再用梦术，解开逃逸结" : p.window ? "梦路松动 · 现在释放梦术" : d.gap < 70 ? "就要追上了，点按追光" : phase === "surge" ? "无相正在甩开你，跟住光轨" : "沿着光轨，继续追近无相";
      return d.gap <= config.catchGap && p.folds >= config.requiredFolds;
    }
    function ellipse(x, y, r, ratio, color, width = 1) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.ellipse(x, y, Math.max(0.1, r), Math.max(0.1, r * ratio), 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    function back(path, px, bx) {
      const d = getData(), p = d.pursuit;
      if (d.phase !== "chase") return;
      const t = state.reduced ? 0 : p.time, focus = { x: M(px, bx, 0.7), y: path(M(px, bx, 0.7)) };
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      if (!state.reduced) {
        for (let i = 0; i < 36; i++) {
          const a = i * 2.399, z = (i * 0.173 + d.playerDistance * 24e-5) % 1, r = 10 + z * z * 235, x = focus.x + Math.cos(a) * r, y = focus.y + Math.sin(a) * r * 0.48, tail = 1.08 + (p.powered ? 0.12 : 0.03);
          ctx.globalAlpha = (0.04 + z * 0.18) * (p.powered ? 1 : 0.45);
          ctx.strokeStyle = i % 3 ? "#b7d9ef" : "#e6bddb";
          ctx.lineWidth = i % 7 === 0 ? 1.4 : 0.7;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(focus.x + (x - focus.x) * tail, focus.y + (y - focus.y) * tail);
          ctx.stroke();
        }
        for (let j = 0; j < 5; j++) {
          const z = (j / 5 + d.playerDistance * 16e-5) % 1, r = 18 + z * z * 190;
          ctx.globalAlpha = 0.05 + z * 0.16;
          ctx.strokeStyle = p.window ? "#d8e8f4" : "#c9b8e3";
          ctx.lineWidth = 0.8 + z * 0.5;
          ctx.beginPath();
          for (let i = 0; i < 10; i++) {
            const a = i * Math.PI / 5, b = a + 0.43;
            ctx.moveTo(focus.x + Math.cos(a) * r, focus.y + Math.sin(a) * r * 0.34);
            ctx.lineTo(focus.x + Math.cos(b) * r, focus.y + Math.sin(b) * r * 0.34);
          }
          ctx.stroke();
        }
      }
      if (p.window) {
        const age = p.time % config.cycle - config.surge, strength = E(age / 0.25) * (1 - E((age - 2.2) / 0.4));
        ctx.globalAlpha = strength * 0.32;
        const beam = ctx.createLinearGradient(px, path(px), bx, path(bx));
        beam.addColorStop(0, "#c7dff300");
        beam.addColorStop(0.5, "#e4c9eb66");
        beam.addColorStop(1, "#c7dff300");
        ctx.strokeStyle = beam;
        ctx.lineWidth = 12;
        ctx.beginPath();
        for (let x = px; x <= bx; x += 3) x === px ? ctx.moveTo(x, path(x)) : ctx.lineTo(x, path(x));
        ctx.stroke();
        for (let j = 0; j < 3; j++) {
          ctx.strokeStyle = j % 2 ? "#dec8e9" : "#bedeee";
          ctx.globalAlpha = strength * 0.4;
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(px - 35, path(px) - 12 + j * 10);
          ctx.bezierCurveTo(px + 35, path(px) - 55 + j * 20, bx - 40, path(bx) + 45 - j * 17, bx + 12, path(bx));
          ctx.stroke();
        }
      }
      if (p.windAid > 1) {
        ctx.globalAlpha = Math.min(0.27, p.windAid / 70);
        for (let j = 0; j < 3; j++) {
          ctx.strokeStyle = ["#bcdceb", "#dbc5e8", "#d4d5ee"][j];
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(px - 95, path(px) + 18 + j * 9);
          ctx.bezierCurveTo(px - 55, path(px) + 32 + j * 6, px - 25, path(px) - 22 + j * 7, px + 15, path(px) + j * 4);
          ctx.stroke();
        }
      }
      ctx.restore();
    }
    function front(path, px, bx) {
      const d = getData(), p = d.pursuit;
      if (d.phase !== "chase") return;
      const t = state.reduced ? 0 : p.time;
      ctx.save();
      for (let i = 0; i < 2; i++) {
        const a = -Math.PI / 2 + i * Math.PI, r = 15, x = bx + Math.cos(a + t * 0.6) * r, y = path(bx) + Math.sin(a + t * 0.6) * r;
        if (i >= Math.min(2, p.folds)) {
          polygon([[x - 4, y], [x, y - 7], [x + 4, y], [x, y + 7]], "#503a6866", "#ddc5eb");
        } else {
          ctx.globalAlpha = 0.3;
          star(x, y, 2, 1);
          ctx.globalAlpha = 1;
        }
      }
      if (!state.reduced) for (let i = 1; i < 8; i++) {
        const x = px - i * 5;
        ctx.globalAlpha = (1 - i / 8) * 0.45;
        star(x, path(x), 2.2, 1);
      }
      if (p.flash && p.flash.time < 1.35) {
        const v = C(p.flash.time / 1.35), u = E(v / 0.65), x = M(px, bx, u), y = path(x), fade = Math.sin(v * Math.PI);
        ctx.globalCompositeOperation = "screen";
        ctx.globalAlpha = fade * 0.8;
        ellipse(x, y, 7 + Math.sin(v * Math.PI) * 22, 0.7, "#e9d8f0", 1.4);
        ellipse(x, y, 13 + Math.sin(v * Math.PI) * 25, 0.7, "#b9dff0", 0.8);
        const mid = M(px, bx, 0.55), bend = (1 - E(v)) * 48;
        ctx.beginPath();
        ctx.moveTo(px, path(px));
        ctx.bezierCurveTo(mid - 35, path(mid) - bend, mid + 20, path(mid) + bend, bx, path(bx));
        ctx.strokeStyle = p.flash.window ? "#f1dcf0" : "#cce1f3";
        ctx.lineWidth = 2;
        ctx.stroke();
        for (let i = 0; i < (state.reduced ? 8 : 24); i++) {
          const a = i * 2.4, r = 6 + v * (25 + i % 4 * 8), xx = x + Math.cos(a) * r, yy = y + Math.sin(a) * r * 0.65;
          ctx.globalAlpha = (1 - v) * 0.55;
          polygon([[xx - 2, yy], [xx, yy - 4], [xx + 2, yy + 2]], ["#c1e0f0", "#e7c6e5", "#c6b9e8"][i % 3]);
        }
        ctx.globalAlpha = fade;
        ctx.globalCompositeOperation = "source-over";
        ctx.fillStyle = "#f4e5f6";
        ctx.textAlign = "center";
        ctx.font = "15px Microsoft YaHei";
        ctx.fillText(p.flash.amount < 1 ? "逃逸结碎开" : "折路 −" + Math.round(p.flash.amount), M(px, bx, 0.6), path(M(px, bx, 0.6)) - 44 - v * 8);
      }
      if (p.progress > 0.7 && p.folds >= 2) {
        ctx.globalAlpha = 0.3;
        ellipse(bx, path(bx), 23 + Math.sin(t * 4) * 3, 0.8, "#e4c9ec");
      }
      ctx.restore();
    }
    function clash(x, y, u) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const n = state.reduced ? 8 : 26;
      for (let i = 0; i < n; i++) {
        const a = i * 2.399, r = 5 + E(u) * (28 + i % 5 * 12), px = x + Math.cos(a) * r, py = y + Math.sin(a) * r * 0.65;
        ctx.globalAlpha = (1 - u) * 0.62;
        polygon([[px - 2, py], [px, py - 6], [px + 3, py + 1]], ["#bce0ef", "#e6c5df", "#c6baed"][i % 3]);
      }
      ctx.restore();
    }
    return { reset, tuning, fold, boost, step, back, front, clash, describe: () => __spreadProps(__spreadValues({}, getData().pursuit), { config, styles: ["B1", "B6 example"], maxStreaks: 36, maxGates: 5 }) };
  };
})();
