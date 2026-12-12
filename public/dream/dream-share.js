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
  const names = { lucid: "清醒梦 · 万梦潮汐", boss: "镜刃 · 无相轮回", flight: "飞翔 · 风的回廊" }, units = { lucid: "波", boss: "胜", flight: "段" }, hues = { lucid: ["#b8c9f4", "#ddb8ec"], boss: ["#e9b8d7", "#c8c4ed"], flight: ["#b7dbea", "#d5b8ed"] }, num = (x) => Math.max(0, Math.floor(Number(x) || 0));
  function path(c, p, fill, stroke) {
    c.beginPath();
    p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
    c.closePath();
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.stroke();
    }
  }
  function text(c, s, x, y, size, color, weight = 400, max = 900) {
    c.fillStyle = color;
    c.font = weight + " " + size + 'px "Microsoft YaHei","PingFang SC",sans-serif';
    while (c.measureText(s).width > max && size > 18) c.font = weight + " " + --size + 'px "Microsoft YaHei","PingFang SC",sans-serif';
    c.fillText(s, x, y);
  }
  async function art(kind) {
    const svg = window.dreamEndlessArt(kind).replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" '), url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
    try {
      return await new Promise((yes, no) => {
        const image = new Image();
        image.onload = () => yes(image);
        image.onerror = () => no(Error("dream-window"));
        image.src = url;
      });
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  async function poster(data) {
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1700;
    const c = canvas.getContext("2d");
    if (!c) throw Error("canvas");
    const bg = c.createLinearGradient(0, 0, 900, 1700);
    bg.addColorStop(0, "#111c37");
    bg.addColorStop(0.48, "#302947");
    bg.addColorStop(1, "#161e38");
    c.fillStyle = bg;
    c.fillRect(0, 0, 1080, 1700);
    for (let i = 0; i < 100; i++) {
      const x = i * 397 % 1080, y = i * 223 % 1700;
      c.fillStyle = i % 7 ? "#d5cae633" : "#eee4ff99";
      c.beginPath();
      c.arc(x, y, i % 7 ? 1 : 2.3, 0, Math.PI * 2);
      c.fill();
    }
    const colors = ["#b2c8ed26", "#dfb7dc29", "#c4b0e533"];
    for (let i = 0; i < 12; i++) {
      const x = i * 177 % 1120 - 40, y = i * 291 % 1700;
      path(c, [[x, y], [x + 70, y - 110], [x + 170, y + 15], [x + 80, y + 70]], colors[i % 3], "#d6cee529");
    }
    c.lineWidth = 1.4;
    c.strokeStyle = "#c5c5e558";
    c.strokeRect(29, 29, 1022, 1642);
    c.strokeStyle = "#d8c4e526";
    c.strokeRect(43, 43, 994, 1614);
    for (const side of [-1, 1]) {
      c.save();
      c.translate(side < 0 ? 90 : 990, 90);
      c.scale(side, 1);
      path(c, [[0, 0], [-36, 0], [0, 36], [36, 0]], "#ddc4ef44", "#e5d2ed");
      c.restore();
    }
    text(c, "BEYOND THE LOOKING GLASS", 92, 115, 19, "#c4c5e4", 500);
    text(c, "梦境修复师", 86, 220, 76, "#f2e7f5", 700);
    text(c, data.run ? "这一场梦，由我留下" : "把走过的梦，留成星光", 91, 285, 31, "#d5c7e1", 400);
    text(c, data.run ? "ENDLESS · MY DREAM" : "ENDLESS · THREE DREAMS", 92, 329, 18, "#b7bfdc", 500);
    const kinds = data.run ? [data.run.kind] : ["lucid", "boss", "flight"], images = await Promise.all(kinds.map(art));
    if (data.run) {
      const r = data.run, k = r.kind, colors2 = hues[k];
      path(c, [[90, 410], [1e3, 410], [930, 1260], [60, 1260]], "#d3c2ea0d", "#d7cbe65e");
      c.save();
      c.globalAlpha = 0.8;
      c.drawImage(images[0], 310, 360, 490, 635);
      c.restore();
      text(c, names[k], 100, 1050, 38, "#eee1f3", 600);
      text(c, num(r.score).toLocaleString("zh-CN"), 93, 1185, 110, colors2[0], 700, 750);
      text(c, "本次得分", 100, 1233, 23, "#c7bed9");
      const detail = "完成 " + num(r.round - 1) + " " + units[k] + "   /   梦中 " + num(r.time) + " 秒";
      text(c, detail, 100, 1338, 28, "#e3d5e9");
      text(c, "个人最高  " + num(r.best).toLocaleString("zh-CN") + " 分", 100, 1395, 25, "#bec9e5");
      if (r.style) text(c, "携梦之法 · " + r.style, 100, 1450, 25, "#d7c0e2");
    } else for (let i = 0; i < 3; i++) {
      const k = kinds[i], b = data.records[k], y = 405 + i * 344, colors2 = hues[k], g = c.createLinearGradient(80, y, 1e3, y + 310);
      g.addColorStop(0, colors2[0] + "20");
      g.addColorStop(1, colors2[1] + "12");
      path(c, [[99, y], [1e3, y], [962, y + 309], [64, y + 309]], g, "#dacde666");
      c.save();
      c.globalAlpha = 0.95;
      c.drawImage(images[i], 77, y - 15, 245, 318);
      c.restore();
      text(c, ["I", "II", "III"][i] + "  " + names[k], 353, y + 66, 31, "#efe0f3", 600, 600);
      text(c, b.runs || b.score ? num(b.score).toLocaleString("zh-CN") : "尚未启程", 347, y + 178, b.runs || b.score ? 76 : 42, colors2[0], 700, 575);
      text(c, "个人最高分", 355, y + 222, 19, "#c6c0d9");
      text(c, "最远 " + num(b.round) + units[k] + "   ·   " + num(b.runs) + " 次挑战", 355, y + 273, 23, "#d7c9e2");
    }
    const test = data.test ? "全图鉴测试版 · 测试战绩" : "梦境修复师 · 本地战绩";
    text(c, test, 90, 1575, 23, "#d6c2df", 500);
    text(c, "记录由本地存档生成 · 不含排名", 90, 1618, 18, "#aeb8d2");
    text(c, (/* @__PURE__ */ new Date()).toLocaleDateString("zh-CN"), 790, 1618, 18, "#aeb8d2", 400, 200);
    const blob = await new Promise((yes, no) => canvas.toBlob((b) => b ? yes(b) : no(Error("png")), "image/png"));
    canvas.width = canvas.height = 1;
    return blob;
  }
  window.createDreamShare = function({ app, sfx }) {
    let serial = 0, url = null, returnFocus = null;
    const overlay = document.createElement("section");
    overlay.id = "dream-share";
    overlay.className = "dream-share-overlay";
    overlay.hidden = true;
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-labelledby", "dream-share-title");
    overlay.innerHTML = '<div class="dream-share-panel"><button id="share-close" aria-label="关闭战绩图片">×</button><small>DREAM · A MOMENT TO KEEP</small><h2 id="dream-share-title">把这场梦，留成一张光</h2><p id="share-status" role="status">正在凝成战绩图片…</p><img id="share-image" alt="梦境修复师战绩分享图片" hidden><p id="share-save" hidden>长按上方战绩图片保存</p><p class="share-note">仅生成图片，不会自动发布。<br>手机也可长按图片保存。</p></div>';
    app.append(overlay);
    const el = (id) => overlay.querySelector("#" + id);
    function close() {
      serial++;
      overlay.hidden = true;
      el("share-image").hidden = true;
      el("share-image").removeAttribute("src");
      if (url) URL.revokeObjectURL(url);
      url = null;
      const modal = app.querySelector("#modal");
      if (modal) modal.inert = false;
      if (returnFocus && returnFocus.isConnected) returnFocus.focus({ preventScroll: true });
    }
    el("share-close").onclick = close;
    overlay.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        close();
      }
      if (e.key === "Tab") {
        const buttons = [el("share-close")], i = buttons.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) {
          e.preventDefault();
          buttons[buttons.length - 1].focus();
        } else if (!e.shiftKey && i === buttons.length - 1) {
          e.preventDefault();
          buttons[0].focus();
        }
      }
    });
    async function open(data) {
      var _a;
      if (!overlay.hidden) return;
      const ticket = ++serial;
      returnFocus = document.activeElement;
      overlay.hidden = false;
      overlay.dataset.state = "loading";
      overlay.querySelector(".dream-share-panel").scrollTop = 0;
      el("share-image").hidden = true;
      el("share-save").hidden = true;
      el("share-status").textContent = "正在凝成战绩图片…";
      app.querySelector("#modal").inert = true;
      el("share-close").focus({ preventScroll: true });
      sfx("menu_codex", 0.25);
      try {
        await ((_a = document.fonts) == null ? void 0 : _a.ready);
        const blob = await poster(__spreadProps(__spreadValues({}, data), { test: !!app.querySelector(".test-sandbox-tag") }));
        if (ticket !== serial) return;
        url = URL.createObjectURL(blob);
        el("share-image").src = url;
        el("share-image").hidden = false;
        el("share-save").hidden = false;
        overlay.dataset.state = "ready";
        overlay.dataset.bytes = String(blob.size);
        el("share-status").textContent = "战绩已凝成 · 可保存后分享给朋友";
        sfx("share_ready", 0.4);
      } catch (e) {
        if (ticket !== serial) return;
        overlay.dataset.state = "failed";
        el("share-status").textContent = "图片暂未生成，请关闭后重试。";
      }
    }
    return { open, close };
  };
})();
