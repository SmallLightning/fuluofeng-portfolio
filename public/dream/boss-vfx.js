var __defProp = Object.defineProperty;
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
(function() {
  "use strict";
  const C = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), E = (x) => {
    x = C(x);
    return x * x * (3 - 2 * x);
  }, TAU = Math.PI * 2;
  window.paintDreamSurface = function(ctx, polygon, points, fill, edge, time = 0) {
    polygon(points, fill, edge);
    const xs = points.map((p) => p[0]), ys = points.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), w = x1 - x0, h = y1 - y0;
    if (w < 2 || h < 2) return;
    ctx.save();
    polygon(points);
    ctx.clip();
    for (let i = 0; i < 10; i++) {
      const y = y0 + h * i / 9;
      ctx.strokeStyle = i % 3 ? "#e7dedb45" : "#62526b44";
      ctx.lineWidth = 0.45;
      ctx.beginPath();
      ctx.moveTo(x0, y);
      ctx.bezierCurveTo(x0 + w * 0.3, y - h * 0.06, x0 + w * 0.7, y + h * 0.06, x1, y);
      ctx.stroke();
    }
    const s = x0 + time * 12 % (w + 35) - 20, g = ctx.createLinearGradient(s - 12, 0, s + 12, 0);
    g.addColorStop(0, "#eadfdf00");
    g.addColorStop(0.5, "#fff0dc55");
    g.addColorStop(1, "#c9bdcf00");
    ctx.fillStyle = g;
    ctx.fillRect(x0, y0, w, h);
    ctx.restore();
  };
  const designs = { reversal: "回轮·归鞘双月", refraction: "镜扉·折射弧雨", eclipse: "蚀月·三重暗潮", afterimage: "残像·折返三斩", shatterfield: "碎界·镜雨封域", cross: "双弧·交织绸刃", iaido: "居合·折光长痕", crescent: "月刃·双月游弋", mirrors: "镜刺·地生冰棱", dive: "坠斩·彗落莲震", guard: "招架·花窗逆锋", storm: "剑雨·星穹悬剑", riposte: "三连·三色织刃", pursuit: "换位·双镜穿行", rising: "挑斩·羽旋升月", cathedral: "审判·花窗光瀑", fold: "横断·折纸天幕", moonfall: "蚀月·镜海潮汐", rain: "镜雨·悬镜落晶", beam: "光束·开天镜缝", orbs: "暗潮·墨梦回旋", rift: "裂隙·时线解缝" };
  window.createBossSpellVFX = function(k) {
    const { ctx, state, getData, project, polygon, star, images, ghost } = k, seen = {}, current = [], threats = [], warningHistory = /* @__PURE__ */ new Set();
    const colors = { ice: "#bde3fb", rose: "#e4bddb", violet: "#b9a8ea", pearl: "#fff0f7", gold: "#d6bba0" }, danger = "#ff4e62";
    const surface = (pts, fill, edge) => window.paintDreamSurface(ctx, polygon, pts, fill, edge, state.reduced ? 0 : getData().visualTime);
    function mark(a) {
      const t = a.time - a.wind, phase = t < 0 ? "warning" : t > (a.duration || 0.85) - 0.24 ? "recovery" : "release";
      (seen[a.kind] || (seen[a.kind] = /* @__PURE__ */ new Set())).add(phase);
      if (!current.some((x) => x.kind === a.kind)) current.push({ kind: a.kind, name: designs[a.kind], phase });
    }
    function line(points, color, width = 1) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      points.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p));
      ctx.stroke();
    }
    function ellipse(x, y, r, ratio, color, w = 1) {
      ctx.strokeStyle = color;
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.ellipse(x, y, Math.max(0.1, r), Math.max(0.1, r * ratio), 0, 0, TAU);
      ctx.stroke();
    }
    function glow(x, y, r, color) {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, color + "55");
      g.addColorStop(0.35, color + "22");
      g.addColorStop(1, color + "00");
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    function gem(x, y, r, color, angle = 0) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      const g = ctx.createLinearGradient(-r, 0, r, 0);
      g.addColorStop(0, "#4d445e99");
      g.addColorStop(0.4, color + "aa");
      g.addColorStop(0.48, "#eee4d8dd");
      g.addColorStop(0.55, color + "ee");
      g.addColorStop(1, "#76698299");
      surface([[0, -r * 1.8], [r, 0], [0, r * 1.3], [-r, 0]], g, color);
      line([[0, -r * 1.8], [-r * 0.22, 0], [0, r * 1.3]], "#e9dbc9bb", 0.7);
      line([[-r * 0.7, -r * 0.2], [0, r * 0.25], [r * 0.6, -r * 0.3]], "#aea08e99", 0.5);
      ctx.restore();
    }
    function chips(x, y, n, r, v, color) {
      for (let i = 0; i < n; i++) {
        const a = i * 2.4, rr = (9 + E(v) * r) * (1 + i % 3 * 0.16), s = (1 - C(v)) * (2 + i % 3);
        gem(x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.6, s, color, a + v);
      }
    }
    function strokeRibbon(x, y, r, start, span, s, color, tilt = 0, thickness = 12) {
      if (s < 0 || s > 1) return;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(tilt);
      const tip = start + span * E(s), tail = tip - span * (0.22 + 0.28 * Math.sin(s * Math.PI)), outer = [], inner = [];
      for (let j = 0; j <= 18; j++) {
        const u = j / 18, a = tail + (tip - tail) * u, w = thickness * Math.sin(u * Math.PI) * (1 - s * 0.65);
        outer.push([Math.cos(a) * (r + w), Math.sin(a) * (r * 0.52 + w)]);
        inner.unshift([Math.cos(a) * (r - w * 0.35), Math.sin(a) * (r * 0.52 - w * 0.3)]);
      }
      const g = ctx.createLinearGradient(-r, -r * 0.5, r, r * 0.5);
      g.addColorStop(0, "#64576e88");
      g.addColorStop(0.35, color + "ee");
      g.addColorStop(0.65, "#ede1d3ee");
      g.addColorStop(1, color + "bb");
      surface([...outer, ...inner], g, "#a590a0");
      ctx.strokeStyle = "#e6d6c5";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(0, 0, r, r * 0.52, 0, tail, tip, span < 0);
      ctx.stroke();
      ctx.restore();
    }
    function reticle(x, y, r, color, progress = 1, ratio = 0.25) {
      ellipse(x, y, r, ratio, color + "99", 1.2);
      ellipse(x, y, r * 0.83, ratio, color + "77");
      for (let i = 0; i < 4; i++) {
        const a = i * Math.PI / 2;
        gem(x + Math.cos(a) * r, y + Math.sin(a) * r * ratio, 2 + progress * 2, color, a);
      }
    }
    function arch(x, y, scale, color, openness = 1, reflection = false) {
      var _a;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale * Math.max(0.08, openness), scale);
      const pts = [[-20, 0], [-20, -59], [0, -86], [20, -59], [20, 0]];
      polygon(pts, "#18213c80", color);
      if (reflection && ((_a = images.finale) == null ? void 0 : _a.naturalWidth)) {
        ctx.save();
        ctx.beginPath();
        pts.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p));
        ctx.closePath();
        ctx.clip();
        ctx.globalAlpha *= 0.5;
        ctx.scale(-1, 1);
        ctx.drawImage(images.finale, -90, -135, 180, 150);
        ctx.restore();
      }
      polygon([[-25, 2], [-25, -62], [0, -94], [25, -62], [25, 2]], null, color + "88");
      line([[0, -86], [0, -60], [-20, -28], [20, -28], [0, -60]], color + "bb");
      ctx.restore();
    }
    function beam(x0, y0, x1, y1, width, color, v = 1) {
      if (v <= 0) return;
      ctx.save();
      ctx.globalAlpha *= v;
      const dx = x1 - x0, dy = y1 - y0, len = Math.max(1, Math.hypot(dx, dy)), nx = -dy / len * width, ny = dx / len * width, g = ctx.createLinearGradient(x0, y0, x1, y1);
      g.addColorStop(0, color + "00");
      g.addColorStop(0.24, color + "77");
      g.addColorStop(0.8, color + "cc");
      g.addColorStop(1, "#f8efffee");
      polygon([[x0 - nx, y0 - ny], [x1 - nx * 0.35, y1 - ny * 0.35], [x1 + nx * 0.35, y1 + ny * 0.35], [x0 + nx, y0 + ny]], g);
      line([[x0, y0], [x1, y1]], "#f5ecffcc", 1.5);
      ctx.restore();
    }
    function sword(x, y, length, color, rotation = 0) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rotation);
      polygon([[0, length], [4, 5], [2, -13], [-3, 5]], color + "ee", "#e8e8ff");
      line([[-9, 0], [9, 0]], color, 2);
      line([[0, -14], [0, -24]], color, 3);
      ctx.restore();
    }
    function floorPetals(x, y, r, v, color) {
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4, rr = r * E(v), xx = Math.cos(a), yy = Math.sin(a) * 0.3;
        polygon([[x + xx * rr * 0.25, y + yy * rr * 0.25], [x + xx * rr - yy * 9, y + yy * rr + xx * 4], [x + xx * (rr + 18), y + yy * (rr + 18)], [x + xx * rr + yy * 9, y + yy * rr - xx * 4]], color + "66", color + "88");
      }
    }
    function warningOverlay(a) {
      const t = a.time - a.wind, d = getData(), q = project(d.boss.x), ground = project(0).y;
      if (["reversal", "refraction"].includes(a.kind)) {
        if (t < 0) {
          threats.push({ kind: a.kind, pulse: 0, color: danger, until: -t });
          warningHistory.add(a.kind + ":0");
        }
        return;
      }
      let j = 0, beat = 0;
      const extra = { eclipse: [0, 0.52, 1.04], afterimage: [0, 0.42, 0.84], shatterfield: [0, 0.42, 0.84] }[a.kind];
      if (extra) {
        j = extra.findIndex((v) => t <= v + 0.14);
        if (j < 0) return;
        beat = extra[j];
        if (t >= 0 && t < beat - 0.4) return;
      } else if (a.global) {
        j = a.nextPulse || 0;
        beat = j * (a.kind === "cathedral" ? 0.95 : a.kind === "fold" ? 1.05 : 1);
        if (t > beat + 0.18) return;
      } else {
        const beats = { cross: [0, 0.32], iaido: [0, 0.46], crescent: [0, 0.24], mirrors: [0, 0.24, 0.48], dive: [0.25], guard: [0.18], storm: [0, 0.22, 0.44, 0.66, 0.88], riposte: [0, 0.31, 0.62], pursuit: [0.48], rising: [0.1, 0.4] }[a.kind] || [0];
        j = beats.findIndex((v) => t <= v + 0.13);
        if (j < 0) return;
        beat = beats[j];
        if (t < beat - 0.43) return;
      }
      const record = { kind: a.kind, pulse: j, color: danger, until: beat - t };
      threats.push(record);
      warningHistory.add(a.kind + ":" + j);
      ctx.save();
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 0.86;
      ctx.strokeStyle = danger;
      ctx.lineWidth = 1.8;
      ctx.fillStyle = danger + "38";
      const box = (x, y, w, h) => {
        ctx.fillRect(x, y, w, h);
        ctx.strokeRect(x, y, w, h);
      };
      if (a.kind === "eclipse") {
        const x = project(a.from).x;
        box(0, ground - 30, 480, 32);
        ctx.beginPath();
        ctx.ellipse(x, ground, 28 + j * 17, 9 + j * 5, 0, 0, TAU);
        ctx.stroke();
      } else if (a.kind === "afterimage") {
        const height = (j === 1 ? 95 : 46) * 0.85;
        box(14, ground - height, 452, height + 2);
      } else if (a.kind === "shatterfield") {
        const safe = project(a.safeCenter).x;
        box(0, 220, Math.max(0, safe - 43), ground - 198);
        box(safe + 43, 220, Math.max(0, 480 - safe - 43), ground - 198);
      } else if (a.kind === "cathedral") {
        const safe = project(a.lanes[j]).x, half = a.safeWidth * 0.86 / 2;
        box(0, 287, Math.max(0, safe - half - 3), ground - 269);
        box(safe + half + 3, 287, Math.max(0, 480 - safe - half - 3), ground - 269);
      } else if (a.kind === "fold") {
        const yy = project(0, 0, j === 1 ? 66 : 17).y;
        box(0, yy - 12, 480, 24);
      } else if (a.kind === "moonfall") {
        const half = 72 * 0.86;
        box(0, ground - 92, 240 - half - 3, 112);
        box(240 + half + 3, ground - 92, 240 - half - 3, 112);
      } else if (a.kind === "mirrors" || a.kind === "storm") {
        const x = a.kind === "mirrors" ? C(a.tx + (j - 1) * 76, -200, 200) : C(a.tx + (j % 2 ? -1 : 1) * (j * 33), -195, 195), p = project(x);
        reticle(p.x, p.y, 22, danger, 1);
        box(p.x - 18, p.y - 108, 36, 109);
      } else if (a.kind === "crescent") {
        const p = project(a.from, 0, j ? 64 : 17), end = a.dir > 0 ? 490 : -10;
        line([[p.x, p.y], [end, p.y]], danger, 2.2);
        for (let n = 1; n <= 4; n++) {
          const x = p.x + (end - p.x) * n / 5;
          line([[x - a.dir * 7, p.y - 5], [x, p.y], [x - a.dir * 7, p.y + 5]], danger, 1);
        }
      } else if (a.kind === "dive") {
        const p = project(a.tx);
        reticle(p.x, p.y, 50, danger, 1);
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, 50, 14, 0, 0, TAU);
        ctx.fill();
      } else if (a.kind === "iaido" && j === 0) {
        const x = project(a.from).x, end = project(a.to).x;
        box(Math.min(x, end) - 30, ground - 51, Math.abs(end - x) + 60, 53);
      } else {
        const r = ({ cross: 105, iaido: 98, riposte: 95 + j * 12, pursuit: 115, rising: j ? 108 : 78, guard: 125 }[a.kind] || 90) * 0.86, yy = a.kind === "rising" && j === 1 ? ground - 104 : ground - 65;
        box(q.x - r, yy, r * 2, a.kind === "rising" && j === 1 ? 75 : 66);
      }
      ctx.restore();
    }
    function action(a, layer) {
      const d = getData();
      if (!a || d.phase !== "enraged") return;
      mark(a);
      const t = a.time - a.wind, pre = t < 0, u = E(a.time / a.wind), back = layer === "back", q = project(d.boss.x), body = project(d.boss.x, 0, d.boss.h || 0), from = project(a.from || 0), dir = a.dir || 1, fade = pre ? 0.76 + 0.24 * u : C((a.duration - t) / 0.24), ice = pre ? danger : colors.ice, rose = pre ? danger : colors.rose, violet = pre ? danger : colors.violet;
      ctx.save();
      ctx.globalAlpha = fade;
      ctx.beginPath();
      ctx.rect(0, 225, 480, 395);
      ctx.clip();
      if (a.kind === "cross") {
        if (back && pre) {
          reticle(q.x, q.y, 108, rose, u);
          polygon([[q.x - 108, q.y - 66], [q.x + 108, q.y - 66], [q.x + 108, q.y + 4], [q.x - 108, q.y + 4]], danger + "24", danger + "bb");
          for (let j = 0; j < 2; j++) line([[q.x - 60, q.y - 58 + j * 34], [q.x + 60, q.y - 8 - j * 34]], j ? ice : rose, 1);
        }
        if (!back && !pre) for (let j = 0; j < 2; j++) {
          const s = (t - j * 0.32) / 0.3;
          strokeRibbon(q.x, q.y - 29 - j * 12, 105, j ? -0.6 : 2.6, j ? -3.5 : 3.5, s, j ? ice : rose, j ? 0.3 : -0.3, 28);
          if (s >= 0 && s < 1) chips(q.x + dir * 58, q.y - 30, 5, 33, s, j ? ice : rose);
          const v = (t - j * 0.32) / 0.42;
          if (v >= 0 && v < 1) {
            const x = q.x + dir * 26, y = q.y - 35;
            beam(x - 65, y + (j ? -29 : 29), x + 65, y + (j ? 29 : -29), 10, j ? ice : rose, (1 - v) * 0.9);
          }
        }
      }
      if (a.kind === "iaido") {
        const end = project(a.to);
        if (back) {
          if (pre) {
            line([[from.x, q.y - 19], [end.x, q.y - 19]], ice + "aa");
            for (let i = 0; i < 5; i++) {
              const x = from.x + (end.x - from.x) * i / 5;
              polygon([[x, q.y - 23], [x + dir * 6, q.y - 19], [x, q.y - 15]], null, ice);
            }
          } else if (t < 0.4) {
            ctx.globalAlpha *= 1 - t / 0.4;
            beam(from.x, q.y - 28, end.x + dir * 50, q.y - 28, 18, ice);
          }
        }
        if (!back) {
          if (pre) glow(from.x + dir * 14, q.y - 27, 10 + u * 22, ice);
          else {
            if (t < 0.3 && ghost) for (let j = 1; j < 4; j++) {
              ctx.save();
              ctx.globalAlpha *= 0.17 - j * 0.03;
              ghost(q.x - dir * j * 18, q.y);
              ctx.restore();
            }
            if (t < 0.38) {
              for (let j = 0; j < 4; j++) line([[from.x, q.y - 26 + j * 5], [q.x + dir * 75, q.y - 29 + j * 4]], j % 2 ? rose : ice, 1);
              gem(q.x + dir * 55, q.y - 28, 7, ice, Math.PI / 2);
            }
            strokeRibbon(q.x, q.y - 35, 108, 0.3, -4, (t - 0.46) / 0.28, rose, -0.2, 16);
          }
        }
      }
      if (a.kind === "crescent") {
        if (back && pre) {
          for (let j = 0; j < 2; j++) {
            const yy = project(a.from, 0, j ? 64 : 17).y;
            line([[from.x, yy], [from.x + dir * 85, yy]], j ? rose + "99" : ice + "99");
            gem(from.x + dir * 75, yy, 4, j ? rose : ice, Math.PI / 2);
          }
        }
        if (!back && !pre) for (let j = 0; j < 2; j++) {
          const s = t - j * 0.24;
          if (s < 0 || s > 0.95) continue;
          const p = project(a.from + dir * s * 530, 0, j ? 64 : 17), c = j ? rose : ice;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.scale(dir, 1);
          const pts = [];
          for (let n = 0; n <= 18; n++) {
            const an = -1.45 + n / 18 * 2.9;
            pts.push([Math.cos(an) * 30, Math.sin(an) * 30]);
          }
          for (let n = 18; n >= 0; n--) {
            const an = -1.45 + n / 18 * 2.9;
            pts.push([Math.cos(an) * 19 - 5, Math.sin(an) * 26]);
          }
          polygon(pts, c + "e8", c);
          for (let n = 0; n < 6; n++) {
            ctx.globalAlpha = fade * (1 - n / 6) * 0.5;
            gem(-n * 12 - 8, Math.sin(n * 0.7) * 6, 3, c);
          }
          ctx.restore();
          glow(p.x, p.y, 30, c);
        }
      }
      if (a.kind === "mirrors") for (let j = 0; j < 3; j++) {
        const x = C(a.tx + (j - 1) * 76, -200, 200), p = project(x), s = t - j * 0.24;
        if (back) {
          reticle(p.x, p.y, 22, ice, pre ? u : 1);
          if (pre) gem(p.x, p.y - 10 - u * 15, 5 + u * 3, violet, j * 0.3);
          if (s >= 0 && s < 0.65) {
            ctx.save();
            ctx.globalAlpha *= 1 - s / 0.65;
            floorPetals(p.x, p.y, 40, s / 0.5, ice);
            ctx.restore();
          }
        } else if (s >= 0 && s < 0.65) {
          const grow = E(s / 0.13), h = 135 * grow;
          ctx.save();
          ctx.globalAlpha *= 1 - C((s - 0.18) / 0.47);
          const g = ctx.createLinearGradient(p.x - 14, p.y - h, p.x + 14, p.y);
          g.addColorStop(0, "#f2ecffcc");
          g.addColorStop(0.3, ice + "e0");
          g.addColorStop(0.65, violet + "b8");
          g.addColorStop(1, rose + "77");
          polygon([[p.x - 17, p.y], [p.x - 9, p.y - h + 19], [p.x, p.y - h - 13], [p.x + 13, p.y - h + 15], [p.x + 20, p.y]], g, ice);
          line([[p.x, p.y - h - 13], [p.x + 2, p.y]], "#f7edffcc");
          chips(p.x, p.y - 8, 7, 48, s / 0.65, ice);
          ctx.restore();
        }
      }
      if (a.kind === "dive") {
        const aim = project(a.tx);
        if (back) {
          if (pre) {
            reticle(aim.x, aim.y, 50, rose, u);
            floorPetals(aim.x, aim.y, 58, u, rose);
            line([[q.x, q.y - 145], [aim.x, aim.y]], rose + "66");
          } else if (t > 0.25) {
            const s = t - 0.3, r = Math.max(1, s * 330 * 0.86);
            ellipse(q.x, q.y, r, 0.23, ice + "cc", 2.5);
            ellipse(q.x, q.y, r + 9, 0.23, rose + "77", 1.5);
            floorPetals(q.x, q.y, 85, C((t - 0.25) / 0.7), violet);
          }
        }
        if (!back && !pre) {
          if (t < 0.36) {
            const head = project(d.boss.x, 0, Math.max(0, d.boss.h || 0));
            beam(head.x - dir * 22, head.y - 155, head.x, head.y - 7, 24, rose, 1 - C(t / 0.36));
            for (let i = 0; i < 6; i++) gem(head.x + Math.sin(i) * 15, head.y - 35 - i * 18, 3 + i % 3, ice, i);
          }
          if (t > 0.25 && t < 0.85) chips(q.x, q.y, 12, 95, (t - 0.25) / 0.6, rose);
        }
      }
      if (a.kind === "guard") {
        if (back && pre) {
          reticle(q.x, q.y, 50, violet, u);
        }
        if (!back) {
          if (t < 0.18) {
            ctx.save();
            ctx.translate(q.x + dir * 20, q.y - 40);
            const rotation = state.reduced ? 0 : pre ? u * 0.3 : 0;
            ctx.rotate(rotation);
            for (let j = 0; j < 6; j++) {
              const an = j * Math.PI / 3;
              polygon([[0, 0], [Math.cos(an) * 43, Math.sin(an) * 49], [Math.cos(an + Math.PI / 3) * 43, Math.sin(an + Math.PI / 3) * 49]], [ice, rose, violet][j % 3] + "35", [ice, rose, violet][j % 3] + "bb");
            }
            arch(0, 40, 0.68, ice, 1);
            ctx.restore();
          } else {
            const s = (t - 0.18) / 0.55;
            chips(q.x + dir * 20, q.y - 40, 9, 77, s, violet);
            beam(q.x, q.y - 34, q.x + dir * 115, q.y - 34, 12, rose, 1 - C(s));
          }
        }
      }
      if (a.kind === "storm") {
        if (back) {
          if (pre) {
            ellipse(q.x, q.y - 175, 77, 0.3, violet + "99");
            for (let i = 0; i < 7; i++) gem(q.x + Math.cos(i * TAU / 7) * 72, q.y - 175 + Math.sin(i * TAU / 7) * 21, 3, violet);
          }
          for (let j = 0; j < 5; j++) {
            const p = project(C(a.tx + (j % 2 ? -1 : 1) * (j * 33), -195, 195)), s = t - j * 0.22;
            ctx.save();
            ctx.globalAlpha *= s > 0 ? C(1 - s / 0.6) : 0.5;
            reticle(p.x, p.y, 23, rose, u);
            if (s >= 0) floorPetals(p.x, p.y, 36, C(s / 0.4), violet);
            ctx.restore();
          }
        }
        if (!back) for (let j = 0; j < 5; j++) {
          const p = project(C(a.tx + (j % 2 ? -1 : 1) * (j * 33), -195, 195)), s = t - j * 0.22;
          if (pre) {
            sword(p.x, p.y - 165 - j % 2 * 20, 37, [ice, rose, violet][j % 3], -0.08 + j * 0.04);
          } else if (s >= 0 && s < 0.55) {
            const fall = E(s / 0.12), y = p.y - 190 * (1 - fall);
            ctx.save();
            ctx.globalAlpha *= 1 - C((s - 0.12) / 0.43);
            beam(p.x - 9, y - 115, p.x, y, 8, [ice, rose, violet][j % 3]);
            sword(p.x, y - 36, 37, [ice, rose, violet][j % 3]);
            chips(p.x, p.y, 5, 40, C(s / 0.55), violet);
            ctx.restore();
          }
        }
      }
      if (a.kind === "riposte") {
        if (back && pre) {
          for (let j = 0; j < 3; j++) gem(q.x + dir * (35 + j * 17), q.y - 33 - j % 2 * 18, 3, [ice, rose, violet][j], 0.5);
        }
        if (!back && !pre) for (let j = 0; j < 3; j++) {
          const s = (t - j * 0.31) / 0.28, c = [ice, rose, violet][j];
          if (j < 2) strokeRibbon(q.x, q.y - 27 - j * 17, 82 + j * 10, j ? -0.4 : 2.8, j ? -3.8 : 3.8, s, c, j ? 0.28 : -0.25, 15);
          else if (s >= 0 && s < 1) {
            beam(q.x, q.y - 33, q.x + dir * (60 + E(s) * 63), q.y - 33, 16, c, 1 - s);
            for (let n = 0; n < 4; n++) gem(q.x + dir * (40 + n * 22), q.y - 33, 4 * (1 - s), c, Math.PI / 2);
          }
        }
      }
      if (a.kind === "pursuit") {
        if (back) {
          for (const x of [a.from, a.to]) {
            const p = project(x);
            arch(p.x, p.y, 1.35, pre ? ice : rose, pre ? 0.15 + 0.85 * u : C(1 - (t - 0.6) / 0.45), true);
          }
          if (pre) line([[from.x, q.y - 5], [project(a.to).x, q.y - 5]], violet + "66");
          else if (t < 0.4) {
            const end = project(a.to);
            for (let j = 0; j < 10; j++) {
              const u0 = j / 10, x = from.x + (end.x - from.x) * u0, yy = q.y - 35 + Math.sin(u0 * Math.PI) * -25;
              gem(x, yy, 4, j % 2 ? rose : ice, t + j * 0.3);
            }
          }
        }
        if (!back && !pre) {
          if (t < 0.3 && ghost) for (let j = 1; j < 4; j++) {
            const p = project(a.from + (a.to - a.from) * C(t / 0.24 - j * 0.1));
            ctx.save();
            ctx.globalAlpha *= 0.14 - j * 0.025;
            ghost(p.x, p.y);
            ctx.restore();
          }
          if (t > 0.48) beam(q.x, q.y - 32, q.x + dir * 105, q.y - 32, 13, rose, 1 - C((t - 0.48) / 0.42));
        }
      }
      if (a.kind === "rising") {
        if (back && pre) {
          reticle(q.x, q.y, 46, ice, u);
          for (let j = 0; j < 5; j++) line([[q.x - 30 + j * 15, q.y], [q.x - 30 + j * 15, q.y - 30 - u * 35]], violet + "55");
        }
        if (!back && !pre) {
          const s = C(t / 0.8);
          for (let j = 0; j < (state.reduced ? 6 : 12); j++) {
            const a0 = j * 0.52 + (state.reduced ? 0 : t * 5), r = 24 + s * 25, x = q.x + Math.cos(a0) * r, y = q.y - 15 - j * 7 - E(s) * 30;
            ctx.save();
            ctx.globalAlpha *= Math.sin(s * Math.PI) * (1 - j / 17);
            polygon([[x, y], [x + Math.cos(a0) * 16, y - 14], [x + Math.cos(a0) * 4, y - 26], [x - 3, y - 10]], [ice, rose, violet][j % 3] + "77", [ice, rose, violet][j % 3]);
            ctx.restore();
          }
          strokeRibbon(body.x, body.y - 23, 73, 2.9, 3.8, t / 0.52, ice, -0.7, 18);
          strokeRibbon(body.x, body.y - 30, 87, 0.4, -3.4, (t - 0.4) / 0.38, rose, 0.15, 13);
        }
      }
      if (a.global && back) grandDetail(a, t, u);
      if (back) warningOverlay(a);
      ctx.restore();
    }
    function grandDetail(a, t, u) {
      const ice = colors.ice, rose = colors.rose, violet = colors.violet, ground = project(0).y;
      if (a.kind === "cathedral") {
        for (let j = 0; j < 6; j++) {
          const x = 35 + j * 82;
          ctx.save();
          ctx.globalAlpha *= 0.35;
          arch(x, ground - 5, 1.25, [ice, rose, violet][j % 3], t < 0 ? u : 1);
          ctx.restore();
        }
        if (t >= 0) for (let j = 0; j < 3; j++) {
          const s = t - j * 0.95;
          if (s < 0 || s > 0.6) continue;
          const safe = project(a.lanes[j]).x;
          for (let n = 0; n < 14; n++) {
            const x = 12 + n * 35;
            if (Math.abs(x - safe) < 60) continue;
            const y = 240 + E(s / 0.5) * 210;
            gem(x, y, 4, [ice, rose, violet][n % 3], s);
          }
        }
      }
      if (a.kind === "fold") {
        const next = a.nextPulse || 0, y = project(0, 0, next === 1 ? 66 : 17).y;
        if (t < 0) {
          for (let j = 0; j < 6; j++) {
            const x = j * 86;
            polygon([[x, y - 15], [x + 38, y], [x, y + 15], [x + 43, y]], violet + "22", rose + "66");
          }
        } else for (let j = 0; j < 3; j++) {
          const s = t - j * 1.05;
          if (s < 0 || s > 0.52) continue;
          const yy = project(0, 0, j === 1 ? 66 : 17).y;
          ctx.save();
          ctx.globalAlpha *= 1 - s / 0.52;
          for (let n = 0; n < 7; n++) {
            const x = n * 80;
            polygon([[x, yy], [x + 35, yy - 35 * E(s / 0.12)], [x + 80, yy], [x + 38, yy + 27 * E(s / 0.12)]], [ice, rose, violet][n % 3] + "33");
          }
          ctx.restore();
        }
      }
      if (a.kind === "moonfall") {
        const clock = state.reduced ? 0 : getData().visualTime;
        for (let j = 0; j < 14; j++) {
          const an = j * TAU / 14 + clock * 0.12, r = 148 + (t < 0 ? (1 - u) * 45 : 0);
          gem(240 + Math.cos(an) * r, 260 + Math.sin(an) * r, 3 + j % 3, [ice, rose, violet][j % 3], an);
        }
        if (t >= 0) for (let j = 0; j < 2; j++) {
          const s = t - j;
          if (s < 0 || s > 0.68) continue;
          const r = 65 + E(s / 0.6) * 510;
          ctx.save();
          ctx.globalAlpha *= 0.4 * (1 - s / 0.68);
          for (let n = 0; n < 12; n++) {
            const an = n * TAU / 12;
            polygon([[240 + Math.cos(an) * r, ground + Math.sin(an) * r * 0.7], [240 + Math.cos(an + 0.12) * (r + 23), ground + Math.sin(an + 0.12) * (r + 23) * 0.7], [240 + Math.cos(an + 0.25) * r, ground + Math.sin(an + 0.25) * r * 0.7]], [ice, rose, violet][n % 3] + "77");
          }
          ctx.restore();
        }
      }
    }
    function legacy(h, layer) {
      if (!designs[h.kind]) return;
      mark(h);
      const q = project(h.tx || 0, h.tz || 0), t = h.time - h.wind, u = E(h.time / h.wind), pre = t < 0, back = layer === "back", ice = pre ? danger : colors.ice, rose = pre ? danger : colors.rose, violet = pre ? danger : colors.violet;
      ctx.save();
      ctx.globalAlpha = pre ? 0.78 + 0.22 * u : C(1 - t / 0.85);
      if (h.kind === "rain") {
        if (back) {
          reticle(q.x, q.y, 58 * 0.86, rose, u, 0.4);
          if (!pre) floorPetals(q.x, q.y, 58 * 0.86, C(t / 0.6), ice);
        }
        if (!back) for (let j = 0; j < 8; j++) {
          const an = j * TAU / 8, x = q.x + Math.cos(an) * 35, y = q.y + Math.sin(an) * 16, s = pre ? 0 : C(t / 0.22);
          if (pre) {
            gem(x, y - 135, 4 + u * 3, j % 2 ? ice : rose, an);
            line([[x, y - 125], [x, y - 10]], ice + "33");
          } else {
            beam(x - 7, y - 150 * (1 - s) - 65, x, y - 150 * (1 - s), 5, j % 2 ? ice : rose, 1 - C(t / 0.6));
            gem(x, y - 150 * (1 - s), 6, j % 2 ? ice : rose);
            chips(x, y, 3, 24, C(t / 0.65), ice);
          }
        }
      }
      if (h.kind === "beam") {
        if (back) {
          const width = 30 * 0.86;
          ctx.fillStyle = rose + "18";
          ctx.fillRect(q.x - width, 250, width * 2, 330);
          line([[q.x - width, 250], [q.x - width, 580]], rose + "99");
          line([[q.x + width, 250], [q.x + width, 580]], rose + "99");
        }
        if (!back) {
          arch(q.x, 295, 0.8, violet, pre ? u : 1);
          if (pre) {
            beam(q.x, 255, q.x, 548, 2 + u * 4, rose, 0.5);
          } else {
            const w = 25 * (1 - C(t / 0.85));
            beam(q.x, 250, q.x, 574, w, ice);
            for (let j = 0; j < 9; j++) {
              const y = 300 + j * 29;
              gem(q.x + (j % 2 ? -1 : 1) * (20 + t * 25), y, 3, rose, j * 0.3);
            }
            ellipse(q.x, 550, 32 + t * 80, 0.25, ice + "aa", 2);
          }
        }
      }
      if (h.kind === "orbs") {
        if (back) {
          reticle(q.x, q.y, 75 * 0.86, violet, u, 0.4);
          if (!pre) {
            const r = 75 * 0.86 * E(t / 0.45);
            ellipse(q.x, q.y, r, 0.4, violet + "cc", 3);
            floorPetals(q.x, q.y, r, C(t / 0.7), rose);
          }
        }
        if (!back) {
          for (let j = 0; j < 7; j++) {
            const an = j * TAU / 7 + (state.reduced ? 0 : h.time * 0.9), r = pre ? 75 - 40 * u : 35 + E(t / 0.5) * 38, x = q.x + Math.cos(an) * r, y = q.y - 35 + Math.sin(an) * r * 0.6;
            glow(x, y, 17, violet);
            ctx.fillStyle = "#292340cc";
            ctx.strokeStyle = rose + "bb";
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.arc(x, y, 6 + j % 3, 0, TAU);
            ctx.fill();
            ctx.stroke();
            line([[x - 3, y], [x + 3, y]], ice + "bb");
            if (!pre) chips(x, y, 2, 25, C(t / 0.6), violet);
          }
        }
      }
      ctx.restore();
    }
    function rift(h, x, y) {
      mark(h);
      const u = E(h.time / h.wind), open = h.time < h.wind ? u : C(1 - (h.time - h.wind) / 0.5), ice = h.time < h.wind ? danger : colors.ice, rose = h.time < h.wind ? danger : colors.rose;
      ctx.save();
      ctx.globalAlpha = 0.78 + 0.22 * open;
      const pts = [[x, y - 78], [x + 8, y - 39], [x - 7, y - 8], [x + 8, y + 28], [x - 3, y + 64]];
      polygon([...pts, ...pts.map(([xx, yy]) => [xx + 8 * open, yy]).reverse()], "#17192faa");
      line(pts, rose, 2);
      line(pts.map(([xx, yy]) => [xx + 8 * open, yy]), ice, 1.5);
      for (let j = 0; j < 5; j++) {
        const yy = y - 65 + j * 27, dx = (j % 2 ? 1 : -1) * (8 + open * 18);
        line([[x, yy], [x + dx, yy - 7]], j % 2 ? ice : rose, 1);
        gem(x + dx, yy - 7, 2 + open * 2, j % 2 ? ice : rose, j);
      }
      ctx.restore();
    }
    function dissolve(age) {
      if (age < 0 || age > 3.2) return;
      const d = getData(), q = project(d.boss.x, 0, 35), u = C(age / 2.8);
      ctx.save();
      for (let i = 0; i < (state.reduced ? 4 : 12); i++) {
        const a = i * 2.399, r = 12 + u * 95, x = q.x + Math.cos(a) * r, y = q.y + Math.sin(a) * r * 0.65 - u * 24, rr = 4 + Math.sin(u * Math.PI) * (10 + i % 4 * 3);
        const g = ctx.createRadialGradient(x, y, 0, x, y, rr);
        g.addColorStop(0, "#292238");
        g.addColorStop(0.55, "#29223888");
        g.addColorStop(1, "#29223800");
        ctx.globalAlpha = (1 - u) * 0.8;
        ctx.fillStyle = g;
        ctx.fillRect(x - rr, y - rr, rr * 2, rr * 2);
        ctx.globalAlpha = Math.sin(u * Math.PI);
        star(x + Math.sin(i) * 8, y - rr, 1.3 + i % 3, 1);
      }
      ctx.restore();
    }
    return { action, legacy, rift, dissolve, beginFrame() {
      current.length = 0;
      threats.length = 0;
    }, reset() {
      for (const k2 in seen) delete seen[k2];
      current.length = 0;
      warningHistory.clear();
    }, describe: () => ({ designs: __spreadValues({}, designs), current: [...current], threats: [...threats], warningHistory: [...warningHistory], seen: Object.fromEntries(Object.entries(seen).map(([k2, v]) => [k2, [...v]])), warningColor: danger, warningOpacityFloor: 0.76, effectStyle: "per-pulse red danger; blue safe lanes; L37 glass / K22 hinge folds / B3 convergence", runtime: "local canvas geometry; bounded per-action rendering" }) };
  };
})();
