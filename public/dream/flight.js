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
  window.createDreamFlight = function(kit) {
    const { state, app, canvas, toast } = kit, { ctx, images, polygon, star } = kit.renderer.levelKit, el = (id) => app.querySelector("#" + id);
    const anchor = { x: 980, y: 420 }, points = [[310, 400], [490, 300], [670, 450], [900, 290], [1130, 390], [1320, 240], [1510, 440], [1330, 640], [980, 660]];
    const rebuilt = [[-60, -65], [0, -65], [60, -65], [-60, 0], [0, 0], [60, 0], [-60, 65], [0, 65], [60, 65]];
    const colors = ["#d3b8ee", "#b9d5f2", "#f0c4de"];
    let d, done = null, lastUI = "";
    const p = (x, y) => ({ x: 240 + (x - d.camera - 240) * (d.viewZoom || 1), y: 430 + (y - d.cameraY - 430) * (d.viewZoom || 1) });
    const count = () => d.fragments.filter((f) => f.collected).length;
    const distance = () => Math.hypot(d.player.x - anchor.x, d.player.y - anchor.y);
    function free() {
      return state.mode === "game" && el("modal").hidden && state.fractureTime < 0;
    }
    const endlessFlight = window.createEndlessFlight({ state, getData: () => d, ctx, project: p, polygon, star, sfx: kit.sfx, offer: kit.endlessOffer, end: kit.endlessEnd });
    const relics = window.createDreamRelicEffects({ state, getData: () => d, ctx, project: (x, z) => p(x, z), polygon, star, sfx: kit.sfx });
    const attraction = window.createDreamFlightAttraction({ state, getData: () => d, ctx, project: p, polygon, star, sfx: kit.sfx, onCollect(f) {
      endlessFlight.collect(f);
      relics.onCollect();
      if (!d.endless) signal("梦境碎片 " + count() + " / 9");
      if (count() === 9 && !d.endless) {
        d.target = null;
        toast("九片梦都回来了。飞回中央星环，把它们拼成新的梦。");
      }
    } });
    function reset() {
      var _a, _b;
      d = { chapter: 2, dimension: "flight", player: { x: 180, y: 430, z: 0, h: 0, vx: 0, vy: 0, grounded: false }, wings: { phase: state.storyHandoff && state.storyKind === "wind" ? ((_a = state.windArrivalPose) == null ? void 0 : _a.phase) || 0 : 0, spread: 0.8, tilt: 0 }, camera: 0, cameraY: 0, fragments: points.map(([x, y], id) => ({ id, x, y, collected: false })), phase: "collecting", solved: false, rebuild: 0, choice: null, target: null, trail: [], effects: [], feedback: null, dash: 0, cooldown: 0, hintTime: 0, platforms: [] };
      d.endless = ((_b = state.endlessRun) == null ? void 0 : _b.kind) === "flight";
      endlessFlight.reset();
      attraction.reset();
      relics.reset();
      done = null;
      lastUI = "";
      state.level = d;
      state.camera = 0;
      el("chapter-title").textContent = "碎梦 · 无重之海";
      el("chapter-kicker").textContent = "CHAPTER III · THE WEIGHTLESS DREAM";
      sync();
      return d;
    }
    function nearest() {
      return d.fragments.filter((f) => !f.collected).sort((a, b) => Math.hypot(a.x - d.player.x, a.y - d.player.y) - Math.hypot(b.x - d.player.x, b.y - d.player.y))[0];
    }
    function guidance() {
      if (d.endless) return endlessFlight.guidance();
      if (d.phase === "assembling") return { title: "碎片正拼成新的梦", detail: "看它们穿过风，汇成月光下的梦境", x: anchor.x, y: anchor.y };
      if (d.solved) return { title: "梦境已经重新完整", detail: "点「收好梦境」，为这场梦留下一个愿望", x: anchor.x, y: anchor.y };
      const n = nearest();
      return n ? { title: "飞翔，收集梦境碎片 " + count() + " / 9", detail: "贴近亮起的梦片即可收集 · 四向飞行，不会坠落", x: n.x, y: n.y } : { title: "回到中央光环，组合梦境", detail: "飞到星环附近，点「聚合」让九片梦汇拢", x: anchor.x, y: anchor.y };
    }
    function signal(text, kind = "collect") {
      d.feedback = { text, time: 0 };
      d.effects.push({ x: d.player.x, y: d.player.y, time: 0, kind });
      if (kind === "dash") kit.sfx("flight_dash", 0.34);
    }
    function hint() {
      if (d.endless) {
        toast("收完本段梦片即可续航，后续梦片和风环逐步增多；风环是可选的加速与加分奖励。先推方向，再点风助或按空格，沿移动方向冲出；携带游星棱晶时，光圈内的梦片自动汇入，风助越到后面冷却越长（上限9.6秒），穿环可缩短1.4秒。粉红梦蚀会先预警。");
        return;
      }
      d.hintTime = 8;
      const n = nearest();
      if (n) {
        const dx = n.x - d.player.x, dy = n.y - d.player.y;
        toast("现在还差" + (9 - count()) + "片。最近的梦片在你的" + (dy < -35 ? "上方" : dy > 35 ? "下方" : "附近") + (dx > 40 ? "偏右" : dx < -40 ? "偏左" : "") + "。按住四向触屏按钮或 WASD 自由飞翔，也可以点向发光碎片；贴近梦片后会沿弧线汇入。点「掠风」或空格可短暂加速，没有倒计时。");
      } else toast(d.solved ? "梦境已经完整。点中央的「收好梦境」，再选择你想留下的愿望。" : "九片都找到了。飞回中央的发光星环，靠近后点「聚合梦境」。碎片会真正从远处飞回并拼成新的梦。");
    }
    function action() {
      if (!free() || d.choice) return;
      if (d.phase === "assembling") {
        toast("碎片正从四面飞来，等这场梦重新成形。");
        return;
      }
      if (d.solved) {
        kit.complete();
        return;
      }
      if (count() === 9 && !d.endless) {
        if (distance() > 85) {
          signal("飞回中央星环");
          hint();
          return;
        }
        d.phase = "assembling";
        d.rebuild = 0;
        kit.sfx("flight_assemble", 0.5);
        d.target = null;
        signal("九片梦，正在重新相遇");
        sync();
        return;
      }
      if (d.endless) {
        endlessFlight.boost();
        sync();
        return;
      }
      if (d.cooldown > 0) {
        signal("风正在回旋");
        return;
      }
      d.dash = 0.6;
      d.cooldown = d.endless ? Math.max(0.5, 1.5 - (state.endlessRun.powers.wind || 0) * 0.15) : 1.5;
      signal("掠风", "dash");
    }
    function changeDimension() {
      toast("这里连地面与维度都破碎了。你仍能自由飞翔，找回九片梦，再重新组合。");
      d.hintTime = 5;
    }
    function command(code) {
      if (code === "Space" || code === "KeyE") action();
      if (code === "KeyQ") changeDimension();
    }
    function update(dt, keys, dir) {
      var _a, _b, _c;
      if (!free()) return;
      d.hintTime = Math.max(0, d.hintTime - dt);
      d.cooldown = Math.max(0, d.cooldown - dt);
      d.dash = Math.max(0, d.dash - dt);
      const speed = Math.hypot(d.player.vx, d.player.vy), w = d.wings, follow = 1 - Math.exp(-dt * 5);
      if (state.reduced) {
        w.phase = 0;
        w.spread = 0.8;
        w.tilt = 0;
      } else {
        w.phase += dt * (2.4 + speed / 90 + (d.dash > 0 ? 2 : 0));
        w.spread += (0.75 + speed / 450 - d.player.vy / 1600 - w.spread) * follow;
        w.tilt += (clamp(d.player.vx / 900, -0.22, 0.22) - w.tilt) * follow;
      }
      d.effects.forEach((e) => e.time += dt);
      d.effects = d.effects.filter((e) => e.time < 1.1);
      d.trail.forEach((e) => e.life -= dt);
      d.trail = d.trail.filter((e) => e.life > 0);
      if (d.feedback) {
        d.feedback.time += dt;
        if (d.feedback.time > 1.5) d.feedback = null;
      }
      if (d.choice) {
        d.choice.time += dt;
        if (d.choice.time >= (state.reduced ? 1.3 : 4.8)) {
          const cb = done;
          done = null;
          if (cb) cb();
        }
      } else if (d.phase === "assembling") {
        d.rebuild += dt;
        if (d.rebuild >= (state.reduced ? 1.8 : 5.2)) {
          d.phase = "restored";
          d.solved = true;
          state.fragment = true;
          kit.sfx("flight_restored", 0.5);
          signal("梦境完整了");
        }
      } else if (!d.solved) {
        let dx = dir.x || Number(keys.has("d") || keys.has("ArrowRight")) - Number(keys.has("a") || keys.has("ArrowLeft"));
        let dy = dir.z || Number(keys.has("s") || keys.has("ArrowDown")) - Number(keys.has("w") || keys.has("ArrowUp"));
        if (dx || dy) d.target = null;
        if (d.target) {
          const x = d.target.x - d.player.x, y = d.target.y - d.player.y, len = Math.hypot(x, y);
          if (len < 9) d.target = null;
          else {
            dx = x / len;
            dy = y / len;
          }
        }
        if (d.endless && dx === 0 && dy === 0 && d.windAssist > 0) {
          dx = d.windHeading.x;
          dy = d.windHeading.y;
        }
        const length = Math.max(1, Math.hypot(dx, dy));
        if (dx || dy) d.lastHeading = { x: dx / length, y: dy / length };
        if (d.endless && d.windAssist > 0) d.windHeading = __spreadValues({}, d.lastHeading);
        d.tailwind = Math.max(0, (d.tailwind || 0) - dt);
        const speed2 = d.endless && d.windAssist > 0 ? 610 * (1 + Math.min(3, ((_a = d.rhythm) == null ? void 0 : _a.flow) || 0) * 0.06) * (0.86 + 0.14 * Math.min(1, d.windAssist / 0.72)) : d.tailwind > 0 ? 280 : d.dash > 0 ? 300 : 176, s2 = 1 - Math.exp(-dt * 8), a = d.player;
        a.vx += (dx / length * speed2 - a.vx) * s2;
        a.vy += (dy / length * speed2 - a.vy) * s2;
        a.x = clamp(a.x + a.vx * dt, 50, 1710);
        a.y = clamp(a.y + a.vy * dt, 220, 790);
        if (Math.abs(a.vx) + Math.abs(a.vy) > 20) d.trail.push({ x: a.x, y: a.y, life: 0.65 });
        state.moving = !!dx || !!dy;
        relics.update(dt);
        attraction.update(dt);
      }
      endlessFlight.update(dt, relics);
      if (d.endless) {
        const targetZoom = d.windAssist > 0 ? ((_b = d.rhythm) == null ? void 0 : _b.flow) >= 3 ? 0.86 : ((_c = d.rhythm) == null ? void 0 : _c.flow) >= 2 ? 0.92 : 1 : 1;
        d.viewZoom += (targetZoom - d.viewZoom) * (1 - Math.exp(-dt * 3.5));
      }
      const focus = d.phase === "assembling" || d.solved ? anchor : d.player, s = state.reduced ? 1 : 1 - Math.exp(-dt * 5);
      d.camera += (clamp(focus.x - 240, 0, 1240) - d.camera) * s;
      d.cameraY += (clamp(focus.y - 430, 0, 170) - d.cameraY) * s;
      state.camera = d.camera;
      state.playerX = d.player.x;
      sync();
    }
    function sync() {
      ["raft", "rock", "relay"].forEach((n) => el(n + "-handle").hidden = true);
      el("memory").hidden = true;
      el("jump").hidden = true;
      el("move-up").disabled = el("move-down").disabled = false;
      el("game").classList.remove("dimension-action");
      const g = guidance(), near = count() === 9 && (distance() < 85 || d.solved), button = el("scene-interact");
      button.hidden = !!d.endless || !near || !!d.choice || d.phase === "assembling";
      if (!button.hidden) {
        const q = p(anchor.x, anchor.y);
        button.style.left = clamp(q.x, 60, 420) / 4.8 + "%";
        button.style.top = clamp(q.y - 48, 315, 575) / 8.54 + "%";
        button.disabled = false;
        button.dataset.kind = "goal";
        button.lastElementChild.textContent = d.solved ? "收好梦境" : "聚合梦境";
        button.setAttribute("aria-label", button.lastElementChild.textContent);
        el("interaction-symbol").setAttribute("d", "M20 3 35 20 20 37 5 20Z M20 10V30 M10 20H30");
      }
      const key = [count(), d.phase, !!d.choice, d.endless ? state.endlessRun.round : 0].join("|");
      if (key === lastUI) return;
      lastUI = key;
      el("goal-title").textContent = g.title;
      el("goal-detail").textContent = g.detail;
      el("fragment-count").textContent = "梦片 " + count() + " / " + d.fragments.length;
      el("narration").textContent = "四向飞翔 · 靠近吸收 · 空格掠风";
      el("dimension-status").textContent = "没有可站立的地面 · 自由飞翔";
      el("objective").textContent = g.title;
      el("cross").lastElementChild.textContent = d.solved ? "收好梦境" : "掠风";
      el("cross").disabled = d.phase === "assembling" || !!d.choice;
    }
    function draw() {
      var _a, _b;
      ctx.save();
      const impact = d.endless && !state.reduced ? d.windImpact || 0 : 0;
      ctx.translate(Math.sin(state.time * 65) * impact * 2.4, Math.sin(state.time * 51) * impact * 1.6);
      const t = state.reduced ? 0 : state.time;
      ctx.fillStyle = "#11172f";
      ctx.fillRect(0, 0, 480, 854);
      if (((_a = images.moon) == null ? void 0 : _a.complete) && images.moon.naturalWidth) {
        ctx.save();
        ctx.globalAlpha = 0.65;
        ctx.drawImage(images.moon, -140 - d.camera * 0.15, 80 - d.cameraY * 0.1, 950, 540);
        ctx.restore();
      }
      const shade = ctx.createLinearGradient(0, 220, 0, 720);
      shade.addColorStop(0, "#121a3200");
      shade.addColorStop(0.55, "#22203988");
      shade.addColorStop(1, "#10192f");
      ctx.fillStyle = shade;
      ctx.fillRect(0, 150, 480, 704);
      for (let i = 0; i < 6; i++) {
        const x = (i * 177 - d.camera * 0.25) % 740 - 100, y = 240 + i * 79 % 300;
        polygon([[x - 20, y - 35], [x + 12, y - 50], [x + 52, y + 60], [x + 8, y + 42]], "#5d587e12", "#d3bfe02d");
      }
      for (let i = 0; i < 90; i++) {
        const q = p(i * 139 % 1800, 230 + i * 67 % 570);
        star(q.x, q.y, 1 + i % 3 * 0.3, 0.15 + i % 4 * 0.07);
      }
      for (let i = 0; i < 12; i++) {
        const x = i * 157 % 1800, y = 270 + i * 53 % 500, q = p(x, y + Math.sin(t * 0.5 + i) * 7);
        polygon([[q.x - 11, q.y - 7], [q.x + 14, q.y - 11], [q.x + 7, q.y + 12], [q.x - 8, q.y + 7]], "#a9a1cb12", "#e4c5e533");
      }
      endlessFlight.draw();
      attraction.draw();
      relics.draw();
      const n = nearest();
      for (const f of d.fragments) if (!f.collected && !f.capture) {
        const q = p(f.x, f.y + Math.sin(t * 1.3 + f.id) * 4), highlight = f === n;
        ctx.save();
        ctx.translate(q.x, q.y);
        ctx.scale(d.viewZoom || 1, d.viewZoom || 1);
        ctx.rotate((state.reduced ? 0 : Math.sin(t * 0.4 + f.id)) * 0.12);
        const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, highlight ? 39 : 27);
        glow.addColorStop(0, colors[f.id % 3] + "77");
        glow.addColorStop(1, "#b8c5ee00");
        ctx.fillStyle = glow;
        ctx.fillRect(-40, -40, 80, 80);
        polygon([[-10, -13], [12, -8], [7, 15], [-13, 7]], colors[f.id % 3] + "6b", "#f6e3f4");
        polygon([[-10, -13], [12, -8], [-3, 4]], "#f5e3f3aa");
        star(0, 0, 4, 0.9);
        if (highlight) {
          ctx.strokeStyle = "#e8d7f099";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.ellipse(0, 0, 23, 23, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }
      const ap = p(anchor.x, anchor.y), all = count() === 9;
      if (all || d.hintTime > 0) {
        ctx.strokeStyle = all ? "#e9c9e7aa" : "#d2c9ed22";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(ap.x, ap.y, 53, 27, 0, 0, Math.PI * 2);
        ctx.stroke();
        star(ap.x, ap.y, all ? 7 : 3, 0.6);
      }
      const g = guidance(), gp = p(g.x, g.y);
      if (gp.x < 20 || gp.x > 460 || gp.y < 255 || gp.y > 650) {
        const x = clamp(gp.x, 23, 457), y = clamp(gp.y, 275, 640);
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(Math.atan2(gp.y - clamp(gp.y, 275, 640), gp.x - clamp(gp.x, 23, 457)));
        polygon([[7, 0], [-4, -5], [-1, 0], [-4, 5]], "#ead0ed");
        ctx.restore();
      }
      if (d.hintTime > 0 && n) {
        const a2 = p(d.player.x, d.player.y);
        ctx.save();
        ctx.setLineDash([2, 9]);
        ctx.strokeStyle = "#ead3ed88";
        ctx.beginPath();
        ctx.moveTo(a2.x, a2.y);
        ctx.lineTo(gp.x, gp.y);
        ctx.stroke();
        ctx.restore();
      }
      for (const e of d.trail) {
        const q = p(e.x, e.y);
        star(q.x, q.y, 2, e.life * 0.35);
      }
      if (d.phase === "assembling" || d.solved || d.choice) {
        const time = d.solved ? 5.2 : d.rebuild, u = ease(time / (state.reduced ? 1.8 : 5.2));
        for (const f of d.fragments) {
          const k = ease((time - f.id * 0.12) / (state.reduced ? 1.2 : 3.5)), target = rebuilt[f.id], q = p(f.x + (anchor.x + target[0] - f.x) * k, f.y + (anchor.y + target[1] - f.y) * k), w2 = 12 + 17 * k, h = 17 + 15 * k;
          ctx.save();
          ctx.translate(q.x, q.y);
          ctx.rotate((1 - k) * (f.id % 2 ? 1 : -1) * 1.6);
          const tile = [[-w2, -h], [w2, -h + 2], [w2, h], [-w2, h - 2]];
          polygon(tile, colors[f.id % 3] + "77", "#efdbf2");
          if (((_b = images.moon) == null ? void 0 : _b.complete) && images.moon.naturalWidth) {
            ctx.save();
            polygon(tile);
            ctx.clip();
            const im = images.moon, c = f.id % 3, r = Math.floor(f.id / 3), sw = im.naturalWidth * 0.48 / 3, sh = im.naturalHeight / 3;
            ctx.drawImage(im, im.naturalWidth * 0.43 + c * sw, r * sh, sw, sh, -w2, -h, w2 * 2, h * 2);
            ctx.fillStyle = "#d9c5ee22";
            ctx.fillRect(-w2, -h, w2 * 2, h * 2);
            ctx.restore();
          }
          ctx.restore();
        }
        ctx.save();
        ctx.globalAlpha = u;
        const halo = ctx.createRadialGradient(ap.x, ap.y, 10, ap.x, ap.y, 150);
        halo.addColorStop(0, "#d8bbef44");
        halo.addColorStop(1, "#d6bcec00");
        ctx.fillStyle = halo;
        ctx.fillRect(ap.x - 160, ap.y - 160, 320, 320);
        ctx.strokeStyle = "#eee0f4";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(ap.x - 60, ap.y + 50);
        ctx.lineTo(ap.x - 60, ap.y - 10);
        ctx.quadraticCurveTo(ap.x - 60, ap.y - 55, ap.x, ap.y - 85);
        ctx.quadraticCurveTo(ap.x + 60, ap.y - 55, ap.x + 60, ap.y - 10);
        ctx.lineTo(ap.x + 60, ap.y + 50);
        ctx.stroke();
        for (let i = 0; i < 7; i++) {
          ctx.save();
          ctx.translate(ap.x, ap.y + 65);
          ctx.rotate((i - 3) * 0.25);
          ctx.strokeStyle = colors[i % 3];
          ctx.beginPath();
          ctx.ellipse(0, -14, 9, 29, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        star(ap.x, ap.y - 12, 12, 0.9);
        ctx.restore();
      }
      const a = p(d.player.x, d.player.y), w = d.wings;
      if (!d.endless) {
        ctx.save();
        ctx.translate(a.x, a.y + 13);
        ctx.scale(0.5, 0.5);
        window.drawDreamUpdraft(ctx, { x: 0, y: 0 }, t, 0.22, state.reduced);
        ctx.restore();
      }
      if (!d.endless && !d.solved && count() < 2) {
        const target = nearest();
        if (target) {
          const q = p(target.x, target.y), angle = Math.atan2(q.y - a.y, q.x - a.x), distance2 = Math.min(80, Math.hypot(q.x - a.x, q.y - a.y) - 18);
          ctx.save();
          ctx.translate(a.x, a.y);
          ctx.rotate(angle);
          ctx.strokeStyle = "#e4d7ef99";
          ctx.lineWidth = 1.5;
          ctx.setLineDash([3, 7]);
          ctx.lineDashOffset = -t * 18;
          ctx.beginPath();
          ctx.moveTo(24, 0);
          ctx.lineTo(Math.max(26, distance2), 0);
          ctx.stroke();
          ctx.setLineDash([]);
          polygon([[distance2 + 5, 0], [distance2 - 5, -4], [distance2 - 5, 4]], "#e6d6efbb");
          ctx.restore();
        }
      }
      ctx.save();
      ctx.translate(a.x, a.y);
      ctx.scale(d.viewZoom || 1, d.viewZoom || 1);
      ctx.rotate(w.tilt);
      window.drawDreamWings(ctx, polygon, 0, 13, state.reduced ? 0 : w.phase / 4.4, w.spread, 1);
      window.drawDreamHero(ctx, polygon, 0, 13, { time: t });
      ctx.restore();
      for (const e of d.effects) {
        const q = p(e.x, e.y), u = e.time / 1.1;
        ctx.strokeStyle = "#e8ccef";
        ctx.globalAlpha = 1 - u;
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.ellipse(q.x, q.y, 8 + u * 42, 4 + u * 23, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      if (d.feedback) {
        ctx.font = '12px "Microsoft YaHei"';
        ctx.textAlign = "center";
        ctx.fillStyle = "#f2daef";
        ctx.fillText(d.feedback.text, clamp(a.x, 100, 380), a.y - 48 - d.feedback.time * 6);
      }
      if (d.choice) {
        const u = ease(d.choice.time / 4.8);
        for (let i = 0; i < 45; i++) {
          const x = ap.x + Math.cos(i * 2.4) * (40 + u * (d.choice.kind === "release" ? 240 : 70)), y = ap.y + Math.sin(i * 2.4) * (25 + u * 80);
          star(x, y, (1 + i % 3) * u, 0.6);
        }
      }
      ctx.restore();
    }
    function groundClick(e) {
      if (!free() || d.solved || d.phase === "assembling") return;
      const b = canvas.getBoundingClientRect(), x = (e.clientX - b.x) / b.width * 480, y = (e.clientY - b.y) / b.height * 854;
      if (y < 220 || y > 700) return;
      d.target = { x: clamp(240 + (x - 240) / (d.viewZoom || 1) + d.camera, 50, 1710), y: clamp(430 + (y - 430) / (d.viewZoom || 1) + d.cameraY, 220, 790) };
    }
    function describe() {
      return __spreadProps(__spreadValues({}, d), { wind: d.endless ? endlessFlight.describe() : null, attraction: attraction.describe(), relics: relics.describe(), collected: count(), total: d.fragments.length, guidance: guidance(), anchor, nearest: nearest() || null, platforms: [], gravity: 0, controls: {}, canAssemble: count() === 9 && distance() < 85, view: { pitch: 0, line: 0 } });
    }
    function playChoice(kind, cb) {
      d.choice = { kind, time: 0 };
      done = cb;
      sync();
    }
    return { reset, update, draw, groundClick, action, hint, command, changeDimension, describe, playChoice, lighting: () => {
      const q = p(anchor.x, anchor.y);
      return d.solved ? [__spreadProps(__spreadValues({}, q), { depth: 130, power: 0.65 })] : [];
    }, collect: action, select: () => {
    }, dragStart: () => {
    }, dragMove: () => {
    }, dragEnd: () => {
    } };
  };
})();
