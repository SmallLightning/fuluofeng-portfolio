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
  const C = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const shells = [
    { kind: "stone", name: "层岩盾", skill: "terrain", skillName: "星陨柱", need: 2, color: "#b9cfe7", instruction: "星陨柱重击 2 次" },
    { kind: "stream", name: "流光盾", skill: "volley", skillName: "镜雨", need: 6, color: "#d2b9ee", instruction: "镜雨命中 6 枚" },
    { kind: "echo", name: "噪梦盾", skill: "pulse", skillName: "回梦", need: 1, color: "#e6bdd8", instruction: "回梦抚平噪音" },
    { kind: "reflect", name: "反照盾", skill: "shield", skillName: "环盾", need: 1, color: "#b6dce5", instruction: "环盾挡住一次攻击" }
  ];
  window.DREAM_WARD_CONFIG = shells;
  window.createBossWards = function({ ctx, state, getData, say, sfx, burst, point, polygon, star }) {
    let missAt = -99;
    const row = document.createElement("div");
    row.id = "boss-ward";
    row.setAttribute("role", "status");
    document.querySelector("#boss-health-fill").parentElement.after(row);
    function config() {
      return shells[getData().ward.index];
    }
    function record(event, extra = {}) {
      const d = getData(), w = d.ward;
      w.history.push(__spreadValues({ event, kind: config().kind, at: +d.visualTime.toFixed(2), hp: d.boss.hp }, extra));
      if (w.history.length > 48) w.history.shift();
    }
    function reset() {
      const d = getData();
      d.ward = { index: 0, active: true, pressure: 0, exposed: 0, reform: 0, flash: 0, breakAge: 99, history: [], breaks: 0, blocked: 0 };
      missAt = -99;
      record("raised");
    }
    function receive(amount, skill) {
      const d = getData(), w = d.ward;
      if (d.stage !== 1) return amount;
      if (w.reform > 0) return 0;
      const c = config();
      if (w.active) {
        if (skill !== c.skill && skill !== "mirror") {
          w.blocked++;
          if (d.visualTime - missAt > 0.9) {
            missAt = d.visualTime;
            say(c.name + " · " + c.instruction + "；降维镜可强破");
            w.flash = 0.18;
          }
          return 0;
        }
        w.pressure += skill === "mirror" ? c.need : 1;
        w.flash = 0.35;
        record("pressure", { skill, pressure: w.pressure });
        if (w.pressure >= c.need) {
          w.active = false;
          w.exposed = 8;
          w.breakAge = 0;
          w.breaks++;
          record("broken", { skill });
          burst(d.boss.x, d.boss.z, 90, 32);
          d.trauma = Math.max(d.trauma, 0.45);
          sfx("finale_ward_break", 0.55);
          say(c.name + "崩解 · 8 秒破绽，释放梦术！");
        } else {
          say(c.name + "裂开 " + w.pressure + "/" + c.need + " · 再用" + c.skillName);
          sfx("finale_ward_pressure", 0.35);
        }
        return 0;
      }
      const gate = d.boss.maxHP * (3 - w.index) / 4;
      return Math.min(amount, Math.max(0, d.boss.hp - gate));
    }
    function afterDamage() {
      const d = getData(), w = d.ward;
      if (d.stage !== 1 || w.active) return;
      const gate = d.boss.maxHP * (3 - w.index) / 4;
      if (d.boss.hp <= gate + 1e-3 && w.index < 3) {
        record("quarter-cleared");
        w.index++;
        w.reform = 0.9;
        w.active = true;
        w.pressure = 0;
        w.exposed = 0;
        record("raised");
        say("梦壳重组 · " + config().instruction);
      }
    }
    function update(dt) {
      const d = getData();
      if (d.stage !== 1) return;
      const w = d.ward;
      w.flash = Math.max(0, w.flash - dt);
      w.breakAge += dt;
      if (d.phase !== "battle") return;
      w.reform = Math.max(0, w.reform - dt);
      if (!w.active && (w.exposed = Math.max(0, w.exposed - dt)) === 0) {
        w.active = true;
        w.pressure = 0;
        w.reform = 0.45;
        record("restored");
        say(config().name + "再次闭合 · 血量进度保留");
      }
    }
    function sync() {
      const d = getData(), w = d.ward;
      row.hidden = d.stage !== 1 || !["reveal", "battle"].includes(d.phase);
      if (row.hidden) return;
      const c = config();
      row.style.setProperty("--ward-color", c.color);
      row.dataset.open = String(!w.active);
      const text = w.active ? c.instruction : "破绽 " + w.exposed.toFixed(1) + "s · 全梦术可伤害";
      const pips = Array.from({ length: c.need }, (_, i) => '<i class="' + (i < w.pressure ? "filled" : "") + '"></i>').join("");
      const markup = '<span class="ward-picture"><svg viewBox="0 0 64 64" aria-hidden="true"><use href="#sigil-' + c.skill + '"/></svg>' + c.name + " <em>" + (w.index + 1) + '/4</em></span><div class="ward-pips">' + pips + "</div><b>" + text + "</b><small>降维镜通破 · " + Math.max(11, 14 - d.upgrades.mirror * 0.5) + "s冷却</small>";
      if (row.innerHTML !== markup) row.innerHTML = markup;
      for (const k of ["shield", "terrain", "mirror", "pulse", "volley"]) {
        const b = document.querySelector("#spell-" + k);
        b == null ? void 0 : b.classList.toggle("ward-answer", w.active && k === c.skill);
        b == null ? void 0 : b.classList.toggle("ward-universal", w.active && k === "mirror");
      }
    }
    function draw() {
      const d = getData(), w = d.ward;
      if (d.stage !== 1 || !["reveal", "battle", "fold"].includes(d.phase)) return;
      const c = config(), q = point(), t = d.visualTime, motion = state.reduced ? 0 : t, fade = d.phase === "fold" ? C(1 - d.age / 0.6) : 1;
      ctx.save();
      ctx.translate(q.x, q.y - 89);
      ctx.globalAlpha = fade;
      if (w.active) {
        const rise = 1 - C(w.reform / 0.9), r = 94 + Math.sin(motion * 1.6) * 2;
        ctx.scale(0.88 + 0.12 * rise, 0.95 + 0.05 * rise);
        for (let i = 0; i < 8; i++) {
          const a = i * Math.PI / 4 - Math.PI / 8, b = a + Math.PI / 4, outer = [Math.cos(a) * r, Math.sin(a) * r * 1.12], next = [Math.cos(b) * r, Math.sin(b) * r * 1.12], inner = [Math.cos(a + 0.4) * (r - 25), Math.sin(a + 0.4) * (r - 25) * 1.12];
          polygon([outer, next, inner], c.color + (i % 2 ? "17" : "0b"), c.color + "85");
        }
        ctx.strokeStyle = c.color;
        ctx.lineWidth = 1.4 + w.flash * 3;
        ctx.beginPath();
        if (c.kind === "stream") {
          for (let j = 0; j < 3; j++) {
            ctx.moveTo(-74, -59 + j * 53);
            ctx.bezierCurveTo(-20, -94 + j * 53, 20, -24 + j * 53, 74, -59 + j * 53);
          }
        } else if (c.kind === "echo") {
          for (let i = 0; i < 5; i++) {
            ctx.moveTo(-68, -60 + i * 30);
            for (let x = -68; x <= 68; x += 4) ctx.lineTo(x, -60 + i * 30 + Math.sin(x * 0.14 + t * 2 + i) * 7);
          }
        } else if (c.kind === "reflect") {
          ctx.moveTo(0, -100);
          ctx.lineTo(0, 100);
          ctx.moveTo(-74, -65);
          ctx.lineTo(74, 65);
          ctx.moveTo(74, -65);
          ctx.lineTo(-74, 65);
        } else {
          for (let j = 0; j < 3; j++) {
            ctx.moveTo(-70, -55 + j * 55);
            ctx.lineTo(0, -72 + j * 55);
            ctx.lineTo(70, -55 + j * 55);
          }
        }
        ctx.stroke();
        for (let i = 0; i < w.pressure; i++) {
          ctx.beginPath();
          ctx.moveTo(-40 + i * 24, -100);
          ctx.lineTo(-13 + i * 12, -25);
          ctx.lineTo(24 - i * 9, 5);
          ctx.lineTo(-5 + i * 17, 93);
          ctx.strokeStyle = "#fff0fa";
          ctx.lineWidth = 2;
          ctx.stroke();
        }
        if (!state.reduced) {
          const y = t * 36 % 220 - 110;
          ctx.save();
          ctx.beginPath();
          ctx.ellipse(0, 0, 92, 104, 0, 0, Math.PI * 2);
          ctx.clip();
          ctx.strokeStyle = c.color + "a0";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(-110, y + 25);
          ctx.lineTo(110, y - 25);
          ctx.stroke();
          ctx.restore();
        }
      } else if (w.breakAge < 1.5) {
        const u = C(w.breakAge / 1.5);
        for (let i = 0; i < 16; i++) {
          const a = i * 2.4, r = 85 + u * (40 + i % 3 * 25), x = Math.cos(a) * r, y = Math.sin(a) * r;
          ctx.globalAlpha = (1 - u) * fade;
          polygon([[x - 6, y - 13], [x + 8, y - 4], [x + 3, y + 16]], c.color + "50", c.color);
        }
      }
      if (!w.active) {
        ctx.globalAlpha = 0.55 * fade;
        ctx.strokeStyle = c.color;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(0, 0, 103, 112, -Math.PI / 2, 0, Math.PI * 2 * w.exposed / 8);
        ctx.stroke();
      }
      ctx.restore();
    }
    return { reset, receive, afterDamage, update, sync, draw, describe: () => __spreadProps(__spreadValues(__spreadValues({}, getData().ward), config()), { mirrorCooldown: Math.max(11, 14 - getData().upgrades.mirror * 0.5) }), hint: () => config().instruction };
  };
})();
