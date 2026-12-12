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
  const WIDTH = 480;
  const HEIGHT = 854;
  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
  const mix = (a, b, amount) => a + (b - a) * amount;
  const smooth = (value) => value * value * (3 - 2 * value);
  window.createDreamRenderer = function(canvas, fractureCanvas) {
    var _a;
    const ctx = canvas.getContext("2d");
    const fractureContext = fractureCanvas.getContext("2d");
    const images = {}, pixelRatio = ((_a = window.DREAM_PERF) == null ? void 0 : _a.ratio) || 2;
    const sources = {
      menuFire: "./assets/menu-dreamfire-v78.png",
      menu: "./assets/fractured-sanctuary.jpg",
      boss: "./assets/boss-weaver.png",
      bossTachi: "./assets/boss-tachi-frames.png",
      bossBlades: "./assets/boss-blades-frames.png",
      bossAerial: "./assets/boss-aerial-frames.png",
      bossRitual: "./assets/boss-ritual-frames.png",
      finale: "./assets/last-mirror-sea.jpg",
      echo: "./assets/echo-grotto-moonlit.jpg",
      moon: "./assets/moon-caisson.jpg",
      landscape: "./assets/sanctuary-panorama.jpg",
      foreground: "./assets/glass-foreground.png",
      terrain: "./assets/dream-terrain.png",
      charger: "./assets/enemy-charger.png",
      shooter: "./assets/enemy-shooter.png",
      parrier: "./assets/enemy-parrier.png",
      lucid: "./assets/lucid-sanctum.jpg",
      chargerFrames: "./assets/charger-frames.png",
      shooterFrames: "./assets/shooter-frames.png",
      parrierFrames: "./assets/parrier-frames.png",
      spellFrames: "./assets/spell-frames.png"
    };
    Object.keys(sources).forEach((key) => {
      images[key] = new Image();
    });
    ["landscape", "terrain", "menu", "foreground"].forEach((key) => {
      images[key].src = sources[key];
    });
    [canvas, fractureCanvas].forEach((surface) => {
      surface.width = Math.round(WIDTH * pixelRatio);
      surface.height = Math.round(HEIGHT * pixelRatio);
    });
    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    fractureContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    let fracture = null;
    let dimensionLevel = null;
    const reflectionPointer = { x: 0, y: 0, time: 0 };
    function polygon(points, fill, stroke, context) {
      const pen = context || ctx;
      pen.beginPath();
      points.forEach((point, i) => {
        if (i === 0) pen.moveTo(point[0], point[1]);
        else pen.lineTo(point[0], point[1]);
      });
      pen.closePath();
      if (fill) {
        pen.fillStyle = fill;
        pen.fill();
      }
      if (stroke) {
        pen.strokeStyle = stroke;
        pen.stroke();
      }
    }
    function imageCover(image, x, y, width, height) {
      if (!image.complete || !image.naturalWidth) return;
      const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
      const drawnWidth = image.naturalWidth * scale;
      const drawnHeight = image.naturalHeight * scale;
      ctx.drawImage(image, x - (drawnWidth - width) / 2, y - (drawnHeight - height) / 2, drawnWidth, drawnHeight);
    }
    function star(x, y, radius, alpha) {
      ctx.save();
      ctx.globalAlpha = clamp(alpha, 0, 1);
      ctx.shadowColor = "#e7b9ff";
      ctx.shadowBlur = radius * 4;
      polygon([[x, y - radius], [x + radius * 0.16, y - radius * 0.16], [x + radius, y], [x + radius * 0.16, y + radius * 0.16], [x, y + radius], [x - radius * 0.16, y + radius * 0.16], [x - radius, y], [x - radius * 0.16, y - radius * 0.16]], "#fff0f6");
      ctx.restore();
    }
    function ambient(state, strength) {
      const time = state.reduced ? 0 : state.time;
      for (let i = 0; i < 28; i++) {
        const x = (i * 83.1 + time * (3 + i % 3)) % 540 - 30;
        const y = (i * 47.7 - time * (3 + i % 4) + 12e3) % 900 - 20;
        star(x, y, i % 7 === 0 ? 3 : 1, (0.15 + Math.sin(time * 0.5 + i) * 0.1) * strength);
      }
    }
    function drawMist(time, offset, y, opacity) {
      ctx.save();
      ctx.globalAlpha = opacity;
      const shift = Math.sin(time * 0.16) * 17 + offset;
      const gradient = ctx.createLinearGradient(0, y - 35, 0, y + 60);
      gradient.addColorStop(0, "#bac7f500");
      gradient.addColorStop(0.45, "#c1c4ed");
      gradient.addColorStop(1, "#a8b9e900");
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.moveTo(-50, y + 60);
      for (let x = -50; x <= 540; x += 15) {
        ctx.lineTo(x, y + Math.sin((x + shift) * 0.012) * 18);
      }
      ctx.lineTo(540, y + 65);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    function getLighting(state) {
      const time = state.reduced ? 0 : state.time;
      const lights = [{
        x: 305 + Math.sin(time * 0.23) * 82 + (state.mode === "menu" && !state.reduced ? state.pointer.x * 115 : 0),
        y: 270 + Math.cos(time * 0.17) * 35 + (state.mode === "menu" && !state.reduced ? state.pointer.y * 65 : 0),
        depth: 190,
        power: 0.72
      }];
      if (state.mode === "game" && dimensionLevel) lights.push(...dimensionLevel.lighting());
      return lights;
    }
    function scenicBackground(state, sideView) {
      const time = state.reduced ? 0 : state.time;
      ctx.fillStyle = "#111931";
      ctx.fillRect(0, 0, WIDTH, HEIGHT);
      if (!sideView) {
        const x = state.reduced ? 0 : state.pointer.x * 5 + Math.sin(time * 0.12) * 3;
        const y = state.reduced ? 0 : Math.sin(time * 0.15) * 4 + state.pointer.y * 3;
        imageCover(images.menu, -12 + x, -12 + y, 504, 878);
        const shade = ctx.createLinearGradient(0, 0, 480, 854);
        shade.addColorStop(0, "#09132811");
        shade.addColorStop(0.65, "#0b14372b");
        shade.addColorStop(1, "#11142677");
        ctx.fillStyle = shade;
        ctx.fillRect(0, 0, WIDTH, HEIGHT);
        drawMist(time, 0, 600, 0.12);
        drawDreamReflections(state, time);
      } else {
        const camera = state.camera || 0;
        if (images.landscape.complete && images.landscape.naturalWidth) {
          ctx.drawImage(images.landscape, -250 - camera * 0.18, 45, 1020, 575);
          drawScenicFlow(state);
        }
        const shade = ctx.createLinearGradient(0, 0, 0, HEIGHT);
        shade.addColorStop(0, "#11162eee");
        shade.addColorStop(0.24, "#10172d22");
        shade.addColorStop(0.58, "#171d4000");
        shade.addColorStop(0.73, "#111931");
        shade.addColorStop(1, "#0a1329");
        ctx.fillStyle = shade;
        ctx.fillRect(0, 0, WIDTH, HEIGHT);
        drawMist(time, -camera * 0.35, 418, 0.1);
      }
      const sky = getLighting(state)[0];
      const glow = ctx.createRadialGradient(sky.x, sky.y, 0, sky.x, sky.y, 105);
      glow.addColorStop(0, "#ced9ff0a");
      glow.addColorStop(1, "#ced9ff00");
      ctx.fillStyle = glow;
      ctx.fillRect(sky.x - 105, sky.y - 105, 210, 210);
      star(sky.x, sky.y, 1.4, 0.28);
    }
    function drawScenicFlow(state) {
      const time = state.reduced ? 0 : state.time, camera = state.camera || 0;
      const map = (x, y) => [-250 - camera * 0.18 + x * 1020 / 1672, 45 + y * 575 / 940];
      const course = [[629, 531], [676, 536], [656, 547], [716, 553], [786, 555], [847, 565], [861, 589], [860, 618], [856, 653], [867, 685]];
      const at = (u) => {
        const f = Math.max(0, Math.min(0.99999, u)) * (course.length - 1), i = Math.floor(f), v = f - i;
        return map(mix(course[i][0], course[i + 1][0], v), mix(course[i][1], course[i + 1][1], v));
      };
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.lineCap = "round";
      for (let i = 0; i < 36; i++) {
        const u = (i / 36 + time * 0.105) % 1, p = at(u), q = at(Math.min(0.9999, u + 0.014));
        const across = Math.sin(i * 7.13) * 2.2;
        ctx.globalAlpha = (0.16 + 0.22 * Math.sin(Math.PI * u)) * (i % 3 === 0 ? 1 : 0.65);
        ctx.strokeStyle = i % 3 === 0 ? "#ffe4dc" : "#b9dcff";
        ctx.lineWidth = i % 4 === 0 ? 1 : 0.45;
        ctx.beginPath();
        ctx.moveTo(p[0] + across, p[1]);
        ctx.lineTo(q[0] + across, q[1]);
        ctx.stroke();
      }
      for (let i = 0; i < 155; i++) {
        const u = (i * 0.618033 + time * (0.13 + i % 5 * 8e-3)) % 1;
        const p = at(u), spread = u > 0.6 ? 2 + (u - 0.6) * 16 : 1.5;
        const x = p[0] + Math.sin(i * 12.71 + time * 0.7) * spread;
        const y = p[1] + Math.cos(i * 4.3) * 1.3;
        ctx.globalAlpha = Math.sin(Math.PI * u) * (0.18 + i % 4 * 0.045);
        ctx.fillStyle = ["#d3deff", "#ffe1cb", "#efc3e9"][i % 3];
        const size = i % 11 === 0 ? 1.15 : 0.55;
        ctx.fillRect(x, y, size, size);
      }
      const foot = map(866, 684);
      for (let i = 0; i < 4; i++) {
        const cycle = (time * 0.18 + i / 4) % 1;
        ctx.globalAlpha = (1 - cycle) * 0.13;
        ctx.strokeStyle = "#d1d6ff";
        ctx.lineWidth = 0.55;
        ctx.beginPath();
        ctx.ellipse(foot[0], foot[1] + cycle * 4, 3 + cycle * 22, 1 + cycle * 3, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      for (let i = 0; i < 65; i++) {
        const depth = 0.3 + i % 4 * 0.18;
        const x = (i * 73.31 + time * (2 + depth * 5)) % 520 - 20 - camera * depth;
        const y = 307 + i * 43.17 % 240 + Math.sin(time * 0.4 + i) * 5;
        ctx.globalAlpha = (0.1 + 0.12 * Math.sin(time * 0.7 + i) ** 2) * depth;
        ctx.fillStyle = i % 3 === 0 ? "#f7d4dd" : "#c8d8fb";
        ctx.fillRect(x, y, i % 7 === 0 ? 1.1 : 0.55, i % 7 === 0 ? 1.1 : 0.55);
      }
      ctx.restore();
    }
    function drawDreamReflections(state, time) {
      const image = images.menu;
      if (!image.complete || !image.naturalWidth) return;
      const dt = Math.max(0, state.time - reflectionPointer.time);
      reflectionPointer.time = state.time;
      const follow = 1 - Math.exp(-dt * 8);
      if (state.reduced) reflectionPointer.x = reflectionPointer.y = 0;
      else {
        reflectionPointer.x += (state.pointer.x - reflectionPointer.x) * follow;
        reflectionPointer.y += (state.pointer.y - reflectionPointer.y) * follow;
      }
      [[407, 330, 66, 0.4, 1], [68, 578, 52, 2.1, 0.7]].forEach(([x, y, width, phase, depth]) => {
        ctx.save();
        const drift = Math.sin(time * 0.4 + phase) * 7;
        const offsetX = reflectionPointer.x * 64 * depth;
        const offsetY = reflectionPointer.y * 44 * depth;
        ctx.translate(x + offsetX, y + drift + offsetY);
        ctx.rotate(Math.sin(time * 0.17 + phase) * 0.08 + reflectionPointer.x * 0.12 * depth);
        const shape = [[-width / 2, -13], [width / 2, -28], [width * 0.25, 29], [-width * 0.35, 10]];
        polygon(shape);
        ctx.clip();
        ctx.globalAlpha = 0.65;
        ctx.scale(1, -1);
        imageCover(image, -x - 10, -y - 10, 510, 880);
        ctx.scale(1, -1);
        ctx.globalAlpha = 0.8;
        polygon(shape, "#bbd3fa18", "#f0bfe9aa");
        ctx.restore();
      });
      ctx.save();
      ctx.globalAlpha = 0.23;
      ctx.lineWidth = 0.6;
      for (let i = 0; i < 9; i++) {
        const y = 447 + (time * 22 + i * 13) % 110;
        const x = 269 + Math.sin(i * 2.1) * 6;
        const fall = ctx.createLinearGradient(x, y, x, y + 15);
        fall.addColorStop(0, "#e4efff00");
        fall.addColorStop(1, "#edf2ff");
        ctx.strokeStyle = fall;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - 2, y + 15);
        ctx.stroke();
      }
      ctx.restore();
    }
    function foreground(state) {
      const image = images.foreground;
      if (!image.complete || !image.naturalWidth) return;
      const time = state.reduced ? 0 : state.time;
      const camera = state.mode === "game" ? state.camera : state.pointer.x * 3;
      const drift = state.reduced ? 0 : Math.sin(time * 0.55) * 2;
      ctx.drawImage(image, -22 - camera * 0.65 + drift, -5, 540, 890);
    }
    const cinematic = window.createDreamIntro({
      ctx,
      polygon,
      star,
      scenicBackground,
      ambient,
      images,
      paintMenu(state) {
        var _a2;
        scenicBackground(state, false);
        (_a2 = window.drawDreamMenuAtmosphere) == null ? void 0 : _a2.call(window, ctx, state);
        ambient(state, 1);
        foreground(state);
      }
    });
    function draw(state) {
      var _a2, _b, _c, _d, _e;
      if (state.mode === "game" && state.chapter === 0 && (((_a2 = state.level) == null ? void 0 : _a2.solved) || state.storyKind === "beacon")) {
        for (const key of ["echo"]) if (!images[key].getAttribute("src")) images[key].src = sources[key];
      }
      if (state.mode === "game" && state.chapter === 1) {
        for (const key of ["moon"]) if (!images[key].getAttribute("src")) images[key].src = sources[key];
      }
      if (state.mode === "game" && state.chapter === 2) {
        for (const key of ["lucid"]) if (!images[key].getAttribute("src")) images[key].src = sources[key];
      }
      if (state.mode === "game" && state.chapter === 3 && ((_b = state.level) == null ? void 0 : _b.wave) >= 5) {
        for (const key of ["finale", "boss"]) if (!images[key].getAttribute("src")) images[key].src = sources[key];
      }
      if (state.mode === "game" && state.chapter === 4 && ((_c = state.level) == null ? void 0 : _c.stage) >= 2) {
        for (const key of ["bossBlades", "bossAerial", "bossRitual"]) if (!images[key].getAttribute("src")) images[key].src = sources[key];
      }
      if (state.mode === "game" && state.chapter === 4) {
        for (const key of ["boss", "bossTachi", "finale"]) if (!images[key].getAttribute("src")) images[key].src = sources[key];
      }
      if (state.mode === "game" && state.chapter === 3) {
        for (const key of ["charger", "shooter", "parrier", "lucid", "chargerFrames", "shooterFrames", "parrierFrames", "spellFrames"]) if (!images[key].getAttribute("src")) images[key].src = sources[key];
      }
      if (state.mode === "game" && state.chapter > 0) {
        const key = state.chapter === 1 ? "echo" : "moon";
        if (!images[key].getAttribute("src")) images[key].src = sources[key];
      }
      if (state.mode !== "intro" || state.introTime >= 4.8) {
        ["menu", "foreground"].forEach((key) => {
          if (!images[key].getAttribute("src")) images[key].src = sources[key];
        });
      }
      ctx.clearRect(0, 0, WIDTH, HEIGHT);
      if (state.mode === "intro") cinematic.draw(state);
      else if ((state.mode === "game" || state.mode === "ending" && state.chapter === 4) && dimensionLevel) dimensionLevel.draw();
      else {
        scenicBackground(state, false);
        if (state.mode === "menu") (_d = window.drawDreamMenuAtmosphere) == null ? void 0 : _d.call(window, ctx, state);
        ambient(state, 1);
        foreground(state);
      }
      if (state.mode === "game") {
        const t = state.reduced ? 0 : state.time, camera = state.camera || 0;
        ctx.save();
        for (let i = 0; i < 5; i++) {
          const y = 625 + i * 37, x = -110 + Math.sin(t * 0.16 + i) * 55 - camera * 0.035;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.bezierCurveTo(x + 130, y - 35 + Math.sin(t * 0.3 + i) * 12, x + 270, y + 38, x + 650, y - 18);
          ctx.strokeStyle = ["#b9c9e91b", "#d8b4e522", "#ecc4d51a"][i % 3];
          ctx.lineWidth = i % 2 ? 2.5 : 0.8;
          ctx.stroke();
        }
        for (let i = 0; i < 11; i++) {
          const x = ((i * 103.7 + t * (2 + i % 3) - camera * 0.13) % 620 + 620) % 620 - 65, y = 620 + i * 59 % 220 + Math.sin(t * 0.4 + i) * 9, size = 5 + i % 4 * 3;
          const tint = ctx.createLinearGradient(x - size, y - size, x + size, y + size);
          tint.addColorStop(0, "#c7c5ec45");
          tint.addColorStop(0.45, "#eed4e51c");
          tint.addColorStop(1, "#899cc722");
          polygon([[x - size, y], [x + size * 0.7, y - size * 0.6], [x + size, y + size * 0.5], [x - size * 0.3, y + size * 0.8]], tint, "#c8b8df3b");
          if (i % 4 === 0) {
            ctx.beginPath();
            ctx.moveTo(x, y + size);
            ctx.bezierCurveTo(x - 18, y + 25, x + 23, y + 40, x - 8 + Math.sin(t + i) * 6, y + 58);
            ctx.strokeStyle = "#d6bcdf40";
            ctx.lineWidth = 1.3;
            ctx.stroke();
          }
        }
        ctx.restore();
      }
      state.particles.forEach((particle) => star(particle.x - (state.mode === "game" ? state.camera : 0), particle.y, 2.5, particle.life / particle.maxLife));
      if (state.mode !== "intro" && window.drawDreamSky) state.sky = window.drawDreamSky(ctx, state);
      if (state.mode === "game" && ((_e = state.level) == null ? void 0 : _e.choice) && window.drawChoiceBloom) window.drawChoiceBloom(ctx, state, dimensionLevel.lighting());
      if (state.mode === "game" && state.entryGlow > 0) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, state.entryGlow / (state.reduced ? 0.35 : 1.1)) * 0.95;
        ctx.fillStyle = "#c9bddc";
        ctx.fillRect(0, 0, 480, 854);
        ctx.restore();
      }
    }
    function startFracture(origin, uiSnapshot) {
      const snapshot = document.createElement("canvas");
      snapshot.width = canvas.width;
      snapshot.height = canvas.height;
      const snapshotContext = snapshot.getContext("2d");
      snapshotContext.drawImage(canvas, 0, 0);
      snapshotContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      uiSnapshot.forEach((item) => {
        const pen = snapshotContext;
        pen.save();
        pen.translate(item.x, item.y);
        pen.rotate(item.angle);
        pen.globalAlpha = item.opacity;
        if (item.utility) {
          const radius = item.width * 0.707;
          polygon([[0, -radius], [radius, 0], [0, radius], [-radius, 0]], "#bcc5f217", "#c6c8f85e", pen);
        }
        if (!item.textOnly) {
          const width = item.width, height = item.height;
          if (item.endless) {
            const g = pen.createLinearGradient(-width / 2, -height / 2, width / 2, height / 2);
            g.addColorStop(0, "#363453ee");
            g.addColorStop(1, "#a55776df");
            polygon([[-width * 0.43, -height / 2], [width * 0.47, -height / 2], [width * 0.5, -height * 0.32], [width * 0.44, -height * 0.07], [width * 0.47, height * 0.14], [width * 0.4, height / 2], [-width / 2, height / 2], [-width * 0.47, height * 0.22], [-width / 2, height * 0.04]], g, "#edb7d798", pen);
          }
          if (item.surface) pen.drawImage(item.surface, -width / 2, -height / 2, width, height);
        }
        if (item.parts) {
          window.paintDreamMenuParts(pen, item.parts);
          pen.restore();
          return;
        }
        pen.textAlign = "center";
        pen.textBaseline = "middle";
        pen.fillStyle = item.color;
        pen.font = item.fontStyle + " " + item.fontWeight + " " + item.fontSize + "px " + item.fontFamily;
        if (item.title) pen.transform(1, 0, -0.21, 1, 0, 0);
        if (item.letterSpacing > 0.1 && item.textOnly) {
          const textWidth = pen.measureText(item.label).width + (item.label.length - 1) * item.letterSpacing;
          let cursor = -textWidth / 2;
          pen.textAlign = "left";
          Array.from(item.label).forEach((character) => {
            pen.fillText(character, cursor, 0);
            cursor += pen.measureText(character).width + item.letterSpacing;
          });
        } else {
          const offset = item.icon ? 13 : 0;
          pen.fillText(item.label, offset, 0);
          if (item.icon) {
            const iconX = offset - pen.measureText(item.label).width / 2 - 22;
            pen.font = "22px Georgia,serif";
            pen.fillText(item.icon, iconX, 0);
          }
        }
        pen.restore();
      });
      const center = [clamp(origin.x, 30, 450), clamp(origin.y, 100, 750)];
      const mainButton = uiSnapshot.find((item) => item.primary);
      const shards = makeShardMesh({ x: 240, y: 427, width: 480, height: 854, angle: 0 }, 8, 12, center, mainButton);
      fracture = { snapshot, shards };
      fractureCanvas.hidden = false;
    }
    function makeShardMesh(rectangle, columns, rows, origin, button) {
      const vertices = [];
      const width = rectangle.width / columns;
      const height = rectangle.height / rows;
      for (let row = 0; row <= rows; row++) {
        vertices[row] = [];
        for (let column = 0; column <= columns; column++) {
          const jitterX = column === 0 || column === columns ? 0 : Math.sin(row * 17 + column * 7) * width * 0.24;
          const jitterY = row === 0 || row === rows ? 0 : Math.cos(row * 13 + column * 11) * height * 0.24;
          const x = -rectangle.width / 2 + column * width + jitterX;
          const y = -rectangle.height / 2 + row * height + jitterY;
          vertices[row][column] = [
            rectangle.x + x * Math.cos(rectangle.angle) - y * Math.sin(rectangle.angle),
            rectangle.y + x * Math.sin(rectangle.angle) + y * Math.cos(rectangle.angle)
          ];
        }
      }
      const shards = [];
      for (let row = 0; row < rows; row++) {
        for (let column = 0; column < columns; column++) {
          const a = vertices[row][column], b = vertices[row][column + 1];
          const c = vertices[row + 1][column + 1], d = vertices[row + 1][column];
          const triangles = (row + column) % 2 ? [[a, b, d], [b, c, d]] : [[a, b, c], [a, c, d]];
          triangles.forEach((points) => {
            const x = points.reduce((total, point) => total + point[0], 0) / 3;
            const y = points.reduce((total, point) => total + point[1], 0) / 3;
            const distance = Math.hypot(x - origin[0], y - origin[1]);
            const dx = x - button.x, dy = y - button.y;
            const localX = dx * Math.cos(-button.angle) - dy * Math.sin(-button.angle);
            const localY = dx * Math.sin(-button.angle) + dy * Math.cos(-button.angle);
            const distanceToButton = Math.hypot(
              Math.max(0, Math.abs(localX) - button.width / 2),
              Math.max(0, Math.abs(localY) - button.height / 2)
            );
            const index = shards.length;
            shards.push({
              points,
              x,
              y,
              delay: 0.07 + distanceToButton / 1e3 + distance / 14e3,
              vx: (x - origin[0]) * 0.66 + Math.sin(index * 2.7) * 34,
              vy: (y - origin[1]) * 0.55 - 65,
              spin: Math.sin(index * 2.3) * 1.1,
              color: ["#a9d5ff", "#e6b3ff", "#ffe0b7", "#c4c9ff"][index % 4]
            });
          });
        }
      }
      return shards;
    }
    function drawFracture(elapsed, reduced) {
      if (!fracture) return;
      const pen = fractureContext;
      pen.clearRect(0, 0, WIDTH, HEIGHT);
      if (reduced) {
        pen.globalAlpha = 1 - smooth(clamp(elapsed / 0.32, 0, 1));
        pen.drawImage(fracture.snapshot, 0, 0, WIDTH, HEIGHT);
        pen.globalAlpha = 1;
        return;
      }
      const tail = 1 - smooth(clamp((elapsed - 2.05) / 0.5, 0, 1));
      fracture.shards.forEach((shard, index) => {
        const age = Math.max(0, elapsed - shard.delay);
        const movement = smooth(clamp(age / 1.12, 0, 1));
        pen.save();
        const travel = movement;
        pen.translate(shard.x + shard.vx * travel, shard.y + shard.vy * travel + travel * travel * 90);
        pen.rotate(shard.spin * travel);
        pen.scale(1 - travel * 0.18, Math.cos(travel * shard.spin * 1.9));
        pen.translate(-shard.x, -shard.y);
        pen.globalAlpha = (1 - smooth(clamp((age - 0.8) / 0.95, 0, 1))) * tail;
        if (movement > 0) {
          pen.save();
          pen.translate(2.5 * movement, 3.5 * movement);
          polygon(shard.points, "#111a36", shard.color + "66", pen);
          pen.restore();
        }
        polygon(shard.points, null, null, pen);
        pen.clip();
        pen.drawImage(fracture.snapshot, 0, 0, WIDTH, HEIGHT);
        if (movement > 0 && images.landscape.complete && images.landscape.naturalWidth) {
          pen.save();
          pen.globalAlpha *= 0.23 + Math.sin(elapsed * 4 + index) * 0.1;
          pen.translate(shard.x, shard.y);
          pen.scale(-1, 1);
          pen.translate(-shard.x, -shard.y);
          pen.drawImage(images.landscape, -180 + movement * 50, 0, 900, 854);
          pen.restore();
        }
        const glint = Math.sin(elapsed * 3 + index * 0.8) * 70;
        const spectrum = pen.createLinearGradient(shard.x - 50 + glint, shard.y - 40, shard.x + 55 + glint, shard.y + 70);
        spectrum.addColorStop(0, "#e6d3ff00");
        spectrum.addColorStop(0.31, "#c5e9ff00");
        spectrum.addColorStop(0.43, "#a9ddff66");
        spectrum.addColorStop(0.48, "#ffe9f7d9");
        spectrum.addColorStop(0.52, shard.color + "cc");
        spectrum.addColorStop(0.57, "#ffe5ae88");
        spectrum.addColorStop(0.68, "#d6b9ff22");
        spectrum.addColorStop(1, "#e6d3ff00");
        const crack = smooth(clamp((elapsed - shard.delay + 0.06) / 0.17, 0, 1));
        pen.save();
        pen.globalAlpha *= crack;
        pen.fillStyle = spectrum;
        pen.fillRect(0, 0, WIDTH, HEIGHT);
        pen.lineWidth = 0.35 + movement;
        polygon(shard.points, null, shard.color + "bb", pen);
        pen.restore();
        pen.restore();
      });
    }
    return {
      resourceSources: sources,
      performance: () => {
        var _a2;
        return __spreadProps(__spreadValues({}, (_a2 = window.DREAM_PERF) == null ? void 0 : _a2.describe()), { canvas: [canvas.width, canvas.height], imagesReady: Object.fromEntries(Object.entries(images).map(([k, im]) => [k, !!im.naturalWidth])) });
      },
      draw,
      startFracture,
      drawFracture,
      getLighting,
      resetIntro: cinematic.reset,
      introPose: cinematic.pose,
      levelKit: { ctx, polygon, star, scenicBackground, ambient, foreground, images },
      attachLevel(level) {
        dimensionLevel = level;
      }
    };
  };
})();
