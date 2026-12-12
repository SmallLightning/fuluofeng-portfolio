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
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const ease = (x) => {
    x = clamp(x, 0, 1);
    return x * x * x * (x * (x * 6 - 15) + 10);
  };
  const mix = (a, b, t) => a + (b - a) * t;
  const views = { space: { pitch: 0.63, yaw: -0.13, line: 0 }, plane: { pitch: 0, yaw: 0, line: 0 }, line: { pitch: 0, yaw: 0, line: 1 } };
  window.createDimensionLevel = function(kit) {
    const { state, app, canvas, toast } = kit;
    const { ctx, polygon, star, scenicBackground, ambient, foreground, images } = kit.renderer.levelKit;
    const el = (id) => app.querySelector("#" + id);
    let data, drag = null, view = __spreadValues({}, views.space), transition = null, autoWalk = false, lightAuto = false, celebrated = false;
    let lastAnnouncement = "", pulse = 0, lastUIKey = "";
    let stoneMaterial = null, choiceCallback = null, expansion = null;
    const titles = ["无法抵达的灯塔", "琥珀回声庭", "霜镜逆光湾"];
    function getStoneMaterial() {
      if (stoneMaterial) return stoneMaterial;
      const tile = document.createElement("canvas");
      tile.width = tile.height = 256;
      const pen = tile.getContext("2d");
      pen.fillStyle = ["#8190aa", "#a28d85", "#8bacc3"][state.chapter || 0];
      pen.fillRect(0, 0, 256, 256);
      if (images.landscape.complete && images.landscape.naturalWidth) {
        pen.globalAlpha = 0.23;
        pen.drawImage(images.landscape, 456, 545, 148, 102, 0, 0, 256, 256);
        pen.globalAlpha = 1;
      }
      const random = (n) => {
        const f = Math.sin(n * 127.1 + 31.7) * 43758.5453;
        return f - Math.floor(f);
      };
      for (let i = 0; i < 65; i++) {
        const x = random(i) * 256, y = random(i + 80) * 256, w = 6 + random(i + 160) * 36, h = 3 + random(i + 240) * 19;
        polygon(
          [[x - w, y], [x - w * 0.4, y - h], [x + w * 0.6, y - h * 0.7], [x + w, y + h * 0.4], [x, y + h]],
          ["#c6cadd22", "#394e6d1f", "#b7b1d51a"][i % 3],
          "#bfc9de12",
          pen
        );
      }
      for (let i = 0; i < 380; i++) {
        pen.globalAlpha = 0.08 + random(i + 400) * 0.13;
        pen.fillStyle = i % 3 ? "#d0d5e9" : "#263d61";
        pen.fillRect(random(i + 800) * 256, random(i + 1200) * 256, 1 + random(i + 1600) * 3, 0.7);
      }
      pen.globalAlpha = 1;
      const light = pen.createLinearGradient(0, 0, 256, 256);
      light.addColorStop(0, "#d1cadb20");
      light.addColorStop(1, "#23395835");
      pen.fillStyle = light;
      pen.fillRect(0, 0, 256, 256);
      stoneMaterial = tile;
      return tile;
    }
    function announce(text) {
      if (lastAnnouncement === text) return;
      lastAnnouncement = text;
      toast(text);
    }
    function reset() {
      if (state.chapter > 0) {
        expansion = state.chapter === 4 ? window.createDreamFinale(kit) : state.chapter === 3 ? window.createLucidDream(kit) : state.chapter === 2 ? window.createDreamFlight(kit) : window.createDreamChase(kit);
        return expansion.reset();
      }
      expansion = null;
      stoneMaterial = null;
      data = {
        dimension: "space",
        player: { x: 82, z: 27 },
        raft: { x: 294, z: 99 },
        rock: { x: 382, z: -28 },
        lamp: false,
        lightX: state.chapter === 2 ? 425 : 334,
        blocked: false,
        solved: false,
        rebuild: 0,
        choicePrompted: false,
        selected: null,
        visited: ["space"],
        moves: 0,
        chapter: state.chapter || 0,
        relay: { x: 356, z: 22 },
        notes: [],
        choice: null
      };
      view = __spreadValues({}, views.space);
      transition = null;
      drag = null;
      autoWalk = false;
      lightAuto = false;
      celebrated = false;
      lastAnnouncement = "";
      pulse = 0;
      lastUIKey = "";
      state.level = data;
      state.playerX = 82;
      state.walking = false;
      state.aligned = false;
      choiceCallback = null;
      el("chapter-title").textContent = titles[data.chapter];
      el("chapter-kicker").textContent = ["CHAPTER I · THE UNREACHABLE LIGHT", "CHAPTER II · THE AMBER ECHO", "CHAPTER III · THE REVERSE LIGHT"][data.chapter];
      el("rock-handle").querySelector("small").textContent = data.chapter === 1 ? "音晶Ⅰ" : "移动石块";
      el("relay-handle").querySelector("small").textContent = data.chapter === 1 ? "音晶Ⅱ" : "第二块石影";
      sync();
      return data;
    }
    function project(x, z = 0, h = 0) {
      const xx = x - 240, depth = Math.sin(view.pitch) * (1 - view.line), up = Math.cos(view.pitch) * (1 - view.line);
      const spatialX = 240 + xx * Math.cos(view.yaw) - z * Math.sin(view.yaw) - state.camera;
      const opticalX = 240 + (x - 379.5) * 3.5;
      return {
        x: mix(spatialX, opticalX, view.line),
        y: 474 + (xx * Math.sin(view.yaw) + z * Math.cos(view.yaw)) * depth - h * up
      };
    }
    function unproject(x, y) {
      const a = x - 240 + state.camera, b = (y - 474) / Math.max(0.08, Math.sin(view.pitch));
      return { x: 240 + a * Math.cos(view.yaw) + b * Math.sin(view.yaw), z: -a * Math.sin(view.yaw) + b * Math.cos(view.yaw) };
    }
    function ready() {
      return data.raft.x - 110 <= 148 && data.raft.x + 110 >= 315;
    }
    function idle() {
      return state.mode === "game" && state.fractureTime < 0 && el("modal").hidden && !transition && !data.choice;
    }
    function changeDimension(name, automatic) {
      if (expansion) return expansion.changeDimension(name, automatic);
      if (!data || !automatic && !idle() || data.dimension === name) return;
      if (data.solved && !automatic) return;
      if (name === "line" && !data.lamp) {
        announce("先在侧视中走到灯源旁，让它记住你的光。");
        pulse = 1;
        return;
      }
      if (name === "space" && data.player.x > 148 && data.player.x < 315) {
        announce("先走到一座实体岛上，再展开空间。");
        return;
      }
      if (data.dimension === "line") {
        lightAuto = false;
        if (!data.solved) data.lightX = data.chapter === 2 ? 425 : 334;
      }
      autoWalk = false;
      drag = null;
      data.selected = null;
      data.target = null;
      transition = { from: __spreadValues({}, view), to: __spreadValues({}, views[name]), time: 0, duration: state.reduced ? 0.18 : 1.35 };
      data.dimension = name;
      if (!data.visited.includes(name)) data.visited.push(name);
      kit.sfx("fold_" + name, 0.42);
      sync();
    }
    function select(name) {
      if (expansion) return expansion.select(name);
      if (!idle()) return;
      if (data.dimension !== "space") {
        announce("回到 2.5D，才能改变物件在空间里的位置。");
        return;
      }
      if (name !== "raft" && data.player.x < 300) {
        announce("先折叠道路，走到另一座岛上。");
        return;
      }
      data.selected = data.selected === name ? null : name;
      sync();
    }
    function moveObject(name, x, z) {
      const object = data[name];
      object.x = clamp(x, name === "raft" ? 200 : 321, name === "raft" ? 308 : 404);
      object.z = clamp(z, name === "raft" ? 83 : -48, name === "raft" ? 123 : 42);
      data.moves++;
      data.blocked = false;
      pulse = 0.4;
    }
    function collect() {
      if (expansion) return expansion.collect();
      if (idle() && data.dimension === "space" && data.player.x < 145 && data.player.z < -12 && !state.fragment) kit.memory();
    }
    function action() {
      if (expansion) return expansion.action();
      if (!idle()) return;
      if (data.solved) {
        if (data.rebuild < 2.6) {
          announce("梦境正在重构，片刻后会出现选择。");
          return;
        }
        if (!data.choicePrompted) {
          data.choicePrompted = true;
          kit.complete();
        }
        return;
      }
      if (data.selected) {
        data.selected = null;
        sync();
        return;
      }
      if (data.dimension === "space") {
        changeDimension("plane");
        return;
      }
      if (data.dimension === "plane") {
        if (data.lamp) {
          changeDimension("line");
          return;
        }
        if (!ready()) {
          announce("侧面还留着断口。回到 2.5D，移动悬浮的平台。");
          pulse = 1;
          return;
        }
        autoWalk = true;
        kit.sfx("walk_start", 0.25);
        sync();
        return;
      }
      data.lightX = data.chapter === 2 ? 425 : 334;
      data.notes = [];
      data.blocked = false;
      lightAuto = true;
      kit.sfx("light_launch", 0.4);
    }
    function hint() {
      if (expansion) return expansion.hint();
      if (data.chapter === 1) return toast("琥珀音晶会依次奏响：先第一枚，再第二枚，最后到灯塔。在空间中调整两枚音晶的左右顺序，并让它们都留在灯源与灯塔之间。");
      if (data.chapter === 2) return toast("这一场梦的光从右往左走。两块石影都会挡光；把它们都移到接收点左侧，再送出逆光。");
      if (data.solved) return toast("灯塔已经亮起。收好这场梦，或先看看修复后的风景。");
      if (data.blocked) return toast("一维只保留左右顺序。回到 2.5D，把石块挪到灯源左边，再试一次。");
      if (data.lamp) return toast("灯源很低，灯塔很高。一维会折叠高度；也会把石块的影子放到光路上。");
      if (data.dimension === "plane") return toast(ready() ? "道路已经在侧面接通，向右走到灯源旁。" : "平台的左右两端还没碰到两座岛。回到 2.5D 拖动它，再看侧面。");
      toast("拖动悬浮平台，让它的左右跨度连接两座岛。再切到 2D：前后距离会被折叠。拱门背后还有一段记忆。");
    }
    function pointEvent(event) {
      const b = canvas.getBoundingClientRect();
      return { x: (event.clientX - b.x) / b.width * 480, y: (event.clientY - b.y) / b.height * 854 };
    }
    function dragStart(name, event) {
      if (expansion) return expansion.dragStart(name, event);
      if (!idle() || data.dimension !== "space") return;
      if (name !== "raft" && data.player.x < 300) {
        announce("走到另一座岛上，才能搬动这块石头。");
        return;
      }
      event.preventDefault();
      event.stopPropagation();
      event.currentTarget.setPointerCapture(event.pointerId);
      const p = pointEvent(event), world = unproject(p.x, p.y);
      drag = { name, start: __spreadValues({}, data[name]), origin: world, moved: false };
      data.selected = name;
      autoWalk = false;
      sync();
    }
    ["raft", "rock", "relay"].forEach((name) => {
      const handle = el(name + "-handle");
      handle.addEventListener("pointerdown", (e) => dragStart(name, e));
      handle.addEventListener("pointermove", (e) => {
        if (expansion) return expansion.dragMove(name, e);
        if (!drag || drag.name !== name) return;
        const p = pointEvent(e), w = unproject(p.x, p.y);
        if (Math.hypot(w.x - drag.origin.x, w.z - drag.origin.z) > 3) drag.moved = true;
        moveObject(name, drag.start.x + w.x - drag.origin.x, drag.start.z + w.z - drag.origin.z);
        sync();
      });
      const end = () => {
        if (expansion) return expansion.dragEnd(name);
        if (!drag || drag.name !== name) return;
        if (drag.moved) data.selected = null;
        drag = null;
        kit.sfx(ready() && name === "raft" ? "bridge_align" : "object_place", 0.3);
        sync();
      };
      ["pointerup", "pointercancel", "lostpointercapture"].forEach((type) => handle.addEventListener(type, end));
      handle.addEventListener("click", (e) => {
        if (e.detail === 0) select(name);
      });
    });
    function groundClick(event) {
      if (expansion) return expansion.groundClick(event);
      if (!idle() || data.selected || data.dimension === "line") return;
      const p = pointEvent(event);
      if (p.y < 330 || p.y > 565) return;
      if (data.dimension === "space") {
        const w = unproject(p.x, p.y);
        const right = data.player.x > 300;
        data.target = { x: clamp(w.x, right ? 319 : 36, right ? 444 : 142), z: clamp(w.z, -50, 50) };
      } else data.target = { x: clamp(p.x + state.camera, 36, 445), z: 0 };
    }
    function supported(x) {
      return x >= 32 && x <= 148 || x >= 315 && x <= 450 || x >= data.raft.x - 110 && x <= data.raft.x + 110;
    }
    function movePlayer(dx, dz, dt) {
      const speed = 80;
      if (data.dimension === "space") {
        const right = data.player.x > 300;
        data.player.x = clamp(data.player.x + dx * speed * dt, right ? 319 : 36, right ? 444 : 142);
        data.player.z = clamp(data.player.z + dz * speed * dt, -50, 50);
      } else {
        const next = clamp(data.player.x + dx * speed * dt, 36, 445);
        if (supported(next)) data.player.x = next;
        else if (dx > 0) autoWalk = false;
      }
      state.moving = !!(dx || dz);
    }
    function moveLight(dx, dt) {
      if (!dx) return;
      const next = clamp(data.lightX + dx * 115 * dt, 52, 428);
      const source = data.chapter === 2 ? 425 : 334, target = data.chapter === 2 ? 334 : 425;
      if (data.chapter === 1) {
        for (const [name, note] of [["rock", 0], ["relay", 1]]) {
          const x = data[name].x;
          if (dx > 0 && data.lightX < x && next >= x && !data.notes.includes(note)) {
            if (note !== data.notes.length) {
              data.blocked = true;
              lightAuto = false;
              data.lightX = x - 1;
              announce("先听第一枚音晶，再听第二枚。回到空间调整它们的顺序。");
              return;
            }
            data.notes.push(note);
            kit.sfx(note ? "teaching_note_b" : "teaching_note_a", 0.3);
            pulse = 1;
          }
        }
      } else {
        const obstacles = data.chapter === 2 ? [data.rock, data.relay] : [data.rock];
        const obstacle = obstacles.filter((o) => o.x > Math.min(source, target) && o.x < Math.max(source, target)).sort((a, b) => dx > 0 ? a.x - b.x : b.x - a.x).find((o) => dx > 0 ? next >= o.x - 11 && data.lightX <= o.x : next <= o.x + 11 && data.lightX >= o.x);
        if (obstacle) {
          data.lightX = obstacle.x + (dx > 0 ? -11 : 11);
          lightAuto = false;
          if (!data.blocked) {
            data.blocked = true;
            pulse = 1;
            kit.sfx("light_blocked", 0.34);
            announce(data.chapter === 2 ? "逆光会先遇到右侧的影子。两块石影都要移出光路。" : "石块的影子，也被折叠到这条光路上。");
          }
          return;
        }
      }
      data.lightX = next;
      const reached = target > source ? next >= target - 2 : next <= target + 2;
      if (reached && (data.chapter !== 1 || data.notes.length === 2)) {
        data.solved = true;
        data.rebuild = 0;
        lightAuto = false;
        data.selected = null;
        state.aligned = true;
        state.solvedAt = state.time;
        kit.sfx("lighthouse_restore", 0.55);
        pulse = 1;
      }
    }
    function update(dt, keys, direction) {
      if (expansion) return expansion.update(dt, keys, direction);
      if (!data || state.mode !== "game" || !el("modal").hidden || state.fractureTime >= 0) return;
      pulse = Math.max(0, pulse - dt * 0.7);
      if (data.choice) {
        data.choice.time += dt;
        if (data.choice.time >= (state.reduced ? 1.3 : 4.8)) {
          const done = choiceCallback;
          choiceCallback = null;
          data.choice.finished = true;
          if (done) done();
        } else sync();
        return;
      }
      if (transition) {
        transition.time += dt;
        const p = ease(transition.time / transition.duration);
        ["pitch", "yaw", "line"].forEach((k) => view[k] = mix(transition.from[k], transition.to[k], p));
        if (p >= 1) transition = null;
      } else if (data.solved) {
        data.rebuild += dt;
        if (data.rebuild > 0.8 && !celebrated) {
          celebrated = true;
          changeDimension("space", true);
        }
      } else {
        let dx = direction.x || Number(keys.has("ArrowRight") || keys.has("d")) - Number(keys.has("ArrowLeft") || keys.has("a"));
        let dz = direction.z || Number(keys.has("ArrowDown") || keys.has("s")) - Number(keys.has("ArrowUp") || keys.has("w"));
        if (data.selected) {
          const obj = data[data.selected];
          if (dx || dz) moveObject(data.selected, obj.x + dx * 65 * dt, obj.z + dz * 65 * dt);
        } else if (data.dimension === "line") {
          moveLight(lightAuto ? data.chapter === 2 ? -1 : 1 : dx, dt);
        } else {
          if (autoWalk) dx = 1;
          if (data.target && !dx && !dz) {
            const tx = data.target.x - data.player.x, tz = data.dimension === "space" ? data.target.z - data.player.z : 0;
            const distance = Math.hypot(tx, tz);
            if (distance < 3) data.target = null;
            else {
              dx = tx / distance;
              dz = tz / distance;
            }
          } else if (dx || dz) data.target = null;
          const length = Math.max(1, Math.hypot(dx, dz));
          movePlayer(dx / length, dz / length, dt);
          if (data.dimension === "plane" && data.player.x >= 328 && !data.lamp) {
            data.lamp = true;
            autoWalk = false;
            data.player.x = 334;
            data.lightX = data.chapter === 2 ? 425 : 334;
            kit.sfx("light_awaken", 0.4);
            pulse = 1;
            announce("灯源醒了。试着把高度也折叠起来。");
          }
        }
      }
      const camera = state.reduced ? 0 : (data.player.x - 82) * 0.055;
      state.camera += (camera - state.camera) * (1 - Math.exp(-dt * 4));
      state.playerX = data.player.x;
      state.walking = autoWalk;
      state.aligned = ready();
      sync();
      if (data.solved && data.rebuild >= 2.6 && !transition && !data.choicePrompted && !data.choice) {
        data.choicePrompted = true;
        kit.complete();
      }
    }
    function position(button, p) {
      const left = (p.x / 4.8).toFixed(3) + "%", top = (p.y / 8.54).toFixed(3) + "%";
      if (button.style.left !== left) button.style.left = left;
      if (button.style.top !== top) button.style.top = top;
    }
    function sync() {
      if (!data) return;
      const switching = !!transition;
      position(el("raft-handle"), project(data.raft.x, data.raft.z, 8));
      position(el("rock-handle"), project(data.rock.x, data.rock.z, 22));
      position(el("memory"), project(73, -42, 30));
      const memoryHidden = state.fragment || data.dimension !== "space" || data.player.x > 145 || data.player.z >= -12 || switching;
      position(el("relay-handle"), project(data.relay.x, data.relay.z, 22));
      el("relay-handle").hidden = data.chapter === 0 || data.dimension !== "space" || switching || data.solved;
      const key = [!!data.choice, data.dimension, switching, data.solved, data.selected, data.blocked, data.lamp, autoWalk, ready(), data.player.x < 300, memoryHidden, data.rebuild >= 2.6].join("|");
      if (key === lastUIKey) return;
      lastUIKey = key;
      ["space", "plane", "line"].forEach((name) => {
        const b = el("dimension-" + name), active = data.dimension === name;
        b.classList.toggle("primary", active);
        b.setAttribute("aria-pressed", String(active));
        b.setAttribute("aria-disabled", String(switching || name === "line" && !data.lamp));
      });
      el("game").dataset.dimension = data.dimension;
      el("raft-handle").hidden = data.dimension !== "space" || switching || data.solved;
      el("rock-handle").hidden = data.dimension !== "space" || switching || data.solved;
      el("rock-handle").classList.toggle("distant", data.player.x < 300);
      el("raft-handle").classList.toggle("selected", data.selected === "raft");
      el("rock-handle").classList.toggle("selected", data.selected === "rock");
      el("memory").hidden = memoryHidden;
      const objectives = { space: "前后相隔的浮岛，会在侧面相遇。", plane: "前后距离消失了，断口还在吗？", line: "没有高度，只有光与影的先后。" };
      el("objective").textContent = data.solved ? "灯塔亮了。梦境正在重新生长。" : objectives[data.dimension];
      const caption = data.solved ? "你把光，送到了原本无法抵达的地方。" : switching ? "让同一片梦境，换一种相遇的方式。" : data.selected ? `移动${data.selected === "raft" ? "浮岛" : "石块"} · 拖动场景物件，或用方向键` : data.blocked ? "那块石头在一维中挡住了光。" : data.dimension === "space" ? "拖动浮岛布置道路；点击地面或方向键行走。" : data.dimension === "plane" ? data.lamp ? "灯源与灯塔的高度不同。试着进入一维。" : "向右探索。前后错开的平台，现在可以连接。" : "按住方向键传光，或点击「送出光」。";
      el("narration").textContent = caption;
      const actionText = data.solved ? "收好这场梦" : data.selected ? "放下物件" : data.dimension === "space" ? "折叠到侧面" : data.dimension === "plane" ? data.lamp ? "进入一维" : autoWalk ? "正在走向灯源" : "走向灯源" : "送出光";
      el("cross").lastElementChild.textContent = actionText;
      el("cross").disabled = switching || data.solved && data.rebuild < 2.6;
      el("dimension-status").textContent = data.solved ? "梦境已修复" : data.lamp ? "灯源已唤醒" : data.dimension === "plane" && ready() ? "投影道路已接通" : ["第一章 · 灯塔", "第二章 · 琥珀回声", "第三章 · 霜镜逆光"][data.chapter];
      if (data.choice) {
        el("objective").textContent = data.choice.kind === "release" ? "让灯光照向远方。" : "把星光留在树梢。";
        el("narration").textContent = "看看，你的选择正在改变这场梦。";
        el("cross").lastElementChild.textContent = "梦境正在回应";
        el("cross").disabled = true;
      }
      el("move-up").disabled = el("move-down").disabled = data.dimension !== "space" || switching;
    }
    function draw() {
      var _a, _b, _c, _d;
      if (expansion) return expansion.draw();
      if (!data) return;
      scenicBackground(state, true);
      ambient(state, 0.75);
      const time = state.reduced ? 0 : state.time, flat = view.line;
      const texture = images.terrain, textured = texture.complete && texture.naturalWidth;
      const face = (points, fill, stroke) => polygon(points.map((p) => {
        const q = project(...p);
        return [q.x, q.y];
      }), fill, stroke);
      const path = (points, color, width) => {
        ctx.beginPath();
        points.forEach((p, i) => {
          const q = project(...p);
          i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y);
        });
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.stroke();
      };
      function land(x, z, w, d, depth, glass) {
        const top = glass ? [[x - w / 2, z - d / 2, 0], [x + w / 2 - 9, z - d / 2 - 3, 0], [x + w / 2, z + d / 2 - 8, 0], [x + w / 2 - 13, z + d / 2, 0], [x - w / 2 + 6, z + d / 2 - 2, 0]] : [[x - w / 2 + 4, z - d / 2 + 6, 0], [x - w * 0.16, z - d / 2 - 2, 0], [x + w * 0.32, z - d / 2 + 2, 0], [x + w / 2, z - d * 0.18, 0], [x + w / 2 - 4, z + d * 0.29, 0], [x + w * 0.29, z + d / 2, 0], [x - w * 0.12, z + d / 2 - 3, 0], [x - w / 2 + 1, z + d * 0.24, 0]];
        top.forEach((a, i) => {
          if (i < 1 || i === top.length - 1) return;
          const b = top[(i + 1) % top.length], bottom = [x + (b[0] - x) * 0.76, b[1] + 3, -depth * (0.65 + i % 3 * 0.14)], lower = [x + (a[0] - x) * 0.76, a[1] + 3, -depth * (0.65 + (i + 2) % 3 * 0.14)];
          const pts = [a, b, bottom, lower].map((p) => {
            const q = project(...p);
            return [q.x, q.y];
          });
          polygon(pts, glass ? "#8ba1d24d" : "#344266");
          if (textured && !glass) {
            const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), lx = Math.min(...xs), ly = Math.min(...ys), ww = Math.max(...xs) - lx, hh = Math.max(...ys) - ly;
            if (ww > 0 && hh > 0.2) {
              ctx.save();
              polygon(pts);
              ctx.clip();
              ctx.globalAlpha = 0.86;
              if (images.landscape.complete && images.landscape.naturalWidth) ctx.drawImage(images.landscape, 432 + i % 3 * 29, 550, 126, 87, lx, ly, ww, hh);
              else ctx.drawImage(texture, 230 + i * 28, 550, 355, 165, lx, ly, ww, hh);
              const shade = ctx.createLinearGradient(0, ly, 0, ly + hh);
              shade.addColorStop(0, "#61739810");
              shade.addColorStop(1, "#1c29466b");
              ctx.fillStyle = shade;
              ctx.fillRect(lx, ly, ww, hh);
              ctx.restore();
            }
          }
          if (glass) face([a, b, bottom], ["#cbb6ee26", "#a9d6f433", "#f2cce922"][i % 3], "#e6daf077");
        });
        face(top, glass ? "#b4c2ec88" : "#8494b1", glass ? "#f8ddec" : "#b9c9e077");
        if (textured && !glass && flat < 0.999) {
          ctx.save();
          polygon(top.map((p) => {
            const q2 = project(...p);
            return [q2.x, q2.y];
          }));
          ctx.clip();
          const q = project(x - w / 2, z - d / 2, 0);
          ctx.translate(q.x, q.y);
          ctx.transform(Math.cos(view.yaw), Math.sin(view.yaw) * Math.sin(view.pitch) * (1 - flat), -Math.sin(view.yaw), Math.cos(view.yaw) * Math.sin(view.pitch) * (1 - flat), 0, 0);
          ctx.drawImage(getStoneMaterial(), 0, 0, w, d);
          ctx.restore();
          for (let i = 0; i < 16; i++) {
            const px = x + Math.sin(i * 7.1) * w * 0.43, pz = z + Math.cos(i * 3.71) * d * 0.39;
            path([[px - 2, pz, 1], [px + 2, pz + 2, 1], [px + 5, pz + 1, 1]], "#d1d7e855", 0.45);
          }
          for (let i = 0; i < 9; i++) {
            const px = x - w * 0.38 + i * w * 0.095, pz = z + d * 0.3;
            path([[px, pz, 1], [px - 2, pz, 5 + i % 4]], "#c9cce18a", 0.65);
          }
        }
        if (glass) {
          for (let i = 0; i < 8; i++) path([[x - w / 2 + i * w / 8, z - d / 2, 1], [x - w / 2 + (i + 1) * w / 8, z + d / 2, 1]], "#e7c8f3a0", 0.65);
          const p = project(x + Math.sin(time * 0.8) * w * 0.4, z, 2);
          star(p.x, p.y, 3, 0.7);
        }
      }
      if (data.dimension === "space" && !transition) {
        ctx.save();
        ctx.setLineDash([2, 5]);
        ctx.globalAlpha = 0.48;
        [data.raft.x - 110, data.raft.x + 110].forEach((x) => path([[x, data.raft.z, 0], [x, -62, 0]], "#e3c4f0", 0.8));
        ctx.restore();
      }
      const raftBack = data.raft.z < 0;
      if (raftBack) land(data.raft.x, data.raft.z, 220, 38, 28, true);
      land(92, 0, 120, 120, 82, false);
      land(382, 0, 140, 120, 89, false);
      if (flat < 0.98) {
        const bed = (u) => [57 + u * 90, -30 + Math.sin(u * 6) * 15 + u * 72, 1.2];
        const points = [];
        for (let i = 0; i <= 24; i++) points.push(bed(i / 24));
        ctx.save();
        ctx.globalAlpha = (1 - flat) * 0.75;
        path(points, "#7186b880", 4);
        path(points, "#d0d5eb88", 1);
        for (let i = 0; i < 68; i++) {
          const u = (i * 0.61803 + time * 0.19) % 1, a = bed(u);
          a[1] += Math.sin(i * 7.3) * 1.8;
          const p = project(...a);
          ctx.fillStyle = i % 3 === 0 ? "#ffe3cc" : "#caddff";
          ctx.globalAlpha = (1 - flat) * Math.sin(Math.PI * u) * 0.6;
          ctx.fillRect(p.x, p.y, 0.7, 0.7);
        }
        const end = bed(1);
        for (let i = 0; i < 46; i++) {
          const u = (i * 0.61803 + time * 0.24) % 1;
          const p = project(end[0] + Math.sin(i * 2.7 + u * 4) * (1 + u * 3), end[1], -u * u * 83);
          ctx.globalAlpha = (1 - flat) * Math.sin(Math.PI * u) * 0.45;
          ctx.fillStyle = ["#d3dafa", "#eacbe7", "#f5dcc2"][i % 3];
          ctx.fillRect(p.x, p.y, 0.7, 1.5);
        }
        ctx.restore();
      }
      if (!raftBack) land(data.raft.x, data.raft.z, 220, 38, 28, true);
      if (ready() && view.pitch < 0.2 && flat < 0.2) {
        const reveal = (1 - view.pitch / 0.2) * (1 - flat / 0.2);
        ctx.save();
        ctx.globalAlpha = reveal * 0.75;
        path([[148, 0, -6], [188, 0, -13], [267, 0, -13], [315, 0, -6]], "#c6b5ed", 1);
        for (let i = 0; i < 9; i++) {
          const x = 149 + i * 19, p = project(x, 0, 1);
          star(p.x, p.y, 1.5, 0.35 + 0.25 * Math.sin(time * 2 - i * 0.8));
        }
        ctx.restore();
      }
      const modelProject = (p) => {
        const q = project(...p);
        return [q.x, q.y];
      };
      window.drawDreamArch(ctx, modelProject, 70, -28, 0, 0.95);
      window.drawDreamTree(ctx, modelProject, 125, -30, 0, 0.85, time, data.chapter, ((_a = data.choice) == null ? void 0 : _a.kind) === "stay");
      if (!state.fragment) {
        const p = project(73, -42, 32);
        star(p.x, p.y, 4, 0.6 + Math.sin(time * 2) * 0.18);
      }
      const lamp = project(334, 0, 18), receiver = project(425, 0, 108);
      path([[334, 0, 0], [334, 0, 18]], "#c6cce4", 2);
      const lp = 6 + Math.sin(time * 2) * 0.4;
      polygon([[lamp.x, lamp.y - lp], [lamp.x + lp * 0.6, lamp.y], [lamp.x, lamp.y + lp], [lamp.x - lp * 0.6, lamp.y]], data.lamp ? "#fff1cb" : "#a9bbdf", "#f0def4");
      if (data.lamp) {
        star(lamp.x, lamp.y, 9, 0.9);
        if (data.chapter === 2) star(receiver.x, receiver.y, 11, 0.9);
      }
      const r = data.rock;
      face([[r.x - 13, r.z + 9, 0], [r.x + 16, r.z + 7, 0], [r.x + 10, r.z, 29], [r.x - 6, r.z - 7, 24]], "#303d5b", "#a8b4cc");
      face([[r.x - 13, r.z + 9, 0], [r.x - 6, r.z - 7, 24], [r.x - 16, r.z - 4, 16]], "#52617e", "#9aabc5");
      if (data.chapter > 0) {
        const q = data.relay;
        face([[q.x - 9, q.z + 7, 0], [q.x + 11, q.z + 6, 0], [q.x + 6, q.z, 25], [q.x - 5, q.z - 5, 20]], data.chapter === 1 ? "#c9a073" : "#7f9cbc", "#e9d8ec");
        if (data.chapter === 1) {
          for (const [obj, n] of [[data.rock, 0], [data.relay, 1]]) {
            const p = project(obj.x, obj.z, 35);
            ctx.font = "12px serif";
            ctx.fillStyle = "#ffe0b8";
            ctx.textAlign = "center";
            ctx.fillText(n === 0 ? "Ⅰ" : "Ⅱ", p.x, p.y);
          }
        }
        if (flat > 0.1) {
          const p = project(q.x);
          ctx.fillStyle = data.chapter === 1 ? "#e6bd83" : "#9bb9d8";
          ctx.fillRect(p.x - 6, p.y - 7, 12, 14);
        }
      }
      if (flat > 0.1) {
        const rock = project(r.x, r.z, 0);
        ctx.save();
        ctx.globalAlpha = flat;
        ctx.fillStyle = data.blocked ? "#e0a9cd" : "#697894";
        ctx.fillRect(rock.x - 9, rock.y - 9, 18, 18);
        ctx.restore();
      }
      face([[413, 0, 0], [437, 0, 0], [434, 0, 111], [425, 0, 130], [416, 0, 111]], "#697d9f", "#d1d7ec");
      face([[413, 0, 0], [419, 0, 0], [423, 0, 120], [416, 0, 111]], "#a9b6cb77");
      for (let i = 0; i < 3; i++) face(
        [[419, 0, 78 + i * 11], [425, 0, 85 + i * 11], [431, 0, 78 + i * 11], [425, 0, 72 + i * 11]],
        data.solved ? ["#fbe2b9", "#edc6ed", "#bddbff"][i] : ["#8795bc", "#ac98c2", "#8da3c0"][i],
        "#e8d0ef99"
      );
      if (flat > 0.01) {
        ctx.save();
        ctx.globalAlpha = flat;
        const gradient = ctx.createLinearGradient(32, 474, 450, 474);
        gradient.addColorStop(0, "#a5c7f520");
        gradient.addColorStop(0.5, "#e6c6f0");
        gradient.addColorStop(1, "#f5dbbd66");
        ctx.strokeStyle = gradient;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(32 - state.camera, 474);
        ctx.lineTo(450 - state.camera, 474);
        ctx.stroke();
        [334, 425].forEach((x, i) => {
          const p = project(x);
          ctx.strokeStyle = i ? "#f8d8ba" : "#d5dcff";
          ctx.beginPath();
          ctx.arc(p.x, p.y, 10, 0, Math.PI * 2);
          ctx.stroke();
        });
        if (flat > 0.65) {
          ctx.font = '12px "Microsoft YaHei",sans-serif';
          ctx.textAlign = "center";
          ctx.fillStyle = "#e4d3ec";
          [[334, data.chapter === 2 ? "接收点" : "灯源"], [data.rock.x, data.chapter === 1 ? "音晶Ⅰ" : "石影"], [425, data.chapter === 2 ? "逆光源" : "灯塔"]].forEach(([x, text], i) => ctx.fillText(text, project(x).x, 474 + (i % 2 ? 34 : -23)));
        }
        ctx.restore();
      }
      const avatar = project(data.player.x, data.player.z, 0);
      if (flat < 0.999) {
        ctx.save();
        ctx.translate(avatar.x, avatar.y);
        ctx.transform(1, 0, 0, Math.cos(view.pitch) * (1 - flat), 0, 0);
        const sway = ((_b = state.gait) == null ? void 0 : _b.active) ? Math.sin(state.gait.phase) * 2 : Math.sin(time) * 0.5;
        window.drawDreamHero(ctx, polygon, 0, 0, { walk: (_c = state.gait) == null ? void 0 : _c.active, phase: (_d = state.gait) == null ? void 0 : _d.phase, time });
        ctx.restore();
      }
      if (flat > 0.01 && data.lamp) {
        const p = project(data.lightX, 0, data.solved ? data.chapter === 2 ? 18 : 108 : data.chapter === 2 ? 108 : 18);
        ctx.save();
        ctx.globalAlpha = flat;
        const halo = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, 21);
        halo.addColorStop(0, "#fff4e9c0");
        halo.addColorStop(0.22, "#f0cff470");
        halo.addColorStop(1, "#b8cdf000");
        ctx.fillStyle = halo;
        ctx.fillRect(p.x - 22, p.y - 22, 44, 44);
        ctx.shadowColor = "#efcfff";
        ctx.shadowBlur = 18;
        ctx.strokeStyle = "#f5deef";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(data.chapter === 2 ? receiver.x : lamp.x, data.chapter === 2 ? receiver.y : lamp.y);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
        star(p.x, p.y, 8 + Math.sin(time * 4) * 0.6, 1);
        if (lightAuto) {
          for (let i = 0; i < 6; i++) star(p.x - 5 - i * 5, p.y + Math.sin(time * 5 - i) * 3, 1.5, 0.6 - i * 0.07);
        }
        ctx.restore();
      }
      if (pulse > 0) {
        const p = data.blocked ? project(data.rock.x) : lamp;
        ctx.save();
        ctx.globalAlpha = pulse * 0.6;
        ctx.strokeStyle = data.blocked ? "#edb6d6" : "#ecd6f2";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 12 + (1 - pulse) * 32, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      if (data.solved) {
        const bloom = ease(data.rebuild / 2.6);
        if (flat < 0.8) {
          ctx.save();
          ctx.globalCompositeOperation = "screen";
          const sweep = Math.PI + Math.sin(time * 0.35) * 0.33;
          for (let i = 0; i < 3; i++) {
            const angle = sweep + (i - 1) * 0.08, length = 360, width = 22 + i * 10, g = ctx.createLinearGradient(receiver.x, receiver.y, receiver.x + Math.cos(angle) * length, receiver.y + Math.sin(angle) * length);
            g.addColorStop(0, "#fff0e9aa");
            g.addColorStop(0.35, "#cfd9f044");
            g.addColorStop(1, "#d0c5ec00");
            ctx.globalAlpha = bloom * (0.65 - i * 0.12);
            polygon([[receiver.x, receiver.y], [receiver.x + Math.cos(angle) * length, receiver.y + Math.sin(angle) * length - width], [receiver.x + Math.cos(angle) * length, receiver.y + Math.sin(angle) * length + width]], g);
          }
          const lampHalo = ctx.createRadialGradient(receiver.x, receiver.y, 0, receiver.x, receiver.y, 48);
          lampHalo.addColorStop(0, "#fff6eadd");
          lampHalo.addColorStop(0.2, "#ebd7f177");
          lampHalo.addColorStop(1, "#c6ccf000");
          ctx.globalAlpha = bloom;
          ctx.fillStyle = lampHalo;
          ctx.fillRect(receiver.x - 48, receiver.y - 48, 96, 96);
          ctx.restore();
        }
        const glow = ctx.createRadialGradient(receiver.x, receiver.y, 0, receiver.x, receiver.y, 130 * bloom + 1);
        glow.addColorStop(0, "#f8d6d85b");
        glow.addColorStop(1, "#e0c9f000");
        ctx.fillStyle = glow;
        ctx.fillRect(0, 240, 480, 390);
        star(receiver.x, receiver.y, 8 + bloom * 8, 0.9);
        ctx.save();
        ctx.globalAlpha = 0.16 * bloom;
        polygon([[receiver.x, receiver.y], [0, receiver.y - 125], [0, receiver.y + 55]], "#f2d8d3");
        ctx.restore();
        for (let i = 0; i < 36; i++) {
          const p = project(38 + i * 47 % 405, -45 + i * 23 % 93, 3 + Math.sin(time + i) * 2);
          const size = (1.5 + i % 3) * bloom;
          star(p.x, p.y, size, 0.5 + 0.25 * Math.sin(time + i));
        }
        for (let i = 0; i < 12; i++) {
          const p = project(45 + i * 34, Math.sin(i * 2.3) * 38, 0), height = (9 + i % 4 * 3) * bloom * (1 - flat);
          ctx.strokeStyle = "#c7d2e2";
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.quadraticCurveTo(p.x - 3, p.y - height / 2, p.x + 2, p.y - height);
          ctx.stroke();
          ctx.save();
          ctx.translate(p.x + 2, p.y - height);
          ctx.rotate(Math.sin(time * 0.6 + i) * 0.13);
          for (let petal = 0; petal < 5; petal++) {
            ctx.rotate(Math.PI * 2 / 5);
            ctx.fillStyle = ["#ecd5ef", "#bfcfee", "#f4d7d9"][i % 3];
            ctx.beginPath();
            ctx.ellipse(0, 2.5 * bloom, 1.4 * bloom, 3 * bloom, 0, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
          star(p.x + 2, p.y - height, 2.2 * bloom, 0.8);
        }
      }
      if (data.choice) {
        const t = data.choice.time, progress = ease(t / (state.reduced ? 1.3 : 4.8));
        const release = data.choice.kind === "release", origin = release ? receiver : project(125, -30, 65);
        for (let i = 0; i < 48; i++) {
          const u = (progress + i / 48) % 1;
          const px = release ? origin.x - u * 390 : origin.x + Math.cos(i * 2.4 + t * 0.6) * (14 + u * 65);
          const py = release ? origin.y - Math.sin(u * Math.PI) * 115 - u * 70 : origin.y + Math.sin(i * 2.4 + t * 0.6) * 25 - u * 15;
          star(px, py, release ? 1.5 : 2.3, Math.sin(u * Math.PI) * 0.85);
        }
        if (release) {
          ctx.save();
          ctx.globalAlpha = Math.sin(progress * Math.PI) * 0.35;
          const glow = ctx.createLinearGradient(receiver.x, receiver.y, 0, receiver.y - 100);
          glow.addColorStop(0, "#ffe2b8");
          glow.addColorStop(1, "#e8c6ee00");
          polygon([[receiver.x, receiver.y], [0, receiver.y - 160], [0, receiver.y - 45]], glow);
          ctx.restore();
          for (let i = 0; i < 5; i++) {
            const x = receiver.x - progress * (130 + i * 35), y = receiver.y - progress * (60 + i * 13);
            polygon([[x - 5, y], [x + 5, y], [x, y + 4]], "#ffdfc7");
          }
        } else {
          const glow = ctx.createRadialGradient(origin.x, origin.y, 0, origin.x, origin.y, 85 * progress + 1);
          glow.addColorStop(0, "#efbbdd66");
          glow.addColorStop(1, "#c9b9ee00");
          ctx.fillStyle = glow;
          ctx.fillRect(origin.x - 90, origin.y - 90, 180, 180);
        }
      }
      foreground(state);
    }
    function describe() {
      if (expansion) return expansion.describe();
      if (!data) return null;
      const raft = project(data.raft.x, data.raft.z, 8), rock = project(data.rock.x, data.rock.z, 22);
      return __spreadProps(__spreadValues({}, data), {
        view: __spreadValues({}, view),
        transition: transition ? { time: transition.time, duration: transition.duration } : null,
        bridgeConnected: ready(),
        controls: { raft, rock, relay: project(data.relay.x, data.relay.z, 22), memory: project(73, -42, 30) },
        autoWalk,
        lightAuto
      });
    }
    function lighting() {
      if (expansion) return expansion.lighting();
      if (!data) return [];
      const lights = [];
      if (data.lamp) {
        const p = project(334, 0, 18);
        lights.push(__spreadProps(__spreadValues({}, p), { depth: 115, power: 0.36 }));
      }
      if (data.solved) {
        const p = project(425, 0, 108);
        lights.push(__spreadProps(__spreadValues({}, p), { depth: 140, power: 0.55 * ease(data.rebuild / 2.6) }));
      }
      return lights;
    }
    function playChoice(kind, done) {
      if (expansion) return expansion.playChoice(kind, done);
      data.choice = { kind, time: 0 };
      choiceCallback = done;
      lastUIKey = "";
      sync();
    }
    return { command(code) {
      if (expansion && expansion.command) expansion.command(code);
    }, playChoice, reset, update, draw, changeDimension, action, hint, collect, groundClick, describe, select, lighting };
  };
})();
