(function() {
  "use strict";
  const choices = [["shadow", "双生镜影", "无相 · 影分身追斩", "你 · 刀伤 +30%", "M20 52 30 12l13 14 8 31M43 52l9-30 13 12 8 25M17 56l44-30"], ["barrage", "裂星合奏", "无相 · 追加三重晶雨", "你 · 格挡 +30 / 弹反反伤", "M13 12 20 34l7-22 7 22 7-22 7 22 7-22M15 48h44M22 40l-7 15 15-3m22-12 7 15-15-3"], ["haste", "追月狂刃", "无相 · 连招间隔缩短", "你 · 刀伤 +15% / 梦翼强化", "M12 56 52 10l9-3-2 12-40 43ZM7 24h23M5 36h16M39 43l12 9"]];
  window.dreamBossPact = function({ app, state, openModal, closeModal, sfx }, next) {
    const r = state.endlessRun;
    if (r.kind !== "boss" || (r.round - 1) % 3 !== 0 || r.pactAt === r.round) return false;
    let chosen = false;
    openModal("无相亦在进化", "ENDLESS · 血月契约", '<section class="boss-pact-sheet"><p class="pact-lead">选择他的变异，唤醒你的力量</p>' + choices.map(([id, name, boss, hero, path]) => '<button class="pact-card" id="pact-' + id + '"><svg viewBox="0 0 80 70" aria-hidden="true"><defs><linearGradient id="pact-light-' + id + '" x2="1" y2="1"><stop stop-color="#f5b2c9"/><stop offset=".5" stop-color="#b9c9f2"/><stop offset="1" stop-color="#e88cae"/></linearGradient></defs><path class="pact-back" d="M6 10 64 5 77 57 17 65Z M6 10 77 57 36 24Z" fill="url(#pact-light-' + id + ')"/><path d="' + path + '"/></svg><span><strong>' + name + "</strong><small>" + boss + "</small><b>" + hero + "</b></span><i>↗</i></button>").join("") + '<p class="pact-recovery">每次契约 · 梦心 +20 / 共鸣 +50</p></section>', true);
    app.querySelector(".modal-panel").classList.add("boss-pact-panel");
    for (const [id] of choices) app.querySelector("#pact-" + id).onclick = () => {
      if (chosen) return;
      chosen = true;
      r.pactAt = r.round;
      r.bossPacts = r.bossPacts || {};
      r.bossPacts[id] = Math.min(3, (r.bossPacts[id] || 0) + 1);
      const power = id === "shadow" ? "edge" : id === "barrage" ? "guard" : "wing";
      r.powers[power] = (r.powers[power] || 0) + 2;
      if (id === "haste") r.powers.edge = (r.powers.edge || 0) + 1;
      const d = state.level;
      d.hp = Math.min(80, d.hp + 20);
      r.pactResonance = 50;
      sfx("endless_blessing", 0.5);
      closeModal();
      next();
    };
    return true;
  };
  window.createBossPactEchoes = function({ state, getData, ctx, project, ghost, hurt, sfx }) {
    let last = 0;
    function update(dt) {
      const d = getData(), r = state.endlessRun, u = d.duel;
      if (!d.endless || !u || d.phase !== "enraged") return;
      const p = r.bossPacts || {}, a = u.action;
      u.pactEchoes = u.pactEchoes || [];
      if (a && a.id !== last) {
        last = a.id;
        const shadows = Math.min(2, p.shadow || 0), count = shadows + (p.barrage ? 1 : 0);
        for (let i = 0; i < count; i++) if (u.pactEchoes.length < 4) {
          const type = i < shadows ? "shadow" : "barrage";
          u.pactEchoes.push({ type, age: 0, wind: a.wind + 0.55 + i * 0.5, from: -a.from, target: a.tx, hits: [], released: false });
        }
      }
      for (const e of u.pactEchoes) {
        e.age += dt;
        const t = e.age - e.wind;
        if (t >= 0 && !e.released) {
          e.released = true;
          sfx(e.type === "shadow" ? "boss_cross" : "boss_refraction", 0.35);
        }
        const targets = e.type === "shadow" ? [e.target] : [e.target - 72, e.target, e.target + 72];
        targets.forEach((x, i) => {
          const age = t - i * 0.22;
          if (age >= 0 && age < 0.16 && !e.hits.includes(i) && Math.abs(d.player.x - x) < (e.type === "shadow" ? 48 : 27) && d.player.h < 55) {
            e.hits.push(i);
            hurt(e.type === "shadow" ? 8 : 6);
          }
        });
      }
      u.pactEchoes = u.pactEchoes.filter((e) => e.age < e.wind + 1.1);
    }
    function draw() {
      var _a;
      const d = getData();
      for (const e of ((_a = d.duel) == null ? void 0 : _a.pactEchoes) || []) {
        const t = e.age - e.wind, q = project(e.from), g = project(e.target);
        ctx.save();
        ctx.globalAlpha = 0.5;
        ghost(q.x, q.y);
        ctx.globalAlpha = 1;
        const xs = e.type === "shadow" ? [e.target] : [e.target - 72, e.target, e.target + 72];
        xs.forEach((x, i) => {
          const a = t - i * 0.22, p = project(x);
          if (a < 0) {
            ctx.strokeStyle = "#ff596f";
            ctx.lineWidth = 1.4;
            ctx.setLineDash([4, 5]);
            const radius = Math.abs(project(x + (e.type === "shadow" ? 48 : 27)).x - p.x);
            ctx.strokeRect(p.x - radius, p.y - 75, radius * 2, 75);
            ctx.setLineDash([]);
          } else if (a < 0.3) {
            ctx.globalAlpha = 1 - a / 0.3;
            ctx.strokeStyle = e.type === "shadow" ? "#f7b6ce" : "#e2c7fa";
            ctx.lineWidth = 5;
            ctx.beginPath();
            ctx.moveTo(p.x - 38, p.y - 70);
            ctx.lineTo(p.x + 35, p.y - 8);
            ctx.stroke();
          }
        });
        ctx.restore();
      }
    }
    return { update, draw, reset() {
      last = 0;
    } };
  };
})();
