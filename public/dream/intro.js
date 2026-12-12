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
  const clamp = (x) => Math.max(0, Math.min(1, x));
  const ease = (x) => {
    x = clamp(x);
    return x * x * x * (x * (x * 6 - 15) + 10);
  };
  const mix = (a, b, t) => a + (b - a) * t;
  const palette = ["#bdd6fa", "#deb4ef", "#f4c8df", "#ffe0b5"];
  window.createDreamIntro = function(kit) {
    const { ctx, polygon, star, scenicBackground, ambient, paintMenu } = kit;
    const frozen = document.createElement("canvas"), menuFrame = document.createElement("canvas");
    [frozen, menuFrame].forEach((c) => {
      c.width = ctx.canvas.width;
      c.height = ctx.canvas.height;
    });
    const frozenPen = frozen.getContext("2d"), menuPen = menuFrame.getContext("2d");
    let captured = false;
    const pieces = [];
    for (let r = 0; r < 8; r++) for (let c = 0; c < 6; c++) {
      const x = c * 80, y = r * 106.75;
      [[[x, y], [x + 80, y], [x + 80, y + 106.75]], [[x, y], [x + 80, y + 106.75], [x, y + 106.75]]].forEach((points) => {
        pieces.push({ points, x: points.reduce((a, p) => a + p[0], 0) / 3, y: points.reduce((a, p) => a + p[1], 0) / 3 });
      });
    }
    function pose(t) {
      const turn = ease((t - 1.6) / 2.8);
      return {
        pitch: mix(0.66, 0.035, turn),
        yaw: mix(-0.38, 0, turn),
        turn,
        collapse: ease((t - 5.1) / 1.2),
        expand: ease((t - 6.95) / 1.95)
      };
    }
    function terrain(state) {
      var _a;
      const t = state.introTime, cam = pose(t), time = state.reduced ? 0 : state.time;
      const pitch = cam.pitch, yaw = cam.yaw;
      const project = ([x, z, h]) => [
        240 + Math.sin(t * 0.9) * 8 * (1 - cam.turn) + x * Math.cos(yaw) - z * Math.sin(yaw),
        454 + (x * Math.sin(yaw) + z * Math.cos(yaw)) * Math.sin(pitch) - h * Math.cos(pitch)
      ];
      const face = (vertices, fill, stroke) => polygon(vertices.map(project), fill, stroke);
      const texture = kit.images.terrain;
      const textured = texture.complete && texture.naturalWidth;
      const path = (vertices, color, width) => {
        const pts = vertices.map(project);
        ctx.beginPath();
        pts.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p));
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.stroke();
      };
      scenicBackground(state, true);
      ambient(state, 0.7);
      const islands = [
        { x: -24, z: -157, h: 48, w: 98, d: 72, depth: 58 },
        { x: 155, z: -43, h: 12, w: 161, d: 108, depth: 94 },
        { x: -106, z: 38, h: 0, w: 225, d: 153, depth: 113 }
      ];
      function arch(x, z, h, size) {
        window.drawDreamArch(ctx, project, x, z, h, size);
      }
      function tree(x, z, h) {
        window.drawDreamTree(ctx, project, x, z, h, 1.1, time, 0, false);
      }
      islands.forEach((land, index) => {
        const { x, z, w, d, depth } = land, h = land.h + Math.sin(time * 0.7 + index * 1.6) * 2.5;
        const shape = [[-0.5, -0.3], [-0.3, -0.5], [0.34, -0.47], [0.5, -0.12], [0.43, 0.42], [0.1, 0.5], [-0.45, 0.35]];
        const top = shape.map(([a, b]) => [x + a * w, z + b * d, h]);
        top.forEach((a, i) => {
          const b = top[(i + 1) % top.length];
          const lower = [x + (a[0] - x) * 0.64, a[1] + 8, h - depth * (0.64 + i % 3 * 0.15)];
          const next = [x + (b[0] - x) * 0.64, b[1] + 8, h - depth * (0.64 + (i + 1) % 3 * 0.15)];
          if (i > 2 || i === 0) {
            const vertices = [a, b, next, lower].map(project);
            polygon(vertices, ["#273755", "#344263", "#424b70"][i % 3]);
            if (textured) {
              const minX = Math.min(...vertices.map((p) => p[0])), maxX = Math.max(...vertices.map((p) => p[0]));
              const minY = Math.min(...vertices.map((p) => p[1])), maxY = Math.max(...vertices.map((p) => p[1]));
              ctx.save();
              polygon(vertices);
              ctx.clip();
              ctx.globalAlpha = 0.82;
              ctx.drawImage(texture, 220 + i * 19, 545, 400, 170, minX - 2, minY - 1, maxX - minX + 4, maxY - minY + 2);
              const shade = ctx.createLinearGradient(0, minY, 0, maxY);
              shade.addColorStop(0, "#25314e00");
              shade.addColorStop(1, "#111c3b99");
              ctx.fillStyle = shade;
              ctx.fillRect(minX, minY, maxX - minX, maxY - minY);
              ctx.restore();
            }
            path([a, lower], "#b2b7de30", 0.5);
          }
        });
        face(top, ["#697b9b", "#7e88a7", "#8b91ad"][index], "#e0dbed");
        ctx.save();
        polygon(top.map(project));
        ctx.clip();
        if (textured) {
          const origin = project([x - w / 2, z - d / 2, h + 0.1]);
          ctx.save();
          ctx.translate(...origin);
          ctx.transform(Math.cos(yaw), Math.sin(yaw) * Math.sin(pitch), -Math.sin(yaw), Math.cos(yaw) * Math.sin(pitch), 0, 0);
          ctx.drawImage(texture, 230, 405, 425, 105, 0, 0, w, d);
          ctx.restore();
        }
        for (let i = 0; i < 34; i++) {
          const px = x + Math.sin(i * 7.13) * w * 0.48, pz = z + Math.cos(i * 3.71) * d * 0.48;
          const shade = ["#d0d5e42a", "#efcce724", "#34466b35"][i % 3];
          face([[px - 3, pz - 2, h + 0.2], [px + 4, pz - 2, h + 0.2], [px + 3, pz + 2, h + 0.2], [px - 2, pz + 3, h + 0.2]], shade);
        }
        for (let i = 0; i < 5; i++) path([[x - w / 2 + i * w / 5, z - d * 0.2, h + 0.5], [x - w / 2 + i * w / 5 + 6, z + d * 0.1, h + 0.5], [x - w / 2 + i * w / 5 - 3, z + d * 0.2, h + 0.5]], "#c1cce338", 0.5);
        ctx.restore();
        if (index === 2) {
          arch(x - 61, z - 23, h, 0.8);
          tree(x + 20, z - 12, h);
        } else arch(x + 10, z - 8, h, 0.68);
        for (let i = 0; i < 13; i++) {
          const px = x + Math.sin(i * 7.1) * w * 0.4, pz = z + Math.cos(i * 3.4) * d * 0.35;
          path([[px, pz, h + 1], [px - 2, pz, h + 7 + i % 4]], "#cbd6e0aa", 0.7);
        }
      });
      for (let i = 0; i < 5; i++) {
        const x = 16 + i * 14, z = 29 - i * 12, h = 2 + i * 2;
        face([[x - 5, z - 6, h], [x + 7, z - 6, h], [x + 7, z + 5, h], [x - 5, z + 5, h]], "#b7c7df", "#f0dbed");
        face([[x - 5, z + 5, h], [x + 7, z + 5, h], [x + 5, z + 6, h - 5], [x - 5, z + 6, h - 5]], "#64789d");
      }
      const stream = [];
      for (let i = 0; i < 30; i++) stream.push([-111 + i * 3.5, 38 + Math.sin(i * 0.16) * 24, 1]);
      path(stream, "#92b9e3bb", 4);
      path(stream, "#f3daef", 1.2);
      for (let j = 0; j < 7; j++) {
        const u = (time * 0.19 + j / 7) % 1, k = Math.floor(u * 27);
        path(stream.slice(k, k + 3).map((p) => [p[0], p[1], p[2] + 0.4]), palette[j % 4], 1.4);
      }
      for (let i = 0; i < 9; i++) {
        const h = -((time * 25 + i * 12) % 105), p = project([-12, 62, h]);
        star(p[0], p[1], 1.3, 0.5);
      }
      for (let i = 0; i < 12; i++) {
        const a = i * 2.4, x = Math.sin(a) * 210, z = Math.cos(a) * 130, h = -10 - i % 4 * 17 + Math.sin(time * 0.5 + i) * 3;
        face([[x - 6, z, h], [x + 8, z - 3, h + 9], [x + 5, z + 2, h - 8]], palette[i % 4] + "44", palette[i % 4] + "77");
      }
      (_a = window.drawDreamIntroAccents) == null ? void 0 : _a.call(window, ctx, state, project, cam);
    }
    function ribbon(t) {
      const intensity = Math.sin(Math.PI * clamp((t - 5.1) / 3.8));
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.globalAlpha = intensity;
      for (let band = 0; band < 3; band++) {
        ctx.beginPath();
        for (let i = 0; i <= 70; i++) {
          const u = i / 70, x = 30 + 420 * u;
          const y = 436 + Math.sin(u * 6.28 + t * 0.6) * 17 * intensity + (u - 0.5) * -24 * intensity;
          if (i) ctx.lineTo(x, y + band * 1.4);
          else ctx.moveTo(x, y + band * 1.4);
        }
        ctx.strokeStyle = palette[band];
        ctx.lineWidth = 1;
        ctx.shadowColor = palette[band];
        ctx.shadowBlur = 10;
        ctx.stroke();
      }
      for (let i = 0; i < 9; i++) {
        const u = (t * 0.22 + i / 9) % 1, x = 30 + 420 * u, y = 436 + Math.sin(u * 6.28 + t * 0.6) * 17 * intensity + (u - 0.5) * -24 * intensity;
        ctx.globalAlpha = intensity * 0.8;
        ctx.strokeStyle = palette[i % 4];
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(x - 20, y + 2);
        ctx.quadraticCurveTo(x - 8, y + 1, x, y);
        ctx.stroke();
        star(x, y, 2, 0.7);
      }
      ctx.restore();
    }
    function draw(state) {
      const t = state.introTime;
      if (t < 5.1 || state.reduced) {
        terrain(state);
        return;
      }
      if (!captured) {
        terrain(__spreadProps(__spreadValues({}, state), { introTime: 5.1 }));
        frozenPen.drawImage(ctx.canvas, 0, 0);
        captured = true;
      }
      if (t >= 8.9) {
        paintMenu(state);
        return;
      }
      const camera = pose(t);
      if (t >= 6.95) {
        paintMenu(state);
        menuPen.drawImage(ctx.canvas, 0, 0);
      }
      ctx.fillStyle = "#10182e";
      ctx.fillRect(0, 0, 480, 854);
      const expanding = t >= 6.95, progress = expanding ? camera.expand : camera.collapse;
      const source = expanding ? menuFrame : frozen;
      pieces.forEach((piece, index) => {
        const u = index * 0.61803398875 % 1;
        const lineX = 30 + u * 420;
        const lineY = 436 + Math.sin(u * 6.28 + t * 0.6) * 17 + (u - 0.5) * -24 + (piece.y / 854 - 0.5) * 2;
        const local = clamp(progress + Math.sin(Math.PI * progress) * Math.sin(index * 2.399) * 0.13);
        const travel = expanding ? 1 - local : local;
        const wind = Math.sin(Math.PI * travel) * Math.sin(index * 1.7 + t * 0.4) * 25;
        ctx.save();
        ctx.translate(mix(piece.x, lineX, travel), mix(piece.y, lineY, travel) + wind);
        ctx.rotate(Math.sin(index * 2.3) * Math.sin(Math.PI * travel) * 0.36);
        ctx.scale(mix(1, 0.78, travel), mix(1, 8e-3, travel));
        ctx.translate(-piece.x, -piece.y);
        polygon(piece.points);
        ctx.clip();
        ctx.drawImage(source, 0, 0, 480, 854);
        ctx.globalAlpha = Math.sin(Math.PI * travel) * 0.45;
        polygon(piece.points, palette[index % 4] + "33", palette[index % 4]);
        ctx.restore();
      });
      if (t > 5.35 && t < 8.7) ribbon(t);
    }
    return { draw, pose, reset() {
      captured = false;
    } };
  };
  window.createMenuAssembly = function(app) {
    const menu = app.querySelector("#menu"), nav = menu.querySelector(".menu-actions"), endless = menu.querySelector("#endless");
    const sources = Array.from(nav.querySelectorAll("button"));
    let parts = [], active = false, nextPaint = 0;
    function reset() {
      parts.forEach((p) => p.element.remove());
      parts = [];
      active = false;
      nextPaint = 0;
      sources.forEach((b) => b.classList.remove("assembly-source"));
      menu.classList.remove("forming");
      menu.inert = false;
      endless.style.removeProperty("opacity");
      endless.style.removeProperty("transform");
      menu.querySelectorAll(".brand,.menu-footer").forEach((e) => e.removeAttribute("style"));
      app.querySelectorAll(".intro-topline,.intro-story").forEach((e) => e.style.removeProperty("clip-path"));
    }
    function start() {
      active = true;
      menu.hidden = false;
      menu.classList.add("forming");
      menu.inert = true;
      endless.style.opacity = "0";
      endless.style.transform = "scaleY(.015)";
      sources.forEach((button, row) => {
        for (let col = 0; col < 5; col++) for (let triangle = 0; triangle < 2; triangle++) {
          const element = button.cloneNode(true);
          element.removeAttribute("id");
          element.setAttribute("aria-hidden", "true");
          element.setAttribute("tabindex", "-1");
          element.dataset.assemblyPiece = "true";
          element.classList.add("assembly-piece");
          const left = col * 20, right = (col + 1) * 20;
          element.style.clipPath = triangle ? `polygon(${left - 0.4}% -3%,${right + 0.4}% 97%,${right + 0.4}% 103%,${left - 0.4}% 103%)` : `polygon(${left - 0.4}% -3%,${right + 0.4}% -3%,${right + 0.4}% 103%,${left - 0.4}% 3%)`;
          element.style.left = button.offsetLeft + "px";
          element.style.top = button.offsetTop + "px";
          element.style.width = button.clientWidth + "px";
          element.style.height = button.clientHeight + "px";
          nav.appendChild(element);
          parts.push({ element, button, row, col, triangle, start: 8.05 + row * 0.16 + col * 0.035 + triangle * 0.02 });
        }
        button.classList.add("assembly-source");
      });
    }
    function update(t, reduced) {
      if (t < 8.05 || reduced) return;
      if (!active) start();
      app.querySelectorAll(".intro-topline,.intro-story").forEach((e) => {
        e.style.clipPath = `inset(0 ${ease((t - 7.9) / 0.7) * 100}% 0 0)`;
      });
      const title = ease((t - 8.15) / 1.7), footer = ease((t - 9.5) / 1.3), gate = ease((t - 9.5) / 1.3);
      endless.style.opacity = gate > 0 ? "1" : "0";
      endless.style.transform = "translateY(" + (1 - gate) * 12 + "px) scaleY(" + mix(0.015, 1, gate) + ")";
      menu.querySelector(".brand").style.clipPath = `inset(${(1 - title) * 50}% 0)`;
      menu.querySelector(".menu-footer").style.clipPath = `inset(0 ${(1 - footer) * 100}% 0 0)`;
      const repaint = t >= nextPaint;
      if (repaint) nextPaint = t + 1 / 30;
      parts.forEach((part) => {
        const p = ease((t - part.start) / 1.65), q = 1 - p;
        const wind = Math.sin(Math.PI * p);
        const dx = (-210 + part.col * 31) * q + Math.sin(part.col * 1.8 + part.row) * wind * 20;
        const dy = (-115 - part.row * 39 + part.col * 8) * q - Math.sin(Math.PI * p) * 29;
        const angle = (part.col - 2) * 17 * q + Math.sin(part.row + part.col) * wind * 12;
        part.element.style.transform = `translate(${dx}px,${dy}px) rotate(${angle}deg) scale(${mix(0.28, 1, p)},${mix(0.015, 1, p)})`;
        const source = part.button.querySelector("canvas"), copy = part.element.querySelector("canvas");
        if (repaint && source && copy) {
          if (copy.width !== source.width || copy.height !== source.height) {
            copy.width = source.width;
            copy.height = source.height;
          }
          copy.getContext("2d").drawImage(source, 0, 0);
        }
      });
    }
    return { update, reset, get active() {
      return active;
    }, get count() {
      return parts.length;
    } };
  };
})();
