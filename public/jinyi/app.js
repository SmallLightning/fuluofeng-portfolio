(() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __esm = (fn, res, err) => function __init() {
    if (err) throw err[0];
    try {
      return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
    } catch (e) {
      throw err = [e], e;
    }
  };
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };

  // D:/SmallLightning-Portfolio/preview/jinyi-src/sharePoster.js
  function loadImage(src) {
    return new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }
  function dedupeTags(tags = []) {
    const counts = /* @__PURE__ */ new Map();
    for (const raw of tags) {
      const clean = String(raw).replace(/^[^\u4e00-\u9fa5A-Za-z0-9]+/, "").trim();
      if (!clean) continue;
      counts.set(clean, (counts.get(clean) || 0) + 1);
    }
    return Array.from(counts.entries()).map(([name, n]) => n > 1 ? `${name} \xD7${n}` : name);
  }
  function drawVerticalCalligraphy(ctx, text, x, startY, fontSize, step, color, shadow = true) {
    ctx.save();
    ctx.font = `bold ${fontSize}px "Songti SC", "STSong", "FangSong", "SimSun", serif`;
    ctx.fillStyle = color;
    ctx.textAlign = "center";
    if (shadow) {
      ctx.shadowColor = "rgba(0, 0, 0, 0.85)";
      ctx.shadowBlur = 18;
    }
    Array.from(text).forEach((ch, idx) => {
      ctx.fillText(ch, x, startY + idx * step);
    });
    ctx.restore();
  }
  function drawSmallSeal(ctx, x, y, size, line1, line2) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = "#a82219";
    ctx.fillRect(-size / 2, -size / 2, size, size);
    ctx.strokeStyle = "rgba(255, 232, 200, 0.55)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-size / 2 + 3, -size / 2 + 3, size - 6, size - 6);
    ctx.font = `bold ${Math.round(size * 0.34)}px "Songti SC", "STSong", serif`;
    ctx.fillStyle = "#f8e9d2";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(line1, 0, -size * 0.17);
    ctx.fillText(line2, 0, size * 0.19);
    ctx.restore();
  }
  async function renderSharePosterDataUrl({
    mode = "endless",
    title = "\u65E0\u5C3D\u65E0\u53CC \xB7 \u6BBF\u5185\u65A9\u5C06\u5F55",
    subtitle = "\u4E07\u5386\u5E74\u95F4 \xB7 \u5317\u9547\u629A\u53F8\u5BC6\u6863",
    sealText = "\u9526\u8863\n\u65E0\u53CC",
    rankBadge = "\u65E0\u53CC",
    stats = [],
    tags = [],
    quote = "\u4E00\u5200\u65AD\u98CE\u971C\uFF0C\u98DE\u9C7C\u9547\u7687\u9675\u3002",
    bgUrl = "./assets/menu_hero_bg.png"
  } = {}) {
    const W = 1080;
    const H = 1440;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#0e0a09";
    ctx.fillRect(0, 0, W, H);
    const bgImg = await loadImage(bgUrl);
    if (bgImg) {
      ctx.save();
      const heroH = 980;
      const scale = Math.max(W / bgImg.width, heroH / bgImg.height);
      const dw = bgImg.width * scale;
      const dh = bgImg.height * scale;
      ctx.drawImage(bgImg, (W - dw) / 2, 0, dw, dh);
      const topShade = ctx.createLinearGradient(0, 0, 0, 320);
      topShade.addColorStop(0, "rgba(12, 8, 7, 0.72)");
      topShade.addColorStop(1, "rgba(12, 8, 7, 0)");
      ctx.fillStyle = topShade;
      ctx.fillRect(0, 0, W, 320);
      const sideShade = ctx.createLinearGradient(0, 0, W * 0.42, 0);
      sideShade.addColorStop(0, "rgba(12, 8, 7, 0.78)");
      sideShade.addColorStop(1, "rgba(12, 8, 7, 0)");
      ctx.fillStyle = sideShade;
      ctx.fillRect(0, 0, W * 0.42, heroH);
      const bottomFade = ctx.createLinearGradient(0, 560, 0, heroH);
      bottomFade.addColorStop(0, "rgba(14, 10, 9, 0)");
      bottomFade.addColorStop(0.58, "rgba(14, 10, 9, 0.78)");
      bottomFade.addColorStop(1, "#0e0a09");
      ctx.fillStyle = bottomFade;
      ctx.fillRect(0, 560, W, heroH - 560);
      ctx.restore();
    }
    ctx.strokeStyle = "rgba(218, 184, 122, 0.36)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(44, 44, W - 88, H - 88);
    for (let i = 0; i < 34; i++) {
      const px = (i * 257 + 113) % (W - 120) + 60;
      const py = (i * 191 + 79) % 860 + 60;
      const r = 1 + i % 3 * 0.9;
      ctx.fillStyle = `rgba(246, 218, 156, ${0.18 + i % 4 * 0.1})`;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    }
    drawVerticalCalligraphy(ctx, "\u9526\u8863\u542C\u8F9E", 124, 152, 74, 86, "#f4e4c4", true);
    const sealParts = String(sealText).split("\n");
    drawSmallSeal(ctx, 124, 476, 46, sealParts[0] || "\u9526\u8863", sealParts[1] || "\u65E0\u53CC");
    ctx.save();
    ctx.strokeStyle = "rgba(218, 184, 122, 0.45)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(186, 104);
    ctx.lineTo(186, 412);
    ctx.stroke();
    ctx.restore();
    drawVerticalCalligraphy(ctx, subtitle.replace(/\s+/g, ""), 214, 134, 22, 30, "rgba(232, 206, 162, 0.78)", true);
    ctx.save();
    const rankY = 825;
    const brush = ctx.createRadialGradient(W - 210, rankY - 12, 16, W - 210, rankY - 12, 175);
    brush.addColorStop(0, "rgba(168, 34, 25, 0.52)");
    brush.addColorStop(0.55, "rgba(120, 22, 16, 0.16)");
    brush.addColorStop(1, "rgba(14, 10, 9, 0)");
    ctx.fillStyle = brush;
    ctx.beginPath();
    ctx.arc(W - 210, rankY - 12, 175, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = '20px "Songti SC", "STSong", serif';
    ctx.fillStyle = "rgba(218, 184, 122, 0.75)";
    ctx.textAlign = "right";
    ctx.fillText(mode === "endless" ? "\u5FA1 \u8D50 \u6218 \u9636" : "\u5FA1 \u6279 \u8BC4 \u7EA7", W - 92, rankY - 92);
    const rankGrad = ctx.createLinearGradient(W - 340, rankY - 70, W - 80, rankY + 30);
    rankGrad.addColorStop(0, "#fff4d2");
    rankGrad.addColorStop(0.5, "#e5bc70");
    rankGrad.addColorStop(1, "#c48d3f");
    ctx.font = 'bold 124px "Songti SC", "STSong", "SimSun", serif';
    ctx.fillStyle = rankGrad;
    ctx.shadowColor = "rgba(0,0,0,0.9)";
    ctx.shadowBlur = 24;
    ctx.fillText(rankBadge, W - 86, rankY + 18);
    ctx.restore();
    ctx.save();
    ctx.textAlign = "left";
    ctx.font = 'bold 42px "Songti SC", "STSong", serif';
    ctx.fillStyle = "#f5ead6";
    ctx.fillText(title.split("\xB7")[0].trim(), 88, 796);
    ctx.font = '24px "Songti SC", "STSong", serif';
    ctx.fillStyle = "#cfa76a";
    ctx.fillText(title.includes("\xB7") ? title.split("\xB7").slice(1).join("\xB7").trim() : "\u5317\u9547\u629A\u53F8\u5B9E\u5F55", 88, 838);
    ctx.restore();
    const stripY = 894;
    const stripH = 196;
    const pedGrad = ctx.createLinearGradient(72, stripY, W - 72, stripY + stripH);
    pedGrad.addColorStop(0, "rgba(64, 24, 16, 0.72)");
    pedGrad.addColorStop(0.5, "rgba(92, 32, 20, 0.84)");
    pedGrad.addColorStop(1, "rgba(54, 20, 14, 0.72)");
    ctx.fillStyle = pedGrad;
    ctx.fillRect(72, stripY, W - 144, stripH);
    const lineG = ctx.createLinearGradient(72, 0, W - 72, 0);
    lineG.addColorStop(0, "rgba(248, 216, 150, 0.15)");
    lineG.addColorStop(0.5, "#ffe8a8");
    lineG.addColorStop(1, "rgba(248, 216, 150, 0.15)");
    ctx.fillStyle = lineG;
    ctx.fillRect(72, stripY, W - 144, 3);
    ctx.fillRect(72, stripY + stripH - 3, W - 144, 3);
    const shownStats = stats.slice(0, 4);
    const colW = (W - 144) / Math.max(1, shownStats.length);
    const statPalettes = ["#ffe8a3", "#a6f4d8", "#ff9685", "#ffd27d"];
    shownStats.forEach((st, idx) => {
      const cx = 72 + colW * idx + colW / 2;
      if (idx > 0) {
        ctx.strokeStyle = "rgba(248, 216, 150, 0.24)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(72 + colW * idx, stripY + 32);
        ctx.lineTo(72 + colW * idx, stripY + stripH - 32);
        ctx.stroke();
      }
      const numGlow = ctx.createRadialGradient(cx, stripY + 86, 6, cx, stripY + 86, 86);
      numGlow.addColorStop(0, idx === 2 ? "rgba(255, 110, 90, 0.28)" : "rgba(255, 224, 140, 0.26)");
      numGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = numGlow;
      ctx.beginPath();
      ctx.arc(cx, stripY + 86, 86, 0, Math.PI * 2);
      ctx.fill();
      const rawVal = String(st.value);
      const m = rawVal.match(/^(.*?)(\d+(?:\.\d+)?)(.*)$/);
      ctx.textAlign = "center";
      if (m) {
        const [, pre, num, suf] = m;
        const accent = st.accent || statPalettes[idx % statPalettes.length];
        ctx.font = 'bold 74px "Songti SC", "STSong", "SimSun", serif';
        const numW = ctx.measureText(num).width;
        ctx.font = 'bold 26px "Songti SC", "STSong", serif';
        const preW = pre ? ctx.measureText(pre).width + 4 : 0;
        const sufW = suf ? ctx.measureText(suf).width + 4 : 0;
        const totalW = preW + numW + sufW;
        let cursor = cx - totalW / 2;
        if (pre) {
          ctx.textAlign = "left";
          ctx.fillStyle = "rgba(244, 224, 188, 0.82)";
          ctx.fillText(pre, cursor, stripY + 102);
          cursor += preW;
        }
        ctx.save();
        ctx.textAlign = "left";
        ctx.font = 'bold 74px "Songti SC", "STSong", "SimSun", serif';
        ctx.fillStyle = accent;
        ctx.shadowColor = "rgba(0, 0, 0, 0.85)";
        ctx.shadowBlur = 16;
        ctx.fillText(num, cursor, stripY + 106);
        ctx.restore();
        cursor += numW + 4;
        if (suf) {
          ctx.textAlign = "left";
          ctx.font = 'bold 26px "Songti SC", "STSong", serif';
          ctx.fillStyle = "rgba(244, 224, 188, 0.85)";
          ctx.fillText(suf, cursor, stripY + 102);
        }
      } else {
        ctx.save();
        ctx.font = 'bold 48px "Songti SC", "STSong", "SimSun", serif';
        ctx.fillStyle = st.accent || statPalettes[idx % statPalettes.length];
        ctx.shadowColor = "rgba(0, 0, 0, 0.8)";
        ctx.shadowBlur = 14;
        ctx.fillText(rawVal, cx, stripY + 100);
        ctx.restore();
      }
      ctx.textAlign = "center";
      ctx.font = 'bold 22px "Songti SC", "STSong", serif';
      ctx.fillStyle = "#e8cfa0";
      ctx.fillText(st.label, cx, stripY + 154);
    });
    const cleanTags = dedupeTags(tags).slice(0, 6);
    if (cleanTags.length > 0) {
      ctx.textAlign = "center";
      ctx.font = '18px "Songti SC", "STSong", serif';
      ctx.fillStyle = "rgba(207, 167, 106, 0.68)";
      ctx.fillText(mode === "endless" ? "\u6240 \u4FEE \u6B66 \u5B66" : "\u5FA1 \u8D50 \u52CB \u7AE0", W / 2, 1142);
      ctx.font = 'bold 25px "Songti SC", "STSong", serif';
      ctx.fillStyle = "#ead9bc";
      const line1 = cleanTags.slice(0, 3).join("   \xB7   ");
      const line2 = cleanTags.slice(3, 6).join("   \xB7   ");
      ctx.fillText(line1, W / 2, 1188);
      if (line2) {
        ctx.fillText(line2, W / 2, 1228);
      }
    }
    const footY = 1318;
    ctx.strokeStyle = "rgba(218, 184, 122, 0.22)";
    ctx.beginPath();
    ctx.moveTo(88, footY - 36);
    ctx.lineTo(W - 88, footY - 36);
    ctx.stroke();
    ctx.textAlign = "left";
    ctx.font = 'italic 26px "Songti SC", "STSong", serif';
    ctx.fillStyle = "#e5d4b7";
    ctx.fillText(`\u300C${quote}\u300D`, 88, footY + 12);
    const dateStr = (/* @__PURE__ */ new Date()).toLocaleDateString("zh-CN");
    ctx.textAlign = "right";
    ctx.font = '18px "Microsoft YaHei", sans-serif';
    ctx.fillStyle = "rgba(207, 167, 106, 0.62)";
    ctx.fillText(`\u9526\u8863\u542C\u8F9E \xB7 ${dateStr}`, W - 146, footY + 10);
    drawSmallSeal(ctx, W - 108, footY + 4, 34, "\u5317\u9547", "\u629A\u53F8");
    return canvas.toDataURL("image/png");
  }
  async function openSharePosterPreview(options = {}) {
    const dataUrl = await renderSharePosterDataUrl(options);
    const filename = options.filename || "jinyi-share-poster.png";
    let modal = document.getElementById("sharePosterPreviewModal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "sharePosterPreviewModal";
      modal.style.cssText = "position:fixed;inset:0;z-index:320;background:rgba(10,5,4,0.88);backdrop-filter:blur(8px);display:flex;align-items:center;justify-content:center;padding:20px;";
      modal.innerHTML = `
      <div style="background:linear-gradient(180deg,#24120e,#120907);border:1.5px solid rgba(235,194,118,0.65);border-radius:14px;padding:18px 22px;max-width:450px;width:100%;text-align:center;box-shadow:0 28px 72px rgba(0,0,0,0.88);">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <span style="font-family:var(--font-serif);font-size:16px;color:#f4e4c4;font-weight:700;letter-spacing:3px;">\u9526\u8863\u6218\u62A5\u6D77\u62A5\u9884\u89C8</span>
          <button id="btnSharePreviewCloseX" style="background:none;border:none;color:#cbb79f;font-size:24px;cursor:pointer;line-height:1;">\xD7</button>
        </div>
        <div style="border-radius:8px;overflow:hidden;border:1px solid rgba(218,184,122,0.35);box-shadow:0 16px 40px rgba(0,0,0,0.75);margin-bottom:14px;background:#0e0a09;">
          <img id="sharePreviewImg" src="" alt="\u5206\u4EAB\u6D77\u62A5\u9884\u89C8" style="width:100%;max-height:66vh;object-fit:contain;display:block;" />
        </div>
        <div style="display:flex;justify-content:center;gap:12px;">
          <button id="btnSharePreviewSave" class="btn btn-crimson btn-lg">\u{1F4BE} \u4FDD\u5B58\u9AD8\u6E05\u6D77\u62A5\u5230\u672C\u5730</button>
          <button id="btnSharePreviewClose" class="btn btn-ghost">\u5173\u95ED</button>
        </div>
      </div>
    `;
      document.body.appendChild(modal);
    }
    const img = modal.querySelector("#sharePreviewImg");
    img.src = dataUrl;
    modal.style.display = "flex";
    const close = () => {
      modal.style.display = "none";
    };
    modal.querySelector("#btnSharePreviewCloseX").onclick = close;
    modal.querySelector("#btnSharePreviewClose").onclick = close;
    modal.onclick = (e) => {
      if (e.target === modal) close();
    };
    modal.querySelector("#btnSharePreviewSave").onclick = () => {
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
    };
    return dataUrl;
  }
  var generateAndDownloadSharePoster;
  var init_sharePoster = __esm({
    "D:/SmallLightning-Portfolio/preview/jinyi-src/sharePoster.js"() {
      generateAndDownloadSharePoster = openSharePosterPreview;
    }
  });

  // D:/SmallLightning-Portfolio/preview/jinyi-src/endless.js
  var endless_exports = {};
  __export(endless_exports, {
    startEndlessMinigame: () => startEndlessMinigame
  });
  function legalPos(x, y, r) {
    if (x < FLOOR.left + r || x > FLOOR.right - r || y < FLOOR.top + r || y > FLOOR.bottom - r) return false;
    return PILLARS.every((p) => Math.hypot(p.x - x, p.y - y) >= p.r + r);
  }
  function moveWithSlide(actor, dx, dy) {
    if (legalPos(actor.x + dx, actor.y, actor.r)) actor.x += dx;
    if (legalPos(actor.x, actor.y + dy, actor.r)) actor.y += dy;
  }
  function startEndlessMinigame(container, { sound: sound2, onBackMenu } = {}) {
    const bestStored = Number(localStorage.getItem(BEST_WAVE_KEY) || 1);
    container.innerHTML = `
    <div class="endless-wrap" style="position:relative;width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;background:#140c09;overflow:hidden;user-select:none;">
      <div class="endless-hud" style="position:absolute;top:10px;left:16px;right:16px;z-index:8;display:flex;align-items:center;justify-content:space-between;gap:12px;pointer-events:none;">
        <div style="display:flex;align-items:center;gap:10px;background:rgba(28,16,12,0.88);border:1px solid rgba(235,194,118,0.45);border-radius:8px;padding:6px 14px;">
          <span id="endWaveText" style="font-family:var(--font-serif);font-size:16px;font-weight:700;color:#f8d896;">\u7B2C 1 \u6CE2</span>
          <span style="color:rgba(255,255,255,0.28)">|</span>
          <span id="endRemainText" style="font-size:12.5px;color:#e8d8c2;">\u4F59\u654C 0</span>
          <span style="color:rgba(255,255,255,0.28)">|</span>
          <span id="endKillText" style="font-size:12.5px;color:#ffb4a8;">\u65A9\u83B7 0</span>
          <span style="color:rgba(255,255,255,0.28)">|</span>
          <span id="endBestText" style="font-size:12px;color:#8ee5c2;">\u6700\u9AD8 \u7B2C ${bestStored} \u6CE2</span>
        </div>
        <div style="display:flex;align-items:center;gap:10px;">
          <div id="endComboBadge" style="display:none;font-family:var(--font-serif);font-size:18px;font-weight:700;color:#ffe28a;text-shadow:0 0 12px rgba(224,69,56,0.85);background:rgba(150,28,22,0.8);border:1px solid #f8d896;border-radius:99px;padding:3px 14px;">0 \u8FDE\u65A9</div>
          <div id="endHpBar" style="background:rgba(28,16,12,0.88);border:1px solid rgba(224,69,56,0.55);border-radius:8px;padding:6px 12px;font-size:15px;letter-spacing:2px;">\u2764\uFE0F\u2764\uFE0F\u2764\uFE0F\u2764\uFE0F\u2764\uFE0F</div>
        </div>
      </div>

      <canvas id="endlessCanvas" width="${WIDTH}" height="${HEIGHT}" style="width:100%;height:100%;max-width:1060px;max-height:590px;object-fit:contain;border-radius:8px;cursor:crosshair;"></canvas>

      <div id="endSkillBar" style="position:absolute;bottom:10px;left:50%;transform:translateX(-50%);z-index:8;display:flex;align-items:center;gap:7px;background:rgba(24,13,10,0.92);border:1px solid rgba(235,194,118,0.45);border-radius:10px;padding:6px 12px;pointer-events:none;">
        <div class="esk" data-k="slash" style="padding:4px 9px;border-radius:6px;background:rgba(223,169,88,0.16);border:1px solid rgba(223,169,88,0.45);font-size:12px;color:#f8d896;"><strong>\u5DE6\u952E/J</strong> \u62D4\u5200</div>
        <div class="esk" data-k="parry" style="padding:4px 9px;border-radius:6px;background:rgba(85,180,155,0.2);border:1px solid rgba(110,224,196,0.65);font-size:12px;color:#9ef2de;"><strong>\u53F3\u952E/K</strong> \u5F39\u53CD <span class="ecd"></span></div>
        <div class="esk" data-k="dash" style="padding:4px 9px;border-radius:6px;background:rgba(255,255,255,0.06);border:1px solid rgba(223,169,88,0.35);font-size:12px;color:#eee;"><strong>Space</strong> \u75BE\u6B65 <span class="ecd"></span></div>
        <div class="esk" data-k="chain" style="padding:4px 9px;border-radius:6px;background:rgba(255,255,255,0.06);border:1px solid rgba(110,198,188,0.45);font-size:12px;color:#9de8df;"><strong>Q</strong> \u98DE\u9501 <span class="ecd"></span></div>
        <div class="esk" data-k="shock" style="padding:4px 9px;border-radius:6px;background:rgba(255,255,255,0.06);border:1px solid rgba(242,188,92,0.45);font-size:12px;color:#ffd88a;"><strong>E</strong> \u9707\u8361 <span class="ecd"></span></div>
        <div class="esk" data-k="ult" style="padding:4px 11px;border-radius:6px;background:linear-gradient(135deg,rgba(184,45,35,0.62),rgba(110,22,16,0.85));border:1px solid #f8d896;font-size:12px;color:#fff0d4;"><strong>R</strong> \u98DE\u9C7C\u7EDD\u65A9 <span class="ecd"></span></div>
      </div>

      <div id="endUpgradeOverlay" class="hidden" style="position:absolute;inset:0;z-index:20;background:rgba(12,7,5,0.86);backdrop-filter:blur(6px);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:20px;">
        <div style="font-family:var(--font-serif);font-size:13px;letter-spacing:5px;color:#dfa958;margin-bottom:6px;">\u6CE2 \u6B21 \u544A \u6377 \xB7 \u9526 \u8863 \u8FDB \u9636</div>
        <h3 id="endUpgradeTitle" style="font-family:var(--font-serif);font-size:26px;color:#f8d896;margin-bottom:18px;">\u7B2C 1 \u6CE2\u6E05\u527F\u5B8C\u6BD5\uFF01\u8BF7\u9009\u62E9\u4E00\u9879\u6B66\u5B66\u5F3A\u5316\uFF08\u6309 1 / 2 / 3\uFF09</h3>
        <div id="endUpgradeCards" style="display:grid;grid-template-columns:repeat(3,minmax(190px,240px));gap:14px;"></div>
      </div>

      <div id="endGameOverOverlay" class="hidden" style="position:absolute;inset:0;z-index:22;background:rgba(14,7,6,0.9);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:20px;">
        <div style="max-width:460px;width:100%;background:linear-gradient(180deg,#281510,#150b09);border:2px solid #f8d896;border-top:5px solid #e04538;border-radius:12px;padding:24px;text-align:center;box-shadow:0 24px 60px rgba(0,0,0,0.85);">
          <div style="font-family:var(--font-serif);font-size:12px;letter-spacing:5px;color:#dfa958;margin-bottom:6px;">\u65E0 \u5C3D \u6218 \u62A5 \xB7 \u9526 \u8863 \u65E0 \u53CC</div>
          <h3 style="font-family:var(--font-serif);font-size:28px;color:#f8d896;margin-bottom:14px;">\u529B \u6218 \u7EC8 \u5C40</h3>
          <div id="endSummaryStats" style="font-family:var(--font-serif);font-size:15px;line-height:1.9;color:#f0e4d0;margin-bottom:20px;"></div>
          <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;">
            <button id="btnEndRetry" class="btn btn-crimson">\u2694\uFE0F \u518D\u6218\u65E0\u5C3D</button>
            <button id="btnEndShare" class="btn btn-gold">\u{1F5BC}\uFE0F \u4FDD\u5B58\u534E\u4E3D\u5206\u4EAB\u56FE</button>
            <button id="btnEndMenu" class="btn btn-ghost">\u{1F3EE} \u8FD4\u56DE\u4E3B\u754C\u9762</button>
          </div>
        </div>
      </div>
    </div>
  `;
    const canvas = container.querySelector("#endlessCanvas");
    const ctx = canvas.getContext("2d");
    const elWave = container.querySelector("#endWaveText");
    const elRemain = container.querySelector("#endRemainText");
    const elKill = container.querySelector("#endKillText");
    const elBest = container.querySelector("#endBestText");
    const elCombo = container.querySelector("#endComboBadge");
    const elHp = container.querySelector("#endHpBar");
    const elUpOverlay = container.querySelector("#endUpgradeOverlay");
    const elUpTitle = container.querySelector("#endUpgradeTitle");
    const elUpCards = container.querySelector("#endUpgradeCards");
    const elOver = container.querySelector("#endGameOverOverlay");
    const elOverStats = container.querySelector("#endSummaryStats");
    const skillNodes = {};
    container.querySelectorAll(".esk").forEach((n) => {
      skillNodes[n.dataset.k] = n;
    });
    const sfx = (fn) => {
      try {
        sound2?.[fn]?.();
      } catch {
      }
    };
    let destroyed = false;
    let rafId = null;
    let lastTs = performance.now();
    let currentChoices = [];
    const keys = /* @__PURE__ */ new Set();
    const state2 = createFreshState(bestStored);
    function createFreshState(bestWave) {
      return {
        mode: "playing",
        // 'playing' | 'upgrade' | 'gameover'
        wave: 1,
        bestWave,
        kills: 0,
        combo: 0,
        maxCombo: 0,
        shatterCount: 0,
        chosenUpgrades: [],
        comboTimer: 0,
        shatters: [],
        hitstop: 0,
        shake: 0,
        flash: 0,
        damageFlash: 0,
        lowHpPhase: 0,
        banner: { text: "\u7B2C 1 \u6CE2 \xB7 \u6697\u536B\u6765\u88AD\uFF01", life: 1.8 },
        player: {
          x: 430,
          y: 310,
          r: 15,
          facing: -Math.PI / 2,
          hp: 5,
          maxHp: 5,
          invuln: 0,
          dashTime: 0,
          dashAngle: 0,
          parryTime: 0,
          parrySuccessFlash: 0,
          cdDash: 0,
          cdSlash: 0,
          cdParry: 0,
          cdChain: 0,
          cdShock: 0,
          cdUlt: 0
        },
        upg: {
          slashDmg: 2,
          slashReach: 88,
          slashSpread: 1.35,
          parryWindow: 0.4,
          parryDmg: 3,
          parryRefund: 0.6,
          waveCount: 0,
          chainExtra: 0,
          chainCdMult: 1,
          shockRadius: 145,
          shockDmg: 3,
          shockCdMult: 1,
          ultDmg: 6,
          ultRadius: 280,
          ultCdMult: 1,
          speedMult: 1,
          dashCdMult: 1,
          fireTrail: 0,
          killRefund: 0.35
        },
        enemies: [],
        projectiles: [],
        // enemy projectiles
        playerWaves: [],
        // player blade waves
        chains: [],
        fireZones: [],
        rings: [],
        slashes: [],
        sparks: [],
        floats: [],
        pendingSpawns: [],
        spawnTimer: 0
      };
    }
    function addSpark(x, y, color, count = 10, speed = 150) {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * TAU;
        const sp = 40 + Math.random() * speed;
        state2.sparks.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.25 + Math.random() * 0.22, color, size: 2 + Math.random() * 2.5 });
      }
      if (state2.sparks.length > 260) state2.sparks.splice(0, state2.sparks.length - 260);
    }
    function addFloat(x, y, text, color = "#ffe28a") {
      state2.floats.push({ x, y, text, color, life: 0.72 });
    }
    function spawnWave(waveNum) {
      state2.wave = waveNum;
      if (waveNum > state2.bestWave) {
        state2.bestWave = waveNum;
        localStorage.setItem(BEST_WAVE_KEY, String(waveNum));
      }
      state2.pendingSpawns = [];
      const baseCount = 6 + Math.floor(waveNum * 3.2);
      const pool2 = waveNum === 1 ? ["sentinel", "raider", "marksman"] : waveNum === 2 ? ["sentinel", "raider", "marksman", "shade"] : ["sentinel", "raider", "marksman", "shade", "acolyte"];
      for (let i = 0; i < baseCount; i++) {
        const type2 = pool2[Math.floor(Math.random() * pool2.length)];
        state2.pendingSpawns.push({ type: type2, delay: i < 5 ? 0 : 0.35 });
      }
      let title = `\u7B2C ${waveNum} \u6CE2 \xB7 \u7FA4\u654C\u56F4\u653B\uFF01`;
      if (waveNum % 3 === 0) {
        const bosses = ["boss_lu", "boss_wei", "boss_taoist"];
        const bType = bosses[(Math.floor(waveNum / 3) - 1) % bosses.length];
        state2.pendingSpawns.unshift({ type: bType, delay: 0 });
        title = `\u7B2C ${waveNum} \u6CE2 \xB7 \u9996\u9886\u300C${ENEMY_TEMPLATES[bType].label}\u300D\u73B0\u8EAB\uFF01`;
      }
      state2.banner = { text: title, life: 2.1 };
      state2.spawnTimer = 0.05;
      updateHud();
    }
    function createEnemy(typeKey) {
      const tpl = ENEMY_TEMPLATES[typeKey];
      const hpScale = 1 + (state2.wave - 1) * 0.14;
      const speedScale = 1 + Math.min(0.45, (state2.wave - 1) * 0.035);
      const edge = Math.floor(Math.random() * 4);
      let x = 430;
      let y = 140;
      if (edge === 0) {
        x = 130 + Math.random() * 600;
        y = FLOOR.top + 22;
      } else if (edge === 1) {
        x = 130 + Math.random() * 600;
        y = FLOOR.bottom - 22;
      } else if (edge === 2) {
        x = FLOOR.left + 22;
        y = 150 + Math.random() * 250;
      } else {
        x = FLOOR.right - 22;
        y = 150 + Math.random() * 250;
      }
      const maxHp = Math.max(1, Math.round(tpl.hp * hpScale));
      return {
        ...tpl,
        x,
        y,
        hp: maxHp,
        maxHp,
        speed: tpl.speed * speedScale,
        facing: 0,
        stun: 0,
        hurt: 0,
        kx: 0,
        ky: 0,
        // 刚入场立刻具备极强攻击欲望，不再发呆
        fireCd: 0.22 + Math.random() * 0.32,
        meleeCd: 0.14,
        meleeWind: 0,
        ward: Boolean(tpl.shield),
        wardTimer: 0
      };
    }
    function nearestEnemyAngle() {
      let best = null;
      let bestD = Infinity;
      for (const e of state2.enemies) {
        if (e.hp <= 0) continue;
        const d = dist(state2.player, e);
        if (d < bestD) {
          bestD = d;
          best = e;
        }
      }
      return best ? angleTo(state2.player, best) : state2.player.facing;
    }
    function damageEnemy(e, dmg, knockAngle, knockForce = 220, stunTime = 0.22) {
      if (e.hp <= 0) return;
      if (e.ward && dmg < 4) {
        e.ward = false;
        e.wardTimer = 6.5;
        addFloat(e.x, e.y - 22, "\u7834\u76FE!", "#82f0d6");
        addSpark(e.x, e.y, "#82f0d6", 14, 170);
        sfx("playGavel");
        return;
      }
      e.hp -= dmg;
      e.hurt = 0.16;
      e.stun = Math.max(e.stun, stunTime);
      e.kx = Math.cos(knockAngle) * knockForce;
      e.ky = Math.sin(knockAngle) * knockForce;
      state2.combo += 1;
      state2.maxCombo = Math.max(state2.maxCombo, state2.combo);
      state2.comboTimer = 3.2;
      e.comboTag = { count: state2.combo, life: 0.95 };
      if (state2.combo >= COMBO_SHATTER) {
        state2.combo = 0;
        state2.shatterCount += 1;
        state2.hitstop = 0.065;
        state2.shake = Math.max(state2.shake, 11);
        state2.rings.push({ x: e.x, y: e.y, maxR: 128, life: 0.42, max: 0.42, color: "#ffe28a" });
        state2.rings.push({ x: e.x, y: e.y, maxR: 88, life: 0.34, max: 0.34, color: "#ff5d52" });
        addSpark(e.x, e.y - 16, "#ffe28a", 26, 260);
        addSpark(e.x, e.y - 16, "#ff5d52", 14, 220);
        state2.shatters.push(
          { x: e.x - 10, y: e.y - 26, vx: -135, vy: -95, rot: -0.05, vrot: -2.8, text: "\u62FE\u8FDE", life: 0.78, max: 0.78 },
          { x: e.x + 12, y: e.y - 26, vx: 135, vy: -88, rot: 0.05, vrot: 2.8, text: "\u65A9\u7834!", life: 0.78, max: 0.78 }
        );
        const p = state2.player;
        p.cdDash = Math.max(0, p.cdDash - 1.5);
        p.cdChain = Math.max(0, p.cdChain - 1.5);
        p.cdShock = Math.max(0, p.cdShock - 1.5);
        p.cdUlt = Math.max(0, p.cdUlt - 1.5);
        addFloat(p.x, p.y - 30, "\u26A1 \u7834\u65A9\u56DE\u6C14 -1.5s!", "#ffe28a");
        sfx("playDiscover");
      }
      addFloat(e.x, e.y - 20, `-${dmg}`, dmg >= 4 ? "#ff6f61" : "#ffe28a");
      addSpark(e.x, e.y, e.boss ? "#ff6f61" : "#f8d896", e.boss ? 14 : 8, 165);
      if (e.hp <= 0) {
        state2.kills += 1;
        const p = state2.player;
        const ref = state2.upg.killRefund;
        p.cdDash = Math.max(0, p.cdDash - ref);
        p.cdChain = Math.max(0, p.cdChain - ref);
        p.cdShock = Math.max(0, p.cdShock - ref);
        p.cdUlt = Math.max(0, p.cdUlt - ref * 0.7);
        addSpark(e.x, e.y, "#e04538", 18, 210);
        state2.shake = Math.max(state2.shake, e.boss ? 9 : 4);
        sfx(e.boss ? "playDiscover" : "playGavel");
      } else {
        sfx("playClick");
      }
    }
    function triggerPerfectParry(sourceEnemy = null) {
      const p = state2.player;
      p.parrySuccessFlash = 0.28;
      p.cdParry = 0.16;
      const ref = state2.upg.parryRefund;
      p.cdDash = Math.max(0, p.cdDash - ref);
      p.cdChain = Math.max(0, p.cdChain - ref);
      p.cdShock = Math.max(0, p.cdShock - ref);
      p.cdUlt = Math.max(0, p.cdUlt - ref);
      state2.hitstop = 0.06;
      state2.shake = Math.max(state2.shake, 7);
      state2.rings.push({ x: p.x, y: p.y, maxR: 78, life: 0.28, max: 0.28, color: "#9ef2de" });
      addSpark(p.x, p.y, "#9ef2de", 18, 210);
      addFloat(p.x, p.y - 28, "\u{1F6E1}\uFE0F \u5B8C\u7F8E\u5F39\u53CD\uFF01", "#9ef2de");
      sfx("playDefend");
      for (const e of state2.enemies) {
        if (e.hp <= 0) continue;
        if (e === sourceEnemy || dist(p, e) <= 95 + e.r) {
          if (e.ward) {
            e.ward = false;
            e.wardTimer = 7;
            addFloat(e.x, e.y - 26, "\u5F39\u788E\u91D1\u76FE!", "#82f0d6");
          }
          damageEnemy(e, state2.upg.parryDmg, angleTo(p, e), 340, 1.45);
        }
      }
    }
    function hurtPlayer(amount = 1, sourceEnemy = null) {
      const p = state2.player;
      if (p.parryTime > 0) {
        triggerPerfectParry(sourceEnemy);
        return;
      }
      if (p.invuln > 0 || p.dashTime > 0) return;
      p.hp = Math.max(0, p.hp - amount);
      p.invuln = 0.95;
      state2.shake = 10;
      state2.damageFlash = 0.32;
      state2.combo = 0;
      addFloat(p.x, p.y - 24, `-${amount} \u6C14\u8840`, "#ff5d52");
      addSpark(p.x, p.y, "#ff5d52", 16, 180);
      sfx("playShaken");
      updateHud();
      if (p.hp <= 0) {
        state2.mode = "gameover";
        showGameOver();
      }
    }
    function castParry() {
      const p = state2.player;
      if (p.cdParry > 0 || state2.mode !== "playing") return;
      p.parryTime = state2.upg.parryWindow;
      p.cdParry = 1.35;
      p.facing = nearestEnemyAngle();
      sfx("playDefend");
      addSpark(p.x, p.y, "#9ef2de", 8, 90);
    }
    function castSlash() {
      const p = state2.player;
      if (p.cdSlash > 0 || state2.mode !== "playing") return;
      const angle = nearestEnemyAngle();
      p.facing = angle;
      p.cdSlash = 0.28;
      state2.slashes.push({ x: p.x, y: p.y, angle, reach: state2.upg.slashReach, spread: state2.upg.slashSpread, life: 0.18, max: 0.18 });
      sfx("playClick");
      for (const e of state2.enemies) {
        if (e.hp <= 0) continue;
        if (dist(p, e) <= state2.upg.slashReach + e.r) {
          const diff = Math.abs(wrapAngle(angleTo(p, e) - angle));
          if (diff <= state2.upg.slashSpread * 0.65) {
            damageEnemy(e, state2.upg.slashDmg, angleTo(p, e), 240, 0.24);
          }
        }
      }
      for (const proj of state2.projectiles) {
        if (dist(p, proj) <= state2.upg.slashReach + 12) {
          proj.dead = true;
          addSpark(proj.x, proj.y, "#f8d896", 6, 120);
          addFloat(proj.x, proj.y - 10, "\u683C\u6321!", "#8ee5c2");
        }
      }
      if (state2.upg.waveCount > 0) {
        const n = state2.upg.waveCount;
        for (let i = 0; i < n; i++) {
          const offset = (i - (n - 1) / 2) * 0.22;
          const a = angle + offset;
          state2.playerWaves.push({
            x: p.x + Math.cos(a) * 18,
            y: p.y + Math.sin(a) * 18,
            vx: Math.cos(a) * 440,
            vy: Math.sin(a) * 440,
            angle: a,
            dmg: Math.max(1, state2.upg.slashDmg - 1),
            life: 0.72,
            hit: /* @__PURE__ */ new Set()
          });
        }
      }
    }
    function castDash() {
      const p = state2.player;
      if (p.cdDash > 0 || state2.mode !== "playing") return;
      p.dashTime = 0.16;
      p.dashAngle = p.facing;
      p.cdDash = 0.85 * state2.upg.dashCdMult;
      sfx("playSwitch");
      addSpark(p.x, p.y, "#f8d896", 10, 120);
    }
    function castChain() {
      const p = state2.player;
      if (p.cdChain > 0 || state2.mode !== "playing") return;
      const baseAngle = nearestEnemyAngle();
      p.facing = baseAngle;
      p.cdChain = 4 * state2.upg.chainCdMult;
      const total = 1 + state2.upg.chainExtra;
      for (let i = 0; i < total; i++) {
        const offset = (i - (total - 1) / 2) * 0.24;
        const a = baseAngle + offset;
        state2.chains.push({
          ox: p.x,
          oy: p.y,
          x: p.x,
          y: p.y,
          vx: Math.cos(a) * 620,
          vy: Math.sin(a) * 620,
          life: 0.46,
          hit: /* @__PURE__ */ new Set()
        });
      }
      sfx("playSwitch");
    }
    function castShock2() {
      const p = state2.player;
      if (p.cdShock > 0 || state2.mode !== "playing") return;
      p.cdShock = 5.8 * state2.upg.shockCdMult;
      const r = state2.upg.shockRadius;
      state2.rings.push({ x: p.x, y: p.y, maxR: r, life: 0.36, max: 0.36, color: "#f8d896" });
      state2.shake = 8;
      sfx("playGavel");
      for (const proj of state2.projectiles) {
        if (dist(p, proj) <= r) {
          proj.dead = true;
          addSpark(proj.x, proj.y, "#f8d896", 5, 110);
        }
      }
      for (const e of state2.enemies) {
        if (e.hp <= 0) continue;
        if (dist(p, e) <= r + e.r) {
          if (e.ward) {
            e.ward = false;
            e.wardTimer = 7;
            addFloat(e.x, e.y - 24, "\u9707\u788E\u91D1\u76FE!", "#82f0d6");
          }
          damageEnemy(e, state2.upg.shockDmg, angleTo(p, e), 360, 0.75);
        }
      }
    }
    function castUlt() {
      const p = state2.player;
      if (p.cdUlt > 0 || state2.mode !== "playing") return;
      p.cdUlt = 11 * state2.upg.ultCdMult;
      const r = state2.upg.ultRadius;
      state2.rings.push({ x: p.x, y: p.y, maxR: r, life: 0.55, max: 0.55, color: "#ff5d52" });
      state2.rings.push({ x: p.x, y: p.y, maxR: r * 0.72, life: 0.45, max: 0.45, color: "#ffe28a" });
      state2.flash = 0.35;
      state2.hitstop = 0.08;
      state2.shake = 14;
      state2.banner = { text: "\u2694\uFE0F \u98DE\u9C7C\u7EDD\u65A9 \xB7 \u4E07\u5203\u9F50\u53D1\uFF01", life: 1.1 };
      sfx("playVerdict");
      for (const proj of state2.projectiles) {
        proj.dead = true;
        addSpark(proj.x, proj.y, "#ffe28a", 5, 140);
      }
      for (const e of state2.enemies) {
        if (e.hp <= 0) continue;
        if (dist(p, e) <= r + e.r) {
          e.ward = false;
          damageEnemy(e, state2.upg.ultDmg, angleTo(p, e), 400, 1);
          state2.slashes.push({ x: e.x, y: e.y, angle: Math.random() * TAU, reach: 54, spread: 2.2, life: 0.24, max: 0.24 });
        }
      }
    }
    function showUpgradePicker() {
      state2.mode = "upgrade";
      sfx("playDiscover");
      const shuffled = [...UPGRADE_POOL].sort(() => Math.random() - 0.5);
      currentChoices = shuffled.slice(0, 3);
      elUpTitle.textContent = `\u7B2C ${state2.wave} \u6CE2\u6E05\u527F\u5B8C\u6BD5\uFF01\u62E9\u4E00\u9526\u8863\u7EDD\u5B66\u8FCE\u6218\u7B2C ${state2.wave + 1} \u6CE2`;
      elUpCards.innerHTML = currentChoices.map((u, idx) => `
      <button class="end-up-card" data-idx="${idx}" style="background:linear-gradient(180deg,rgba(54,30,20,0.96),rgba(28,15,11,0.98));border:1.5px solid #dfa958;border-radius:10px;padding:18px 16px;text-align:left;cursor:pointer;color:#f6ead6;transition:transform 0.18s,border-color 0.18s,box-shadow 0.18s;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <span style="font-size:28px;">${u.icon}</span>
          <span style="font-size:11px;padding:2px 8px;border-radius:99px;background:rgba(224,69,56,0.28);border:1px solid rgba(224,69,56,0.6);color:#ffccc6;">\u6309 ${idx + 1} \xB7 ${u.tag}</span>
        </div>
        <div style="font-family:var(--font-serif);font-size:18px;font-weight:700;color:#f8d896;margin-bottom:6px;">${u.name}</div>
        <div style="font-size:12.5px;line-height:1.55;color:#dfd0bc;">${u.desc}</div>
      </button>
    `).join("");
      elUpCards.querySelectorAll(".end-up-card").forEach((btn) => {
        btn.addEventListener("pointerenter", () => {
          btn.style.transform = "translateY(-4px)";
          btn.style.borderColor = "#fff0c4";
          btn.style.boxShadow = "0 12px 28px rgba(248,216,150,0.28)";
        });
        btn.addEventListener("pointerleave", () => {
          btn.style.transform = "";
          btn.style.borderColor = "#dfa958";
          btn.style.boxShadow = "";
        });
        btn.addEventListener("click", () => pickUpgrade(Number(btn.dataset.idx)));
      });
      elUpOverlay.classList.remove("hidden");
    }
    function pickUpgrade(idx) {
      if (state2.mode !== "upgrade") return;
      const u = currentChoices[idx];
      if (!u) return;
      u.apply(state2.upg, state2.player);
      state2.chosenUpgrades.push(`${u.icon} ${u.name}`);
      sfx("playGavel");
      elUpOverlay.classList.add("hidden");
      state2.mode = "playing";
      spawnWave(state2.wave + 1);
    }
    function showGameOver() {
      elOverStats.innerHTML = `
      <div>\u575A\u5B88\u6CE2\u6B21\uFF1A<strong style="color:#f8d896;">\u7B2C ${state2.wave} \u6CE2</strong>\uFF08\u5386\u53F2\u6700\u9AD8\uFF1A\u7B2C ${state2.bestWave} \u6CE2\uFF09</div>
      <div>\u7D2F\u8BA1\u65A9\u83B7\uFF1A<strong style="color:#ff8b80;">${state2.kills} \u540D\u9006\u8D3C</strong></div>
      <div>\u7834\u65A9\u88C2\u5B57\uFF1A<strong style="color:#ffe28a;">${state2.shatterCount} \u6B21</strong>\uFF08\u89E6\u53D1\u5168\u6280\u56DE\u6C14\uFF09</div>
    `;
      elOver.classList.remove("hidden");
    }
    function renderHearts(hp, maxHp) {
      const full = Math.floor(hp);
      const half = hp - full >= 0.45 ? 1 : 0;
      const empty = Math.max(0, Math.floor(maxHp) - full - half);
      return `${"\u2764\uFE0F".repeat(full)}${half ? "\u{1F9E1}" : ""}${"\u{1F5A4}".repeat(empty)} <span style="font-size:12px;color:#f8d896;letter-spacing:0;">${hp.toFixed(1).replace(/\.0$/, "")}/${maxHp}</span>`;
    }
    function updateHud() {
      const alive = state2.enemies.filter((e) => e.hp > 0).length + state2.pendingSpawns.length;
      elWave.textContent = `\u7B2C ${state2.wave} \u6CE2`;
      elRemain.textContent = `\u4F59\u654C ${alive}`;
      elKill.textContent = `\u65A9\u83B7 ${state2.kills}`;
      elBest.textContent = `\u6700\u9AD8 \u7B2C ${state2.bestWave} \u6CE2`;
      elHp.innerHTML = renderHearts(state2.player.hp, state2.player.maxHp);
      if (state2.combo >= 1) {
        elCombo.style.display = "block";
        elCombo.textContent = `${state2.combo} / ${COMBO_SHATTER} \u8FDE\u65A9`;
      } else {
        elCombo.style.display = "none";
      }
      const cdMap = {
        parry: state2.player.cdParry,
        dash: state2.player.cdDash,
        chain: state2.player.cdChain,
        shock: state2.player.cdShock,
        ult: state2.player.cdUlt
      };
      for (const [k, cd] of Object.entries(cdMap)) {
        const node = skillNodes[k];
        if (!node) continue;
        const span = node.querySelector(".ecd");
        if (span) span.textContent = cd > 0.05 ? `${cd.toFixed(1)}s` : "\u5C31\u7EEA";
        node.style.opacity = cd > 0.05 ? "0.52" : "1";
      }
    }
    function step(dt) {
      if (state2.mode !== "playing") return;
      if (state2.hitstop > 0) {
        state2.hitstop -= dt;
        return;
      }
      state2.shake = Math.max(0, state2.shake - dt * 26);
      state2.flash = Math.max(0, state2.flash - dt);
      state2.damageFlash = Math.max(0, state2.damageFlash - dt);
      state2.lowHpPhase += dt * (state2.player.hp <= 1 ? 7.5 : 4.2);
      if (state2.banner) {
        state2.banner.life -= dt;
        if (state2.banner.life <= 0) state2.banner = null;
      }
      if (state2.comboTimer > 0) {
        state2.comboTimer -= dt;
        if (state2.comboTimer <= 0) state2.combo = 0;
      }
      if (state2.pendingSpawns.length > 0 && state2.enemies.length < MAX_ACTIVE_ENEMIES) {
        state2.spawnTimer -= dt;
        while (state2.pendingSpawns.length > 0 && state2.enemies.length < MAX_ACTIVE_ENEMIES && state2.spawnTimer <= 0) {
          const next = state2.pendingSpawns.shift();
          state2.enemies.push(createEnemy(next.type));
          state2.spawnTimer = state2.pendingSpawns[0]?.delay ?? 0;
        }
      }
      const p = state2.player;
      p.invuln = Math.max(0, p.invuln - dt);
      p.parryTime = Math.max(0, p.parryTime - dt);
      p.parrySuccessFlash = Math.max(0, p.parrySuccessFlash - dt);
      p.cdDash = Math.max(0, p.cdDash - dt);
      p.cdSlash = Math.max(0, p.cdSlash - dt);
      p.cdParry = Math.max(0, p.cdParry - dt);
      p.cdChain = Math.max(0, p.cdChain - dt);
      p.cdShock = Math.max(0, p.cdShock - dt);
      p.cdUlt = Math.max(0, p.cdUlt - dt);
      let mx = 0, my = 0;
      if (keys.has("KeyW") || keys.has("ArrowUp")) my -= 1;
      if (keys.has("KeyS") || keys.has("ArrowDown")) my += 1;
      if (keys.has("KeyA") || keys.has("ArrowLeft")) mx -= 1;
      if (keys.has("KeyD") || keys.has("ArrowRight")) mx += 1;
      const mLen = Math.hypot(mx, my);
      if (mLen > 0) {
        mx /= mLen;
        my /= mLen;
      }
      if (p.dashTime > 0) {
        p.dashTime -= dt;
        const sp = 540;
        moveWithSlide(p, Math.cos(p.dashAngle) * sp * dt, Math.sin(p.dashAngle) * sp * dt);
        if (state2.upg.fireTrail > 0 && Math.random() < 0.55) {
          state2.fireZones.push({ x: p.x, y: p.y, r: 26, life: 1.5, tick: 0, dmg: state2.upg.fireTrail });
        }
      } else if (mLen > 0) {
        p.facing = Math.atan2(my, mx);
        const sp = 215 * state2.upg.speedMult;
        moveWithSlide(p, mx * sp * dt, my * sp * dt);
      }
      for (const f of state2.fireZones) {
        f.life -= dt;
        f.tick -= dt;
        if (f.tick <= 0) {
          f.tick = 0.32;
          for (const e of state2.enemies) {
            if (e.hp > 0 && dist(f, e) <= f.r + e.r) {
              damageEnemy(e, f.dmg, angleTo(f, e), 80, 0.08);
            }
          }
        }
      }
      state2.fireZones = state2.fireZones.filter((f) => f.life > 0);
      for (const w of state2.playerWaves) {
        w.life -= dt;
        w.x += w.vx * dt;
        w.y += w.vy * dt;
        for (const e of state2.enemies) {
          if (e.hp > 0 && !w.hit.has(e) && dist(w, e) <= e.r + 18) {
            w.hit.add(e);
            damageEnemy(e, w.dmg, w.angle, 170, 0.18);
          }
        }
      }
      state2.playerWaves = state2.playerWaves.filter((w) => w.life > 0);
      for (const c of state2.chains) {
        c.life -= dt;
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        for (const e of state2.enemies) {
          if (e.hp > 0 && !c.hit.has(e) && dist(c, e) <= e.r + 16) {
            c.hit.add(e);
            if (e.ward) {
              e.ward = false;
              e.wardTimer = 6.5;
              addFloat(e.x, e.y - 24, "\u9501\u7834\u91D1\u76FE!", "#82f0d6");
            }
            damageEnemy(e, 2, Math.atan2(c.vy, c.vx), 160, 1.35);
          }
        }
      }
      state2.chains = state2.chains.filter((c) => c.life > 0);
      for (const e of state2.enemies) {
        if (e.hp <= 0) continue;
        e.hurt = Math.max(0, e.hurt - dt);
        if (e.shield && !e.ward) {
          e.wardTimer -= dt;
          if (e.wardTimer <= 0) e.ward = true;
        }
        if (e.stun > 0) {
          e.stun -= dt;
          moveWithSlide(e, e.kx * dt, e.ky * dt);
          e.kx *= Math.exp(-10 * dt);
          e.ky *= Math.exp(-10 * dt);
          continue;
        }
        const d = dist(e, p);
        const a = angleTo(e, p);
        e.facing = a;
        if (e.ranged) {
          if (d > e.range * 0.78) moveWithSlide(e, Math.cos(a) * e.speed * dt, Math.sin(a) * e.speed * dt);
          else if (d < 110) moveWithSlide(e, -Math.cos(a) * e.speed * 0.65 * dt, -Math.sin(a) * e.speed * 0.65 * dt);
          e.fireCd -= dt;
          if (e.fireCd <= 0) {
            e.fireCd = e.cd;
            const spreads = e.ranged === "dartFan" ? [-0.28, 0, 0.28] : e.ranged === "talismanRing" ? [-0.45, -0.15, 0.15, 0.45] : [0];
            const spd = e.ranged === "smoke" ? 210 : e.ranged.startsWith("talisman") ? 195 : 275;
            const color = e.ranged === "smoke" ? "#95b2a8" : e.ranged.startsWith("talisman") ? "#74f0e0" : "#ff9966";
            for (const off of spreads) {
              state2.projectiles.push({ x: e.x, y: e.y, vx: Math.cos(a + off) * spd, vy: Math.sin(a + off) * spd, r: 6, color, life: 2.8 });
            }
          }
        } else {
          if (e.meleeWind > 0) {
            e.meleeWind -= dt;
            moveWithSlide(e, Math.cos(a) * e.speed * 1.45 * dt, Math.sin(a) * e.speed * 1.45 * dt);
            if (e.meleeWind <= 0) {
              e.meleeCd = 0.85;
              if (dist(e, p) <= e.r + p.r + 18) {
                hurtPlayer(1, e);
              }
            }
          } else {
            if (d > e.r + p.r + 4) {
              moveWithSlide(e, Math.cos(a) * e.speed * dt, Math.sin(a) * e.speed * dt);
            }
            e.meleeCd = Math.max(0, e.meleeCd - dt);
            if (d <= e.r + p.r + 28 && e.meleeCd <= 0) {
              e.meleeWind = 0.24;
            }
          }
        }
      }
      state2.enemies = state2.enemies.filter((e) => e.hp > 0);
      for (const proj of state2.projectiles) {
        proj.life -= dt;
        proj.x += proj.vx * dt;
        proj.y += proj.vy * dt;
        if (!legalPos(proj.x, proj.y, 4)) proj.dead = true;
        if (!proj.dead && p.parryTime > 0 && dist(proj, p) <= p.r + proj.r + 22) {
          proj.dead = true;
          const backAngle = nearestEnemyAngle();
          state2.playerWaves.push({
            x: proj.x,
            y: proj.y,
            vx: Math.cos(backAngle) * 520,
            vy: Math.sin(backAngle) * 520,
            angle: backAngle,
            dmg: state2.upg.parryDmg,
            life: 0.9,
            hit: /* @__PURE__ */ new Set()
          });
          triggerPerfectParry(null);
        } else if (!proj.dead && dist(proj, p) <= p.r + proj.r) {
          proj.dead = true;
          hurtPlayer(1, null);
        }
      }
      state2.projectiles = state2.projectiles.filter((proj) => !proj.dead && proj.life > 0);
      for (const e of state2.enemies) {
        if (e.comboTag) {
          e.comboTag.life -= dt;
          if (e.comboTag.life <= 0) e.comboTag = null;
        }
      }
      for (const sh of state2.shatters) {
        sh.life -= dt;
        sh.x += sh.vx * dt;
        sh.y += sh.vy * dt;
        sh.vy += 260 * dt;
        sh.rot += sh.vrot * dt;
      }
      state2.shatters = state2.shatters.filter((sh) => sh.life > 0);
      for (const s of state2.slashes) s.life -= dt;
      state2.slashes = state2.slashes.filter((s) => s.life > 0);
      for (const r of state2.rings) r.life -= dt;
      state2.rings = state2.rings.filter((r) => r.life > 0);
      for (const sp of state2.sparks) {
        sp.life -= dt;
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
      }
      state2.sparks = state2.sparks.filter((sp) => sp.life > 0);
      for (const fl of state2.floats) {
        fl.life -= dt;
        fl.y -= 34 * dt;
      }
      state2.floats = state2.floats.filter((fl) => fl.life > 0);
      if (state2.pendingSpawns.length === 0 && state2.enemies.length === 0) {
        showUpgradePicker();
      }
      updateHud();
    }
    function render() {
      ctx.save();
      if (state2.shake > 0.2) {
        ctx.translate((Math.random() - 0.5) * state2.shake * 2, (Math.random() - 0.5) * state2.shake * 2);
      }
      ctx.fillStyle = "#1b110d";
      ctx.fillRect(0, 0, WIDTH, HEIGHT);
      const floorGrad = ctx.createRadialGradient(WIDTH / 2, HEIGHT / 2, 40, WIDTH / 2, HEIGHT / 2, 440);
      floorGrad.addColorStop(0, "#3a2419");
      floorGrad.addColorStop(1, "#1e120d");
      ctx.fillStyle = floorGrad;
      ctx.fillRect(FLOOR.left, FLOOR.top, FLOOR.right - FLOOR.left, FLOOR.bottom - FLOOR.top);
      ctx.strokeStyle = "rgba(223,169,88,0.09)";
      ctx.lineWidth = 1;
      for (let x = FLOOR.left; x <= FLOOR.right; x += 48) {
        ctx.beginPath();
        ctx.moveTo(x, FLOOR.top);
        ctx.lineTo(x, FLOOR.bottom);
        ctx.stroke();
      }
      for (let y = FLOOR.top; y <= FLOOR.bottom; y += 48) {
        ctx.beginPath();
        ctx.moveTo(FLOOR.left, y);
        ctx.lineTo(FLOOR.right, y);
        ctx.stroke();
      }
      ctx.strokeStyle = "#c89b52";
      ctx.lineWidth = 3;
      ctx.strokeRect(FLOOR.left, FLOOR.top, FLOOR.right - FLOOR.left, FLOOR.bottom - FLOOR.top);
      ctx.strokeStyle = "rgba(235,194,118,0.18)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(WIDTH / 2, 272, 62, 0, TAU);
      ctx.stroke();
      for (const f of state2.fireZones) {
        const alpha = Math.min(0.6, f.life * 0.5);
        const g = ctx.createRadialGradient(f.x, f.y, 2, f.x, f.y, f.r);
        g.addColorStop(0, `rgba(255,214,110,${alpha})`);
        g.addColorStop(0.55, `rgba(224,69,56,${alpha * 0.85})`);
        g.addColorStop(1, "rgba(224,69,56,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, TAU);
        ctx.fill();
      }
      for (const pil of PILLARS) {
        ctx.fillStyle = "rgba(0,0,0,0.45)";
        ctx.beginPath();
        ctx.ellipse(pil.x, pil.y + 8, pil.r + 5, pil.r * 0.72, 0, 0, TAU);
        ctx.fill();
        const pg = ctx.createRadialGradient(pil.x - 6, pil.y - 6, 4, pil.x, pil.y, pil.r);
        pg.addColorStop(0, "#a82c22");
        pg.addColorStop(1, "#4c120d");
        ctx.fillStyle = pg;
        ctx.beginPath();
        ctx.arc(pil.x, pil.y, pil.r, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = "#dfa958";
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }
      for (const r of state2.rings) {
        const prog = 1 - r.life / r.max;
        ctx.strokeStyle = r.color;
        ctx.globalAlpha = Math.max(0, 1 - prog);
        ctx.lineWidth = 6 * (1 - prog) + 2;
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.maxR * prog, 0, TAU);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
      for (const c of state2.chains) {
        ctx.strokeStyle = "#9de8df";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(c.ox, c.oy);
        ctx.lineTo(c.x, c.y);
        ctx.stroke();
        ctx.fillStyle = "#fff";
        ctx.beginPath();
        ctx.arc(c.x, c.y, 5, 0, TAU);
        ctx.fill();
      }
      for (const w of state2.playerWaves) {
        ctx.save();
        ctx.translate(w.x, w.y);
        ctx.rotate(w.angle);
        ctx.strokeStyle = "#ffdf8e";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(0, 0, 20, -0.9, 0.9);
        ctx.stroke();
        ctx.strokeStyle = "#e04538";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(-3, 0, 18, -0.8, 0.8);
        ctx.stroke();
        ctx.restore();
      }
      for (const e of state2.enemies) {
        ctx.save();
        ctx.translate(e.x, e.y);
        ctx.fillStyle = "rgba(0,0,0,0.44)";
        ctx.beginPath();
        ctx.ellipse(0, e.r * 0.72, e.r * 1.05, e.r * 0.45, 0, 0, TAU);
        ctx.fill();
        ctx.fillStyle = e.hurt > 0 ? "#ffffff" : e.color;
        ctx.beginPath();
        ctx.ellipse(0, 2, e.r * 0.95, e.r * 0.78, 0, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = e.trim;
        ctx.lineWidth = e.boss ? 2.6 : 1.8;
        ctx.stroke();
        if (e.boss) {
          ctx.fillStyle = "#e7c39c";
          ctx.beginPath();
          ctx.arc(0, -5, e.r * 0.48, 0, TAU);
          ctx.fill();
          ctx.fillStyle = e.shield ? "#1b3532" : "#1b1719";
          ctx.fillRect(-e.r * 0.55, -e.r * 0.85, e.r * 1.1, e.r * 0.36);
          ctx.fillStyle = e.trim;
          ctx.fillRect(-e.r * 0.72, -e.r * 0.65, e.r * 1.44, 3);
        } else {
          ctx.fillStyle = e.ranged ? "#3b241c" : "#25211e";
          ctx.beginPath();
          ctx.arc(0, -3, e.r * 0.76, 0, TAU);
          ctx.fill();
          ctx.strokeStyle = e.trim;
          ctx.lineWidth = 1.4;
          ctx.stroke();
          ctx.fillStyle = e.trim;
          ctx.beginPath();
          ctx.arc(0, -3, 3, 0, TAU);
          ctx.fill();
        }
        if (e.ward) {
          ctx.strokeStyle = "#82f0d6";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(0, 0, e.r + 6, 0, TAU);
          ctx.stroke();
        }
        if (e.meleeWind > 0) {
          ctx.strokeStyle = "#ff4d42";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(0, 0, e.r + 5, 0, TAU);
          ctx.stroke();
        }
        const bw = e.boss ? 48 : 26;
        const bx = -bw / 2;
        const by = -e.r - 14;
        ctx.fillStyle = "rgba(0,0,0,0.72)";
        ctx.fillRect(bx, by, bw, 4);
        ctx.fillStyle = e.boss ? "#ff5d52" : "#f2c166";
        ctx.fillRect(bx, by, bw * clamp(e.hp / e.maxHp, 0, 1), 4);
        if (e.boss) {
          ctx.font = "bold 12px serif";
          ctx.fillStyle = "#ffe28a";
          ctx.textAlign = "center";
          ctx.fillText(e.label, 0, by - 4);
        }
        if (e.comboTag) {
          const c = e.comboTag.count;
          const scale = 1 + Math.min(0.45, c * 0.045);
          ctx.save();
          ctx.globalAlpha = clamp(e.comboTag.life * 1.6, 0, 1);
          ctx.scale(scale, scale);
          ctx.font = 'bold 16px "Songti SC", serif';
          ctx.textAlign = "center";
          ctx.strokeStyle = "#3a0d08";
          ctx.lineWidth = 3.5;
          const label = `${c} \u8FDE\u65A9`;
          ctx.strokeText(label, 0, by - (e.boss ? 20 : 10));
          ctx.fillStyle = c >= 8 ? "#ff6f61" : c >= 5 ? "#ffe28a" : "#fff3d6";
          ctx.fillText(label, 0, by - (e.boss ? 20 : 10));
          ctx.restore();
        }
        ctx.restore();
      }
      const p = state2.player;
      ctx.save();
      ctx.translate(p.x, p.y);
      if (p.invuln > 0 && Math.floor(p.invuln * 16) % 2 === 0) ctx.globalAlpha = 0.45;
      ctx.fillStyle = "rgba(0,0,0,0.5)";
      ctx.beginPath();
      ctx.ellipse(0, 11, 17, 8, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = "#9e2119";
      ctx.beginPath();
      ctx.ellipse(0, 2, 16, 13, 0, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = "#f8d896";
      ctx.lineWidth = 2.4;
      ctx.stroke();
      ctx.fillStyle = "#1b1412";
      ctx.beginPath();
      ctx.arc(0, -4, 11, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = "#dfa958";
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.fillStyle = "#e04538";
      ctx.beginPath();
      ctx.arc(0, -4, 3.2, 0, TAU);
      ctx.fill();
      ctx.save();
      ctx.rotate(p.facing);
      ctx.strokeStyle = "#fff1cc";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(8, 6);
      ctx.lineTo(24, 1);
      ctx.stroke();
      ctx.restore();
      if (p.parryTime > 0 || p.parrySuccessFlash > 0) {
        const flash = p.parrySuccessFlash > 0;
        ctx.strokeStyle = flash ? "#ffffff" : "#9ef2de";
        ctx.lineWidth = flash ? 5 : 3.5;
        ctx.beginPath();
        ctx.arc(0, 0, 24, 0, TAU);
        ctx.stroke();
        ctx.fillStyle = flash ? "rgba(158,242,222,0.34)" : "rgba(110,224,196,0.16)";
        ctx.beginPath();
        ctx.arc(0, 0, 24, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
      for (const sl of state2.slashes) {
        const alpha = sl.life / sl.max;
        ctx.save();
        ctx.translate(sl.x, sl.y);
        ctx.rotate(sl.angle);
        ctx.strokeStyle = `rgba(255,224,140,${alpha})`;
        ctx.lineWidth = 10 * alpha + 2;
        ctx.beginPath();
        ctx.arc(0, 0, sl.reach * 0.78, -sl.spread * 0.55, sl.spread * 0.55);
        ctx.stroke();
        ctx.strokeStyle = `rgba(224,69,56,${alpha * 0.85})`;
        ctx.lineWidth = 4 * alpha + 1;
        ctx.beginPath();
        ctx.arc(0, 0, sl.reach * 0.62, -sl.spread * 0.5, sl.spread * 0.5);
        ctx.stroke();
        ctx.restore();
      }
      for (const proj of state2.projectiles) {
        ctx.fillStyle = proj.color;
        ctx.beginPath();
        ctx.arc(proj.x, proj.y, proj.r, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = "#fff";
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
      for (const sp of state2.sparks) {
        ctx.fillStyle = sp.color;
        ctx.globalAlpha = clamp(sp.life * 2.5, 0, 1);
        ctx.fillRect(sp.x - sp.size / 2, sp.y - sp.size / 2, sp.size, sp.size);
      }
      ctx.globalAlpha = 1;
      ctx.font = "bold 14px serif";
      ctx.textAlign = "center";
      for (const fl of state2.floats) {
        ctx.fillStyle = fl.color;
        ctx.globalAlpha = clamp(fl.life * 1.8, 0, 1);
        ctx.fillText(fl.text, fl.x, fl.y);
      }
      ctx.globalAlpha = 1;
      for (const sh of state2.shatters) {
        const a = clamp(sh.life / sh.max, 0, 1);
        ctx.save();
        ctx.translate(sh.x, sh.y);
        ctx.rotate(sh.rot);
        ctx.globalAlpha = a;
        ctx.font = 'bold 30px "Songti SC", serif';
        ctx.textAlign = "center";
        ctx.strokeStyle = "#5c110a";
        ctx.lineWidth = 5;
        ctx.strokeText(sh.text, 0, 0);
        ctx.fillStyle = "#ffe694";
        ctx.fillText(sh.text, 0, 0);
        ctx.restore();
      }
      if (state2.flash > 0) {
        ctx.fillStyle = `rgba(255,224,150,${state2.flash * 0.7})`;
        ctx.fillRect(0, 0, WIDTH, HEIGHT);
      }
      const hpLow = state2.player.hp > 0 && state2.player.hp <= 2;
      if (state2.damageFlash > 0 || hpLow) {
        const pulse = hpLow ? 0.5 + 0.5 * Math.sin(state2.lowHpPhase) : 0;
        const baseAlpha = state2.player.hp <= 1 ? 0.24 + pulse * 0.34 : hpLow ? 0.12 + pulse * 0.2 : 0;
        const hitAlpha = state2.damageFlash > 0 ? state2.damageFlash / 0.32 * 0.42 : 0;
        const edgeAlpha = Math.min(0.68, Math.max(baseAlpha, hitAlpha));
        const vig = ctx.createRadialGradient(WIDTH / 2, HEIGHT / 2, HEIGHT * 0.34, WIDTH / 2, HEIGHT / 2, WIDTH * 0.62);
        vig.addColorStop(0, "rgba(180, 18, 14, 0)");
        vig.addColorStop(0.7, `rgba(185, 22, 16, ${edgeAlpha * 0.45})`);
        vig.addColorStop(1, `rgba(220, 24, 18, ${edgeAlpha})`);
        ctx.fillStyle = vig;
        ctx.fillRect(0, 0, WIDTH, HEIGHT);
        if (state2.player.hp <= 1 && state2.player.hp > 0) {
          ctx.save();
          ctx.globalAlpha = 0.55 + pulse * 0.45;
          ctx.font = 'bold 16px "Songti SC", serif';
          ctx.fillStyle = "#ff8a7e";
          ctx.textAlign = "center";
          ctx.shadowColor = "rgba(0,0,0,0.9)";
          ctx.shadowBlur = 10;
          ctx.fillText("\u26A0\uFE0F \u6C14\u8840\u5371\u6025 \xB7 \u7559\u610F\u53F3\u952E\u5F39\u53CD\u4E0E\u8D70\u4F4D\uFF01", WIDTH / 2, 56);
          ctx.restore();
        }
      }
      if (state2.banner) {
        const a = clamp(state2.banner.life * 1.4, 0, 1);
        ctx.save();
        ctx.globalAlpha = a;
        ctx.fillStyle = "rgba(28,12,10,0.84)";
        ctx.fillRect(WIDTH / 2 - 210, 68, 420, 38);
        ctx.strokeStyle = "#f8d896";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(WIDTH / 2 - 210, 68, 420, 38);
        ctx.font = "bold 18px serif";
        ctx.fillStyle = "#ffe39b";
        ctx.textAlign = "center";
        ctx.fillText(state2.banner.text, WIDTH / 2, 93);
        ctx.restore();
      }
      ctx.restore();
    }
    function loop(ts) {
      if (destroyed) return;
      const dt = Math.min(0.05, (ts - lastTs) / 1e3);
      lastTs = ts;
      step(dt);
      render();
      rafId = requestAnimationFrame(loop);
    }
    const onKeyDown = (e) => {
      keys.add(e.code);
      if (state2.mode === "upgrade") {
        if (e.code === "Digit1") pickUpgrade(0);
        else if (e.code === "Digit2") pickUpgrade(1);
        else if (e.code === "Digit3") pickUpgrade(2);
        return;
      }
      if (state2.mode !== "playing") return;
      if (e.code === "Space" || e.code === "ShiftLeft" || e.code === "ShiftRight") {
        e.preventDefault();
        castDash();
      } else if (e.code === "KeyJ") castSlash();
      else if (e.code === "KeyK") castParry();
      else if (e.code === "KeyQ") castChain();
      else if (e.code === "KeyE") castShock2();
      else if (e.code === "KeyR") castUlt();
    };
    const onKeyUp = (e) => keys.delete(e.code);
    const onMouseDown = (e) => {
      if (state2.mode !== "playing") return;
      if (e.button === 0) castSlash();
      else if (e.button === 2) {
        e.preventDefault();
        castParry();
      }
    };
    const onContextMenu = (e) => e.preventDefault();
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    canvas.addEventListener("mousedown", onMouseDown);
    canvas.addEventListener("contextmenu", onContextMenu);
    container.querySelector("#btnEndRetry")?.addEventListener("click", () => {
      Object.assign(state2, createFreshState(state2.bestWave));
      elOver.classList.add("hidden");
      elUpOverlay.classList.add("hidden");
      spawnWave(1);
    });
    container.querySelector("#btnEndShare")?.addEventListener("click", async () => {
      sfx("playDiscover");
      const rank = state2.wave >= 10 ? "\u65E0\u53CC" : state2.wave >= 6 ? "\u6218\u795E" : state2.wave >= 3 ? "\u5343\u6237" : "\u767E\u6237";
      await generateAndDownloadSharePoster({
        mode: "endless",
        title: "\u65E0\u5C3D\u6A21\u5F0F \xB7 \u6BBF\u5185\u65E0\u53CC\u65A9\u5C06\u5F55",
        subtitle: "\u5317 \u9547 \u629A \u53F8 \xB7 \u9526 \u8863 \u65E0 \u53CC \u6218 \u62A5",
        sealText: "\u9526\u8863\n\u65E0\u53CC",
        rankBadge: rank,
        stats: [
          { label: "\u575A\u5B88\u6CE2\u6B21", value: `\u7B2C ${state2.wave} \u6CE2`, accent: "#f8d896" },
          { label: "\u5386\u53F2\u6700\u9AD8", value: `\u7B2C ${state2.bestWave} \u6CE2`, accent: "#8ee5c2" },
          { label: "\u7D2F\u8BA1\u65A9\u83B7", value: `${state2.kills} \u8D3C`, accent: "#ff8b80" },
          { label: "\u62FE\u8FDE\u7834\u65A9", value: `${state2.shatterCount} \u6B21`, accent: "#ffe28a" }
        ],
        tags: state2.chosenUpgrades.length ? state2.chosenUpgrades : ["\u{1F5E1}\uFE0F \u7EE3\u6625\u62D4\u5200", "\u{1F6E1}\uFE0F \u91D1\u949F\u5F39\u53CD", "\u{1F409} \u98DE\u9C7C\u7EDD\u65A9"],
        quote: "\u4E00\u5200\u65AD\u98CE\u971C\uFF0C\u62FE\u8FDE\u7834\u654C\u80C6\uFF0C\u98DE\u9C7C\u536B\u7687\u9675\uFF01",
        bgUrl: "./assets/menu_hero_bg.png",
        filename: `\u9526\u8863\u542C\u8F9E-\u65E0\u5C3D\u7B2C${state2.wave}\u6CE2-\u5206\u4EAB\u6218\u62A5.png`
      });
    });
    container.querySelector("#btnEndMenu")?.addEventListener("click", () => {
      onBackMenu?.();
    });
    spawnWave(1);
    rafId = requestAnimationFrame(loop);
    return {
      destroy() {
        destroyed = true;
        if (rafId) cancelAnimationFrame(rafId);
        window.removeEventListener("keydown", onKeyDown);
        window.removeEventListener("keyup", onKeyUp);
        canvas.removeEventListener("mousedown", onMouseDown);
        canvas.removeEventListener("contextmenu", onContextMenu);
      }
    };
  }
  var COMBO_SHATTER, MAX_ACTIVE_ENEMIES, WIDTH, HEIGHT, FLOOR, PILLARS, TAU, BEST_WAVE_KEY, clamp, dist, angleTo, wrapAngle, UPGRADE_POOL, ENEMY_TEMPLATES;
  var init_endless = __esm({
    "D:/SmallLightning-Portfolio/preview/jinyi-src/endless.js"() {
      init_sharePoster();
      COMBO_SHATTER = 10;
      MAX_ACTIVE_ENEMIES = 16;
      WIDTH = 860;
      HEIGHT = 480;
      FLOOR = { left: 72, top: 118, right: 788, bottom: 426 };
      PILLARS = [
        { x: 240, y: 224, r: 23 },
        { x: 620, y: 224, r: 23 },
        { x: 240, y: 354, r: 23 },
        { x: 620, y: 354, r: 23 }
      ];
      TAU = Math.PI * 2;
      BEST_WAVE_KEY = "jinyi_endless_best_wave_v1";
      clamp = (v, min, max) => Math.max(min, Math.min(max, v));
      dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
      angleTo = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
      wrapAngle = (a) => Math.atan2(Math.sin(a), Math.cos(a));
      UPGRADE_POOL = [
        {
          id: "slash_power",
          icon: "\u{1F5E1}\uFE0F",
          name: "\u7EE3\u6625\u72C2\u65A9",
          tag: "\u666E\u653B\u5F3A\u5316",
          desc: "\u62D4\u5200\u4F24\u5BB3 +1\uFF0C\u6325\u780D\u8303\u56F4 +18%\uFF0C\u5F27\u5EA6\u66F4\u5E7F",
          apply(u) {
            u.slashDmg += 1;
            u.slashReach *= 1.18;
            u.slashSpread = Math.min(2.6, u.slashSpread + 0.25);
          }
        },
        {
          id: "blade_wave",
          icon: "\u{1F32A}\uFE0F",
          name: "\u51CC\u6CE2\u5200\u6C14",
          tag: "\u65B0\u589E\u8FDC\u7A0B",
          desc: "\u6BCF\u6B21\u62D4\u5200\u987A\u52BF\u65A9\u51FA\u7A7F\u900F\u91D1\u7EA2\u5251\u6C14\uFF08\u53E0\u52A0\u589E\u52A0\u5251\u6C14\u9053\u6570\uFF09",
          apply(u) {
            u.waveCount += 1;
          }
        },
        {
          id: "multi_chain",
          icon: "\u26D3\uFE0F",
          name: "\u4E09\u8FDE\u9501\u9B42",
          tag: "Q \u98DE\u9501\u5F3A\u5316",
          desc: "\u7384\u94C1\u98DE\u9501\u989D\u5916\u9F50\u53D1 +2 \u9053\u9501\u94FE\uFF0C\u51B7\u5374\u7F29\u77ED 18%",
          apply(u) {
            u.chainExtra += 2;
            u.chainCdMult *= 0.82;
          }
        },
        {
          id: "shock_thunder",
          icon: "\u{1F4A5}",
          name: "\u60CA\u96F7\u9707\u5CB3",
          tag: "E \u9707\u8361\u5F3A\u5316",
          desc: "\u7EE3\u6625\u9707\u8361\u8303\u56F4 +28%\uFF0C\u4F24\u5BB3 +2\uFF0C\u51B7\u5374\u7F29\u77ED 18%",
          apply(u) {
            u.shockRadius *= 1.28;
            u.shockDmg += 2;
            u.shockCdMult *= 0.82;
          }
        },
        {
          id: "ult_dragon",
          icon: "\u{1F409}",
          name: "\u98DE\u9C7C\u7EDD\u65A9\xB7\u6781",
          tag: "R \u5927\u62DB\u5F3A\u5316",
          desc: "\u65E0\u5C3D\u5927\u62DB\u4F24\u5BB3 +3\uFF0C\u8303\u56F4\u6269\u5927\uFF0C\u51B7\u5374\u7F29\u77ED 22%",
          apply(u) {
            u.ultDmg += 3;
            u.ultRadius *= 1.18;
            u.ultCdMult *= 0.78;
          }
        },
        {
          id: "fire_dash",
          icon: "\u{1F525}",
          name: "\u8E0F\u96EA\u708E\u6B65",
          tag: "Space \u5F3A\u5316",
          desc: "\u79FB\u901F +14%\uFF0C\u75BE\u6B65\u51B7\u5374 -22%\uFF0C\u8DEF\u5F84\u7559\u4E0B\u707C\u70E7\u706B\u5899",
          apply(u) {
            u.speedMult *= 1.14;
            u.dashCdMult *= 0.78;
            u.fireTrail += 1;
          }
        },
        {
          id: "kill_haste",
          icon: "\u26A1",
          name: "\u8FDE\u65A9\u56DE\u6C14",
          tag: "\u5168\u6280\u51CFCD",
          desc: "\u6BCF\u51FB\u6740 1 \u540D\u654C\u4EBA\uFF0C\u6240\u6709\u6280\u80FD\u51B7\u5374\u989D\u5916\u7F29\u51CF 0.45 \u79D2",
          apply(u) {
            u.killRefund += 0.45;
          }
        },
        {
          id: "parry_master",
          icon: "\u{1F6E1}\uFE0F",
          name: "\u91D1\u949F\u5F39\u53CD",
          tag: "\u53F3\u952E/K \u5F3A\u5316",
          desc: "\u5F39\u53CD\u7A97\u53E3 +35%\uFF0C\u5F39\u53CD\u53CD\u4F24 +2\uFF0C\u6BCF\u6B21\u5B8C\u7F8E\u5F39\u53CD\u5168\u6280\u80FD\u51B7\u5374 -1.2 \u79D2",
          apply(u) {
            u.parryWindow += 0.14;
            u.parryDmg += 2;
            u.parryRefund += 1.2;
          }
        },
        {
          id: "heal_elixir",
          icon: "\u2764\uFE0F",
          name: "\u91D1\u75AE\u56DE\u6625",
          tag: "\u7EED\u822A\u5F3A\u5316",
          desc: "\u7ACB\u5373\u56DE\u590D 2 \u70B9\u6C14\u8840\uFF0C\u6C14\u8840\u4E0A\u9650 +1",
          apply(u, p) {
            p.maxHp += 1;
            p.hp = Math.min(p.maxHp, p.hp + 2);
          }
        }
      ];
      ENEMY_TEMPLATES = {
        sentinel: { label: "\u6697\u536B", hp: 2, speed: 128, r: 14, color: "#2b313a", trim: "#c7a05e", melee: true },
        raider: { label: "\u4F0F\u5175", hp: 2, speed: 158, r: 14, color: "#4a2120", trim: "#e0a95b", melee: true },
        marksman: { label: "\u9556\u624B", hp: 2, speed: 120, r: 14, color: "#3b242c", trim: "#df8c52", ranged: "dart", range: 230, cd: 2.3 },
        shade: { label: "\u5F71\u5080", hp: 2, speed: 112, r: 14, color: "#1b3538", trim: "#70d6cb", ranged: "talisman", range: 220, cd: 2.5 },
        acolyte: { label: "\u6559\u4F17", hp: 3, speed: 146, r: 15, color: "#2d213a", trim: "#d5a9f0", melee: true },
        boss_lu: { label: "\u9646\u627F\u6069", hp: 10, speed: 132, r: 19, color: "#243a4d", trim: "#f2cf7e", boss: true, ranged: "smoke", range: 240, cd: 1.9 },
        boss_wei: { label: "\u9B4F\u5FE0\u826F", hp: 12, speed: 142, r: 19, color: "#5c181d", trim: "#f8d585", boss: true, ranged: "dartFan", range: 250, cd: 2.1 },
        boss_taoist: { label: "\u7384\u51A5\u9053\u4EBA", hp: 14, speed: 126, r: 20, color: "#22382f", trim: "#82f0d6", boss: true, shield: true, ranged: "talismanRing", range: 260, cd: 2.3 }
      };
    }
  });

  // D:/SmallLightning-Portfolio/preview/jinyi-src/chase.js
  var chase_exports = {};
  __export(chase_exports, {
    startChaseMinigame: () => startChaseMinigame
  });
  function segmentDistance(x, y, start, end) {
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const square = dx * dx + dy * dy;
    const t = square ? clamp2(((x - start.x) * dx + (y - start.y) * dy) / square, 0, 1) : 0;
    return Math.hypot(x - start.x - dx * t, y - start.y - dy * t);
  }
  function openSegment(start, end, padding = 0) {
    return PILLARS2.every((p) => segmentDistance(p.x, p.y, start, end) >= p.r + padding);
  }
  function legalPosition(x, y, r) {
    return x >= FLOOR2.left + r && x <= FLOOR2.right - r && y >= FLOOR2.top + r && y <= FLOOR2.bottom - r && PILLARS2.every((p) => Math.hypot(p.x - x, p.y - y) >= p.r + r);
  }
  function canMove(actor, x, y, neighbors) {
    if (!legalPosition(x, y, actor.r)) return false;
    if (!neighbors) return true;
    return neighbors.every((other) => {
      if (other === actor || !other.hp) return true;
      const clearance = actor.r + other.r;
      const next = Math.hypot(other.x - x, other.y - y);
      return next >= clearance - 1e-7 || next >= distance(actor, other) + 1e-7;
    });
  }
  function moveActor(actor, dx, dy, neighbors) {
    const moved = { x: 0, y: 0 };
    if (canMove(actor, actor.x + dx, actor.y, neighbors)) {
      actor.x += dx;
      moved.x = dx;
    }
    if (canMove(actor, actor.x, actor.y + dy, neighbors)) {
      actor.y += dy;
      moved.y = dy;
    }
    actor.step += Math.hypot(moved.x, moved.y) * 0.12;
    return moved;
  }
  function routesFrom(actor) {
    const reached = /* @__PURE__ */ new Set();
    const costs = WAYPOINTS.map((point) => openSegment(actor, point, actor.r + 3) ? distance(actor, point) : Infinity);
    const first = WAYPOINTS.map((_, index) => index);
    if (costs.every((cost) => cost === Infinity)) {
      WAYPOINTS.forEach((point, index) => {
        if (openSegment(actor, point, actor.r)) costs[index] = distance(actor, point);
      });
    }
    for (let i = 0; i < WAYPOINTS.length; i++) {
      let index = -1;
      for (let j = 0; j < costs.length; j++) {
        if (!reached.has(j) && costs[j] < (index < 0 ? Infinity : costs[index])) index = j;
      }
      if (index < 0) break;
      reached.add(index);
      for (const edge of ROUTES[index]) {
        const cost = costs[index] + edge.length;
        if (cost < costs[edge.j]) {
          costs[edge.j] = cost;
          first[edge.j] = first[index];
        }
      }
    }
    return { reached, costs, first };
  }
  function escapeWaypoint(enemy, player) {
    const { reached, costs, first } = routesFrom(enemy);
    const playerDistance = distance(enemy, player);
    let bestScore = -Infinity;
    let next = null;
    for (const index of reached) {
      if (costs[index] < 68) continue;
      const goal = WAYPOINTS[index];
      const leg = WAYPOINTS[first[index]];
      const heading = Math.cos(angleTo2(enemy, leg) - enemy.facing);
      const approachesPlayer = distance(leg, player) < playerDistance - 20;
      const score = Math.min(distance(goal, player), 300) - costs[index] * 0.32 + heading * 21 - (approachesPlayer ? 48 : 0);
      if (score > bestScore) {
        next = leg;
        bestScore = score;
      }
    }
    return next;
  }
  function pursuitWaypoint(enemy, player) {
    if (openSegment(enemy, player, enemy.r)) return player;
    const { reached, costs, first } = routesFrom(enemy);
    let bestCost = Infinity;
    let next = null;
    for (const index of reached) {
      const goal = WAYPOINTS[index];
      if (costs[index] < 10) continue;
      const leg = WAYPOINTS[first[index]];
      const cost = costs[index] + distance(goal, player) + (openSegment(goal, player, enemy.r) ? 0 : 160);
      if (distance(enemy, leg) >= 7 && cost < bestCost) {
        next = leg;
        bestCost = cost;
      }
    }
    return next;
  }
  function spawnEnemy(spawn, index) {
    const config = ENEMY_TYPES[spawn.type];
    return {
      ...spawn,
      index,
      config,
      r: config.minion ? 12 : 14,
      hp: config.hp,
      facing: Math.PI / 2,
      step: 0,
      fall: 0,
      target: null,
      replan: 0,
      throwIn: (config.first ?? Infinity) + (config.minion ? index % 3 * 0.22 : 0),
      aim: Math.PI / 2,
      meleeWait: 0.45,
      meleeWind: 0,
      stunned: 0,
      hurt: 0,
      kx: 0,
      ky: 0,
      shield: config.ward === true,
      shieldIn: 0
    };
  }
  function createRound(scenario) {
    return {
      scenario,
      mode: "playing",
      time: scenario.time,
      clock: 0,
      victory: 0,
      hitstop: 0,
      shake: 0,
      player: {
        x: 430,
        y: 391,
        r: 13,
        vx: 0,
        vy: 0,
        facing: -Math.PI / 2,
        step: 0,
        dash: 0,
        dashCooldown: 0,
        dashAngle: 0,
        dashSamples: 0,
        slow: 0,
        hitGrace: 0,
        attackCooldown: 0,
        chainCooldown: 0,
        shockCooldown: 0
      },
      enemies: scenario.enemies.map(spawnEnemy),
      waves: scenario.waves?.map((wave) => ({ ...wave })) ?? [],
      combo: { count: 0, left: 0 },
      nextEnemyIndex: scenario.enemies.length,
      minionsLost: 0,
      sigilIn: SIGIL_INTERVAL,
      summonIn: SUMMON_INTERVAL,
      attack: null,
      chain: null,
      wave: null,
      projectiles: [],
      sigils: [],
      smoke: [],
      sparks: [],
      trails: [],
      cue: null,
      rng: random(1401)
    };
  }
  function moveVector(keys) {
    const x = Number(keys.has("KeyD") || keys.has("ArrowRight")) - Number(keys.has("KeyA") || keys.has("ArrowLeft"));
    const y = Number(keys.has("KeyS") || keys.has("ArrowDown")) - Number(keys.has("KeyW") || keys.has("ArrowUp"));
    const size = Math.hypot(x, y) || 1;
    return { x: x / size, y: y / size };
  }
  function burst(state2, x, y, count, color) {
    for (let i = 0; i < count; i++) {
      const a = state2.rng() * TAU2;
      const speed = 48 + state2.rng() * 144;
      const life = 0.23 + state2.rng() * 0.25;
      state2.sparks.push({
        x,
        y,
        vx: Math.cos(a) * speed,
        vy: Math.sin(a) * speed,
        life,
        max: life,
        size: 1 + state2.rng() * 2.7,
        color: i % 3 ? color : "#d55640"
      });
    }
    if (state2.sparks.length > 250) state2.sparks.splice(0, state2.sparks.length - 250);
  }
  function cue(state2, actor, title, life = 0.7) {
    state2.cue = { x: actor.x, y: actor.y, title, life };
  }
  function cloud(state2, source, hazard = false) {
    state2.smoke.push({
      x: source.x,
      y: source.y,
      life: 0.78,
      phase: state2.rng() * TAU2,
      hazard,
      touched: false
    });
  }
  function updateEffects(state2, dt) {
    state2.shake = Math.max(0, state2.shake - dt * 17);
    if (state2.cue) state2.cue.life -= dt;
    for (const enemy of state2.enemies) {
      if (!enemy.hp && enemy.config.minion) enemy.fall -= dt;
    }
    state2.enemies = state2.enemies.filter((enemy) => enemy.hp || !enemy.config.minion || enemy.fall > 0);
    for (const spark of state2.sparks) {
      spark.life -= dt;
      spark.x += spark.vx * dt;
      spark.y += spark.vy * dt;
      spark.vx *= Math.exp(-5 * dt);
      spark.vy *= Math.exp(-5 * dt);
    }
    for (const smoke of state2.smoke) smoke.life -= dt;
    for (const trail of state2.trails) trail.life -= dt;
    state2.sparks = state2.sparks.filter((spark) => spark.life > 0);
    state2.smoke = state2.smoke.filter((smoke) => smoke.life > 0);
    state2.trails = state2.trails.filter((trail) => trail.life > 0);
    if (state2.chain?.fade > 0 && (state2.chain.fade -= dt) <= 0) state2.chain = null;
    if (state2.wave && (state2.wave.age += dt) >= 0.46) state2.wave = null;
  }
  function updatePlayer(state2, input, dt, play) {
    const p = state2.player;
    const move = moveVector(input.keys);
    const walking = move.x || move.y;
    p.dashCooldown = Math.max(0, p.dashCooldown - dt);
    p.attackCooldown = Math.max(0, p.attackCooldown - dt);
    p.chainCooldown = Math.max(0, p.chainCooldown - dt);
    p.shockCooldown = Math.max(0, p.shockCooldown - dt);
    p.slow = Math.max(0, p.slow - dt);
    p.hitGrace = Math.max(0, p.hitGrace - dt);
    if (walking && p.dash <= 0) p.facing = Math.atan2(move.y, move.x);
    if (input.dash > 0 && p.dashCooldown <= 0) {
      p.dash = DASH_TIME;
      p.dashCooldown = DASH_COOLDOWN;
      p.dashAngle = p.facing;
      p.dashSamples = 0;
      play("playClick");
      input.dash = 0;
    }
    const nearestEnemyAngle = () => {
      let best = null;
      let bestDist = Infinity;
      for (const enemy of state2.enemies) {
        if (enemy.hp <= 0) continue;
        const d = distance(p, enemy);
        if (d < bestDist) {
          bestDist = d;
          best = enemy;
        }
      }
      return best ? angleTo2(p, best) : null;
    };
    if (input.attack && p.attackCooldown <= 0) {
      const autoAngle = nearestEnemyAngle();
      const angle = autoAngle !== null ? autoAngle : input.attack.aim ? angleTo2(p, input.attack.aim) : p.facing;
      state2.attack = { angle, age: 0, targets: /* @__PURE__ */ new Set(), connected: false, parried: false };
      p.attackCooldown = ATTACK_COOLDOWN;
      p.facing = angle;
      play("playClick");
      input.attack = null;
    }
    if (input.lock && p.chainCooldown <= 0) {
      const autoAngle = nearestEnemyAngle();
      const angle = autoAngle !== null ? autoAngle : input.lock.aim && distance(p, input.lock.aim) > 1 ? angleTo2(p, input.lock.aim) : p.facing;
      state2.chain = { x: p.x, y: p.y, origin: { x: p.x, y: p.y }, angle, traveled: 0, fade: 0, target: null };
      p.chainCooldown = CHAIN_COOLDOWN;
      p.facing = angle;
      play("playClick");
      input.lock = null;
    }
    if (input.shock > 0 && p.shockCooldown <= 0) {
      castShock(state2, play);
      input.shock = 0;
    }
    if (p.dash > 0) {
      const sampleTime = p.dashSamples * 0.041;
      if (p.dashSamples < 3 && DASH_TIME - p.dash >= sampleTime - 1e-4) {
        state2.trails.push({ x: p.x, y: p.y, facing: p.dashAngle, step: p.step, life: 0.21 });
        p.dashSamples++;
      }
      const speed = 523;
      moveActor(p, Math.cos(p.dashAngle) * speed * dt, Math.sin(p.dashAngle) * speed * dt);
      p.dash = Math.max(0, p.dash - dt);
      p.vx = Math.cos(p.dashAngle) * 128;
      p.vy = Math.sin(p.dashAngle) * 128;
    } else {
      const speed = p.slow > 0 ? 92 : 205;
      const mix = 1 - Math.exp(-(walking ? 17 : 22) * dt);
      p.vx += (move.x * speed - p.vx) * mix;
      p.vy += (move.y * speed - p.vy) * mix;
      const moved = moveActor(p, p.vx * dt, p.vy * dt);
      if (!moved.x) p.vx = 0;
      if (!moved.y) p.vy = 0;
    }
    advanceAttack(state2, dt);
  }
  function advanceAttack(state2, dt) {
    if (state2.attack && (state2.attack.age += dt) > ATTACK_TIME) state2.attack = null;
  }
  function applyStun(enemy, duration, angle, force) {
    enemy.stunned = Math.max(enemy.stunned, duration);
    enemy.kx = Math.cos(angle) * force;
    enemy.ky = Math.sin(angle) * force;
    enemy.throwIn = Math.max(enemy.throwIn, TELEGRAPH_TIME + 0.1);
    enemy.target = null;
    enemy.meleeWind = 0;
  }
  function updateStun(enemy, dt, neighbors) {
    enemy.hurt = Math.max(0, enemy.hurt - dt);
    enemy.stunned = Math.max(0, enemy.stunned - dt);
    if (enemy.stunned <= 0) return false;
    moveActor(enemy, enemy.kx * dt, enemy.ky * dt, enemy.hp ? neighbors : null);
    enemy.kx *= Math.exp(-11 * dt);
    enemy.ky *= Math.exp(-11 * dt);
    return true;
  }
  function updateMelee(state2, enemy, dt, play) {
    const player = state2.player;
    const reach = 37;
    if (enemy.meleeWind > 0) {
      enemy.meleeWind -= dt;
      if (enemy.meleeWind <= 0) {
        enemy.meleeWait = 1.25;
        if (distance(enemy, player) <= reach && openSegment(enemy, player)) {
          hinderPlayer(state2, "\u8FD1\u8EAB\u53D7\u963B", play);
        }
      }
      return true;
    }
    enemy.meleeWait = Math.max(0, enemy.meleeWait - dt);
    if (enemy.meleeWait || distance(enemy, player) > reach || !openSegment(enemy, player)) return false;
    enemy.meleeWind = 0.27;
    enemy.aim = enemy.facing = angleTo2(enemy, player);
    return true;
  }
  function updateEnemy(state2, enemy, dt, play) {
    const p = state2.player;
    const kind = enemy.config;
    if (kind.ward && !enemy.shield && (enemy.shieldIn -= dt) <= 0) {
      enemy.shield = true;
      cue(state2, enemy, "\u91D1\u76FE\u91CD\u805A");
    }
    if (updateStun(enemy, dt, state2.enemies)) return;
    if (kind.melee && updateMelee(state2, enemy, dt, play)) return;
    if (kind.projectile) {
      enemy.throwIn -= dt;
      if (enemy.throwIn <= TELEGRAPH_TIME) {
        if (enemy.throwIn > 0.16) enemy.aim = enemy.facing = angleTo2(enemy, p);
        if (enemy.throwIn <= 0) {
          for (const spread of PROJECTILES[kind.projectile].spread) {
            const angle = enemy.aim + spread;
            state2.projectiles.push({
              x: enemy.x + Math.cos(angle) * 15,
              y: enemy.y + Math.sin(angle) * 15,
              angle,
              kind: kind.projectile,
              source: enemy,
              returned: false,
              life: 3
            });
          }
          enemy.throwIn = kind.interval;
        }
        return;
      }
    }
    const playerDistance = distance(enemy, p);
    if (kind.standOff && playerDistance <= kind.standOff && openSegment(enemy, p, enemy.r)) {
      enemy.facing = angleTo2(enemy, p);
      return;
    }
    enemy.replan -= dt;
    if (!enemy.target || enemy.replan <= 0 || distance(enemy, enemy.target) < 9) {
      enemy.target = kind.standOff ? pursuitWaypoint(enemy, p) : escapeWaypoint(enemy, p);
      enemy.replan = 0.26;
    }
    if (!enemy.target) return;
    const speed = kind.sprint && playerDistance < 135 ? kind.sprint : kind.speed;
    const heading = angleTo2(enemy, enemy.target);
    enemy.facing = heading;
    const step = speed * dt;
    const moved = moveActor(enemy, Math.cos(heading) * step, Math.sin(heading) * step, state2.enemies);
    if (Math.hypot(moved.x, moved.y) > step * 0.24) return;
    const side = enemy.index % 2 ? 1 : -1;
    for (const turn of [side, -side]) {
      const angle = heading + turn * 1.28;
      const x = Math.cos(angle) * step * 0.74;
      const y = Math.sin(angle) * step * 0.74;
      if (!canMove(enemy, enemy.x + x, enemy.y + y, state2.enemies)) continue;
      enemy.facing = angle;
      moveActor(enemy, x, y, state2.enemies);
      return;
    }
  }
  function separateEnemies(enemies, dt) {
    for (let i = 0; i < enemies.length; i++) {
      const a = enemies[i];
      if (!a.hp) continue;
      for (let j = i + 1; j < enemies.length; j++) {
        const b = enemies[j];
        if (!b.hp) continue;
        const gap = distance(a, b);
        const overlap = a.r + b.r + 5 - gap;
        if (overlap <= 0) continue;
        const angle = gap > 0.01 ? angleTo2(a, b) : 0;
        const correction = Math.min(overlap / 2, 104 * dt);
        const x = Math.cos(angle) * correction;
        const y = Math.sin(angle) * correction;
        moveActor(a, -x, -y, enemies);
        moveActor(b, x, y, enemies);
      }
    }
  }
  function inAttackArc(player, attack, target, reach, spread) {
    return distance(player, target) <= reach && Math.abs(wrapAngle2(angleTo2(player, target) - attack.angle)) <= spread && openSegment(player, target);
  }
  function registerCombo(state2) {
    state2.combo.count++;
    state2.combo.left = COMBO_WINDOW;
  }
  function defeatMinion(state2, enemy, rewarded = true) {
    enemy.hp = 0;
    enemy.fall = enemy.config.spirit ? 0 : 0.46;
    enemy.meleeWind = 0;
    if (enemy.config.spirit) cloud(state2, enemy);
    burst(state2, enemy.x, enemy.y - 9, 14, enemy.config.spirit ? "#90ccc0" : "#efbf85");
    if (!rewarded) return;
    state2.minionsLost++;
    const player = state2.player;
    player.dashCooldown *= 1 - DEFEAT_REFUND;
    player.chainCooldown *= 1 - DEFEAT_REFUND;
    player.shockCooldown *= 1 - DEFEAT_REFUND;
  }
  function countMinions(state2) {
    return state2.enemies.filter((enemy) => enemy.hp && enemy.config.minion).length;
  }
  function spawnReinforcements(state2, wave) {
    const open = (point) => legalPosition(point.x, point.y, 12) && distance(state2.player, point) >= 48 && state2.enemies.every((enemy) => !enemy.hp || distance(enemy, point) >= 34);
    let arrival = null;
    let spawned = 0;
    for (const type2 of wave.types) {
      const point = ENTRANCES[wave.entry].find(open);
      if (!point) break;
      const enemy = spawnEnemy({ ...point, type: type2 }, state2.nextEnemyIndex++);
      spawned++;
      state2.enemies.push(enemy);
      if (enemy.config.spirit) cloud(state2, enemy);
      burst(state2, point.x, point.y, 8, enemy.config.spirit ? "#9ac5b0" : "#e5aa75");
      arrival ?? (arrival = point);
    }
    if (arrival) cue(state2, arrival, wave.title);
    wave.types = wave.types.slice(spawned);
    return wave.types.length === 0;
  }
  function updateReinforcements(state2, dt) {
    for (const wave of state2.waves) {
      wave.delay -= dt;
      if (wave.delay <= 0 && spawnReinforcements(state2, wave)) wave.done = true;
    }
    state2.waves = state2.waves.filter((wave) => !wave.done);
  }
  function checkVictory(state2) {
    if (state2.enemies.some((enemy) => enemy.hp && !enemy.config.minion)) return;
    if (state2.scenario.id === "xuande") {
      for (const enemy of state2.enemies) {
        if (enemy.hp && enemy.config.minion) defeatMinion(state2, enemy, false);
      }
    } else if (countMinions(state2) || state2.waves.length) return;
    state2.mode = "victory";
    state2.projectiles.length = 0;
    state2.sigils.length = 0;
    state2.victory = 0;
  }
  function applyStrike(state2, enemy) {
    state2.attack.targets.add(enemy);
    state2.attack.connected = true;
    if (enemy.shield) {
      cue(state2, enemy, "\u62A4\u76FE\u683C\u6321\uFF01\u7528 Q \u98DE\u9501\u6216 E \u9707\u8361\u7834\u76FE", 1.55);
      burst(state2, enemy.x, enemy.y - 16, 12, "#ffe1a0");
      return false;
    }
    registerCombo(state2);
    const aim = angleTo2(state2.player, enemy);
    if (enemy.config.minion) {
      defeatMinion(state2, enemy);
    } else {
      enemy.hp--;
      enemy.hurt = 0.43;
      applyStun(enemy, 0.24, aim, 262);
      if (enemy.type === "lu" && enemy.hp) {
        state2.waves.push({ delay: 0.31, entry: "north", types: ["sentinel", "sentinel"], title: "\u6BBF\u95E8\u6697\u536B\u589E\u63F4" });
      }
      cue(state2, enemy, enemy.hp ? "\u64D2\u62FF\u547D\u4E2D" : "\u64D2\u83B7" + enemy.config.label);
    }
    burst(state2, enemy.x, enemy.y - 10, enemy.config.minion ? 10 : 19, "#f1be73");
    return true;
  }
  function strikeArc(state2, play) {
    const attack = state2.attack;
    if (!attack || attack.age < 0.033 || attack.age > 0.175) return;
    let hits = 0;
    let blocked = false;
    for (const enemy of state2.enemies) {
      if (!enemy.hp || attack.targets.has(enemy) || !enemy.shield && enemy.hurt > 0.03) continue;
      if (!inAttackArc(state2.player, attack, enemy, ATTACK_REACH + enemy.r, ATTACK_SPREAD)) continue;
      if (applyStrike(state2, enemy)) hits++;
      else blocked = true;
    }
    if (!hits) {
      if (blocked) play("playShaken");
      return;
    }
    checkVictory(state2);
    const final = state2.mode === "victory";
    state2.hitstop = HITSTOP;
    state2.shake = final ? 4.7 : Math.min(4.6, 3.2 + hits * 0.37);
    play("playGavel", final);
  }
  function applySkillStun(state2, enemy, duration, direction, force) {
    if (enemy.shield) {
      enemy.shield = false;
      enemy.shieldIn = SHIELD_RECOVERY;
      duration = 2.2;
      cue(state2, enemy, "\u91D1\u76FE\u5DF2\u7834", 1.05);
      burst(state2, enemy.x, enemy.y - 13, 24, "#ffe4a4");
    }
    if (enemy.type === "priest") state2.sigilIn = Math.max(state2.sigilIn, 0.6);
    applyStun(enemy, duration, direction, force);
  }
  function updateChain(state2, dt, play) {
    const chain = state2.chain;
    if (!chain || chain.fade) return;
    const length = Math.min(915 * dt, CHAIN_RANGE - chain.traveled);
    const target = {
      x: chain.x + Math.cos(chain.angle) * length,
      y: chain.y + Math.sin(chain.angle) * length
    };
    if (!legalPosition(target.x, target.y, 3) || !openSegment(chain, target, 3)) {
      chain.fade = 0.22;
      burst(state2, chain.x, chain.y - 7, 8, "#d2a06d");
      return;
    }
    Object.assign(chain, target);
    chain.traveled += length;
    const enemy = state2.enemies.filter((candidate) => candidate.hp && distance(chain, candidate) <= candidate.r + 5 && openSegment(chain, candidate)).sort((a, b) => distance(chain, a) - distance(chain, b))[0];
    if (enemy) {
      const shielded = enemy.shield;
      chain.target = enemy;
      chain.fade = 0.42;
      const pull = clamp2((distance(enemy, state2.player) - 27) * 12, 0, 535);
      applySkillStun(state2, enemy, 1.8, angleTo2(enemy, state2.player), pull);
      registerCombo(state2);
      if (!shielded) cue(state2, enemy, "\u98DE\u9501\u5B9A\u8EAB");
      burst(state2, enemy.x, enemy.y - 11, 12, "#e9c38b");
      play("playDiscover");
    } else if (chain.traveled >= CHAIN_RANGE) {
      chain.fade = 0.22;
    }
  }
  function castShock(state2, play) {
    const p = state2.player;
    p.shockCooldown = SHOCK_COOLDOWN;
    state2.wave = { x: p.x, y: p.y, age: 0 };
    state2.shake = Math.max(state2.shake, 3.2);
    cue(state2, p, "\u7EE3\u6625\u9707\u8361");
    function inWave(entity) {
      return distance(p, entity) <= SHOCK_RADIUS;
    }
    state2.projectiles = state2.projectiles.filter((shot) => {
      if (shot.returned || !inWave(shot)) return true;
      burst(state2, shot.x, shot.y, 6, "#eab98c");
      return false;
    });
    state2.sigils = state2.sigils.filter((sigil) => {
      if (!inWave(sigil)) return true;
      burst(state2, sigil.x, sigil.y, 12, "#eab98c");
      return false;
    });
    state2.smoke = state2.smoke.filter((patch) => !patch.hazard || !inWave(patch));
    for (const enemy of state2.enemies) {
      if (!enemy.hp || !inWave(enemy)) continue;
      registerCombo(state2);
      if (enemy.config.minion) defeatMinion(state2, enemy);
      else {
        applySkillStun(state2, enemy, 0.42, distance(p, enemy) < 0.01 ? p.facing : angleTo2(p, enemy), 378);
        burst(state2, enemy.x, enemy.y - 12, 14, "#f6bf85");
      }
    }
    checkVictory(state2);
    play("playGavel", state2.mode === "victory");
  }
  function hinderPlayer(state2, title, play) {
    const player = state2.player;
    if (player.dash > 0 || player.hitGrace > 0) return;
    player.slow = PLAYER_SLOW;
    player.hitGrace = 0.73;
    state2.shake = Math.max(state2.shake, 3.05);
    cue(state2, player, title);
    play("playShaken");
  }
  function updateProjectiles(state2, dt, play) {
    const p = state2.player;
    const attack = state2.attack;
    const parry = attack && attack.age <= 0.155;
    for (const shot of state2.projectiles) {
      shot.life -= dt;
      const target = shot.source;
      if (shot.returned) {
        if (!target.hp) {
          shot.life = 0;
          continue;
        }
        shot.angle += clamp2(wrapAngle2(angleTo2(shot, target) - shot.angle), -14 * dt, 14 * dt);
      }
      const speed = shot.returned ? 418 : PROJECTILES[shot.kind].speed;
      shot.x += Math.cos(shot.angle) * speed * dt;
      shot.y += Math.sin(shot.angle) * speed * dt;
      if (shot.returned) {
        if (distance(shot, target) > target.r + 9) continue;
        shot.life = 0;
        target.hurt = Math.max(target.hurt, 0.19);
        applyStun(target, 1.3, shot.angle, 145);
        registerCombo(state2);
        target.throwIn = target.config.interval;
        state2.shake = 2.8;
        cue(state2, target, target.config.label + "\u5931\u8861");
        burst(state2, target.x, target.y - 11, 17, "#f6ce86");
        play("playDiscover");
        continue;
      }
      if (parry && inAttackArc(p, attack, shot, PARRY_REACH, 1.13)) {
        shot.returned = true;
        shot.life = 2.1;
        shot.angle = angleTo2(shot, target);
        if (!attack.parried) {
          state2.shake = 2.1;
          cue(state2, p, "\u683C\u6321\u5F39\u53CD");
          play("playDiscover");
        }
        attack.parried = true;
        burst(state2, shot.x, shot.y, 12, "#ffe1a0");
        continue;
      }
      const hitsPlayer = p.dash <= 0 && distance(shot, p) <= p.r + 8;
      if (hitsPlayer || !legalPosition(shot.x, shot.y, 3)) {
        shot.life = 0;
        if (shot.kind === "smoke") {
          cloud(state2, shot, true);
          state2.smoke.at(-1).touched = hitsPlayer;
        }
        burst(state2, shot.x, shot.y, 7, shot.kind === "talisman" ? "#8bc3b7" : "#cd6c53");
        if (hitsPlayer) hinderPlayer(state2, PROJECTILES[shot.kind].cue, play);
      }
    }
    state2.projectiles = state2.projectiles.filter((shot) => shot.life > 0);
    if (p.dash > 0) return;
    for (const patch of state2.smoke) {
      if (patch.hazard && !patch.touched && distance(patch, p) <= 29) {
        patch.touched = true;
        hinderPlayer(state2, PROJECTILES.smoke.cue, play);
      }
    }
  }
  function updateFormation(state2, dt, play) {
    const [leader] = state2.enemies;
    const player = state2.player;
    state2.sigilIn -= dt;
    state2.summonIn -= dt;
    if (leader.stunned <= 0) {
      if (state2.sigilIn <= 0) {
        state2.sigilIn = SIGIL_INTERVAL;
        state2.sigils.push({ x: player.x, y: player.y, warning: 1, flash: 0.38 });
      }
      if (state2.summonIn <= 0) {
        state2.summonIn = SUMMON_INTERVAL;
        const ready = Math.min(SHADE_BATCH_SIZE, SHADE_CAPACITY - countMinions(state2));
        if (ready > 0 && state2.minionsLost && !state2.waves.length) {
          state2.waves.push({
            delay: 0,
            entry: "north",
            types: ["shade", "acolyte", "shade"].slice(0, ready),
            title: "\u5F71\u9635\u8865\u5458"
          });
          state2.minionsLost = 0;
        }
      }
    }
    for (const sigil of state2.sigils) {
      if (sigil.warning > 0 && (sigil.warning -= dt) <= 0) {
        const hits = player.dash <= 0 && distance(sigil, player) <= SIGIL_RADIUS;
        if (hits) hinderPlayer(state2, "\u7B26\u9635\u7F1A\u8DB3", play);
        burst(state2, sigil.x, sigil.y, 18, "#eaa675");
      }
      if (sigil.warning <= 0) sigil.flash -= dt;
    }
    state2.sigils = state2.sigils.filter((sigil) => sigil.flash > 0);
  }
  function updateRound(state2, input, dt, play) {
    state2.clock += dt;
    if (state2.combo.left > 0 && (state2.combo.left -= dt) <= 0) {
      state2.combo.count = 0;
      state2.combo.left = 0;
    }
    if (state2.mode === "victory") {
      state2.victory += dt;
    } else {
      state2.time -= dt;
      if (state2.time < 1e-6) {
        state2.time = 0;
        state2.mode = "timeout";
        return;
      }
    }
    if (state2.hitstop > 0) {
      const frozen = Math.min(dt, state2.hitstop);
      state2.hitstop -= frozen;
      dt -= frozen;
      if (!dt) return;
    }
    updateEffects(state2, dt);
    if (state2.mode === "victory") {
      for (const enemy of state2.enemies) {
        if (!enemy.config.minion) updateStun(enemy, dt);
      }
      advanceAttack(state2, dt);
      return;
    }
    updatePlayer(state2, input, dt, play);
    if (state2.mode !== "playing") return;
    input.dash = Math.max(0, input.dash - dt);
    input.shock = Math.max(0, input.shock - dt);
    if (input.attack && (input.attack.ttl -= dt) <= 0) input.attack = null;
    if (input.lock && (input.lock.ttl -= dt) <= 0) input.lock = null;
    updateChain(state2, dt, play);
    for (const enemy of state2.enemies) {
      if (enemy.hp) updateEnemy(state2, enemy, dt, play);
      else if (!enemy.config.minion) updateStun(enemy, dt);
    }
    separateEnemies(state2.enemies, dt);
    if (state2.scenario.id === "xuande") updateFormation(state2, dt, play);
    updateReinforcements(state2, dt);
    updateProjectiles(state2, dt, play);
    strikeArc(state2, play);
  }
  function box(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }
  function oval(ctx, x, y, rx, ry, color) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, TAU2);
    ctx.fillStyle = color;
    ctx.fill();
  }
  function stroke(ctx, points, color, width = 1) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (const point of points.slice(1)) ctx.lineTo(...point);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }
  function shape(ctx, points, fill, outline) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (const point of points.slice(1)) ctx.lineTo(...point);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (outline) {
      ctx.strokeStyle = outline;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }
  function type(ctx, text, x, y, color, font, align = "center") {
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = "middle";
    ctx.fillText(text, x, y);
  }
  function ramp(ctx, x1, y1, x2, y2, stops) {
    const gradient = ctx.createLinearGradient(x1, y1, x2, y2);
    for (const [offset, color] of stops) gradient.addColorStop(offset, color);
    return gradient;
  }
  function pool(ctx, x, y, rx, ry, stops) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(rx, ry);
    const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    for (const [offset, color] of stops) gradient.addColorStop(offset, color);
    oval(ctx, 0, 0, 1, 1, gradient);
    ctx.restore();
  }
  function paintFloor(ctx) {
    const rng = random(72831);
    const woods = ["#43292e", "#38262e", "#492d32", "#3d262b", "#473134", "#452a31"];
    box(ctx, 0, 0, WIDTH2, HEIGHT2, "#291c24");
    box(ctx, 46, 112, 768, 325, "#3d2930");
    ctx.save();
    ctx.beginPath();
    ctx.rect(46, 112, 768, 325);
    ctx.clip();
    for (let row = 0; row < 14; row++) {
      const y = 111 + row * 25;
      for (let x = 46 - row % 3 * 55; x < 814; ) {
        const width = 128 + Math.floor(rng() * 108);
        box(ctx, x, y, width - 1, 24, woods[Math.floor(rng() * woods.length)]);
        stroke(ctx, [[x, y + 0.5], [x + width, y + 0.5]], "#201620");
        stroke(ctx, [[x, y + 1.5], [x + width, y + 1.5]], "#ffbc7a1e");
        for (let i = 0; i < 13; i++) {
          const sx = x + 3 + rng() * 16;
          const sy = y + 3 + rng() * 19;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.bezierCurveTo(sx + width * 0.2, sy - 3 * rng(), x + width * 0.64, sy + 4 * rng(), x + width - 5, sy - rng() * 2);
          ctx.strokeStyle = i % 3 ? "#160c1837" : "#ffd08d22";
          ctx.lineWidth = 0.45 + rng() * 0.45;
          ctx.stroke();
        }
        if (rng() > 0.36) {
          const kx = x + 31 + rng() * (width - 64);
          const ky = y + 7 + rng() * 10;
          oval(ctx, kx, ky, 9, 1.4, "#291b2277");
          oval(ctx, kx + 1, ky + 1, 15, 2.8, "#d689641b");
          oval(ctx, kx, ky, 3, 1.1, "#1c121e99");
        }
        x += width;
      }
    }
    box(ctx, 46, 112, 768, 325, ramp(ctx, 0, 112, 0, 437, [
      [0, "#160f1d99"],
      [0.19, "#25192912"],
      [0.58, "#170e2615"],
      [1, "#150d1e8c"]
    ]));
    shape(
      ctx,
      [[377, 113], [483, 113], [548, 260], [312, 260]],
      ramp(ctx, 0, 113, 0, 260, [[0, "#acbed534"], [1, "#7e809c00"]])
    );
    pool(ctx, 430, 119, 160, 132, [[0, "#9ab1d231"], [0.54, "#8c9bb418"], [1, "#8c9bb400"]]);
    for (const x of [127, 733]) {
      for (const y of [197, 347]) {
        pool(ctx, x, y, 128, 94, [[0, "#ffc1734c"], [0.28, "#e8a05236"], [0.64, "#b778491c"], [1, "#aa724900"]]);
        pool(ctx, x, y, 57, 37, [[0, "#ffd4981b"], [1, "#ffd49800"]]);
      }
    }
    ctx.lineWidth = 1;
    ctx.strokeStyle = "#ae794c65";
    ctx.strokeRect(75.5, 123.5, 709, 300);
    ctx.strokeStyle = "#d6ac6a2c";
    ctx.strokeRect(80.5, 128.5, 699, 290);
    for (const x of [82, 778]) {
      const dir = x === 82 ? 1 : -1;
      for (const y of [133, 414]) {
        const v = y < 200 ? 1 : -1;
        stroke(ctx, [
          [x, y + 23 * v],
          [x, y],
          [x + 27 * dir, y],
          [x + 27 * dir, y + 8 * v],
          [x + 10 * dir, y + 8 * v],
          [x + 10 * dir, y + 17 * v],
          [x + 20 * dir, y + 17 * v]
        ], "#d4a06276");
      }
    }
    for (const p of PILLARS2) {
      pool(ctx, p.x + 9, p.y + 3, 53, 25, [[0, "#1a121bb5"], [0.56, "#1e131e82"], [1, "#1b142100"]]);
      ctx.strokeStyle = "#d59d6951";
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, 26, 13, 0, 0, TAU2);
      ctx.stroke();
    }
    ctx.restore();
    for (const [x, width] of [[27, 46], [787, 46]]) {
      box(ctx, x, 63, width, 374, ramp(
        ctx,
        x,
        0,
        x + width,
        0,
        [[0, "#221723"], [0.49, "#3e2730"], [0.91, "#352129"], [1, "#251923"]]
      ));
      box(ctx, x + 4, 63, 1, 372, "#b37d4d4b");
      box(ctx, x + width - 6, 63, 2, 372, "#130e19");
    }
  }
  function paintGate(ctx) {
    box(ctx, 73, 61, 714, 58, ramp(
      ctx,
      0,
      61,
      0,
      119,
      [[0, "#39242d"], [0.78, "#2e2027"], [1, "#231821"]]
    ));
    for (const x of [90, 160, 230, 300, 490, 560, 630, 700]) {
      ctx.strokeStyle = "#92604265";
      ctx.strokeRect(x + 0.5, 75.5, 60, 27);
      ctx.strokeStyle = "#b88a561f";
      ctx.strokeRect(x + 4.5, 79.5, 52, 19);
      stroke(ctx, [[x + 13, 96], [x + 21, 89], [x + 30, 96], [x + 39, 89], [x + 47, 96]], "#93674455");
    }
    box(ctx, 73, 114, 714, 4, "#7d5145");
    box(ctx, 73, 117, 714, 2, "#a16e4f75");
    shape(ctx, [[345, 69], [515, 69], [538, 119], [322, 119]], "#291f28", "#ab774b");
    box(ctx, 356, 76, 148, 45, ramp(ctx, 0, 78, 0, 121, [[0, "#303242"], [0.6, "#43506a"], [1, "#64798a"]]));
    shape(
      ctx,
      [[356, 116], [374, 103], [394, 108], [415, 98], [452, 113], [478, 100], [504, 111], [504, 122], [356, 122]],
      "#303447"
    );
    oval(ctx, 455, 99, 7.5, 7.5, "#c9d1c5");
    for (const x of [345, 503]) {
      box(ctx, x, 72, 12, 50, ramp(ctx, x, 0, x + 12, 0, [[0, "#51272d"], [0.4, "#925044"], [1, "#4b2930"]]));
      box(ctx, x + 2, 75, 1, 44, "#c19158");
      box(ctx, x - 2, 116, 16, 4, "#ae7b4a");
    }
    shape(ctx, [[334, 68], [526, 68], [518, 73], [342, 73]], "#834b38", "#c29359");
    box(ctx, 392, 68, 76, 21, "#25191f");
    ctx.strokeStyle = "#b98b51";
    ctx.strokeRect(392.5, 68.5, 75, 20);
    type(ctx, "\u89C2 \u661F \u53F0", 430, 79, "#ebc98a", "bold 12px " + SERIF);
    shape(ctx, [[350, 121], [510, 121], [523, 128], [337, 128]], "#747078", "#a99a81");
    stroke(ctx, [[341, 131], [519, 131]], "#c2b39946");
  }
  function paintLantern(ctx, x, y) {
    pool(ctx, x, y + 1, 30, 33, [[0, "#ffba6577"], [1, "#ffba6500"]]);
    stroke(ctx, [[x, y - 24], [x, y - 8]], "#9d6947", 1.4);
    oval(ctx, x, y, 9, 11, ramp(ctx, x - 9, y, x + 9, y, [[0, "#ba593a"], [0.53, "#fbc276"], [1, "#a24533"]]));
    for (const dx of [-5, 5]) {
      ctx.beginPath();
      ctx.moveTo(x, y - 10);
      ctx.quadraticCurveTo(x + dx * 1.9, y, x, y + 10);
      ctx.strokeStyle = "#8c4037a6";
      ctx.stroke();
    }
    box(ctx, x - 5, y - 11, 10, 2, "#d8a05d");
    box(ctx, x - 5, y + 8, 10, 2, "#d8a05d");
    stroke(ctx, [[x, y + 10], [x, y + 16]], "#e28752", 1.2);
    shape(ctx, [[x - 1, y + 14], [x + 1, y + 14], [x + 2, y + 19], [x - 2, y + 19]], "#b84d3e");
  }
  function createBackdrop(doc) {
    const canvas = doc.createElement("canvas");
    canvas.width = WIDTH2 * 2;
    canvas.height = HEIGHT2 * 2;
    const ctx = canvas.getContext("2d");
    ctx.scale(2, 2);
    paintFloor(ctx);
    paintGate(ctx);
    for (const x of [60, 800]) {
      paintLantern(ctx, x, 183);
      paintLantern(ctx, x, 333);
    }
    const dust = random(82);
    for (let i = 0; i < 1150; i++) {
      box(ctx, 75 + dust() * 710, 132 + dust() * 290, 1 + dust() * 1.3, 0.6, i % 3 ? "#edbc8a11" : "#190f1a32");
    }
    return canvas;
  }
  function paintPillar(ctx, p) {
    const { x, y } = p;
    oval(ctx, x, y + 3, 23, 10, "#271c25");
    oval(ctx, x, y, 22, 8, "#7d6158");
    oval(ctx, x, y - 2, 19, 6, "#b48d65");
    const lacquer = ramp(ctx, x - 15, 0, x + 15, 0, [
      [0, "#542531"],
      [0.24, "#9f4941"],
      [0.4, "#bd6551"],
      [0.72, "#8c3838"],
      [1, "#4e252e"]
    ]);
    box(ctx, x - 15, y - 66, 30, 61, lacquer);
    oval(ctx, x, y - 6, 15, 5, lacquer);
    oval(ctx, x, y - 66, 15, 5, "#ba6a51");
    for (const dx of [-9, -6, 7, 11]) {
      stroke(ctx, [[x + dx, y - 59], [x + dx, y - 14]], dx < 0 ? "#efad763f" : "#44212c68");
    }
    for (const offset of [-63, -52, -12, -7]) {
      box(ctx, x - 16, y + offset, 32, 2, ramp(
        ctx,
        x - 16,
        0,
        x + 16,
        0,
        [[0, "#77503a"], [0.34, "#ecbc76"], [1, "#86603d"]]
      ));
    }
    for (const offset of [-43, -30]) {
      shape(
        ctx,
        [[x, y + offset - 5], [x + 4, y + offset], [x, y + offset + 5], [x - 4, y + offset]],
        "#672d35",
        "#d7a261"
      );
    }
    ctx.strokeStyle = "#c19154";
    ctx.beginPath();
    ctx.ellipse(x, y - 67, 14, 4, 0, 0, TAU2);
    ctx.stroke();
  }
  function paintActor(ctx, actor, kind, clock) {
    const { x, y, facing, step } = actor;
    const colors = ROBES[kind];
    const stride = Math.sin(step) * 2.8;
    const side = Math.cos(facing);
    const up = Math.sin(facing) < -0.35;
    ctx.save();
    ctx.translate(x, y);
    if (kind !== "ghost") {
      oval(ctx, 0, 1, 19, 7, "#1b131db5");
      if (kind === "guard") {
        ctx.beginPath();
        ctx.ellipse(0, 1, 18, 8, 0, 0, TAU2);
        ctx.strokeStyle = "#eac17d9e";
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }
    ctx.rotate(side * 0.12);
    oval(ctx, -6, -1 + stride, 4.1, 6, "#241c27");
    oval(ctx, 6, -1 - stride, 4.1, 6, "#281f2a");
    const fabric = ramp(ctx, -15, -25, 16, -4, [[0, colors.shade], [0.48, colors.light], [1, colors.shade]]);
    shape(ctx, [
      [-6, -37],
      [-14, -33],
      [-19, -19],
      [-12, -16],
      [-14, -6],
      [-4, -3],
      [5, -6],
      [15, -4],
      [12, -17],
      [18, -19],
      [14, -33],
      [6, -37]
    ], fabric, colors.edge);
    stroke(ctx, [[-13, -29], [-15, -21], [-12, -17]], colors.edge);
    stroke(ctx, [[13, -29], [15, -21], [12, -17]], colors.edge);
    shape(ctx, [[-8, -34], [0, -28], [7, -34], [6, -30], [-2, -24], [-5, -27]], colors.collar);
    if (kind === "guard" || kind === "ghost") {
      shape(ctx, [
        [-10, -16],
        [-5, -13],
        [1, -18],
        [7, -17],
        [11, -12],
        [4, -13],
        [-1, -10],
        [-7, -11]
      ], "#e8b267", "#f7c781");
      stroke(ctx, [[-6, -12], [-10, -9], [-9, -6]], colors.edge);
    } else {
      shape(ctx, [[-6, -18], [6, -18], [6, -9], [-6, -9]], "#b7ab7c", "#e0bf7c");
      stroke(ctx, [[-4, -11], [0, -15], [4, -11]], "#476368", 1.2);
    }
    shape(ctx, [[-11, -22], [10, -22], [11, -19], [-11, -19]], colors.belt);
    box(ctx, -2, -22, 4, 3, colors.collar);
    oval(ctx, side * 2, -37, 7.5, 9, up ? "#49303a" : "#d6a47b");
    if (!up) oval(ctx, side * 3, -36, 5.3, 3.7, "#e9b98e");
    const official = kind === "boss" || kind === "archivist";
    oval(ctx, side * 2, -43, official ? 12 : 10.5, 5.1, colors.hat);
    if (official) {
      stroke(ctx, [[-22, -41], [-15, -45], [-6, -44]], "#37333c", 2.7);
      stroke(ctx, [[6, -44], [15, -45], [22, -41]], "#37333c", 2.7);
    } else if (kind === "priest" || kind === "shade" || kind === "acolyte") {
      shape(ctx, [[-11, -41], [-9, -49], [0, -54], [9, -49], [11, -41]], colors.hat, colors.edge);
      stroke(ctx, [[-7, -45], [0, -49], [7, -45]], colors.collar, 1.3);
    } else {
      shape(ctx, [[-9, -42], [-7, -51], [5, -52], [10, -43]], colors.hat, colors.edge);
      stroke(ctx, [[-1, -51], [3, -55], [7, -57]], "#bd5344", 1.7);
    }
    if (actor.hurt > 0.09 && Math.sin(actor.hurt * 39) > 0) oval(ctx, 0, -24, 15, 23, "#ffba7558");
    if (actor.stunned > 0.3) {
      for (let i = 0; i < 3; i++) {
        const angle = clock * 4 + i * TAU2 / 3;
        const sx = Math.cos(angle) * 15;
        const sy = -52 + Math.sin(angle) * 5;
        shape(ctx, [[sx, sy - 3], [sx + 2, sy], [sx, sy + 3], [sx - 2, sy]], "#f3cb82");
      }
    }
    ctx.restore();
  }
  function segments(ctx, x, y, width, height, hp, maxHp, lit) {
    const gap = width > 70 ? 5 : 3;
    const size = (width - gap * (maxHp - 1)) / maxHp;
    for (let i = 0; i < maxHp; i++) {
      const left = x + (size + gap) * i;
      const outline = i < hp ? "#e6af73" : "#78564c";
      shape(
        ctx,
        [[left + 2, y], [left + size, y], [left + size - 2, y + height], [left, y + height]],
        i < hp ? lit : "#35242d",
        outline
      );
    }
  }
  function paintTelegraph(ctx, enemy) {
    if (enemy.meleeWind > 0) {
      const progress2 = 1 - enemy.meleeWind / 0.27;
      ctx.save();
      ctx.translate(enemy.x, enemy.y - 4);
      ctx.rotate(enemy.aim);
      ctx.globalAlpha = 0.42 + progress2 * 0.55;
      ctx.beginPath();
      ctx.arc(0, 0, 34, -0.52, 0.52);
      ctx.strokeStyle = "#ff9a75";
      ctx.lineWidth = 2;
      ctx.stroke();
      stroke(ctx, [[28, -5], [36, 0], [28, 5]], "#f6bf92");
      ctx.restore();
      return;
    }
    if (enemy.throwIn > TELEGRAPH_TIME || enemy.stunned > 0) return;
    const { x, y, aim } = enemy;
    const progress = 1 - enemy.throwIn / TELEGRAPH_TIME;
    const fan = PROJECTILES[enemy.config.projectile].spread;
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = 0.54 + progress * 0.46;
    for (const spread of fan) {
      ctx.save();
      ctx.rotate(aim + spread);
      shape(
        ctx,
        [[12, -4], [79, -7], [91, 0], [79, 7], [12, 4]],
        ramp(ctx, 12, 0, 91, 0, [[0, "#d95a411e"], [1, "#ee735d85"]])
      );
      ctx.setLineDash([5, 5]);
      stroke(ctx, [[15, 0], [84, 0]], "#ffae8a", 1.4);
      ctx.setLineDash([]);
      stroke(ctx, [[77, -7], [89, 0], [77, 7]], "#ffc19b", 1.7);
      ctx.restore();
    }
    ctx.restore();
  }
  function paintSmoke(ctx, cloud2) {
    const progress = 1 - cloud2.life / 0.78;
    const size = 11 + progress * 29;
    ctx.save();
    ctx.globalAlpha = Math.pow(1 - progress, 1.4);
    const hue = cloud2.hazard ? [[0, "#aa635a86"], [0.6, "#8a56726e"], [1, "#68415c00"]] : [[0, "#81ac9a7a"], [0.6, "#527c797a"], [1, "#38565900"]];
    pool(ctx, cloud2.x, cloud2.y, size * 1.25, size * 0.86, hue);
    for (let i = 0; i < 4; i++) {
      const angle = cloud2.phase + i * TAU2 / 4;
      const tint = cloud2.hazard ? i % 2 ? "#a5626963" : "#b56f6668" : "#83b19d63";
      oval(
        ctx,
        cloud2.x + Math.cos(angle) * size * 0.52,
        cloud2.y + Math.sin(angle) * size * 0.37,
        size * 0.47,
        size * 0.3,
        tint
      );
    }
    ctx.restore();
  }
  function paintProjectile(ctx, shot) {
    ctx.save();
    ctx.translate(shot.x, shot.y - (shot.returned ? 15 : 4));
    ctx.rotate(shot.angle);
    const bright = shot.returned ? "#ffde93" : shot.kind === "talisman" ? "#a0d7c2" : "#ff8c73";
    const trail = ramp(
      ctx,
      -42,
      0,
      4,
      0,
      [[0, "#ec534400"], [0.56, shot.returned ? "#ddac565e" : "#d3504e8d"], [1, bright]]
    );
    shape(ctx, [[-43, 0], [-10, -5], [5, -5], [9, 0], [5, 5], [-10, 5]], trail);
    if (shot.kind === "dart" || shot.kind === "singleDart") {
      shape(
        ctx,
        [[10, 0], [3, 2], [2, 7], [-2, 3], [-8, 0], [-2, -3], [2, -7], [3, -2]],
        "#697176",
        bright
      );
      stroke(ctx, [[-4, 0], [7, 0]], "#ffe0bb", 1.2);
    } else if (shot.kind === "talisman") {
      shape(ctx, [[-7, -4], [7, -5], [9, 4], [-8, 5]], "#719b88", bright);
      stroke(ctx, [[-3, -2], [4, -2], [4, 1], [-2, 1], [2, 3]], "#e9d5a0");
    } else {
      oval(ctx, 0, 0, 6.5, 5.2, shot.returned ? "#935d3b" : "#783444");
      stroke(ctx, [[-3.5, -4.6], [-3.5, 4.9], [2.4, 4.7], [2.4, -4.4]], bright);
      oval(ctx, 5, -1, 2.4, 2.4, "#fff1c2");
    }
    ctx.restore();
  }
  function paintShield(ctx, enemy, clock) {
    const { x, y } = enemy;
    pool(ctx, x, y - 16, 38, 33, [[0, "#efc57528"], [0.74, "#cfad6244"], [1, "#e6bd6900"]]);
    ctx.beginPath();
    ctx.ellipse(x, y - 11, 27, 22, 0, 0, TAU2);
    ctx.strokeStyle = "#f1cb828c";
    ctx.lineWidth = 1.4;
    ctx.stroke();
    for (let i = 0; i < 4; i++) {
      const angle = clock * 1.3 + i * TAU2 / 4;
      const sx = x + Math.cos(angle) * 27;
      const sy = y - 11 + Math.sin(angle) * 22;
      shape(ctx, [[sx, sy - 4], [sx + 2.5, sy], [sx, sy + 4], [sx - 2.5, sy]], "#f4d192");
    }
  }
  function paintSigil(ctx, sigil) {
    const charging = sigil.warning > 0;
    const radius = SIGIL_RADIUS;
    ctx.save();
    ctx.translate(sigil.x, sigil.y);
    ctx.globalAlpha = charging ? 0.74 + (1 - sigil.warning) * 0.24 : sigil.flash / 0.38;
    const haze = ctx.createRadialGradient(0, 0, 3, 0, 0, radius);
    haze.addColorStop(0, charging ? "#aa493934" : "#fcc879ad");
    haze.addColorStop(0.76, "#a73b4665");
    haze.addColorStop(1, "#e26a595c");
    oval(ctx, 0, 0, radius, radius, haze);
    ctx.strokeStyle = "#ed846a";
    ctx.lineWidth = charging ? 1 : 4;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, TAU2);
    ctx.stroke();
    if (charging) {
      ctx.strokeStyle = "#ffb67e";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, 9 + (radius - 9) * sigil.warning, 0, TAU2);
      ctx.stroke();
    }
    shape(ctx, [[0, -25], [25, 0], [0, 25], [-25, 0]], "#9f40453b", "#db7d64c7");
    for (let i = 0; i < 4; i++) {
      ctx.rotate(TAU2 / 4);
      stroke(ctx, [[-8, -31], [8, -31], [8, -37], [4, -37], [4, -39]], "#f8aa7dcc", 1.2);
    }
    type(ctx, "\u7F1A", 0, 1, "#ffb28b", "bold 24px " + SERIF);
    ctx.restore();
  }
  function paintChain(ctx, player, chain) {
    const end = chain.target || chain;
    const from = openSegment(player, end, 1) ? player : chain.origin;
    const span = distance(from, end);
    if (span < 2) return;
    const angle = angleTo2(from, end);
    ctx.save();
    ctx.translate(from.x, from.y - 9);
    ctx.rotate(angle);
    ctx.globalAlpha = chain.fade > 0 ? Math.min(1, chain.fade * 5.7) : 1;
    stroke(ctx, [[0, 0], [span, 0]], "#32292f", 4.1);
    stroke(ctx, [[0, 0], [span, 0]], "#dda96995", 1);
    for (let along = 5; along < span - 4; along += 7) {
      ctx.beginPath();
      ctx.ellipse(along, 0, 4, along % 2 ? 2.2 : 1.15, -0.25, 0, TAU2);
      ctx.lineWidth = 1.35;
      ctx.strokeStyle = "#d5b288";
      ctx.stroke();
    }
    shape(ctx, [
      [span + 7, 0],
      [span + 1, -5],
      [span - 5, -5],
      [span, -2],
      [span + 2, 0],
      [span, 2],
      [span - 5, 5],
      [span + 1, 5]
    ], "#a37b55", "#f4ce8a");
    ctx.restore();
  }
  function paintWave(ctx, wave) {
    const progress = wave.age / 0.46;
    const radius = Math.max(3, SHOCK_RADIUS * (1 - Math.pow(1 - progress, 2.4)));
    ctx.save();
    ctx.translate(wave.x, wave.y);
    ctx.globalAlpha = Math.pow(1 - progress, 0.9);
    pool(ctx, 0, 0, radius, radius, [[0, "#b64b3600"], [0.57, "#bd604000"], [0.93, "#ed8c5c54"], [1, "#ffda9a00"]]);
    for (const [spread, lift, color, width] of [[1, 2, "#b2473aab", 6], [1, -2, "#fbd28b", 1.8], [0.86, 1, "#e68557b5", 1.4]]) {
      ctx.beginPath();
      ctx.ellipse(0, lift, radius * spread, radius * spread * 0.94, 0, 0, TAU2);
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.stroke();
    }
    ctx.restore();
  }
  function paintFallen(ctx, enemy) {
    const { x, y } = enemy;
    const robe = ROBES[enemy.config.robe];
    oval(ctx, x, y + 1, 18, 6, "#1b131db5");
    shape(
      ctx,
      [[x - 14, y], [x - 10, y - 9], [x + 1, y - 13], [x + 11, y - 9], [x + 14, y]],
      robe.shade,
      robe.edge
    );
    oval(ctx, x + 3, y - 11, 8, 3.5, robe.hat);
  }
  function paintAttack(ctx, p, attack) {
    const progress = clamp2(attack.age / ATTACK_TIME, 0, 1);
    const fade = Math.pow(1 - progress, 0.76);
    const radius = attack.connected ? ATTACK_REACH + 3 : 36 + Math.min(1, progress * 3.2) * 48;
    const from = attack.angle - 1.36 + progress * 0.96;
    const to = attack.angle + 0.52 + progress * 0.71;
    ctx.save();
    ctx.translate(p.x, p.y - 5);
    ctx.globalAlpha = fade;
    const gradient = ctx.createRadialGradient(0, 0, radius * 0.63, 0, 0, radius);
    gradient.addColorStop(0, "#bb403100");
    gradient.addColorStop(0.64, "#dc6248a6");
    gradient.addColorStop(1, "#ffdb92");
    ctx.beginPath();
    ctx.arc(0, 0, radius, from, to);
    ctx.arc(0, 0, radius * 0.64, to - 0.13, from + 0.3, true);
    ctx.closePath();
    ctx.fillStyle = gradient;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, 0, radius, from + 0.4, to);
    ctx.strokeStyle = "#fff0bf";
    ctx.lineWidth = attack.connected ? 2.8 : 1.8;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.89, from + 0.22, to - 0.15);
    ctx.strokeStyle = "#f4b97fba";
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();
  }
  function keycap(ctx, label, x, center, width) {
    box(ctx, x, center - 10, width, 20, "#513732");
    ctx.strokeStyle = "#b68b5a";
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, center - 9.5, width - 1, 19);
    type(ctx, label, x + width / 2, center, "#f3d8a1", "600 12px " + SANS);
  }
  function paintHud(ctx, state2) {
    const [leader, escort] = state2.enemies;
    const p = state2.player;
    const brass = "#e1b677";
    const pale = "#f6dfb4";
    const header = ramp(ctx, 0, 0, 0, 64, [[0, "#3f262e"], [0.63, "#31232d"], [1, "#291d27"]]);
    box(ctx, 0, 0, WIDTH2, 64, header);
    box(ctx, 12, 8, 836, 1, "#b482544c");
    box(ctx, 0, 62, WIDTH2, 1, "#d4a4699c");
    box(ctx, 0, 63, WIDTH2, 2, "#221720");
    shape(ctx, [[23, 23], [44, 22], [46, 43], [23, 45]], "#a7473a", "#d98b61");
    type(ctx, "\u4EE4", 34, 34, "#f5d2a6", "bold 17px " + SERIF);
    type(ctx, state2.scenario.title, 56, 26, pale, "bold 22px " + SERIF, "left");
    const count = countMinions(state2);
    const crowd = state2.scenario.crowdLabel + " " + count + " \u4EBA" + (!count && state2.waves.length ? " \xB7 \u5C06\u81F3" : "");
    type(ctx, crowd, 57, 46, count ? brass : "#bc9a77", "12px " + SANS, "left");
    const stamina = ramp(ctx, 0, 36, 0, 46, [[0, "#df805c"], [0.48, "#ac5042"], [1, "#834039"]]);
    const headerHealth = (enemy, label, x, w) => {
      type(ctx, label + "  " + enemy.hp + "/" + enemy.config.hp, x, 23, pale, "600 15px " + SANS);
      segments(ctx, x - w / 2, 36, w, 10, enemy.hp, enemy.config.hp, stamina);
    };
    if (state2.scenario.id === "dingling") {
      headerHealth(leader, "\u771F\u51F6 \xB7 \u9646\u627F\u6069  \u4F53\u529B", 430, 184);
    } else if (state2.scenario.id === "yongling") {
      headerHealth(leader, "\u4E3B\u72AF \xB7 " + leader.config.name, 351, 128);
      headerHealth(escort, "\u62A4\u536B \xB7 " + escort.config.name, 534, 99);
    } else {
      headerHealth(leader, "\u767D\u83B2\u5996\u9053", 362, 132);
      type(
        ctx,
        leader.shield ? "\u25C7 \u62A4\u4F53\u91D1\u76FE" : "\u25C7 \u91D1\u76FE\u5DF2\u7834",
        525,
        34,
        leader.shield ? "#efc980" : "#c98d6f",
        "600 14px " + SANS
      );
    }
    const time = String(Math.ceil(state2.time)).padStart(2, "0");
    type(ctx, time, 698, 33, state2.time <= 10 ? "#ff9d80" : pale, '600 27px "Georgia", serif');
    type(ctx, "\u79D2", 719, 36, brass, "13px " + SANS, "left");
    type(ctx, "\u8FDE\u65A9 " + state2.combo.count + "\xD7", 763, 34, state2.combo.count ? "#ffd399" : "#bc9a77", "11px " + SANS);
    stroke(ctx, [[664, 20], [664, 46]], "#b2835661");
    box(ctx, 0, 438, WIDTH2, 42, ramp(ctx, 0, 438, 0, 480, [[0, "#36242c"], [1, "#281d27"]]));
    box(ctx, 0, 438, WIDTH2, 1, "#c7955f9e");
    keycap(ctx, "WASD", 24, 458, 47);
    type(ctx, "\u79FB\u52A8", 79, 458, pale, "13px " + SANS, "left");
    const skills = [
      ["SPACE / SHIFT", "\u51B2\u523A\u95EA\u907F", 128, 86, 144, p.dashCooldown, DASH_COOLDOWN],
      ["\u5DE6\u952E / J", "\u64D2\u62FF\u4E0E\u5F39\u53CD", 293, 62, 147, p.attackCooldown, ATTACK_COOLDOWN],
      ["Q", "\u9526\u8863\u98DE\u9501", 480, 24, 143, p.chainCooldown, CHAIN_COOLDOWN],
      ["E", "\u7EE3\u6625\u9707\u8361", 659, 24, 168, p.shockCooldown, SHOCK_COOLDOWN]
    ];
    skills.forEach(([key, label, x, cap, width, cooldown, limit], index) => {
      keycap(ctx, key, x, 457, cap);
      type(ctx, label, x + cap + 8, 457, pale, "13px " + SANS, "left");
      box(ctx, x, 471, width, 2, "#825e4866");
      box(ctx, x, 471, width * clamp2(1 - cooldown / limit, 0, 1), 2, brass);
      if (index >= 2 && cooldown > 0.04) {
        type(ctx, cooldown.toFixed(1) + "s", x + width - 2, 457, brass, "11px " + SANS, "right");
      }
    });
    for (const x of [116, 278, 462, 640]) {
      shape(ctx, [[x, 453], [x + 3, 458], [x, 463], [x - 3, 458]], "#ae814f85");
    }
  }
  function paintCombo(ctx, combo, reducedMotion) {
    if (!combo.count) return;
    const title = (combo.count >= 8 ? "\u52BF\u5982\u7834\u7AF9 " : "\u8FDE\u65A9 ") + combo.count + "\xD7\uFF01";
    const age = COMBO_WINDOW - combo.left;
    const scale = reducedMotion ? 1 : 1 + 0.15 * Math.max(0, 1 - age * 5);
    ctx.save();
    ctx.translate(824, 98);
    ctx.scale(scale, scale);
    ctx.font = "bold 27px " + SERIF;
    const width = Math.max(122, ctx.measureText(title).width + 26);
    ctx.globalAlpha = clamp2(combo.left * 3.6, 0, 1);
    shape(
      ctx,
      [[-width + 6, -18], [0, -18], [0, 18], [-width, 18]],
      ramp(ctx, -width, 0, 0, 0, [[0, "#5b283400"], [0.29, "#763036dc"], [1, "#9b433bea"]])
    );
    stroke(ctx, [[-width + 13, -17], [-1, -17], [-1, 17]], "#dca76fb4");
    type(ctx, title, -11, 0, "#ffe0a0", "bold 27px " + SERIF, "right");
    box(ctx, -width + 13, 17, (width - 15) * combo.left / COMBO_WINDOW, 2, "#efbd7b");
    ctx.restore();
  }
  function paintVictory(ctx, state2, stamp, reducedMotion) {
    const elapsed = state2.victory;
    const scale = reducedMotion ? 1 : 1 + 0.32 * Math.exp(-elapsed * 12) * Math.cos(elapsed * 25);
    box(ctx, 0, 64, WIDTH2, 374, "#2115218c");
    ctx.save();
    ctx.translate(430, 247);
    ctx.scale(scale, scale);
    if (!reducedMotion) ctx.rotate(-0.049);
    ctx.globalAlpha = clamp2(0.25 + elapsed * 12, 0, 1);
    ctx.drawImage(stamp, -173, -73, 346, 146);
    ctx.restore();
  }
  function createStamp(doc, [title, prize]) {
    const canvas = doc.createElement("canvas");
    canvas.width = 692;
    canvas.height = 292;
    const ctx = canvas.getContext("2d");
    ctx.scale(2, 2);
    const rng = random(18889);
    box(ctx, 4, 5, 338, 136, "#853730");
    box(ctx, 9, 10, 328, 125, ramp(
      ctx,
      9,
      0,
      337,
      120,
      [[0, "#bd5946"], [0.48, "#a64638"], [1, "#863730"]]
    ));
    ctx.strokeStyle = "#f1c88f";
    ctx.lineWidth = 3;
    ctx.strokeRect(13.5, 14.5, 319, 116);
    ctx.lineWidth = 0.8;
    ctx.strokeRect(19.5, 20.5, 307, 104);
    type(ctx, title, 173, 61, "#fbe2b3", "bold 48px " + SERIF);
    stroke(ctx, [[109, 92], [237, 92]], "#e5aa76bf");
    type(ctx, prize, 173, 109, "#f3d19a", "bold 21px " + SERIF);
    for (let i = 0; i < 760; i++) {
      const x = 6 + rng() * 334;
      const y = 7 + rng() * 133;
      box(ctx, x, y, 0.6 + rng() * 2.5, 0.45 + rng() * 0.8, i % 3 ? "#5a292650" : "#ffcc9636");
    }
    return canvas;
  }
  function createPillarSprite(doc) {
    const canvas = doc.createElement("canvas");
    canvas.width = 100;
    canvas.height = 178;
    const ctx = canvas.getContext("2d");
    ctx.scale(2, 2);
    paintPillar(ctx, { x: 25, y: 74 });
    return canvas;
  }
  function paintFrame(ctx, canvas, backdrop, pillarSprite, stamp, state2, reducedMotion) {
    ctx.setTransform(canvas.width / WIDTH2, 0, 0, canvas.height / HEIGHT2, 0, 0);
    ctx.drawImage(backdrop, 0, 0, WIDTH2, HEIGHT2);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 64, WIDTH2, 374);
    ctx.clip();
    if (!reducedMotion && state2.shake > 0) {
      ctx.translate(Math.cos(state2.clock * 89) * state2.shake, Math.sin(state2.clock * 68) * state2.shake * 0.57);
      ctx.drawImage(backdrop, 0, 0, WIDTH2, HEIGHT2);
    }
    const p = state2.player;
    for (const smoke of state2.smoke) paintSmoke(ctx, smoke);
    for (const sigil of state2.sigils) paintSigil(ctx, sigil);
    for (const enemy of state2.enemies) {
      if (enemy.hp) paintTelegraph(ctx, enemy);
    }
    if (p.slow > 0) {
      pool(ctx, p.x, p.y, 26, 15, [[0, "#cf61493b"], [0.7, "#c957494c"], [1, "#c9574900"]]);
    }
    for (const trail of state2.trails) {
      ctx.globalAlpha = trail.life / 0.21 * 0.51;
      paintActor(ctx, trail, "ghost", state2.clock);
    }
    ctx.globalAlpha = 1;
    const stack = [
      ...PILLARS2.map(({ x, y }) => ({
        y,
        paint: () => ctx.drawImage(pillarSprite, x - 25, y - 74, 50, 89)
      })),
      { y: p.y, paint: () => paintActor(ctx, p, "guard", state2.clock) },
      ...state2.enemies.filter((enemy) => enemy.hp || !enemy.config.spirit).map((enemy) => ({
        y: enemy.y,
        paint: () => {
          if (!enemy.hp) {
            if (enemy.config.minion) ctx.globalAlpha = clamp2(enemy.fall * 3, 0, 1);
            paintFallen(ctx, enemy);
            ctx.globalAlpha = 1;
            return;
          }
          if (enemy.shield) paintShield(ctx, enemy, state2.clock);
          if (enemy.config.spirit) ctx.globalAlpha = enemy.type === "shade" ? 0.68 : 0.87;
          paintActor(ctx, enemy, enemy.config.robe, state2.clock);
          ctx.globalAlpha = 1;
        }
      }))
    ];
    stack.sort((a, b) => a.y - b.y);
    for (const item of stack) item.paint();
    for (const shot of state2.projectiles) paintProjectile(ctx, shot);
    if (state2.chain) paintChain(ctx, p, state2.chain);
    if (state2.wave) paintWave(ctx, state2.wave);
    if (state2.attack) paintAttack(ctx, p, state2.attack);
    for (const enemy of state2.enemies) {
      if (!enemy.hp) continue;
      const w = enemy.config.minion ? 15 : 38;
      segments(ctx, enemy.x - w / 2, enemy.y - 61, w, 4, enemy.hp, enemy.config.hp, "#dc825f");
    }
    for (const spark of state2.sparks) {
      ctx.globalAlpha = spark.life / spark.max;
      shape(ctx, [
        [spark.x, spark.y - spark.size],
        [spark.x + spark.size, spark.y],
        [spark.x, spark.y + spark.size],
        [spark.x - spark.size, spark.y]
      ], spark.color);
    }
    ctx.globalAlpha = 1;
    if (state2.cue?.life > 0) {
      const { title, life } = state2.cue;
      ctx.globalAlpha = Math.min(1, life * 4);
      ctx.font = "bold 12px " + SANS;
      const width = Math.max(88, ctx.measureText(title).width + 20);
      const x = clamp2(state2.cue.x, 73 + width / 2, 787 - width / 2);
      const y = Math.max(81, state2.cue.y - 77 - Math.max(0, 0.7 - life) * 11);
      box(ctx, x - width / 2, y - 9, width, 18, "#321e2bee");
      type(ctx, title, x, y, "#ffdd9e", "bold 12px " + SANS);
    }
    ctx.restore();
    paintHud(ctx, state2);
    if (state2.mode === "victory") paintVictory(ctx, state2, stamp, reducedMotion);
    if (state2.mode !== "timeout") paintCombo(ctx, state2.combo, reducedMotion);
  }
  function makeButton(doc, label, primary = false) {
    const node = doc.createElement("button");
    node.type = "button";
    node.textContent = label;
    Object.assign(node.style, {
      color: "#f8dcb1",
      background: primary ? "#9a4337" : "#362631",
      border: "1px solid #bc8f60",
      borderRadius: "3px",
      padding: "0.45em 0.75em",
      fontFamily: SANS,
      fontSize: "clamp(11px, 1.7cqw, 15px)",
      cursor: "pointer"
    });
    return node;
  }
  function makeInterface(doc, scenario) {
    const root = doc.createElement("div");
    Object.assign(root.style, { width: "100%", maxWidth: "1120px", position: "relative", margin: "0 auto", containerType: "inline-size" });
    const canvas = doc.createElement("canvas");
    canvas.width = WIDTH2;
    canvas.height = HEIGHT2;
    canvas.tabIndex = 0;
    canvas.setAttribute("aria-label", scenario.title + "\u3002\u65B9\u5411\u952E\u6216 WASD \u79FB\u52A8\uFF0C\u7A7A\u683C\u6216 Shift \u95EA\u907F\uFF0CJ \u6216\u5DE6\u952E\u64D2\u62FF\u4E0E\u5F39\u53CD\uFF0CQ \u98DE\u9501\uFF0CE \u9707\u8361\u3002");
    Object.assign(canvas.style, { display: "block", width: "100%", height: "auto", aspectRatio: "860 / 480" });
    root.append(canvas);
    const skip = makeButton(doc, "\u8DF3\u8FC7");
    skip.setAttribute("aria-label", "\u8DF3\u8FC7\u8FFD\u6355");
    Object.assign(skip.style, { position: "absolute", top: "3.7%", right: "2.45%", fontSize: "clamp(9px, 1.48cqw, 14px)", padding: "0.33em 0.59em" });
    root.append(skip);
    const overlay = doc.createElement("div");
    overlay.setAttribute("role", "group");
    overlay.setAttribute("aria-label", "\u8FFD\u6355\u8D85\u65F6");
    Object.assign(overlay.style, { display: "none", position: "absolute", inset: "13% 0 8.75%", placeItems: "center", background: "#231923a8" });
    const panel = doc.createElement("div");
    Object.assign(panel.style, {
      padding: "clamp(12px, 3cqw, 26px) clamp(22px, 5.3cqw, 46px)",
      background: "linear-gradient(140deg, #523536, #342331)",
      border: "1px solid #b9855e",
      boxShadow: "inset 0 0 0 4px #2a1d27, 0 12px 35px #1d141e99",
      textAlign: "center",
      color: "#f5d9a5"
    });
    const title = doc.createElement("div");
    title.textContent = "\u9669\u4E9B\u8D70\u8131";
    Object.assign(title.style, { fontFamily: SERIF, fontSize: "clamp(20px, 4.2cqw, 36px)", fontWeight: "bold", marginBottom: "0.5em" });
    const retry = makeButton(doc, "\u518D\u64D2\u4E00\u6B21", true);
    const skipTimeout = makeButton(doc, "\u8DF3\u8FC7\u8FFD\u6355");
    skipTimeout.style.marginLeft = "0.6em";
    panel.append(title, retry, skipTimeout);
    overlay.append(panel);
    root.append(overlay);
    const status = doc.createElement("span");
    status.setAttribute("role", "status");
    Object.assign(status.style, {
      position: "absolute",
      inset: "0 auto auto 0",
      width: "1px",
      height: "1px",
      overflow: "hidden",
      clipPath: "inset(50%)"
    });
    root.append(status);
    return { root, canvas, skip, overlay, retry, skipTimeout, status };
  }
  function startChaseMinigame(container, options = {}) {
    const doc = container.ownerDocument;
    const view = doc.defaultView;
    const scenario = Object.hasOwn(CASES, options.caseId) ? CASES[options.caseId] : CASES.dingling;
    const ui = makeInterface(doc, scenario);
    const ctx = ui.canvas.getContext("2d");
    const backdrop = createBackdrop(doc);
    const pillarSprite = createPillarSprite(doc);
    const stamp = createStamp(doc, scenario.seal);
    const reducedMotion = view.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const events = new view.AbortController();
    const previousFocus = doc.activeElement;
    const listen = { signal: events.signal };
    const capture = { ...listen, capture: true };
    const input = { keys: /* @__PURE__ */ new Set(), dash: 0, attack: null, lock: null, shock: 0, cursor: null };
    let state2 = createRound(scenario);
    let dead = false;
    let finished = false;
    let frame = null;
    let lastFrame = null;
    let accumulator = 0;
    const healthKey = () => state2.enemies.filter((enemy) => !enemy.config.minion).map((enemy) => enemy.hp).join(",") + "/" + countMinions(state2);
    let announcedHp = healthKey();
    function play(method, ...args) {
      options.sound?.[method]?.(...args);
    }
    function draw() {
      paintFrame(ctx, ui.canvas, backdrop, pillarSprite, stamp, state2, reducedMotion);
    }
    function resize() {
      const bounds = ui.canvas.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      const dpr = Math.min(view.devicePixelRatio || 1, 2);
      const width = Math.round(bounds.width * dpr);
      const height = Math.round(bounds.height * dpr);
      if (ui.canvas.width !== width || ui.canvas.height !== height) {
        ui.canvas.width = width;
        ui.canvas.height = height;
      }
      draw();
    }
    function clearInput() {
      input.keys.clear();
      input.dash = 0;
      input.attack = null;
      input.lock = null;
      input.shock = 0;
      input.cursor = null;
    }
    function stopFrame() {
      if (frame !== null) view.cancelAnimationFrame(frame);
      frame = null;
      lastFrame = null;
      accumulator = 0;
    }
    const observer = new view.ResizeObserver(resize);
    function finish(callback) {
      if (dead || finished) return;
      finished = true;
      stopFrame();
      clearInput();
      events.abort();
      observer.disconnect();
      callback?.();
    }
    function tick(now) {
      frame = null;
      if (dead || finished) return;
      if (lastFrame !== null) accumulator += Math.min((now - lastFrame) / 1e3, 0.12);
      lastFrame = now;
      while (accumulator + 1e-9 >= STEP) {
        updateRound(state2, input, STEP, play);
        accumulator -= STEP;
        if (state2.mode === "timeout" || state2.victory >= VICTORY_TIME - 1e-6) break;
      }
      const health = healthKey();
      if (health !== announcedHp) {
        announcedHp = health;
        ui.status.textContent = state2.mode === "victory" ? scenario.seal.join("\uFF0C") : [
          ...state2.enemies.filter((enemy) => !enemy.config.minion).map((enemy) => enemy.config.label + "\u4F53\u529B" + enemy.hp + "\u683C"),
          scenario.crowdLabel + "\u5269\u4F59" + countMinions(state2) + "\u4EBA"
        ].join("\uFF0C");
      }
      if (dead || finished) return;
      draw();
      if (state2.mode === "timeout") {
        stopFrame();
        clearInput();
        ui.skip.style.display = "none";
        ui.overlay.style.display = "grid";
        ui.retry.focus({ preventScroll: true });
        return;
      }
      if (state2.mode === "victory") {
        ui.skip.style.display = "none";
        if (state2.victory >= VICTORY_TIME - 1e-6) {
          finish(() => options.onWin?.({ caseId: scenario.id }));
          return;
        }
      }
      frame = view.requestAnimationFrame(tick);
    }
    function retryRound() {
      if (state2.mode !== "timeout" || finished || dead) return;
      state2 = createRound(scenario);
      announcedHp = healthKey();
      ui.overlay.style.display = "none";
      ui.skip.style.display = "";
      ui.status.textContent = "\u8FFD\u6355\u91CD\u65B0\u5F00\u59CB\uFF0C\u9650\u65F6 " + scenario.time + " \u79D2\u3002";
      play("playClick");
      draw();
      ui.canvas.focus({ preventScroll: true });
      frame = view.requestAnimationFrame(tick);
    }
    function skipRound() {
      if (state2.mode === "victory" || finished || dead) return;
      play("playClick");
      finish(options.onSkip);
    }
    function keydown(event) {
      if (!ui.root.contains(doc.activeElement) || event.altKey || event.ctrlKey || event.metaKey) return;
      const code = event.code || KEY_CODES[event.key] || KEY_CODES[event.key?.toLowerCase()] || event.key;
      if (code === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        skipRound();
        return;
      }
      if (state2.mode !== "playing" || doc.activeElement !== ui.canvas) return;
      if (!KEY_DIRECTIONS[code] && !SKILL_KEYS.has(code) && !DASH_KEYS.has(code)) return;
      event.preventDefault();
      event.stopPropagation();
      if (KEY_DIRECTIONS[code]) input.keys.add(code);
      if (event.repeat) return;
      if (DASH_KEYS.has(code)) input.dash = 0.13;
      if (code === "KeyJ") input.attack = { aim: null, ttl: 0.13 };
      if (code === "KeyQ") input.lock = { aim: input.cursor, ttl: 0.13 };
      if (code === "KeyE") input.shock = 0.13;
    }
    function keyup(event) {
      const code = event.code || KEY_CODES[event.key] || KEY_CODES[event.key?.toLowerCase()] || event.key;
      if (input.keys.delete(code) && doc.activeElement === ui.canvas) event.preventDefault();
    }
    function canvasPoint(event) {
      const rect = ui.canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return null;
      return { x: (event.clientX - rect.left) * WIDTH2 / rect.width, y: (event.clientY - rect.top) * HEIGHT2 / rect.height };
    }
    function pointerAttack(event) {
      if (event.button !== 0 || state2.mode !== "playing") return;
      const aim = canvasPoint(event);
      if (!aim) return;
      event.preventDefault();
      ui.canvas.focus({ preventScroll: true });
      input.cursor = aim;
      input.attack = { aim, ttl: 0.13 };
    }
    function destroy() {
      if (dead) return;
      dead = true;
      stopFrame();
      clearInput();
      events.abort();
      observer.disconnect();
      const restoreFocus = ui.root.contains(doc.activeElement) && previousFocus?.isConnected;
      ui.root.remove();
      if (restoreFocus) previousFocus.focus({ preventScroll: true });
    }
    container.replaceChildren(ui.root);
    view.addEventListener("keydown", keydown, capture);
    view.addEventListener("keyup", keyup, capture);
    view.addEventListener("blur", clearInput, listen);
    doc.addEventListener("visibilitychange", () => {
      clearInput();
      lastFrame = null;
      accumulator = 0;
    }, listen);
    ui.canvas.addEventListener("blur", clearInput, listen);
    ui.canvas.addEventListener("pointerdown", pointerAttack, listen);
    ui.canvas.addEventListener("pointermove", (event) => {
      input.cursor = canvasPoint(event);
    }, listen);
    ui.canvas.addEventListener("pointerleave", () => {
      input.cursor = null;
    }, listen);
    ui.retry.addEventListener("click", retryRound, listen);
    ui.skip.addEventListener("click", skipRound, listen);
    ui.skipTimeout.addEventListener("click", skipRound, listen);
    observer.observe(ui.canvas);
    resize();
    ui.canvas.focus({ preventScroll: true });
    frame = view.requestAnimationFrame(tick);
    return { destroy };
  }
  var WIDTH2, HEIGHT2, STEP, DASH_TIME, DASH_COOLDOWN, ATTACK_TIME, ATTACK_COOLDOWN, ATTACK_REACH, ATTACK_SPREAD, COMBO_WINDOW, DEFEAT_REFUND, PLAYER_SLOW, PARRY_REACH, CHAIN_COOLDOWN, CHAIN_RANGE, SHOCK_COOLDOWN, SHOCK_RADIUS, SHIELD_RECOVERY, SIGIL_INTERVAL, SIGIL_RADIUS, SUMMON_INTERVAL, SHADE_CAPACITY, SHADE_BATCH_SIZE, HITSTOP, VICTORY_TIME, TELEGRAPH_TIME, TAU2, FLOOR2, PILLARS2, CASES, ENEMY_TYPES, PROJECTILES, KEY_DIRECTIONS, KEY_CODES, DASH_KEYS, SKILL_KEYS, clamp2, distance, angleTo2, wrapAngle2, random, WAYPOINTS, ENTRANCES, ROUTES, SERIF, SANS, ROBES;
  var init_chase = __esm({
    "D:/SmallLightning-Portfolio/preview/jinyi-src/chase.js"() {
      WIDTH2 = 860;
      HEIGHT2 = 480;
      STEP = 1 / 120;
      DASH_TIME = 0.155;
      DASH_COOLDOWN = 0.9;
      ATTACK_TIME = 0.25;
      ATTACK_COOLDOWN = 0.34;
      ATTACK_REACH = 81.25;
      ATTACK_SPREAD = 1.14;
      COMBO_WINDOW = 3.5;
      DEFEAT_REFUND = 0.35;
      PLAYER_SLOW = 0.6;
      PARRY_REACH = 53;
      CHAIN_COOLDOWN = 4.5;
      CHAIN_RANGE = 270;
      SHOCK_COOLDOWN = 6.5;
      SHOCK_RADIUS = 135;
      SHIELD_RECOVERY = 6.2;
      SIGIL_INTERVAL = 3.8;
      SIGIL_RADIUS = 56;
      SUMMON_INTERVAL = 4.8;
      SHADE_CAPACITY = 10;
      SHADE_BATCH_SIZE = 3;
      HITSTOP = 0.07;
      VICTORY_TIME = 1.1;
      TELEGRAPH_TIME = 0.38;
      TAU2 = Math.PI * 2;
      FLOOR2 = { left: 76, top: 124, right: 784, bottom: 423 };
      PILLARS2 = [
        { x: 240, y: 224, r: 24 },
        { x: 620, y: 224, r: 24 },
        { x: 240, y: 354, r: 24 },
        { x: 620, y: 354, r: 24 }
      ];
      CASES = {
        dingling: {
          id: "dingling",
          title: "\u5B9A\u9675\u6BBF\u5185\u64D2\u51F6",
          time: 65,
          seal: ["\u5143\u51F6\u843D\u7F51", "\u593A\u56DE\u82CD\u74A7\u7389\u572D\uFF01"],
          crowdLabel: "\u6697\u536B",
          enemies: [
            { type: "lu", x: 455, y: 161 },
            { type: "sentinel", x: 174, y: 178 },
            { type: "sentinel", x: 330, y: 271 },
            { type: "sentinel", x: 702, y: 270 },
            { type: "sentinel", x: 540, y: 350 }
          ],
          waves: [
            { delay: 6.5, entry: "north", types: ["sentinel", "sentinel", "marksman"], title: "\u5185\u5EF7\u6697\u536B\u589E\u63F4\u6740\u5230" },
            { delay: 14, entry: "left", types: ["sentinel", "sentinel", "raider"], title: "\u897F\u5ECA\u4F0F\u5175\u5305\u6284\u6BBF\u95E8" }
          ]
        },
        yongling: {
          id: "yongling",
          title: "\u6C38\u9675\u5931\u94F6\u6848",
          time: 75,
          seal: ["\u53CC\u8D3C\u843D\u7F51", "\u8FFD\u56DE\u6C38\u9675\u5931\u94F6\uFF01"],
          crowdLabel: "\u4F0F\u5175",
          enemies: [{ type: "archivist", x: 447, y: 162 }, { type: "escort", x: 557, y: 295 }],
          waves: [
            { delay: 0.72, entry: "left", types: ["raider", "marksman", "raider"], title: "\u5DE6\u7FFC\u4F0F\u5175\u6740\u5165" },
            { delay: 4.5, entry: "right", types: ["marksman", "raider", "raider"], title: "\u53F3\u7FFC\u4F0F\u5175\u6740\u5165" },
            { delay: 10.5, entry: "north", types: ["raider", "marksman", "raider", "marksman"], title: "\u4E1C\u5382\u7CBE\u9510\u756A\u5B50\u5408\u56F4" }
          ]
        },
        xuande: {
          id: "xuande",
          title: "\u5BA3\u5FB7\u91D1\u5370\u6848",
          time: 80,
          seal: ["\u5F71\u9635\u544A\u7834", "\u593A\u56DE\u5BA3\u5FB7\u91D1\u5370\uFF01"],
          crowdLabel: "\u6559\u4F17\u5F71\u5080",
          enemies: [
            { type: "priest", x: 430, y: 158 },
            { type: "shade", x: 305, y: 263 },
            { type: "shade", x: 554, y: 278 },
            { type: "acolyte", x: 329, y: 380 },
            { type: "acolyte", x: 538, y: 375 },
            { type: "shade", x: 165, y: 321 },
            { type: "acolyte", x: 695, y: 320 }
          ],
          waves: [
            { delay: 8, entry: "left", types: ["acolyte", "shade", "acolyte"], title: "\u767D\u83B2\u5DE6\u62A4\u6CD5\u6559\u4F17\u6D8C\u5165" },
            { delay: 15.5, entry: "right", types: ["shade", "acolyte", "shade"], title: "\u767D\u83B2\u53F3\u62A4\u6CD5\u6559\u4F17\u6D8C\u5165" }
          ]
        }
      };
      ENEMY_TYPES = {
        lu: { label: "\u9646\u627F\u6069", hp: 7, robe: "boss", projectile: "smoke", interval: 1.9, first: 0.95, speed: 132, sprint: 170 },
        archivist: { label: "\u9B4F\u5FE0\u826F", name: "\u4E1C\u5382\u53DB\u6863\u5934", hp: 8, robe: "archivist", projectile: "smoke", interval: 2.4, first: 1.1, speed: 155, sprint: 184 },
        escort: { label: "\u8D75\u94C1\u8863", name: "\u9526\u8863\u53DB\u9003\u756A\u5B50", hp: 5, robe: "escort", projectile: "dart", interval: 2.1, first: 0.72, speed: 150, standOff: 49 },
        priest: { label: "\u7384\u51A5\u9053\u4EBA", hp: 9, robe: "priest", ward: true, speed: 126, sprint: 152 },
        sentinel: { label: "\u6697\u536B", hp: 2, robe: "sentinel", minion: true, melee: true, speed: 146, standOff: 23 },
        raider: { label: "\u4F0F\u5175", hp: 2, robe: "escort", minion: true, melee: true, speed: 174, standOff: 25 },
        marksman: { label: "\u4F0F\u5175", hp: 1, robe: "escort", minion: true, projectile: "singleDart", interval: 2.45, first: 0.9, speed: 156, standOff: 91 },
        shade: { label: "\u5F71\u5080", hp: 1, robe: "shade", minion: true, spirit: true, projectile: "talisman", interval: 2.5, first: 1.4, speed: 118, standOff: 78 },
        acolyte: { label: "\u6559\u4F17", hp: 2, robe: "acolyte", minion: true, spirit: true, melee: true, speed: 152, standOff: 24 }
      };
      PROJECTILES = {
        smoke: { speed: 257, cue: "\u70DF\u96FE\u51CF\u901F", spread: [0] },
        dart: { speed: 319, cue: "\u98DE\u9556\u7ECA\u8EAB", spread: [-0.24, 0, 0.24] },
        singleDart: { speed: 305, cue: "\u98DE\u9556\u7ECA\u8EAB", spread: [0] },
        talisman: { speed: 172, cue: "\u9752\u7B26\u7F20\u8EAB", spread: [0] }
      };
      KEY_DIRECTIONS = {
        KeyW: [0, -1],
        ArrowUp: [0, -1],
        KeyS: [0, 1],
        ArrowDown: [0, 1],
        KeyA: [-1, 0],
        ArrowLeft: [-1, 0],
        KeyD: [1, 0],
        ArrowRight: [1, 0]
      };
      KEY_CODES = {
        w: "KeyW",
        a: "KeyA",
        s: "KeyS",
        d: "KeyD",
        j: "KeyJ",
        q: "KeyQ",
        e: "KeyE",
        " ": "Space",
        Shift: "ShiftLeft",
        Esc: "Escape"
      };
      DASH_KEYS = /* @__PURE__ */ new Set(["Space", "ShiftLeft", "ShiftRight"]);
      SKILL_KEYS = /* @__PURE__ */ new Set(["KeyJ", "KeyQ", "KeyE"]);
      clamp2 = (n, min, max) => Math.max(min, Math.min(max, n));
      distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
      angleTo2 = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
      wrapAngle2 = (a) => Math.atan2(Math.sin(a), Math.cos(a));
      random = (seed) => () => {
        seed = Math.imul(seed, 1664525) + 1013904223 >>> 0;
        return seed / 4294967296;
      };
      WAYPOINTS = [150, 282, 404].flatMap(
        (y) => [112, 225, 330, 430, 530, 635, 748].map((x) => ({ x, y }))
      );
      ENTRANCES = {
        north: [
          { x: 401, y: 145 },
          { x: 459, y: 145 },
          { x: 430, y: 172 },
          { x: 357, y: 145 },
          { x: 503, y: 145 },
          { x: 379, y: 185 },
          { x: 482, y: 185 }
        ],
        left: [179, 278, 390, 140, 228, 330, 348].map((y) => ({ x: 108, y })).concat([152, 240, 305, 377].map((y) => ({ x: 146, y }))),
        right: [185, 282, 388, 142, 228, 334, 410].map((y) => ({ x: 752, y })).concat([152, 240, 305, 377].map((y) => ({ x: 714, y })))
      };
      ROUTES = WAYPOINTS.map((from, i) => WAYPOINTS.flatMap(
        (to, j) => i !== j && openSegment(from, to, 23) ? [{ j, length: distance(from, to) }] : []
      ));
      SERIF = 'KaiTi, STKaiti, "Songti SC", SimSun, serif';
      SANS = '"Microsoft YaHei", "PingFang SC", sans-serif';
      ROBES = {
        guard: { shade: "#682330", light: "#cb5848", edge: "#f2ac64", collar: "#f4c27a", belt: "#342230", hat: "#29222a" },
        boss: { shade: "#263f46", light: "#5a8384", edge: "#9ab2a0", collar: "#d8d9b9", belt: "#33323b", hat: "#28252e" },
        archivist: { shade: "#3c2c4b", light: "#835d86", edge: "#bc9fbe", collar: "#e3c8ac", belt: "#342733", hat: "#27212c" },
        escort: { shade: "#251e27", light: "#67353e", edge: "#cb7466", collar: "#cb9d86", belt: "#26202a", hat: "#262028" },
        priest: { shade: "#51413a", light: "#b99a6a", edge: "#edcb8c", collar: "#f4dbb0", belt: "#62454a", hat: "#553d3e" },
        sentinel: { shade: "#382735", light: "#795166", edge: "#c49394", collar: "#e0b59b", belt: "#34243a", hat: "#292431" },
        acolyte: { shade: "#203935", light: "#597951", edge: "#b0be91", collar: "#c9cf9a", belt: "#273c34", hat: "#2c4944" },
        shade: { shade: "#193d41", light: "#517d70", edge: "#9cc4a3", collar: "#b9dab5", belt: "#274448", hat: "#2a4750" },
        ghost: { shade: "#936440", light: "#f4ce88", edge: "#ffe4ab", collar: "#ffe9bd", belt: "#b57c4a", hat: "#a57952" }
      };
    }
  });

  // D:/SmallLightning-Portfolio/preview/jinyi-src/engine/caseData.mjs
  var CASE_META = {
    caseTitle: "\u5B9A\u9675\u7389\u572D\u5931\u7A83\u6848",
    caseTime: "\u4E07\u5386\u5341\u56DB\u5E74 \xB7 \u79CB\u796D\u524D\u591C",
    maxTime: 12,
    maxAuthority: 5,
    truth: {
      culpritId: "lu_chengen",
      methodKey: "hidden_passage_clock",
      motiveKey: "cover_fake_jade"
    },
    introLogs: [
      {
        id: "log_1",
        turn: 0,
        type: "system",
        suspectId: null,
        speaker: "\u9547\u629A\u53F8\u6848\u724D",
        text: "\u4E07\u5386\u5341\u56DB\u5E74\u79CB\u796D\u524D\u591C\uFF0C\u5929\u5BFF\u5C71\u5B9A\u9675\u4EAB\u6BBF\u5BC6\u5BA4\u7A81\u53D1\u5927\u6848\uFF1A\u660E\u65E5\u796D\u5178\u6240\u7528\u300C\u82CD\u74A7\u7389\u572D\u300D\u4E0D\u7FFC\u800C\u98DE\u3002\u6BBF\u95E8\u5C01\u6761\u5B8C\u597D\uFF0C\u552F\u6709\u95E8\u7F1D\u9057\u7559\u534A\u679A\u91D1\u4E1D\u6960\u6728\u7B26\u724C\uFF0C\u4F9B\u684C\u6F06\u76D2\u8FB9\u6563\u843D\u4E9B\u8BB8\u9F99\u6D8E\u6C89\u9999\u7070\u3002",
        emotion: "calm"
      },
      {
        id: "log_2",
        turn: 0,
        type: "system",
        suspectId: null,
        speaker: "\u9547\u629A\u53F8\u6848\u724D",
        text: "\u5949\u5723\u8C15\uFF0C\u7531\u5317\u9547\u629A\u53F8\u8FDE\u591C\u63D0\u5BA1\u94A6\u5929\u76D1\u76D1\u526F\u9646\u627F\u6069\u3001\u5DE5\u90E8\u8425\u7F2E\u53F8\u753B\u5E08\u6C88\u9752\u68A7\u3001\u5B88\u9675\u5343\u6237\u80E1\u632F\u6D77\u4E09\u4EBA\u3002\u5929\u660E\u536F\u6B63\u524D\u987B\u5448\u9012\u594F\u758F\u5B9A\u6848\uFF0C\u5207\u8BB0\uFF1A\u81EA\u7531\u5BA1\u95EE\u4E0D\u8017\u66F4\u6F0F\uFF0C\u51FA\u793A\u7269\u8BC1\u3001\u53E3\u4F9B\u5BF9\u8D28\u3001\u4EE5\u793C\u76F8\u5F85\u4E0E\u7EE3\u6625\u5A01\u538B\u5404\u8017\u4E00\u65F6\u8FB0\u523B\u5EA6\u3002",
        emotion: "calm"
      }
    ]
  };
  var INITIAL_SUSPECTS = [
    {
      id: "lu_chengen",
      name: "\u9646\u627F\u6069",
      title: "\u94A6\u5929\u76D1\u76D1\u526F",
      age: 48,
      portrait: "./assets/portrait_lu.png",
      bio: "\u638C\u5929\u5BFF\u5C71\u79CB\u796D\u661F\u8C61\u62E9\u5409\u4E0E\u66F4\u6F0F\u6821\u51C6\uFF0C\u8A00\u8F9E\u6587\u96C5\uFF0C\u57CE\u5E9C\u6781\u6DF1\u3002",
      defense: 100,
      maxDefense: 100,
      emotion: "calm",
      suggestedQuestions: [
        "\u4EA5\u521D\u4F60\u5728\u4F55\u5904\uFF1F",
        "\u8FD9\u9F99\u6D8E\u6C89\u9999\u7070\u4F60\u53EF\u8BA4\u5F97\uFF1F",
        "\u7389\u572D\u660E\u65E5\u5982\u4F55\u9A8C\u770B\uFF1F"
      ],
      unlockedTestimonyIds: ["t_lu_1"]
    },
    {
      id: "shen_qingwu",
      name: "\u6C88\u9752\u68A7",
      title: "\u5DE5\u90E8\u8425\u7F2E\u53F8\u753B\u5E08",
      age: 31,
      portrait: "./assets/portrait_shen.png",
      bio: "\u5949\u65E8\u7ED8\u5236\u5B9A\u9675\u4EAB\u6BBF\u4FEE\u7F2E\u56FE\u6837\uFF0C\u5FC3\u601D\u7F1C\u5BC6\uFF0C\u6027\u60C5\u8C28\u5C0F\u614E\u5FAE\uFF0C\u6DF1\u754F\u5377\u5165\u671D\u5C40\u503E\u8F67\u3002",
      defense: 100,
      maxDefense: 100,
      emotion: "calm",
      suggestedQuestions: [
        "\u4EAB\u6BBF\u897F\u58C1\u53EF\u6709\u6697\u683C\uFF1F",
        "\u620C\u672B\u4F60\u5728\u897F\u5ECA\u89C1\u8FC7\u4F55\u4EBA\uFF1F",
        "\u4FEE\u7F2E\u56FE\u7EB8\u5982\u4ECA\u5B89\u5728\uFF1F"
      ],
      unlockedTestimonyIds: ["t_shen_1"]
    },
    {
      id: "hu_zhenhai",
      name: "\u80E1\u632F\u6D77",
      title: "\u5929\u5BFF\u5C71\u5B88\u9675\u5343\u6237",
      age: 42,
      portrait: "./assets/portrait_hu.png",
      bio: "\u638C\u5B9A\u9675\u5916\u56F4\u591C\u5DE1\u9632\u52A1\uFF0C\u6027\u60C5\u7C97\u8C6A\u55DC\u9152\uFF0C\u7231\u60DC\u989C\u9762\u5374\u6700\u60E7\u9526\u8863\u536B\u8FFD\u8D23\u3002",
      defense: 100,
      maxDefense: 100,
      emotion: "calm",
      suggestedQuestions: [
        "\u4F60\u7684\u91D1\u4E1D\u6960\u6728\u7B26\u724C\u4F55\u5728\uFF1F",
        "\u4EA5\u521D\u5DE1\u591C\u4E3A\u4F55\u79BB\u5C97\uFF1F",
        "\u89C2\u661F\u53F0\u77F3\u9636\u53EF\u66FE\u62FE\u5F97\u5F02\u7269\uFF1F"
      ],
      unlockedTestimonyIds: ["t_hu_1"]
    }
  ];
  var INITIAL_EVIDENCES = [
    {
      id: "ev_jade_record",
      name: "\u82CD\u74A7\u7389\u572D\u793C\u5668\u6863",
      category: "\u5377\u5B97\u6587\u4E66",
      summary: "\u592A\u5E38\u5BFA\u793C\u5668\u518C\u9875\uFF0C\u8BE6\u5F55\u82CD\u74A7\u7389\u572D\u5F62\u5236\u4E0E\u8FD1\u5E74\u79FB\u4EA4\u8BB0\u5F55\u3002",
      detail: "\u518C\u8F7D\u82CD\u74A7\u7389\u572D\u957F\u4E5D\u5BF8\uFF0C\u9752\u82CD\u6E29\u6DA6\uFF0C\u4E09\u5E74\u524D\u66FE\u6682\u79FB\u94A6\u5929\u76D1\u914D\u5408\u661F\u8C61\u7948\u798F\uFF1B\u6279\u6CE8\u63D0\u53CA\u660E\u65E5\u79CB\u796D\u524D\uFF0C\u5185\u5E9C\u7389\u4F5C\u53F8\u5C06\u9063\u65B0\u4EFB\u826F\u5DE5\u590D\u9A8C\u6210\u8272\u3002",
      unlocked: true
    },
    {
      id: "ev_wood_token",
      name: "\u534A\u679A\u91D1\u4E1D\u6960\u6728\u7B26\u724C",
      category: "\u73B0\u573A\u7269\u8BC1",
      summary: "\u5BC6\u5BA4\u95E8\u7F1D\u62FE\u83B7\uFF0C\u523B\u6709\u300C\u5B88\u9675\u5343\u6237\u300D\u5B57\u6837\u3002",
      detail: "\u65AD\u53E3\u6728\u832C\u6781\u65B0\uFF0C\u4F3C\u88AB\u4EBA\u523B\u610F\u6298\u65AD\u7559\u4E8E\u6848\u53D1\u73B0\u573A\uFF0C\u8FB9\u7F18\u5E76\u65E0\u5E38\u5E74\u4F69\u6234\u7684\u6C57\u6E0D\u6CB9\u5149\u3002",
      unlocked: true
    },
    {
      id: "ev_incense_ash",
      name: "\u9F99\u6D8E\u6C89\u9999\u7070\u6837\u672C",
      category: "\u73B0\u573A\u7269\u8BC1",
      summary: "\u4EAB\u6BBF\u5BC6\u5BA4\u4F9B\u684C\u6F06\u76D2\u65C1\u63D0\u53D6\u7684\u6D45\u7070\u7EC6\u672B\uFF0C\u9690\u6709\u5F02\u9999\u3002",
      detail: "\u7070\u8D28\u7EC6\u817B\u6CDB\u767D\uFF0C\u5939\u6742\u5FAE\u4E0D\u53EF\u5BDF\u7684\u6731\u7802\u788E\u7C92\u3002\u6B64\u4E43\u5BAB\u4E2D\u7279\u8D50\u8D21\u54C1\u9F99\u6D8E\u6C89\u9999\uFF0C\u5929\u5BFF\u5C71\u552F\u94A6\u5929\u76D1\u89C2\u661F\u53F0\u711A\u6B64\u9999\u4EE5\u796D\u661F\u5B98\u3002",
      unlocked: true
    },
    {
      id: "ev_wine_bill",
      name: "\u660C\u5E73\u9152\u8086\u4EA5\u521D\u8D4A\u8D26\u5355",
      category: "\u6697\u67E5\u6240\u5F97",
      summary: "\u660C\u5E73\u9547\u300C\u9189\u4ED9\u5C45\u300D\u8D26\u9875\uFF0C\u8BB0\u6709\u80E1\u632F\u6D77\u4EA5\u521D\u4E8C\u523B\u8D4A\u9152\u6309\u5370\u3002",
      detail: "\u9152\u4FDD\u6279\u6CE8\uFF1A\u80E1\u5343\u6237\u4EA5\u521D\u4E8C\u523B\u72EC\u996E\u70E7\u5200\u5B50\u4E8C\u4E24\uFF0C\u5E2D\u95F4\u5927\u9A82\u81EA\u5DF1\u8170\u95F4\u7B26\u724C\u4E0D\u77E5\u4F55\u65F6\u88AB\u4EBA\u987A\u8D70\u3002\u8DB3\u8BC1\u4EA5\u521D\u5176\u4EBA\u4E0D\u5728\u4EAB\u6BBF\u3002",
      unlocked: false
    },
    {
      id: "ev_blueprint",
      name: "\u4EAB\u6BBF\u6697\u683C\u56FE\u7EB8\u6B8B\u9875",
      category: "\u5377\u5B97\u6587\u4E66",
      summary: "\u8FB9\u7F18\u7126\u9ED1\u7684\u5DE5\u90E8\u8425\u9020\u56FE\u6B8B\u7247\uFF0C\u6807\u660E\u4EAB\u6BBF\u897F\u58C1\u6697\u683C\u901A\u9053\u3002",
      detail: "\u56FE\u4E0A\u4EE5\u6731\u7B14\u52FE\u52D2\u4EAB\u6BBF\u897F\u58C1\u540E\u65B9\u72ED\u957F\u68C0\u4FEE\u6697\u683C\uFF0C\u53EF\u7ED5\u8FC7\u6B63\u95E8\u5C01\u6761\u76F4\u901A\u4F9B\u684C\u5185\u5BA4\u3002\u6B8B\u9875\u89D2\u843D\u6B8B\u7559\u706B\u711A\u7126\u75D5\u4E0E\u6731\u7802\u6307\u5370\u3002",
      unlocked: false
    },
    {
      id: "ev_secret_letter",
      name: "\u5185\u5E9C\u9A8C\u7389\u5BC6\u51FD",
      category: "\u6697\u67E5\u6240\u5F97",
      summary: "\u53F8\u793C\u76D1\u5BC6\u53D1\u5185\u5E9C\u7389\u4F5C\u53F8\u6587\u4E66\uFF0C\u79F0\u7591\u5B9A\u9675\u7389\u572D\u906D\u4EBA\u4EE5\u5CAB\u7389\u5077\u6362\u3002",
      detail: "\u5BC6\u51FD\u6307\u660E\uFF1A\u6709\u5BC6\u62A5\u79F0\u4E09\u5E74\u524D\u82CD\u74A7\u7389\u572D\u6682\u5B58\u94A6\u5929\u76D1\u671F\u95F4\u7591\u88AB\u5CAB\u7389\u8C03\u5305\uFF0C\u7279\u547D\u660E\u65E5\u536F\u65F6\u79CB\u796D\u524D\u5F53\u4F17\u590D\u9A8C\uFF0C\u82E5\u5B9E\u5219\u7ACB\u65A9\u76D1\u5B88\u5B98\u540F\u3002",
      unlocked: false
    }
  ];
  var TESTIMONY_CATALOG = {
    t_lu_1: {
      id: "t_lu_1",
      suspectId: "lu_chengen",
      suspectName: "\u9646\u627F\u6069",
      title: "\u4EA5\u521D\u89C2\u661F\u81EA\u8FF0",
      content: "\u4EA5\u521D\u4E4B\u65F6\uFF0C\u4E0B\u5B98\u6B63\u5728\u89C2\u661F\u53F0\u6821\u51C6\u79CB\u796D\u6F0F\u523B\uFF0C\u4ECE\u672A\u8E0F\u8DB3\u4EAB\u6BBF\u534A\u6B65\uFF0C\u66F4\u4E0D\u66FE\u542C\u95FB\u4EC0\u4E48\u6697\u683C\u3002",
      isKey: true
    },
    t_lu_2: {
      id: "t_lu_2",
      suspectId: "lu_chengen",
      suspectName: "\u9646\u627F\u6069",
      title: "\u8FA9\u79F0\u6C89\u9999\u4EC5\u9650\u89C2\u661F\u53F0",
      content: "\u9F99\u6D8E\u6C89\u9999\u786E\u4E3A\u94A6\u5929\u76D1\u89C2\u661F\u53F0\u72EC\u7528\uFF0C\u7136\u79CB\u591C\u5C71\u98CE\u51DB\u51BD\uFF0C\u9999\u7070\u5076\u968F\u793C\u5B98\u888D\u8896\u5E26\u5165\u4EAB\u6BBF\u4EA6\u4E0D\u8DB3\u4E3A\u5947\uFF0C\u5C82\u53EF\u51ED\u6B64\u5B9A\u7F6A\uFF1F",
      isKey: true
    },
    t_lu_3: {
      id: "t_lu_3",
      suspectId: "lu_chengen",
      suspectName: "\u9646\u627F\u6069",
      title: "\u66F4\u6F0F\u5076\u6709\u504F\u5DEE",
      content: "\u79CB\u5BD2\u9732\u91CD\uFF0C\u94DC\u58F6\u6EF4\u6F0F\u5076\u5FEB\u4E00\u4E24\u523B\u672C\u5C5E\u5BFB\u5E38\uFF01\u81F3\u4E8E\u897F\u58C1\u65E7\u5E74\u68C0\u4FEE\u6697\u683C\uFF0C\u4E0D\u8FC7\u5DE5\u90E8\u5E9F\u9053\uFF0C\u4E0B\u5B98\u4E00\u4ECB\u6587\u81E3\uFF0C\u5927\u4EBA\u4F11\u5F97\u5984\u52A0\u63E3\u6D4B\uFF01",
      isKey: true
    },
    t_lu_4: {
      id: "t_lu_4",
      suspectId: "lu_chengen",
      suspectName: "\u9646\u627F\u6069",
      title: "\u9646\u627F\u6069\u753B\u62BC\u8BA4\u7F6A\u72B6",
      content: "\u7F6A\u81E3\u62DB\u8BA4\uFF01\u4E09\u5E74\u524D\u56E0\u79C1\u503A\u96BE\u507F\uFF0C\u8D81\u7389\u572D\u79FB\u4EA4\u94A6\u5929\u76D1\u4E4B\u673A\u4EE5\u5CAB\u7389\u5077\u6362\u82CD\u74A7\u3002\u4ECA\u95FB\u5185\u5E9C\u660E\u65E5\u590D\u9A8C\uFF0C\u6050\u4E8B\u53D1\u6284\u65A9\uFF0C\u9042\u8C03\u5FEB\u66F4\u6F0F\u4F2A\u9020\u65F6\u8FB0\uFF0C\u501F\u80E1\u632F\u6D77\u5931\u843D\u7B26\u724C\u5AC1\u7978\uFF0C\u6F5C\u5165\u897F\u58C1\u6697\u683C\u76D7\u8D70\u5047\u572D\u706D\u8FF9\uFF01",
      isKey: true
    },
    t_shen_1: {
      id: "t_shen_1",
      suspectId: "shen_qingwu",
      suspectName: "\u6C88\u9752\u68A7",
      title: "\u4EAB\u6BBF\u4FEE\u7F2E\u65E7\u6863",
      content: "\u4E0B\u5B98\u5949\u5DE5\u90E8\u4E4B\u547D\u7ED8\u5236\u4EAB\u6BBF\u4FEE\u7F2E\u56FE\u6837\uFF0C\u4E00\u6881\u4E00\u67F1\u7686\u9075\u65E7\u5236\uFF0C\u6BBF\u95E8\u9501\u94A5\u68EE\u4E25\uFF0C\u4ECE\u672A\u542C\u95FB\u6BBF\u5185\u6709\u4F55\u79C1\u5BC6\u901A\u9053\u3002",
      isKey: false
    },
    t_shen_2: {
      id: "t_shen_2",
      suspectId: "shen_qingwu",
      suspectName: "\u6C88\u9752\u68A7",
      title: "\u4EAB\u6BBF\u897F\u58C1\u6697\u683C\u66FE\u7ED8\u4E8E\u56FE",
      content: "\u4E0D\u6562\u518D\u7792\u5927\u4EBA\u3002\u4E09\u5E74\u524D\u4FEE\u7F2E\u4EAB\u6BBF\u65F6\uFF0C\u897F\u58C1\u786E\u7559\u6709\u4E00\u9053\u901A\u5F80\u4F9B\u684C\u540E\u7684\u68C0\u4FEE\u6697\u683C\uFF0C\u4E0B\u5B98\u66FE\u5C06\u5176\u7ED8\u5165\u5E95\u56FE\uFF0C\u5374\u4E0D\u77E5\u4F55\u65F6\u88AB\u4EBA\u62BD\u8D70\u4E86\u4E00\u9875\u3002",
      isKey: true
    },
    t_shen_3: {
      id: "t_shen_3",
      suspectId: "shen_qingwu",
      suspectName: "\u6C88\u9752\u68A7",
      title: "\u620C\u672B\u897F\u5ECA\u89C1\u9646\u627F\u6069\u711A\u7EB8",
      content: "\u620C\u672B\u4E4B\u65F6\uFF0C\u4E0B\u5B98\u5728\u897F\u5ECA\u6536\u68C0\u753B\u7BA7\uFF0C\u4EB2\u773C\u89C1\u9646\u76D1\u526F\u5728\u89D2\u7089\u65C1\u711A\u70E7\u56FE\u7EB8\u6B8B\u9875\uFF0C\u8896\u53E3\u6CBE\u67D3\u6731\u7802\uFF0C\u5468\u8EAB\u5C3D\u662F\u9F99\u6D8E\u6C89\u9999\u4E4B\u6C14\uFF01\u4E0B\u5B98\u8D81\u5176\u79BB\u53BB\uFF0C\u81EA\u7070\u4E2D\u62A2\u51FA\u8FD9\u534A\u9875\u6B8B\u56FE\u3002",
      isKey: true
    },
    t_hu_1: {
      id: "t_hu_1",
      suspectId: "hu_zhenhai",
      suspectName: "\u80E1\u632F\u6D77",
      title: "\u5B88\u9675\u591C\u5DE1\u8FA9\u8F9E",
      content: "\u672B\u5C06\u6574\u591C\u90FD\u5728\u9675\u95E8\u5916\u56F4\u5DE1\u54E8\uFF0C\u5BF8\u6B65\u672A\u79BB\uFF01\u90A3\u534A\u679A\u91D1\u4E1D\u6960\u6728\u7B26\u724C\u5B9A\u662F\u5BB5\u5C0F\u4EFF\u9020\u683D\u8D43\uFF0C\u5927\u4EBA\u660E\u5BDF\uFF01",
      isKey: false
    },
    t_hu_2: {
      id: "t_hu_2",
      suspectId: "hu_zhenhai",
      suspectName: "\u80E1\u632F\u6D77",
      title: "\u4EA5\u521D\u89C2\u661F\u53F0\u89C1\u9ED1\u5F71\u63D0\u6F06\u76D2",
      content: "\u672B\u5C06\u5B9E\u8BDD\u62DB\u4E86\uFF01\u4EA5\u521D\u786E\u56E0\u8D2A\u676F\u6E9C\u53BB\u660C\u5E73\u9152\u8086\u8D4A\u9152\uFF0C\u8170\u95F4\u7B26\u724C\u4E0D\u77E5\u4F55\u65F6\u88AB\u4EBA\u987A\u8D70\u3002\u4EA5\u6B63\u56DE\u9675\u9014\u7ECF\u89C2\u661F\u53F0\u4E0B\uFF0C\u649E\u89C1\u4E00\u9752\u888D\u9ED1\u5F71\u63D0\u7740\u9ED1\u6F06\u957F\u76D2\u75BE\u884C\uFF0C\u8EAB\u5F62\u9177\u4F3C\u94A6\u5929\u76D1\u5B98\u540F\uFF01",
      isKey: true
    },
    t_hu_3: {
      id: "t_hu_3",
      suspectId: "hu_zhenhai",
      suspectName: "\u80E1\u632F\u6D77",
      title: "\u5BC6\u51FD\u62FE\u4E8E\u89C2\u661F\u53F0\u77F3\u9636",
      content: "\u90A3\u9752\u888D\u9ED1\u5F71\u4ED3\u7687\u907F\u8BA9\u65F6\uFF0C\u81EA\u8896\u4E2D\u6ED1\u843D\u4E00\u5C01\u70EB\u91D1\u5BC6\u51FD\u5728\u89C2\u661F\u53F0\u77F3\u9636\u4E0A\u3002\u672B\u5C06\u62FE\u8D77\u4E00\u770B\u7ADF\u662F\u5185\u5E9C\u516C\u6587\uFF0C\u552F\u6050\u5F15\u706B\u70E7\u8EAB\uFF0C\u624D\u85CF\u8FDB\u9774\u7B52\u672A\u6562\u58F0\u5F20\uFF01",
      isKey: true
    }
  };
  var INTENT_RULES = [
    {
      intent: "time_alibi",
      keywords: ["\u4EA5\u521D", "\u620C\u672B", "\u65F6\u8FB0", "\u65F6\u95F4", "\u66F4\u6F0F", "\u6F0F\u523B", "\u89C2\u661F\u53F0", "\u4F55\u5904", "\u54EA\u91CC", "\u5728\u54EA", "\u884C\u8E2A", "\u53BB\u54EA", "\u5DE1\u591C", "\u79BB\u5C97"]
    },
    {
      intent: "incense",
      keywords: ["\u6C89\u9999", "\u9F99\u6D8E", "\u9999\u7070", "\u9999\u7089", "\u6731\u7802", "\u6C14\u5473", "\u9999\u6C14", "\u718F\u9999"]
    },
    {
      intent: "token",
      keywords: ["\u7B26\u724C", "\u8170\u724C", "\u6960\u6728", "\u91D1\u4E1D", "\u95E8\u7F1D", "\u683D\u8D43", "\u5AC1\u7978", "\u6298\u65AD"]
    },
    {
      intent: "passage",
      keywords: ["\u6697\u683C", "\u5BC6\u9053", "\u901A\u9053", "\u897F\u58C1", "\u56FE\u7EB8", "\u6B8B\u9875", "\u4FEE\u7F2E", "\u4EAB\u6BBF", "\u711A\u7EB8", "\u70E7\u7EB8", "\u897F\u5ECA"]
    },
    {
      intent: "wine",
      keywords: ["\u9152", "\u9152\u8086", "\u660C\u5E73", "\u8D4A\u8D26", "\u9189\u4ED9\u5C45", "\u70E7\u5200\u5B50", "\u9ED1\u5F71", "\u6F06\u76D2", "\u559D\u9152"]
    },
    {
      intent: "letter",
      keywords: ["\u5BC6\u51FD", "\u9A8C\u7389", "\u590D\u9A8C", "\u5185\u5E9C", "\u77F3\u9636", "\u5CAB\u7389", "\u5047\u7389", "\u8C03\u5305", "\u5077\u6362", "\u771F\u5047", "\u6210\u8272"]
    },
    {
      intent: "other_lu",
      keywords: ["\u9646\u627F\u6069", "\u9646\u76D1\u526F", "\u94A6\u5929\u76D1", "\u8001\u9646"]
    },
    {
      intent: "other_shen",
      keywords: ["\u6C88\u9752\u68A7", "\u6C88\u753B\u5E08", "\u5DE5\u90E8", "\u753B\u5E08"]
    },
    {
      intent: "other_hu",
      keywords: ["\u80E1\u632F\u6D77", "\u80E1\u5343\u6237", "\u5B88\u9675", "\u5343\u6237"]
    },
    {
      intent: "motive_ritual",
      keywords: ["\u7389\u572D", "\u82CD\u74A7", "\u79CB\u796D", "\u793C\u5236", "\u52A8\u673A", "\u4E3A\u4F55", "\u4E3A\u4EC0\u4E48", "\u8D4C\u503A", "\u7F3A\u94B1", "\u5077\u76D7", "\u76D7\u572D", "\u793C\u5668"]
    }
  ];
  var ASK_RESPONSES = {
    lu_chengen: {
      time_alibi: {
        calm: {
          reply: "\u5927\u4EBA\u660E\u9274\uFF0C\u4EA5\u521D\u4E4B\u65F6\u4E0B\u5B98\u6B63\u4E8E\u89C2\u661F\u53F0\u6821\u5BF9\u79CB\u796D\u94DC\u58F6\u6F0F\u523B\uFF0C\u661F\u5B98\u540F\u76EE\u7686\u77E5\u4E0B\u5B98\u4ECE\u4E0D\u8BEF\u65F6\u3002\u4EAB\u6BBF\u68EE\u4E25\uFF0C\u4E0B\u5B98\u5C82\u6562\u64C5\u5165\uFF1F",
          hint: "\u9646\u627F\u6069\u53E3\u53E3\u58F0\u58F0\u4EE5\u89C2\u661F\u53F0\u66F4\u6F0F\u4F5C\u8BC1\uFF0C\u82E5\u80FD\u67E5\u660E\u4ED6\u5F53\u665A\u662F\u5426\u79BB\u5F00\u89C2\u661F\u53F0\u6216\u52A8\u8FC7\u66F4\u6F0F\uFF0C\u4FBF\u53EF\u6233\u7834\u5176\u4E0D\u5728\u573A\u8BC1\u660E\u3002"
        },
        shaken: {
          reply: "\u4E0B\u5B98\u786E\u5728\u89C2\u661F\u53F0\u5F53\u503C\u2026\u2026\u5373\u4FBF\u5076\u6709\u8D77\u8EAB\u5DE1\u89C6\u5ECA\u4E0B\uFF0C\u4E5F\u4E0D\u8FC7\u7247\u523B\u5DE5\u592B\uFF0C\u66F4\u6F0F\u4E4B\u4E0A\u65F6\u8FB0\u5206\u660E\uFF0C\u5927\u4EBA\u83AB\u8981\u542C\u4FE1\u6D41\u8A00\u3002",
          hint: "\u9646\u627F\u6069\u8A00\u8F9E\u5DF2\u6709\u677E\u52A8\uFF0C\u53EF\u5C1D\u8BD5\u4EE5\u897F\u5ECA\u76EE\u51FB\u53E3\u4F9B\u6216\u6697\u683C\u56FE\u7EB8\u8FDB\u4E00\u6B65\u8D28\u8BC1\u3002"
        },
        panicked: {
          reply: "\u94DC\u58F6\u6EF4\u6F0F\u9047\u5BD2\u672C\u5C31\u4F1A\u5FEB\u4E0A\u51E0\u5206\u2026\u2026\u4E0B\u5B98\u4E00\u65F6\u758F\u5FFD\u672A\u53CA\u91CD\u6821\uFF0C\u96BE\u9053\u8FD9\u4E5F\u7B97\u4F5C\u76D7\u572D\u4E4B\u7F6A\u5417\uFF1F\uFF01",
          hint: "\u9646\u627F\u6069\u5DF2\u63A5\u8FD1\u5D29\u6E83\uFF0C\u82E5\u6709\u76F4\u6307\u5176\u4F5C\u6848\u52A8\u673A\u7684\u94C1\u8BC1\uFF08\u5982\u5185\u5E9C\u5BC6\u51FD\uFF09\uFF0C\u8DB3\u4EE5\u4E00\u51FB\u6BD9\u547D\uFF01"
        },
        broken: {
          reply: "\u7F6A\u81E3\u5DF2\u7136\u62DB\u4F9B\u2026\u2026\u5F53\u665A\u6B63\u662F\u501F\u8C03\u5FEB\u94DC\u58F6\u66F4\u6F0F\u534A\u523B\uFF0C\u5236\u9020\u4EA5\u521D\u4ECD\u5728\u89C2\u661F\u53F0\u7684\u5047\u8C61\uFF0C\u5B9E\u5219\u6F5C\u5165\u4EAB\u6BBF\u897F\u58C1\u6697\u683C\u53D6\u8D70\u5047\u572D\u3002",
          hint: "\u9646\u627F\u6069\u5DF2\u5F7B\u5E95\u4F0F\u6CD5\uFF0C\u53EF\u524D\u5F80\u300C\u5448\u9012\u594F\u758F\u300D\u5B9A\u6848\u7ED3\u6848\u3002"
        }
      },
      incense: {
        calm: {
          reply: "\u9F99\u6D8E\u6C89\u9999\u4E43\u5BAB\u4E2D\u8D4F\u8D50\u94A6\u5929\u76D1\u796D\u661F\u4E4B\u7269\uFF0C\u6E05\u96C5\u975E\u51E1\u3002\u53EA\u662F\u5927\u4EBA\u95EE\u8D77\u8FD9\u4E2A\uFF0C\u83AB\u975E\u4EAB\u6BBF\u4E4B\u4E2D\u7ADF\u4E5F\u6709\u6B64\u9999\u7070\uFF1F",
          hint: "\u9646\u627F\u6069\u627F\u8BA4\u94A6\u5929\u76D1\u4F7F\u7528\u9F99\u6D8E\u6C89\u9999\uFF0C\u4E0D\u59A8\u76F4\u63A5\u5411\u4ED6\u51FA\u793A\u300C\u9F99\u6D8E\u6C89\u9999\u7070\u6837\u672C\u300D\uFF01"
        },
        shaken: {
          reply: "\u4E0B\u5B98\u5DF2\u8BF4\u8FC7\uFF0C\u79CB\u591C\u98CE\u6025\uFF0C\u8863\u8896\u6CBE\u4E9B\u9999\u7070\u98D8\u843D\u4ED6\u5904\u5B9E\u5C5E\u5E38\u60C5\uFF0C\u5927\u4EBA\u4F55\u5FC5\u63EA\u4F4F\u4E00\u64AE\u7070\u672B\u4E0D\u653E\uFF1F",
          hint: "\u4EC5\u51ED\u9999\u7070\u5C1A\u4E0D\u8DB3\u4EE5\u4EE4\u9646\u627F\u6069\u8BA4\u7F6A\uFF0C\u9700\u914D\u5408\u4EAB\u6BBF\u6697\u683C\u6216\u76EE\u51FB\u8BC1\u8BCD\u7EE7\u7EED\u65BD\u538B\u3002"
        },
        panicked: {
          reply: "\u90A3\u3001\u90A3\u6731\u7802\u4E0E\u6C89\u9999\u4E0D\u8FC7\u662F\u5E73\u65E5\u6279\u6CE8\u5386\u4E66\u3001\u711A\u9999\u796D\u661F\u6240\u6CBE\u2026\u2026\u4E0B\u5B98\u600E\u4F1A\u5728\u897F\u5ECA\u70E7\u4EC0\u4E48\u56FE\u7EB8\uFF01",
          hint: "\u9646\u627F\u6069\u614C\u4E71\u5931\u63AA\uFF0C\u6B64\u523B\u5448\u4E0A\u5185\u5E9C\u9A8C\u7389\u5BC6\u51FD\u6216\u77F3\u9636\u62FE\u51FD\u53E3\u4F9B\u5373\u53EF\u5F7B\u5E95\u51FB\u6E83\uFF01"
        },
        broken: {
          reply: "\u786E\u662F\u7F6A\u81E3\u8896\u53E3\u6CBE\u67D3\u7684\u89C2\u661F\u53F0\u9F99\u6D8E\u6C89\u9999\u7070\u4E0E\u6731\u7802\uFF0C\u4ED3\u4FC3\u5F00\u542F\u6F06\u76D2\u65F6\u9057\u843D\u6BBF\u4E2D\uFF0C\u5929\u7F51\u6062\u6062\u554A\u2026\u2026",
          hint: "\u771F\u76F8\u5DF2\u660E\uFF0C\u53EF\u968F\u65F6\u5448\u9012\u594F\u758F\u7ED3\u6848\u3002"
        }
      },
      token: {
        calm: {
          reply: "\u5B88\u9675\u5343\u6237\u7684\u7B26\u724C\u843D\u4E8E\u4EAB\u6BBF\u95E8\u7F1D\uFF0C\u90A3\u81EA\u5F53\u4E25\u5BA1\u80E1\u632F\u6D77\u624D\u662F\u3002\u4E0B\u5B98\u4E00\u4ECB\u6587\u5B98\uFF0C\u54EA\u6765\u7684\u672C\u4E8B\u4F2A\u9020\u519B\u4E2D\u7B26\u724C\uFF1F",
          hint: "\u9646\u627F\u6069\u6781\u529B\u5C06\u5ACC\u7591\u5F15\u5411\u80E1\u632F\u6D77\uFF0C\u4E0D\u59A8\u5148\u53BB\u67E5\u6E05\u80E1\u632F\u6D77\u7B26\u724C\u5931\u843D\u7684\u771F\u76F8\u3002"
        },
        shaken: {
          reply: "\u80E1\u5343\u6237\u55DC\u9152\u5931\u804C\uFF0C\u4E22\u4E86\u7B26\u724C\u53CD\u5012\u60F3\u6500\u54AC\u540C\u50DA\uFF1F\u5927\u4EBA\u53EF\u83AB\u88AB\u6B66\u592B\u7C97\u8BDD\u8499\u853D\u3002",
          hint: "\u80E1\u632F\u6D77\u7EBF\u6216\u8BB8\u85CF\u7740\u610F\u60F3\u4E0D\u5230\u7684\u5173\u952E\u7269\u8BC1\uFF0C\u53EF\u591A\u52A0\u5BA1\u95EE\u3002"
        },
        panicked: {
          reply: "\u90A3\u7B26\u724C\u2026\u2026\u4E0B\u5B98\u600E\u4F1A\u77E5\u9053\u5B83\u662F\u4ECE\u54EA\u513F\u6765\u7684\uFF01\u8BB8\u662F\u80E1\u632F\u6D77\u81EA\u5DF1\u559D\u9189\u4E86\u5F04\u65AD\u5728\u95E8\u7F1D\u91CC\u7684\uFF01",
          hint: "\u9646\u627F\u6069\u6B63\u5728\u5F3A\u8FA9\uFF0C\u96C6\u4E2D\u51FA\u793A\u5173\u952E\u7269\u8BC1\u51FB\u7834\u5176\u5FC3\u7406\u9632\u7EBF\u3002"
        },
        broken: {
          reply: "\u662F\u7F6A\u81E3\u8D81\u80E1\u632F\u6D77\u508D\u665A\u9189\u9152\u6253\u76F9\u65F6\u987A\u8D70\u5176\u7B26\u724C\uFF0C\u6298\u65AD\u534A\u679A\u585E\u5165\u4EAB\u6BBF\u95E8\u7F1D\uFF0C\u4F01\u56FE\u5AC1\u7978\u4E8E\u4ED6\u3002",
          hint: "\u4F5C\u6848\u624B\u6CD5\u5DF2\u5168\u90E8\u6E05\u6670\uFF0C\u53EF\u4EE5\u7ED3\u6848\u3002"
        }
      },
      passage: {
        calm: {
          reply: "\u4EAB\u6BBF\u4E43\u5148\u5E1D\u9675\u5BDD\u91CD\u5730\uFF0C\u95E8\u9501\u5C01\u6761\u7686\u7531\u592A\u5E38\u5BFA\u4E0E\u5B88\u9675\u536B\u5171\u7BA1\uFF0C\u54EA\u6765\u7684\u4EC0\u4E48\u6697\u683C\uFF1F\u5927\u4EBA\u6015\u662F\u542C\u5DE5\u90E8\u5C0F\u540F\u80E1\u8A00\u4E86\u3002",
          hint: "\u5173\u4E8E\u4EAB\u6BBF\u897F\u58C1\u6697\u683C\uFF0C\u5DE5\u90E8\u753B\u5E08\u6C88\u9752\u68A7\u5E94\u5F53\u6700\u6E05\u695A\u4E0D\u8FC7\u3002"
        },
        shaken: {
          reply: "\u5DE5\u90E8\u4FEE\u7F2E\u4E4B\u4E8B\u975E\u4E0B\u5B98\u804C\u53F8\uFF0C\u4EC0\u4E48\u897F\u58C1\u6697\u683C\u3001\u6B8B\u9875\u56FE\u7EB8\uFF0C\u4E0B\u5B98\u4E00\u6982\u4E0D\u77E5\uFF01",
          hint: "\u82E5\u80FD\u4ECE\u6C88\u9752\u68A7\u5904\u53D6\u5F97\u6697\u683C\u56FE\u7EB8\u6B8B\u9875\u6216\u897F\u5ECA\u76EE\u51FB\u53E3\u4F9B\uFF0C\u9646\u627F\u6069\u4FBF\u65E0\u4ECE\u62B5\u8D56\u3002"
        },
        panicked: {
          reply: "\u7EB5\u7136\u897F\u58C1\u66FE\u6709\u65E7\u5E74\u68C0\u4FEE\u6697\u683C\uFF0C\u77E5\u9053\u7684\u4EBA\u53C8\u4E0D\u6B62\u4E0B\u5B98\u4E00\u4E2A\uFF01\u5927\u4EBA\u51ED\u4F55\u54AC\u5B9A\u662F\u4E0B\u5B98\u94BB\u4E86\u6697\u683C\uFF1F",
          hint: "\u9646\u627F\u6069\u5DF2\u9732\u51FA\u9A6C\u811A\uFF0C\u5C1A\u7F3A\u6700\u540E\u4E00\u9053\u52A8\u673A\u94C1\u8BC1\u4EE4\u5176\u5F7B\u5E95\u8BA4\u7F6A\u3002"
        },
        broken: {
          reply: "\u4E09\u5E74\u524D\u4FEE\u7F2E\u65F6\u7F6A\u81E3\u5076\u7136\u7AA5\u89C1\u6697\u683C\u56FE\u7EB8\uFF0C\u6628\u591C\u6B63\u662F\u501F\u6B64\u6697\u683C\u7ED5\u8FC7\u6B63\u95E8\u5C01\u6761\uFF0C\u76D7\u51FA\u5047\u7389\u572D\u540E\u53C8\u5728\u897F\u5ECA\u711A\u6BC1\u56FE\u7EB8\u706D\u8FF9\u3002",
          hint: "\u9646\u627F\u6069\u5DF2\u5168\u9762\u62DB\u4F9B\uFF0C\u53EF\u5448\u9012\u594F\u758F\u5B9A\u6848\u3002"
        }
      },
      letter: {
        calm: {
          reply: "\u660E\u65E5\u79CB\u796D\u5FAA\u4F8B\u7531\u592A\u5E38\u5BFA\u6367\u572D\u5165\u6BBF\uFF0C\u81F3\u4E8E\u5185\u5E9C\u5982\u4F55\u9A8C\u770B\u7389\u5668\uFF0C\u4E43\u5BAB\u4E2D\u5927\u73F0\u4E4B\u4E8B\uFF0C\u4E0B\u5B98\u5C82\u6562\u5984\u8BAE\uFF1F",
          hint: "\u63D0\u5230\u300C\u9A8C\u7389\u300D\u65F6\u9646\u627F\u6069\u773C\u795E\u5FAE\u51DD\u3002\u82E5\u80FD\u67E5\u5230\u5185\u5E9C\u9A8C\u7389\u7684\u771F\u5B9E\u516C\u6587\uFF0C\u5FC5\u80FD\u76F4\u51FB\u5176\u8981\u5BB3\u3002"
        },
        shaken: {
          reply: "\u82CD\u74A7\u7389\u572D\u5386\u4EE3\u76F8\u4F20\uFF0C\u6210\u8272\u81EA\u662F\u65E0\u7455\uFF0C\u5185\u5E9C\u9A8C\u4E0E\u4E0D\u9A8C\uFF0C\u4E0E\u4E0B\u5B98\u6709\u4F55\u5E72\u7CFB\uFF1F",
          hint: "\u80E1\u632F\u6D77\u5728\u89C2\u661F\u53F0\u77F3\u9636\u4F3C\u4E4E\u6709\u6240\u9690\u7792\uFF0C\u53BB\u7A81\u7834\u80E1\u632F\u6D77\u6216\u8BB8\u80FD\u627E\u5230\u5185\u5E9C\u5BC6\u51FD\u3002"
        },
        panicked: {
          reply: "\u4F60\u3001\u4F60\u600E\u4E48\u4F1A\u77E5\u9053\u5185\u5E9C\u590D\u9A8C\u4E4B\u4E8B\uFF1F\uFF01\u4E0D\u2026\u2026\u4E0B\u5B98\u4EC0\u4E48\u5BC6\u51FD\u90FD\u6CA1\u89C1\u8FC7\uFF0C\u66F4\u6CA1\u542C\u8BF4\u8FC7\u4EC0\u4E48\u5CAB\u7389\uFF01",
          hint: "\u9646\u627F\u6069\u95FB\u300C\u9A8C\u7389\u5BC6\u51FD\u300D\u4E0E\u300C\u5CAB\u7389\u300D\u987F\u65F6\u5931\u8272\uFF0C\u5FEB\u51FA\u793A\u300C\u5185\u5E9C\u9A8C\u7389\u5BC6\u51FD\u300D\u6216\u4EE5\u76F8\u5173\u53E3\u4F9B\u5BF9\u8D28\uFF01"
        },
        broken: {
          reply: "\u6B63\u662F\u90A3\u5C01\u5185\u5E9C\u9A8C\u7389\u5BC6\u51FD\u65AD\u4E86\u7F6A\u81E3\u6D3B\u8DEF\u2026\u2026\u4E09\u5E74\u524D\u7F6A\u81E3\u4EE5\u5CAB\u7389\u5077\u6362\u82CD\u74A7\uFF0C\u660E\u65E5\u826F\u5DE5\u4E00\u9A8C\u4FBF\u4F1A\u7ACB\u65F6\u9732\u9985\uFF0C\u8FD9\u624D\u94E4\u800C\u8D70\u9669\u3002",
          hint: "\u4F5C\u6848\u52A8\u673A\u5DF2\u94C1\u8BC1\u5982\u5C71\uFF0C\u53EF\u524D\u5F80\u7ED3\u6848\u3002"
        }
      },
      wine: {
        calm: {
          reply: "\u80E1\u5343\u6237\u5E73\u65E5\u7231\u53BB\u660C\u5E73\u9547\u8D2A\u676F\uFF0C\u9675\u4E2D\u4EBA\u5C3D\u7686\u77E5\u3002\u4ED6\u4EA5\u521D\u82E5\u4E0D\u5728\u5C97\uFF0C\u6B63\u8BF4\u660E\u5B88\u5907\u677E\u61C8\uFF0C\u5C82\u975E\u5931\u804C\uFF1F",
          hint: "\u9646\u627F\u6069\u770B\u4F3C\u6DE1\u5B9A\uFF0C\u4F46\u80E1\u632F\u6D77\u56DE\u9675\u9014\u4E2D\u7684\u6240\u89C1\u6216\u8BB8\u6B63\u662F\u7A81\u7834\u53E3\u3002"
        },
        shaken: {
          reply: "\u591C\u8272\u660F\u6697\uFF0C\u4E00\u4E2A\u9189\u6C49\u5728\u89C2\u661F\u53F0\u4E0B\u80E1\u8A00\u4E71\u8BED\uFF0C\u770B\u89C1\u4E2A\u9ED1\u5F71\u4FBF\u8981\u683D\u5230\u94A6\u5929\u76D1\u5934\u4E0A\uFF0C\u5C82\u4E0D\u53EF\u7B11\uFF1F",
          hint: "\u4EC5\u51ED\u6A21\u7CCA\u9ED1\u5F71\u96BE\u4EE5\u5B9A\u7F6A\uFF0C\u9700\u7ED3\u5408\u9999\u7070\u3001\u56FE\u7EB8\u4E0E\u5BC6\u51FD\u5C42\u5C42\u7D27\u903C\u3002"
        },
        panicked: {
          reply: "\u4EC0\u4E48\u9ED1\u6F06\u957F\u76D2\u2026\u2026\u90A3\u662F\u4E0B\u5B98\u5B58\u653E\u661F\u56FE\u4EEA\u8F68\u7684\u6728\u5323\uFF0C\u7EDD\u975E\u88C5\u7389\u572D\u7684\u6F06\u76D2\uFF01",
          hint: "\u9646\u627F\u6069\u5DF2\u8BED\u65E0\u4F26\u6B21\uFF0C\u5FEB\u7528\u6700\u7EC8\u94C1\u8BC1\u5F7B\u5E95\u51FB\u6E83\u4ED6\uFF01"
        },
        broken: {
          reply: "\u7F6A\u81E3\u63D0\u7740\u9ED1\u6F06\u76D2\u6025\u56DE\u89C2\u661F\u53F0\u85CF\u533F\u5047\u572D\u65F6\uFF0C\u9669\u4E9B\u4E0E\u9189\u91BA\u91BA\u7684\u80E1\u5343\u6237\u649E\u4E2A\u6EE1\u6000\uFF0C\u5BC6\u51FD\u4FBF\u662F\u90A3\u65F6\u4E0D\u614E\u6ED1\u843D\u77F3\u9636\u7684\u3002",
          hint: "\u6240\u6709\u8C1C\u56E2\u7686\u5DF2\u89E3\u5F00\uFF0C\u53EF\u4EE5\u5448\u9012\u594F\u758F\u3002"
        }
      },
      other_shen: {
        calm: {
          reply: "\u6C88\u753B\u5E08\u5E74\u8F7B\u8C28\u5C0F\uFF0C\u753B\u6280\u5C1A\u53EF\uFF0C\u53EA\u662F\u80C6\u5B50\u592A\u5C0F\uFF0C\u89C1\u4E86\u98CE\u5439\u8349\u52A8\u4FBF\u7591\u795E\u7591\u9B3C\u3002",
          hint: "\u6C88\u9752\u68A7\u751F\u6027\u8C28\u614E\uFF0C\u5BF9\u4ED6\u4E0D\u59A8\u4EE5\u793C\u76F8\u5F85\uFF0C\u6216\u4EE5\u793C\u5668\u6863\u5F15\u5BFC\u5176\u5410\u9732\u5B9E\u60C5\u3002"
        },
        shaken: {
          reply: "\u6C88\u9752\u68A7\u4E0D\u8FC7\u5DE5\u90E8\u4E00\u4ECB\u5C0F\u540F\uFF0C\u4ED6\u61C2\u4EC0\u4E48\u671D\u5EF7\u6CD5\u5EA6\uFF1F\u5927\u4EBA\u5207\u83AB\u8F7B\u4FE1\u5176\u4E00\u9762\u4E4B\u8BCD\u3002",
          hint: "\u6C88\u9752\u68A7\u4F3C\u4E4E\u63E1\u6709\u5BF9\u9646\u627F\u6069\u6781\u4E3A\u4E0D\u5229\u7684\u8BC1\u636E\u3002"
        },
        panicked: {
          reply: "\u6C88\u9752\u68A7\u90A3\u53AE\u7ADF\u6562\u6697\u4E2D\u7AA5\u4F3A\u4E0A\u5B98\uFF01\u4ED6\u90A3\u534A\u9875\u7834\u7EB8\u5C82\u80FD\u4F5C\u6570\uFF01",
          hint: "\u9646\u627F\u6069\u5DF2\u88AB\u6C88\u9752\u68A7\u7684\u8BC1\u8BCD\u91CD\u521B\uFF0C\u4E58\u80DC\u8FFD\u51FB\uFF01"
        },
        broken: {
          reply: "\u539F\u4EE5\u4E3A\u6C88\u9752\u68A7\u80C6\u5C0F\u4E0D\u6562\u58F0\u5F20\uFF0C\u6CA1\u6599\u5230\u4ED6\u7ADF\u4ECE\u7089\u7070\u91CC\u62A2\u51FA\u4E86\u534A\u9875\u6B8B\u56FE\u2026\u2026",
          hint: "\u9646\u627F\u6069\u5DF2\u8BA4\u7F6A\uFF0C\u53EF\u4EE5\u7ED3\u6848\u3002"
        }
      },
      other_hu: {
        calm: {
          reply: "\u80E1\u5343\u6237\u4E43\u6B66\u5C06\u51FA\u8EAB\uFF0C\u7D20\u65E5\u7C97\u758F\u55DC\u9152\uFF0C\u5B88\u9675\u91CD\u4EFB\u4EA4\u4E88\u4ED6\uFF0C\u672C\u5C31\u4EE4\u4EBA\u62C5\u5FE7\u3002",
          hint: "\u9646\u627F\u6069\u8BD5\u56FE\u5C06\u7978\u6C34\u4E1C\u5F15\u81F3\u80E1\u632F\u6D77\uFF0C\u53BB\u5BA1\u95EE\u80E1\u632F\u6D77\u67E5\u660E\u7B26\u724C\u771F\u76F8\u5427\u3002"
        },
        shaken: {
          reply: "\u80E1\u632F\u6D77\u4E22\u5931\u7B26\u724C\u5728\u5148\uFF0C\u9189\u9152\u64C5\u79BB\u5728\u540E\uFF0C\u6B64\u4EBA\u8BDD\u8BED\u4F55\u8DB3\u91C7\u4FE1\uFF1F",
          hint: "\u82E5\u80E1\u632F\u6D77\u6361\u5230\u4E86\u9646\u627F\u6069\u9057\u843D\u4E4B\u7269\uFF0C\u5FC5\u80FD\u6210\u4E3A\u81F4\u547D\u94C1\u8BC1\u3002"
        },
        panicked: {
          reply: "\u90A3\u83BD\u592B\u5728\u77F3\u9636\u4E0A\u6361\u4E86\u4EC0\u4E48\uFF1F\u4F11\u8981\u80E1\u8BF4\uFF0C\u90A3\u7EDD\u4E0D\u662F\u4E0B\u5B98\u4E4B\u7269\uFF01",
          hint: "\u9646\u627F\u6069\u6781\u5EA6\u5FCC\u60EE\u80E1\u632F\u6D77\u62FE\u5F97\u4E4B\u7269\uFF0C\u5FEB\u7528\u5BC6\u51FD\u6216\u53E3\u4F9B\u5C06\u5176\u5F7B\u5E95\u51FB\u6E83\uFF01"
        },
        broken: {
          reply: "\u5343\u7B97\u4E07\u7B97\uFF0C\u7ADF\u8D25\u5728\u4E00\u4E2A\u9189\u9152\u6B66\u592B\u6361\u5230\u7684\u5BC6\u51FD\u4E0A\u2026\u2026\u771F\u662F\u5929\u610F\u5F04\u4EBA\u3002",
          hint: "\u9646\u627F\u6069\u5DF2\u753B\u62BC\u8BA4\u7F6A\uFF0C\u53EF\u4EE5\u7ED3\u6848\u3002"
        }
      },
      motive_ritual: {
        calm: {
          reply: "\u82CD\u74A7\u7389\u572D\u4E43\u796D\u5929\u793C\u5730\u4E4B\u91CD\u5668\uFF0C\u4E09\u5E74\u524D\u66FE\u79FB\u4EA4\u94A6\u5929\u76D1\u62E9\u5409\u7948\u798F\uFF0C\u793C\u6210\u5373\u5F52\u8FD8\u592A\u5E38\u5BFA\uFF0C\u5168\u7A0B\u7686\u6709\u6863\u518C\u53EF\u67E5\uFF0C\u5C82\u4F1A\u751F\u51FA\u53D8\u6545\uFF1F",
          hint: "\u300C\u4E09\u5E74\u524D\u6682\u79FB\u94A6\u5929\u76D1\u300D\u4E0E\u300C\u660E\u65E5\u590D\u9A8C\u6210\u8272\u300D\u4E4B\u95F4\uFF0C\u4F3C\u4E4E\u6697\u85CF\u7384\u673A\u3002"
        },
        shaken: {
          reply: "\u4E0B\u5B98\u4FF8\u7984\u867D\u8584\uFF0C\u5374\u4E5F\u77E5\u5EC9\u803B\u4E8C\u5B57\u3002\u76D7\u7A83\u5FA1\u7528\u793C\u5668\u4E43\u6284\u5BB6\u706D\u65CF\u4E4B\u7F6A\uFF0C\u4E0B\u5B98\u6709\u4F55\u52A8\u673A\u884C\u6B64\u9669\u4E8B\uFF1F",
          hint: "\u8981\u51FB\u7834\u9646\u627F\u6069\u7684\u5FC3\u7406\u9632\u7EBF\uFF0C\u5FC5\u987B\u627E\u51FA\u4ED6\u4E0D\u5F97\u4E0D\u76D7\u8D70\u7389\u572D\u7684\u81F4\u547D\u52A8\u673A\u3002"
        },
        panicked: {
          reply: "\u4E09\u5E74\u524D\u7684\u4E8B\u65E9\u5DF2\u8FC7\u53BB\u2026\u2026\u8C01\u8BF4\u7389\u572D\u662F\u5047\u7684\uFF1F\u4F60\u4EEC\u6CA1\u6709\u8BC1\u636E\uFF0C\u6CA1\u6709\u8BC1\u636E\uFF01",
          hint: "\u4ED6\u5DF2\u4E0D\u6253\u81EA\u62DB\u63D0\u53CA\u300C\u5047\u7389\u572D\u300D\uFF0C\u5FEB\u51FA\u793A\u300C\u5185\u5E9C\u9A8C\u7389\u5BC6\u51FD\u300D\u6216\u7528\u80E1\u632F\u6D77\u62FE\u51FD\u53E3\u4F9B\u5BF9\u8D28\uFF01"
        },
        broken: {
          reply: "\u4E09\u5E74\u524D\u7F6A\u81E3\u56E0\u4EAC\u4E2D\u8D4C\u503A\u903C\u8FEB\uFF0C\u9B3C\u8FF7\u5FC3\u7A8D\u4EE5\u5CAB\u7389\u5077\u6362\u82CD\u74A7\u53D8\u5356\u3002\u82E5\u975E\u660E\u65E5\u5185\u5E9C\u590D\u9A8C\uFF0C\u7F6A\u81E3\u53C8\u5C82\u6562\u518D\u6F5C\u4EAB\u6BBF\u76D7\u572D\u2026\u2026",
          hint: "\u771F\u51F6\u3001\u624B\u6CD5\u3001\u52A8\u673A\u4FF1\u5168\uFF0C\u53EF\u5448\u9012\u594F\u758F\uFF01"
        }
      },
      default: {
        calm: {
          reply: "\u5927\u4EBA\u6709\u8BDD\u4F46\u95EE\u65E0\u59A8\uFF0C\u4E0B\u5B98\u8EAB\u6B63\u4E0D\u6015\u5F71\u659C\u3002\u53EA\u662F\u79CB\u796D\u5728\u5373\uFF0C\u8FD8\u671B\u5317\u9547\u629A\u53F8\u65E9\u65E5\u67E5\u660E\u771F\u51F6\uFF0C\u83AB\u8BEF\u5927\u5178\u3002",
          hint: "\u9646\u627F\u6069\u57CE\u5E9C\u6781\u6DF1\uFF0C\u5355\u51ED\u53E3\u820C\u96BE\u4EE5\u52A8\u6447\uFF0C\u4E0D\u59A8\u7ED3\u5408\u73B0\u573A\u7269\u8BC1\u4E0E\u5176\u4ED6\u5ACC\u7591\u4EBA\u53E3\u4F9B\u9010\u5C42\u7A81\u7834\u3002"
        },
        shaken: {
          reply: "\u5927\u4EBA\u6B65\u6B65\u7D27\u903C\uFF0C\u5374\u53E5\u53E5\u90FD\u662F\u81C6\u6D4B\u3002\u6CA1\u6709\u94C1\u8BC1\u5982\u5C71\uFF0C\u4E0B\u5B98\u5C82\u80FD\u81EA\u8BEC\uFF1F",
          hint: "\u53EF\u9488\u5BF9\u300C\u9999\u7070\u300D\u300C\u6697\u683C\u300D\u300C\u66F4\u6F0F\u300D\u300C\u5185\u5E9C\u5BC6\u51FD\u300D\u7B49\u5173\u952E\u70B9\u51FA\u793A\u7269\u8BC1\u6216\u53E3\u4F9B\u5BF9\u8D28\u3002"
        },
        panicked: {
          reply: "\u4E0B\u5B98\u2026\u2026\u4E0B\u5B98\u5B9E\u5728\u65E0\u8BDD\u53EF\u8BF4\uFF01\u5927\u4EBA\u82E5\u65E0\u5B9E\u636E\uFF0C\u4FBF\u8BF7\u653E\u884C\uFF0C\u83AB\u8981\u803D\u6401\u660E\u65E5\u79CB\u796D\uFF01",
          hint: "\u9646\u627F\u6069\u5DF2\u5982\u60CA\u5F13\u4E4B\u9E1F\uFF0C\u518D\u51FA\u4E00\u8BB0\u5173\u952E\u7269\u8BC1\u6216\u53E3\u4F9B\u5373\u53EF\u4EE4\u5176\u5F7B\u5E95\u5D29\u76D8\u3002"
        },
        broken: {
          reply: "\u7F6A\u81E3\u5DF2\u7136\u753B\u62BC\u8BA4\u7F6A\uFF0C\u613F\u8D74\u8BCF\u72F1\u9886\u6B7B\uFF0C\u552F\u6C42\u5927\u4EBA\u5FF5\u5728\u8001\u6BCD\u5E74\u8FC8\uFF0C\u594F\u660E\u5723\u4E0A\u52FF\u53CA\u59BB\u5C0F\u2026\u2026",
          hint: "\u9646\u627F\u6069\u5DF2\u5F7B\u5E95\u51FB\u6E83\uFF0C\u8BF7\u524D\u5F80\u300C\u5448\u9012\u594F\u758F\u300D\u5B8C\u6210\u7ED3\u6848\u3002"
        }
      }
    },
    shen_qingwu: {
      passage: {
        calm: {
          reply: "\u5927\u4EBA\u95EE\u4EAB\u6BBF\u4FEE\u7F2E\u56FE\u6837\uFF1F\u5DE5\u90E8\u6863\u6848\u7686\u6709\u5F52\u518C\uFF0C\u4EAB\u6BBF\u897F\u58C1\u4E0D\u8FC7\u5BFB\u5E38\u7816\u77F3\u62A4\u5899\uFF0C\u4E0B\u5B98\u5B9E\u5728\u4E0D\u6562\u5984\u8A00\u4EC0\u4E48\u6697\u683C\u2026\u2026",
          hint: "\u6C88\u9752\u68A7\u795E\u8272\u62D8\u8C28\uFF0C\u4F3C\u4E4E\u6709\u6240\u987E\u5FCC\u3002\u5BF9\u4ED6\u300C\u4EE5\u793C\u76F8\u5F85\u300D\u6216\u51FA\u793A\u300C\u82CD\u74A7\u7389\u572D\u793C\u5668\u6863\u300D\u6216\u8BB8\u80FD\u5378\u4E0B\u5176\u5FC3\u9632\u3002"
        },
        shaken: {
          reply: "\u65E2\u5DF2\u5BF9\u5927\u4EBA\u5410\u9732\u897F\u58C1\u6697\u683C\u65E7\u4E8B\uFF0C\u4E0B\u5B98\u4E5F\u613F\u518D\u8BF4\u4E00\u53E5\uFF1A\u90A3\u9875\u6697\u683C\u5E95\u56FE\u5931\u7A83\u7EDD\u975E\u5076\u7136\uFF0C\u53EA\u662F\u753B\u5E08\u4EBA\u5FAE\u8A00\u8F7B\uFF0C\u5B9E\u5728\u4E0D\u6562\u8F7B\u6613\u6307\u8BA4\u4E0A\u5B98\u2026\u2026",
          hint: "\u6C88\u9752\u68A7\u5DF2\u677E\u53E3\u627F\u8BA4\u6697\u683C\u5B58\u5728\uFF0C\u82E5\u51FA\u793A\u300C\u9F99\u6D8E\u6C89\u9999\u7070\u6837\u672C\u300D\u6216\u7528\u80E1\u632F\u6D77\u7684\u300C\u89C2\u661F\u53F0\u9ED1\u5F71\u300D\u53E3\u4F9B\u5BF9\u8D28\uFF0C\u5FC5\u80FD\u5F7B\u5E95\u6253\u6D88\u5176\u987E\u8651\uFF01"
        },
        panicked: {
          reply: "\u5927\u4EBA\u65E2\u5DF2\u77E5\u6653\u6697\u683C\u4E0E\u9999\u7070\u5173\u8054\uFF0C\u4E0B\u5B98\u8FD9\u4FBF\u5C06\u85CF\u8D77\u7684\u6B8B\u9875\u4EA4\u51FA\uFF0C\u53EA\u6C42\u5927\u4EBA\u62A4\u4E0B\u5B98\u5468\u5168\uFF01",
          hint: "\u7EE7\u7EED\u51FA\u793A\u9999\u7070\u6216\u5BF9\u8D28\u9ED1\u5F71\u53E3\u4F9B\u5373\u53EF\u53D6\u5F97\u5173\u952E\u56FE\u7EB8\u6B8B\u9875\u3002"
        },
        broken: {
          reply: "\u6B8B\u9875\u4E0E\u6240\u89C1\u7686\u5DF2\u5982\u5B9E\u5448\u4EA4\u5927\u4EBA\u3002\u90A3\u897F\u58C1\u6697\u683C\u6781\u7A84\uFF0C\u5BFB\u5E38\u4EBA\u6839\u672C\u4E0D\u77E5\u673A\u5173\u6240\u5728\uFF0C\u552F\u72EC\u770B\u8FC7\u5E95\u56FE\u4E4B\u4EBA\u65B9\u80FD\u6F5C\u5165\u3002",
          hint: "\u5DF2\u53D6\u5F97\u300C\u4EAB\u6BBF\u6697\u683C\u56FE\u7EB8\u6B8B\u9875\u300D\u4E0E\u300C\u620C\u672B\u897F\u5ECA\u89C1\u9646\u627F\u6069\u711A\u7EB8\u300D\uFF0C\u5FEB\u53BB\u8D28\u8BC1\u9646\u627F\u6069\u5427\uFF01"
        }
      },
      incense: {
        calm: {
          reply: "\u9F99\u6D8E\u6C89\u9999\uFF1F\u4E0B\u5B98\u53EA\u662F\u5DE5\u90E8\u753B\u5E08\uFF0C\u5E73\u65E5\u53EA\u95FB\u677E\u70DF\u58A8\u4E0E\u6731\u7802\u5473\uFF0C\u8FD9\u7B49\u8D21\u54C1\u5F02\u9999\u2026\u2026\u5012\u50CF\u662F\u5728\u4F55\u5904\u95FB\u5230\u8FC7\u3002",
          hint: "\u6C88\u9752\u68A7\u5BF9\u9F99\u6D8E\u6C89\u9999\u6709\u5370\u8C61\uFF01\u4E0D\u59A8\u76F4\u63A5\u5411\u4ED6\u51FA\u793A\u300C\u9F99\u6D8E\u6C89\u9999\u7070\u6837\u672C\u300D\u3002"
        },
        shaken: {
          reply: "\u5927\u4EBA\u8BF4\u8D77\u9F99\u6D8E\u6C89\u9999\u4E0E\u6731\u7802\uFF0C\u4E0B\u5B98\u8111\u4E2D\u731B\u7136\u60F3\u8D77\u620C\u672B\u897F\u5ECA\u90A3\u4E00\u5E55\u2026\u2026\u5927\u4EBA\u624B\u4E2D\u83AB\u975E\u6709\u73B0\u573A\u9999\u7070\u6837\u672C\uFF1F",
          hint: "\u5FEB\u5411\u6C88\u9752\u68A7\u51FA\u793A\u300C\u9F99\u6D8E\u6C89\u9999\u7070\u6837\u672C\u300D\uFF0C\u8BA9\u4ED6\u5F7B\u5E95\u653E\u4E0B\u987E\u5FCC\uFF01"
        },
        panicked: {
          reply: "\u6CA1\u9519\uFF01\u5C31\u662F\u8FD9\u80A1\u9F99\u6D8E\u6C89\u9999\u6DF7\u7740\u6731\u7802\u7684\u6C14\u5473\uFF01",
          hint: "\u6C88\u9752\u68A7\u5DF2\u51C6\u5907\u5410\u9732\u5168\u90E8\u6240\u89C1\u3002"
        },
        broken: {
          reply: "\u620C\u672B\u897F\u5ECA\u89D2\u7089\u65C1\u90A3\u80A1\u9F99\u6D8E\u6C89\u9999\u6781\u6D53\uFF0C\u9646\u76D1\u526F\u8896\u53E3\u8FD8\u6CBE\u7740\u9C9C\u7EA2\u6731\u7802\uFF0C\u4E0B\u5B98\u7EDD\u4E0D\u4F1A\u770B\u9519\uFF01",
          hint: "\u5E26\u7740\u6C88\u9752\u68A7\u7684\u53E3\u4F9B\u4E0E\u56FE\u7EB8\u6B8B\u9875\uFF0C\u53BB\u8D28\u8BC1\u9646\u627F\u6069\u5427\uFF01"
        }
      },
      other_lu: {
        calm: {
          reply: "\u9646\u76D1\u526F\u5B98\u5C45\u4E94\u54C1\uFF0C\u7D20\u65E5\u5F85\u4EBA\u6E29\u6587\u5C14\u96C5\uFF0C\u4E0E\u4E0B\u5B98\u5E76\u65E0\u6DF1\u4EA4\u2026\u2026\u5927\u4EBA\u4F55\u6545\u7A81\u7136\u95EE\u8D77\u9646\u5927\u4EBA\uFF1F",
          hint: "\u6C88\u9752\u68A7\u754F\u60E7\u9646\u627F\u6069\u6743\u52BF\uFF0C\u5148\u4EE5\u793C\u76F8\u5F85\u5EFA\u7ACB\u4FE1\u4EFB\uFF0C\u518D\u4EE5\u5B9E\u8BC1\u5F15\u51FA\u5176\u8BC1\u8BCD\u3002"
        },
        shaken: {
          reply: "\u9646\u76D1\u526F\u638C\u7BA1\u94A6\u5929\u76D1\uFF0C\u5728\u671D\u4E2D\u9887\u6709\u6839\u57FA\u3002\u82E5\u65E0\u786E\u51FF\u4F50\u8BC1\uFF0C\u4E0B\u5B98\u5B9E\u5728\u4E0D\u6562\u80E1\u4E71\u6500\u626F\u4E0A\u5B98\u3002",
          hint: "\u7ED9\u4ED6\u770B\u300C\u9F99\u6D8E\u6C89\u9999\u7070\u6837\u672C\u300D\u6216\u80E1\u632F\u6D77\u7684\u300C\u89C2\u661F\u53F0\u9ED1\u5F71\u300D\u53E3\u4F9B\uFF0C\u7ED9\u4ED6\u6307\u8BC1\u9646\u627F\u6069\u7684\u5E95\u6C14\uFF01"
        },
        panicked: {
          reply: "\u539F\u6765\u4E0D\u6B62\u4E0B\u5B98\u4E00\u4EBA\u89C1\u5230\u4E86\u4ED6\u2026\u2026\u9646\u76D1\u526F\u5F53\u665A\u795E\u8272\u4ED3\u7687\uFF0C\u7EDD\u4E0D\u4F3C\u5E73\u65E5\u90A3\u822C\u4ECE\u5BB9\u3002",
          hint: "\u6C88\u9752\u68A7\u5DF2\u52A8\u6447\uFF0C\u5FEB\u5F7B\u5E95\u7A81\u7834\u4ED6\u7684\u5FC3\u7406\u9632\u7EBF\u3002"
        },
        broken: {
          reply: "\u4E0B\u5B98\u4EB2\u773C\u89C1\u9646\u627F\u6069\u5728\u620C\u672B\u897F\u5ECA\u711A\u70E7\u6697\u683C\u56FE\u7EB8\uFF0C\u4ED6\u7EDD\u8131\u4E0D\u4E86\u5E72\u7CFB\uFF01",
          hint: "\u5FEB\u7528\u6C88\u9752\u68A7\u7684\u53E3\u4F9B\u300C\u620C\u672B\u897F\u5ECA\u89C1\u9646\u627F\u6069\u711A\u7EB8\u300D\u53BB\u5BF9\u8D28\u9646\u627F\u6069\uFF01"
        }
      },
      time_alibi: {
        calm: {
          reply: "\u620C\u672B\u65F6\u5206\u4E0B\u5B98\u6B63\u5728\u897F\u5ECA\u6838\u5BF9\u6B21\u65E5\u4FEE\u7F2E\u6E05\u5355\uFF0C\u4EA5\u521D\u4FBF\u56DE\u5BBF\u623F\u6B47\u606F\u4E86\uFF0C\u540C\u5C4B\u753B\u5320\u7686\u53EF\u4F5C\u8BC1\u3002",
          hint: "\u6C88\u9752\u68A7\u620C\u672B\u66FE\u5728\u897F\u5ECA\uFF0C\u4E0D\u59A8\u8FFD\u95EE\u4ED6\u5728\u897F\u5ECA\u89C1\u8FC7\u4F55\u4EBA\uFF0C\u6216\u5148\u4EE5\u793C\u76F8\u5F85\u6253\u6D88\u6212\u5FC3\u3002"
        },
        shaken: {
          reply: "\u620C\u672B\u897F\u5ECA\u706F\u5F71\u660F\u6697\uFF0C\u4E0B\u5B98\u786E\u66FE\u649E\u89C1\u4E00\u4EBA\u5728\u89D2\u7089\u65C1\u711A\u70E7\u7EB8\u5F20\uFF0C\u53EA\u662F\u4E0D\u6562\u786E\u5B9A\u662F\u5426\u8BE5\u8BF4\u2026\u2026",
          hint: "\u51FA\u793A\u300C\u9F99\u6D8E\u6C89\u9999\u7070\u6837\u672C\u300D\u6216\u7528\u300C\u89C2\u661F\u53F0\u9ED1\u5F71\u300D\u53E3\u4F9B\u5BF9\u8D28\uFF0C\u4FBF\u53EF\u8BA9\u4ED6\u8BF4\u51FA\u90A3\u4EBA\u59D3\u540D\uFF01"
        },
        panicked: {
          reply: "\u620C\u672B\u897F\u5ECA\u89D2\u7089\u65C1\u7684\u4EBA\uFF0C\u8EAB\u5F71\u5206\u660E\u5C31\u662F\u94A6\u5929\u76D1\u5B98\u888D\uFF01",
          hint: "\u4E58\u80DC\u8FFD\u51FB\uFF0C\u4EE4\u5176\u4EA4\u51FA\u56FE\u7EB8\u6B8B\u9875\u3002"
        },
        broken: {
          reply: "\u4E0B\u5B98\u620C\u672B\u5728\u897F\u5ECA\u4EB2\u773C\u76EE\u7779\u9646\u627F\u6069\u711A\u70E7\u6697\u683C\u5E95\u56FE\uFF0C\u8D81\u5176\u79BB\u53BB\u540E\u62A2\u4E0B\u6B8B\u9875\u85CF\u4E8E\u753B\u7B52\u3002",
          hint: "\u6B64\u7EBF\u8BC1\u636E\u5DF2\u5168\u90E8\u5230\u624B\uFF0C\u53EF\u8F6C\u653B\u9646\u627F\u6069\u3002"
        }
      },
      wine: {
        calm: {
          reply: "\u4E0B\u5B98\u7D20\u4E0D\u996E\u9152\uFF0C\u4E5F\u672A\u66FE\u53BB\u8FC7\u660C\u5E73\u9152\u8086\u3002\u81F3\u4E8E\u9ED1\u5F71\u4E0E\u6F06\u76D2\u2026\u2026\u82E5\u771F\u662F\u4EA5\u6B63\u65F6\u5206\uFF0C\u90A3\u4EBA\u5C82\u4E0D\u662F\u521A\u4ECE\u4EAB\u6BBF\u51FA\u6765\uFF1F",
          hint: "\u82E5\u5DF2\u83B7\u5F97\u80E1\u632F\u6D77\u7684\u300C\u4EA5\u521D\u89C2\u661F\u53F0\u89C1\u9ED1\u5F71\u63D0\u6F06\u76D2\u300D\u53E3\u4F9B\uFF0C\u53EF\u5728\u964D\u4F4E\u6C88\u9752\u68A7\u9632\u5907\u540E\u7528\u6765\u5BF9\u8D28\uFF01"
        },
        shaken: {
          reply: "\u542C\u95FB\u89C2\u661F\u53F0\u4E0B\u6709\u4EBA\u63D0\u7740\u9ED1\u6F06\u957F\u76D2\uFF1F\u90A3\u3001\u90A3\u5C82\u4E0D\u662F\u4E0E\u4E0B\u5B98\u620C\u672B\u5728\u897F\u5ECA\u6240\u89C1\u524D\u540E\u547C\u5E94\uFF01",
          hint: "\u5FEB\u7528\u53E3\u4F9B\u300C\u4EA5\u521D\u89C2\u661F\u53F0\u89C1\u9ED1\u5F71\u63D0\u6F06\u76D2\u300D\u4E0E\u6C88\u9752\u68A7\u5BF9\u8D28\uFF01"
        },
        panicked: {
          reply: "\u9ED1\u5F71\u3001\u6F06\u76D2\u3001\u6697\u683C\u56FE\u7EB8\u2026\u2026\u4E00\u5207\u90FD\u5BF9\u4E0A\u4E86\uFF01",
          hint: "\u5FEB\u5B8C\u6210\u5BF9\u8D28\u4EE5\u89E3\u9501\u56FE\u7EB8\u6B8B\u9875\u3002"
        },
        broken: {
          reply: "\u620C\u672B\u711A\u56FE\uFF0C\u4EA5\u521D\u6F5C\u6BBF\uFF0C\u4EA5\u6B63\u63D0\u76D2\u8FD4\u89C2\u661F\u53F0\u2026\u2026\u6B64\u7B49\u73AF\u73AF\u76F8\u6263\u4E4B\u8BA1\uFF0C\u975E\u719F\u77E5\u661F\u6F0F\u4E0E\u6BBF\u56FE\u8005\u4E0D\u80FD\u4E3A\u3002",
          hint: "\u7EBF\u7D22\u5DF2\u4E32\u6210\u94C1\u94FE\uFF0C\u53BB\u51FB\u6E83\u9646\u627F\u6069\u5427\uFF01"
        }
      },
      token: {
        calm: {
          reply: "\u5B88\u9675\u5343\u6237\u7684\u7B26\u724C\u4E0B\u5B98\u53EA\u5728\u9675\u95E8\u9A8C\u724C\u65F6\u89C1\u8FC7\uFF0C\u91D1\u4E1D\u6960\u6728\u8D28\u5730\u575A\u786C\uFF0C\u82E5\u975E\u523B\u610F\u62D7\u65AD\uFF0C\u5BFB\u5E38\u78D5\u78B0\u65AD\u4E0D\u4F1A\u88C2\u6210\u4E24\u534A\u3002",
          hint: "\u6C88\u9752\u68A7\u7684\u5320\u4EBA\u773C\u5149\u6307\u51FA\u7B26\u724C\u662F\u523B\u610F\u6298\u65AD\u7684\uFF0C\u53BB\u5BA1\u95EE\u80E1\u632F\u6D77\u5427\u3002"
        },
        shaken: {
          reply: "\u90A3\u7B26\u724C\u65AD\u53E3\u5D2D\u65B0\uFF0C\u663E\u662F\u6709\u4EBA\u5B58\u5FC3\u5AC1\u7978\u80E1\u5343\u6237\u3002",
          hint: "\u80E1\u632F\u6D77\u662F\u88AB\u4EBA\u683D\u8D43\u7684\uFF0C\u4E0D\u59A8\u770B\u770B\u6C88\u9752\u68A7\u81EA\u5DF1\u9690\u85CF\u7684\u56FE\u7EB8\u7EBF\u7D22\u3002"
        },
        broken: {
          reply: "\u6709\u4EBA\u6545\u610F\u6298\u65AD\u7B26\u724C\u7559\u4E8E\u95E8\u7F1D\uFF0C\u597D\u5F15\u9526\u8863\u536B\u53BB\u67E5\u80E1\u5343\u6237\uFF0C\u81EA\u5DF1\u5219\u501F\u897F\u58C1\u6697\u683C\u91D1\u8749\u8131\u58F3\u3002",
          hint: "\u624B\u6CD5\u5DF2\u7136\u660E\u6717\uFF0C\u53EF\u4EE5\u53BB\u8D28\u8BC1\u9646\u627F\u6069\u3002"
        }
      },
      letter: {
        calm: {
          reply: "\u5185\u5E9C\u9A8C\u7389\u4E43\u592A\u5E38\u5BFA\u4E0E\u53F8\u793C\u76D1\u673A\u5BC6\uFF0C\u4E0B\u5B98\u53EA\u7BA1\u4E39\u9752\u8425\u9020\uFF0C\u5B9E\u5728\u65E0\u4ECE\u5F97\u77E5\u3002",
          hint: "\u5185\u5E9C\u5BC6\u51FD\u7684\u7EBF\u7D22\u6216\u8BB8\u4E0D\u5728\u6C88\u9752\u68A7\u8FD9\u91CC\uFF0C\u53BB\u67E5\u67E5\u80E1\u632F\u6D77\u7EBF\u5427\u3002"
        },
        shaken: {
          reply: "\u82E5\u771F\u6D89\u53CA\u793C\u5668\u771F\u5047\uFF0C\u90A3\u4FBF\u662F\u5929\u5927\u7684\u5E72\u7CFB\uFF0C\u96BE\u602A\u6709\u4EBA\u6025\u4E8E\u6BC1\u5C38\u706D\u8FF9\u2026\u2026",
          hint: "\u7EE7\u7EED\u6DF1\u6316\u56FE\u7EB8\u4E0E\u80E1\u632F\u6D77\u7684\u8BC1\u8BCD\u3002"
        },
        broken: {
          reply: "\u539F\u6765\u5982\u6B64\uFF01\u96BE\u602A\u9646\u76D1\u526F\u8FDE\u591C\u711A\u6BC1\u6697\u683C\u56FE\u7EB8\uFF0C\u7ADF\u662F\u4E3A\u4E86\u63A9\u76D6\u5047\u7389\u572D\u4E4B\u4E8B\uFF01",
          hint: "\u6240\u6709\u8BC1\u636E\u7686\u5DF2\u9F50\u5907\uFF0C\u53BB\u5BA1\u9646\u627F\u6069\u5427\u3002"
        }
      },
      other_hu: {
        calm: {
          reply: "\u80E1\u5343\u6237\u867D\u7231\u559D\u4E24\u53E3\u95F7\u9152\uFF0C\u4E3A\u4EBA\u5374\u76F4\u723D\uFF0C\u4E0D\u50CF\u4F1A\u52A8\u8FD9\u7B49\u7CBE\u7EC6\u673A\u5173\u5FC3\u601D\u7684\u4EBA\u3002",
          hint: "\u6C88\u9752\u68A7\u4E5F\u8BA4\u4E3A\u80E1\u632F\u6D77\u5E76\u975E\u771F\u51F6\uFF0C\u4E0D\u59A8\u5BF9\u6C88\u9752\u68A7\u300C\u4EE5\u793C\u76F8\u5F85\u300D\u5957\u51FA\u4EAB\u6BBF\u6697\u683C\u5B9E\u60C5\u3002"
        },
        shaken: {
          reply: "\u80E1\u5343\u6237\u82E5\u5F53\u771F\u5728\u89C2\u661F\u53F0\u4E0B\u649E\u89C1\u4E86\u9ED1\u5F71\uFF0C\u5927\u4EBA\u4E0D\u59A8\u62FF\u4ED6\u7684\u53E3\u4F9B\u6765\u4E0E\u4E0B\u5B98\u5370\u8BC1\u3002",
          hint: "\u7528\u80E1\u632F\u6D77\u7684\u53E3\u4F9B\u300C\u4EA5\u521D\u89C2\u661F\u53F0\u89C1\u9ED1\u5F71\u63D0\u6F06\u76D2\u300D\u5BF9\u8D28\u6C88\u9752\u68A7\uFF0C\u5B9A\u6709\u6536\u83B7\uFF01"
        },
        broken: {
          reply: "\u80E1\u5343\u6237\u9669\u4E9B\u66FF\u4EBA\u80CC\u4E86\u9ED1\u9505\uFF0C\u5E78\u5F97\u5927\u4EBA\u660E\u5BDF\u79CB\u6BEB\u3002",
          hint: "\u53EF\u8F6C\u800C\u96C6\u4E2D\u706B\u529B\u5BA1\u8BAF\u9646\u627F\u6069\u3002"
        }
      },
      motive_ritual: {
        calm: {
          reply: "\u82CD\u74A7\u7389\u572D\u5173\u7CFB\u79CB\u796D\u5927\u5178\uFF0C\u793C\u5668\u6863\u4E0A\u8BB0\u7740\u660E\u65E5\u590D\u9A8C\uFF0C\u4E0B\u5B98\u867D\u77E5\u5179\u4E8B\u4F53\u5927\uFF0C\u5374\u4E5F\u53EA\u662F\u5949\u5DEE\u753B\u56FE\u7684\u5C0F\u540F\u3002",
          hint: "\u4E0D\u59A8\u51FA\u793A\u300C\u82CD\u74A7\u7389\u572D\u793C\u5668\u6863\u300D\u6216\u300C\u4EE5\u793C\u76F8\u5F85\u300D\uFF0C\u8BA9\u6C88\u9752\u68A7\u653E\u4E0B\u6212\u5FC3\u3002"
        },
        shaken: {
          reply: "\u7389\u572D\u82E5\u5931\uFF0C\u5DE5\u90E8\u4E0E\u5B88\u9675\u4E0A\u4E0B\u7686\u8981\u53D7\u7275\u8FDE\u2026\u2026\u4E0B\u5B98\u5E76\u975E\u6709\u610F\u9690\u7792\uFF0C\u53EA\u662F\u552F\u6050\u8BF4\u9519\u4E00\u53E5\u60F9\u6765\u6740\u8EAB\u4E4B\u7978\u3002",
          hint: "\u51FA\u793A\u300C\u9F99\u6D8E\u6C89\u9999\u7070\u6837\u672C\u300D\u6216\u5BF9\u8D28\u300C\u89C2\u661F\u53F0\u9ED1\u5F71\u300D\u5373\u53EF\u5F7B\u5E95\u8D62\u5F97\u6C88\u9752\u68A7\u914D\u5408\u3002"
        },
        broken: {
          reply: "\u4E0B\u5B98\u613F\u4E3A\u5927\u4EBA\u4F5C\u8BC1\uFF0C\u53EA\u671B\u771F\u76F8\u5927\u767D\uFF0C\u83AB\u6559\u65E0\u8F9C\u5DE5\u5320\u53D7\u7D2F\u3002",
          hint: "\u6C88\u9752\u68A7\u5DF2\u5168\u529B\u914D\u5408\uFF0C\u5FEB\u53BB\u8D28\u8BC1\u9646\u627F\u6069\uFF01"
        }
      },
      default: {
        calm: {
          reply: "\u5927\u4EBA\u5BB9\u7980\uFF0C\u4E0B\u5B98\u53EA\u662F\u4E00\u4ECB\u8425\u7F2E\u753B\u5E08\uFF0C\u5E73\u65E5\u606A\u5B88\u672C\u5206\uFF0C\u4E0D\u6562\u5984\u8BAE\u671D\u4E2D\u662F\u975E\u3002",
          hint: "\u6C88\u9752\u68A7\u751F\u6027\u8C28\u614E\uFF0C\u5207\u5FCC\u8D38\u7136\u5A01\u538B\uFF1B\u5C1D\u8BD5\u300C\u4EE5\u793C\u76F8\u5F85\u300D\u6216\u51FA\u793A\u300C\u82CD\u74A7\u7389\u572D\u793C\u5668\u6863\u300D\u3002"
        },
        shaken: {
          reply: "\u5927\u4EBA\u5F85\u4E0B\u5B98\u4EE5\u793C\uFF0C\u4E0B\u5B98\u5FC3\u4E2D\u6709\u6570\u3002\u53EA\u662F\u6B64\u4E8B\u7275\u626F\u751A\u5927\uFF0C\u8FD8\u671B\u5927\u4EBA\u793A\u4EE5\u4F50\u8BC1\uFF0C\u4EE4\u4E0B\u5B98\u5B89\u5FC3\u3002",
          hint: "\u6C88\u9752\u68A7\u5DF2\u6709\u6240\u52A8\u6447\uFF0C\u51FA\u793A\u300C\u9F99\u6D8E\u6C89\u9999\u7070\u6837\u672C\u300D\u6216\u7528\u80E1\u632F\u6D77\u7684\u300C\u89C2\u661F\u53F0\u9ED1\u5F71\u300D\u53E3\u4F9B\u5BF9\u8D28\u5373\u53EF\u7A81\u7834\uFF01"
        },
        panicked: {
          reply: "\u4E0B\u5B98\u5E76\u975E\u5B58\u5FC3\u6B3A\u7792\uFF0C\u5B9E\u5728\u662F\u6015\u62DB\u81F4\u62A5\u590D\u2026\u2026",
          hint: "\u51FA\u793A\u9999\u7070\u6216\u5BF9\u8D28\u9ED1\u5F71\u53E3\u4F9B\u5373\u53EF\u5F7B\u5E95\u7A81\u7834\u6C88\u9752\u68A7\u3002"
        },
        broken: {
          reply: "\u4E0B\u5B98\u6240\u77E5\u6240\u85CF\u7686\u5DF2\u5949\u4E0A\uFF0C\u5927\u4EBA\u5FEB\u53BB\u63D0\u5BA1\u9646\u76D1\u526F\uFF0C\u83AB\u6559\u4ED6\u9500\u6BC1\u5176\u4F59\u8BC1\u7269\uFF01",
          hint: "\u6C88\u9752\u68A7\u5DF2\u4EA4\u4EE3\u5168\u90E8\u771F\u76F8\uFF0C\u53EF\u53BB\u8D28\u8BC1\u9646\u627F\u6069\u3002"
        }
      }
    },
    hu_zhenhai: {
      token: {
        calm: {
          reply: "\u54FC\uFF01\u90A3\u534A\u679A\u91D1\u4E1D\u6960\u6728\u7B26\u724C\u7EDD\u4E0D\u662F\u672B\u5C06\u5F04\u4E22\u5728\u95E8\u7F1D\u91CC\u7684\uFF01\u672B\u5C06\u7684\u8170\u724C\u2026\u2026\u8170\u724C\u5B9A\u662F\u843D\u5728\u8425\u623F\u91CC\u4E86\uFF0C\u5927\u4EBA\u4F11\u8981\u62FF\u534A\u5757\u7834\u6728\u5934\u5413\u552C\u4EBA\uFF01",
          hint: "\u80E1\u632F\u6D77\u63D0\u5230\u8170\u724C\u65F6\u773C\u795E\u8EB2\u95EA\uFF0C\u76F4\u63A5\u5411\u4ED6\u51FA\u793A\u300C\u534A\u679A\u91D1\u4E1D\u6960\u6728\u7B26\u724C\u300D\u6216\u300C\u4EE5\u793C\u76F8\u5F85\u300D\u63ED\u7A7F\u5176\u8C0E\u8A00\uFF01"
        },
        shaken: {
          reply: "\u672B\u5C06\u5DF2\u7ECF\u62DB\u4E86\uFF0C\u90A3\u7B26\u724C\u786E\u662F\u508D\u665A\u4E0D\u77E5\u88AB\u54EA\u4E2A\u7F3A\u5FB7\u9B3C\u987A\u8D70\u7684\uFF01\u672B\u5C06\u4EA5\u521D\u5728\u660C\u5E73\u559D\u9152\uFF0C\u54EA\u6709\u5206\u8EAB\u672F\u53BB\u4EAB\u6BBF\uFF1F",
          hint: "\u80E1\u632F\u6D77\u867D\u627F\u8BA4\u4E22\u724C\u559D\u9152\uFF0C\u4F46\u4F3C\u4E4E\u8FD8\u85CF\u7740\u522B\u7684\u4E1C\u897F\u3002\u51FA\u793A\u300C\u660C\u5E73\u9152\u8086\u4EA5\u521D\u8D4A\u8D26\u5355\u300D\u6216\u5728\u9632\u7EBF \u2264 50 \u65F6\u4EE5\u5A01\u538B/\u793C\u5F85\u903C\u5176\u5168\u76D8\u6258\u51FA\uFF01"
        },
        panicked: {
          reply: "\u7B26\u724C\u771F\u662F\u88AB\u4EBA\u987A\u8D70\u683D\u8D43\u7684\uFF01\u672B\u5C06\u6562\u62FF\u9879\u4E0A\u4EBA\u5934\u62C5\u4FDD\uFF01",
          hint: "\u7EE7\u7EED\u8FFD\u95EE\u6216\u4EE5\u5A01\u538B/\u9152\u8086\u8D4A\u8D26\u5355\u5F7B\u5E95\u51FB\u6E83\u80E1\u632F\u6D77\u3002"
        },
        broken: {
          reply: "\u591A\u8C22\u5927\u4EBA\u8FD8\u672B\u5C06\u6E05\u767D\uFF01\u90A3\u534A\u679A\u7B26\u724C\u5B9A\u662F\u9646\u627F\u6069\u5077\u8D70\u6298\u65AD\u3001\u6545\u610F\u585E\u5728\u4EAB\u6BBF\u95E8\u7F1D\u5AC1\u7978\u672B\u5C06\u7684\uFF01",
          hint: "\u80E1\u632F\u6D77\u7EBF\u5DF2\u5168\u90E8\u67E5\u6E05\uFF0C\u5FEB\u62FF\u7740\u300C\u5185\u5E9C\u9A8C\u7389\u5BC6\u51FD\u300D\u4E0E\u53E3\u4F9B\u53BB\u5BF9\u4ED8\u771F\u51F6\u5427\uFF01"
        }
      },
      wine: {
        calm: {
          reply: "\u8C01\u8BF4\u672B\u5C06\u53BB\u559D\u9152\u4E86\uFF1F\uFF01\u5DE1\u591C\u5F53\u503C\u996E\u9152\u4E43\u519B\u6CD5\u91CD\u7F6A\uFF0C\u672B\u5C06\u7EDD\u65E0\u6B64\u4E8B\u2026\u2026\u5443\uFF0C\u5927\u4EBA\u53EF\u522B\u542C\u9152\u4FDD\u80E1\u5423\uFF01",
          hint: "\u80E1\u632F\u6D77\u5FC3\u865A\u81F3\u6781\uFF01\u51FA\u793A\u300C\u534A\u679A\u91D1\u4E1D\u6960\u6728\u7B26\u724C\u300D\u6216\u300C\u4EE5\u793C\u76F8\u5F85\u300D\u5373\u53EF\u903C\u4ED6\u4EA4\u4EE3\u660C\u5E73\u9152\u8086\u4E4B\u4E8B\u3002"
        },
        shaken: {
          reply: "\u4E8C\u4E24\u70E7\u5200\u5B50\u80FD\u8BEF\u4EC0\u4E48\u5927\u4E8B\uFF1F\u672B\u5C06\u56DE\u9675\u7ECF\u8FC7\u89C2\u661F\u53F0\u4E0B\u65F6\u660E\u660E\u6E05\u9192\u5F97\u5F88\uFF0C\u90A3\u9752\u888D\u9ED1\u5F71\u63D0\u7740\u9ED1\u6F06\u957F\u76D2\uFF0C\u7EDD\u4E0D\u4F1A\u770B\u82B1\u773C\uFF01",
          hint: "\u4ED6\u63D0\u5230\u7ECF\u8FC7\u300C\u89C2\u661F\u53F0\u77F3\u9636\u300D\u649E\u89C1\u9ED1\u5F71\uFF0C\u4E0D\u59A8\u51FA\u793A\u300C\u660C\u5E73\u9152\u8086\u4EA5\u521D\u8D4A\u8D26\u5355\u300D\u6216\u65BD\u4EE5\u300C\u7EE3\u6625\u5A01\u538B\u300D/\u300C\u4EE5\u793C\u76F8\u5F85\u300D\u903C\u95EE\u4ED6\u662F\u5426\u6361\u5230\u4E86\u4EC0\u4E48\uFF01"
        },
        panicked: {
          reply: "\u597D\u6C49\u4E0D\u5403\u773C\u524D\u4E8F\uFF0C\u9152\u662F\u559D\u4E86\uFF0C\u4EBA\u4E5F\u77A7\u89C1\u4E86\uFF0C\u5927\u4EBA\u8FD8\u8981\u672B\u5C06\u600E\u6837\uFF1F",
          hint: "\u51FA\u793A\u300C\u660C\u5E73\u9152\u8086\u4EA5\u521D\u8D4A\u8D26\u5355\u300D\u6216\u76F4\u63A5\u65BD\u4EE5\u5A01\u538B\u5373\u53EF\u4EE4\u5176\u4EA4\u51FA\u79C1\u85CF\u4E4B\u7269\u3002"
        },
        broken: {
          reply: "\u4EE5\u540E\u672B\u5C06\u518D\u4E5F\u4E0D\u6562\u5F53\u503C\u8D2A\u676F\u4E86\uFF01\u597D\u5728\u90A3\u4E00\u8D9F\u649E\u89C1\u4E86\u63D0\u6F06\u76D2\u7684\u9ED1\u5F71\uFF0C\u8FD8\u6361\u7740\u4E86\u90A3\u5C01\u8981\u547D\u7684\u5BC6\u51FD\uFF01",
          hint: "\u80E1\u632F\u6D77\u5DF2\u5168\u76D8\u6258\u51FA\uFF0C\u5FEB\u53BB\u5229\u7528\u300C\u5185\u5E9C\u9A8C\u7389\u5BC6\u51FD\u300D\u4E0E\u53E3\u4F9B\u63A8\u8FDB\u6848\u60C5\u3002"
        }
      },
      letter: {
        calm: {
          reply: "\u4EC0\u4E48\u5BC6\u51FD\uFF1F\u672B\u5C06\u4E00\u4ECB\u7C97\u4EBA\uFF0C\u8FDE\u594F\u6298\u90FD\u5FF5\u4E0D\u5229\u7D22\uFF0C\u54EA\u89C1\u8FC7\u4EC0\u4E48\u5185\u5E9C\u5BC6\u51FD\uFF01",
          hint: "\u80E1\u632F\u6D77\u6B64\u523B\u8FD8\u5728\u5634\u786C\uFF0C\u5148\u7528\u7B26\u724C\u6216\u4EE5\u793C\u76F8\u5F85\u653B\u7834\u4ED6\u7684\u7B2C\u4E00\u9053\u9632\u7EBF\u3002"
        },
        shaken: {
          reply: "\u77F3\u9636\u4E0A\u2026\u2026\u77F3\u9636\u4E0A\u9ED1\u706F\u778E\u706B\u7684\uFF0C\u672B\u5C06\u6025\u7740\u56DE\u5C97\uFF0C\u80FD\u6361\u7740\u4EC0\u4E48\u4E1C\u897F\uFF1F\uFF08\u4E0B\u610F\u8BC6\u6478\u4E86\u6478\u9774\u7B52\uFF09",
          hint: "\u80E1\u632F\u6D77\u4E0B\u610F\u8BC6\u6478\u4E86\u6478\u9774\u7B52\uFF01\u5FEB\u51FA\u793A\u300C\u660C\u5E73\u9152\u8086\u4EA5\u521D\u8D4A\u8D26\u5355\u300D\u6216\u7528\u300C\u7EE3\u6625\u5A01\u538B\u300D/\u300C\u4EE5\u793C\u76F8\u5F85\u300D\u8BA9\u4ED6\u4EA4\u51FA\u85CF\u533F\u4E4B\u7269\uFF01"
        },
        panicked: {
          reply: "\u9774\u3001\u9774\u7B52\u91CC\u4E0D\u8FC7\u662F\u5757\u64E6\u6C57\u7684\u5E03\u5E15\uFF0C\u771F\u6CA1\u4EC0\u4E48\u70EB\u91D1\u516C\u6587\uFF01",
          hint: "\u7ACB\u523B\u65BD\u4EE5\u300C\u7EE3\u6625\u5A01\u538B\u300D\u6216\u51FA\u793A\u8D4A\u8D26\u5355\uFF0C\u5F7B\u5E95\u51FB\u6E83\u4ED6\u7684\u5FC3\u7406\u9632\u7EBF\uFF01"
        },
        broken: {
          reply: "\u90A3\u5C01\u5185\u5E9C\u9A8C\u7389\u5BC6\u51FD\u672B\u5C06\u5DF2\u539F\u5C01\u4E0D\u52A8\u4EA4\u4E88\u5927\u4EBA\u4E86\uFF01\u4E0A\u5934\u5199\u7740\u660E\u65E5\u590D\u9A8C\u7389\u572D\uFF0C\u843D\u51FD\u4E4B\u4EBA\u5B9A\u662F\u5FC3\u865A\u7684\u771F\u51F6\uFF01",
          hint: "\u5DF2\u83B7\u81F4\u547D\u7269\u8BC1\u300C\u5185\u5E9C\u9A8C\u7389\u5BC6\u51FD\u300D\uFF0C\u5FEB\u53BB\u51FB\u6E83\u9646\u627F\u6069\uFF01"
        }
      },
      time_alibi: {
        calm: {
          reply: "\u4EA5\u521D\uFF1F\u672B\u5C06\u5F53\u7136\u5728\u9675\u95E8\u5DE1\u591C\uFF01\u53EA\u662F\u2026\u2026\u53EA\u662F\u5916\u5934\u98CE\u5927\uFF0C\u672B\u5C06\u627E\u4E86\u4E2A\u80CC\u98CE\u5904\u6B47\u4E86\u6B47\u811A\uFF0C\u65C1\u4EBA\u6CA1\u77A7\u89C1\u7F62\u4E86\u3002",
          hint: "\u660E\u663E\u5728\u6492\u8C0E\u3002\u5411\u4ED6\u51FA\u793A\u300C\u534A\u679A\u91D1\u4E1D\u6960\u6728\u7B26\u724C\u300D\u6216\u300C\u4EE5\u793C\u76F8\u5F85\u300D\u5373\u53EF\u62C6\u7A7F\u5176\u53BB\u660C\u5E73\u996E\u9152\u7684\u5B9E\u60C5\u3002"
        },
        shaken: {
          reply: "\u4EA5\u521D\u4E8C\u523B\u5728\u660C\u5E73\u9152\u8086\u8D4A\u9152\uFF0C\u4EA5\u6B63\u56DE\u9675\u9014\u7ECF\u89C2\u661F\u53F0\u77F3\u9636\u2014\u2014\u672B\u5C06\u8FDE\u65F6\u8FB0\u90FD\u62A5\u5F97\u660E\u660E\u767D\u767D\uFF0C\u771F\u6CA1\u53BB\u8FC7\u4EAB\u6BBF\uFF01",
          hint: "\u89C2\u661F\u53F0\u77F3\u9636\u5FC5\u6709\u9057\u843D\u7269\uFF01\u51FA\u793A\u8D4A\u8D26\u5355\u6216\u65BD\u4EE5\u5A01\u538B/\u4EE5\u793C\u76F8\u5F85\uFF0C\u903C\u51FA\u6700\u540E\u9690\u60C5\u3002"
        },
        broken: {
          reply: "\u4EA5\u521D\u559D\u9152\u3001\u4EA5\u6B63\u649E\u89C1\u9ED1\u5F71\u62FE\u5F97\u5BC6\u51FD\uFF0C\u672B\u5C06\u53E5\u53E5\u5C5E\u5B9E\uFF0C\u7518\u613F\u53D7\u64C5\u79BB\u804C\u5B88\u4E4B\u7F5A\uFF0C\u53EA\u6C42\u6D17\u6E05\u76D7\u572D\u4E4B\u51A4\uFF01",
          hint: "\u80E1\u632F\u6D77\u5DF2\u5F7B\u5E95\u4EA4\u4EE3\uFF0C\u53EF\u8F6C\u5BA1\u6C88\u9752\u68A7\u6216\u9646\u627F\u6069\u3002"
        }
      },
      other_lu: {
        calm: {
          reply: "\u94A6\u5929\u76D1\u7684\u9646\u5927\u4EBA\uFF1F\u6587\u7EC9\u7EC9\u7684\uFF0C\u5E73\u65F6\u89C1\u4E86\u6B66\u5B98\u8FDE\u773C\u76AE\u90FD\u61D2\u5F97\u62AC\uFF0C\u672B\u5C06\u8DDF\u4ED6\u6CA1\u4EA4\u60C5\u3002",
          hint: "\u5148\u653B\u7834\u80E1\u632F\u6D77\u81EA\u8EAB\u7684\u9632\u7EBF\uFF0C\u770B\u4ED6\u591C\u5F52\u65F6\u5728\u89C2\u661F\u53F0\u7A76\u7ADF\u649E\u89C1\u4E86\u8C01\u3002"
        },
        shaken: {
          reply: "\u90A3\u89C2\u661F\u53F0\u4E0B\u7684\u9752\u888D\u9ED1\u5F71\uFF0C\u8EAB\u6BB5\u6B65\u6001\u600E\u4E48\u770B\u90FD\u50CF\u94A6\u5929\u76D1\u91CC\u7684\u6587\u5B98\uFF0C\u672B\u5C06\u5F53\u65F6\u79BB\u5F97\u7A0D\u8FDC\uFF0C\u6CA1\u6562\u8D38\u7136\u558A\u7834\u3002",
          hint: "\u7EE7\u7EED\u8FFD\u903C\u80E1\u632F\u6D77\uFF0C\u770B\u90A3\u9ED1\u5F71\u5728\u77F3\u9636\u4E0A\u662F\u5426\u9057\u843D\u4E86\u4EC0\u4E48\u8BC1\u7269\uFF01"
        },
        broken: {
          reply: "\u9664\u4E86\u9646\u627F\u6069\u8FD8\u6709\u8C01\uFF1F\u90A3\u5BC6\u51FD\u5C31\u843D\u5728\u89C2\u661F\u53F0\u77F3\u9636\u4E0A\uFF0C\u5B9A\u662F\u4ED6\u63D0\u7740\u6F06\u76D2\u4ED3\u7687\u9003\u8D70\u65F6\u6389\u7684\uFF01",
          hint: "\u8BC1\u636E\u94FE\u5DF2\u6307\u5411\u9646\u627F\u6069\uFF0C\u5FEB\u53BB\u63D0\u5BA1\u4ED6\uFF01"
        }
      },
      other_shen: {
        calm: {
          reply: "\u5DE5\u90E8\u6C88\u753B\u5E08\uFF1F\u7626\u5F31\u4E66\u751F\u4E00\u4E2A\uFF0C\u8FDE\u4EAB\u6BBF\u94DC\u95E8\u73AF\u90FD\u63A8\u4E0D\u52A8\uFF0C\u54EA\u80FD\u5077\u7389\u572D\uFF1F",
          hint: "\u6C88\u9752\u68A7\u867D\u975E\u771F\u51F6\uFF0C\u4F46\u4F5C\u4E3A\u4EAB\u6BBF\u753B\u5E08\u5FC5\u77E5\u6BBF\u5185\u6784\u9020\u3002"
        },
        shaken: {
          reply: "\u6C88\u753B\u5E08\u6574\u65E5\u8EB2\u5728\u897F\u5ECA\u753B\u56FE\uFF0C\u80C6\u5C0F\u5982\u9F20\uFF0C\u4E0D\u8FC7\u4ED6\u5012\u662F\u5BF9\u4EAB\u6BBF\u4E00\u8349\u4E00\u6728\u719F\u5F97\u5F88\u3002",
          hint: "\u53EF\u4EE5\u7528\u80E1\u632F\u6D77\u7684\u300C\u89C2\u661F\u53F0\u9ED1\u5F71\u300D\u53E3\u4F9B\u53BB\u4E0E\u6C88\u9752\u68A7\u5BF9\u8D28\uFF01"
        },
        broken: {
          reply: "\u6C88\u753B\u5E08\u4EBA\u4E0D\u9519\uFF0C\u5927\u4EBA\u4E0D\u59A8\u62FF\u7740\u672B\u5C06\u7684\u8BC1\u8BCD\u53BB\u95EE\u95EE\u4ED6\uFF0C\u5174\u8BB8\u4ED6\u4E5F\u5728\u897F\u5ECA\u77A7\u89C1\u4E86\u4EC0\u4E48\u3002",
          hint: "\u53BB\u4E0E\u6C88\u9752\u68A7\u5BF9\u8D28\u6216\u76F4\u63A5\u5BA1\u8BAF\u9646\u627F\u6069\u5427\u3002"
        }
      },
      incense: {
        calm: {
          reply: "\u9F99\u6D8E\u6C89\u9999\uFF1F\u672B\u5C06\u6D51\u8EAB\u4E0A\u4E0B\u53EA\u6709\u6C57\u5473\u548C\u9152\u2026\u2026\u5478\uFF0C\u53EA\u6709\u94C1\u9508\u5473\uFF01\u54EA\u7528\u5F97\u8D77\u5BAB\u91CC\u8D4F\u7684\u6C89\u9999\uFF01",
          hint: "\u80E1\u632F\u6D77\u5DEE\u70B9\u8BF4\u6F0F\u5634\u300C\u9152\u5473\u300D\u3002\u9F99\u6D8E\u6C89\u9999\u5E94\u6307\u5411\u94A6\u5929\u76D1\u3002"
        },
        shaken: {
          reply: "\u90A3\u9752\u888D\u9ED1\u5F71\u4ECE\u672B\u5C06\u8EAB\u65C1\u64E6\u8FC7\u65F6\uFF0C\u98CE\u91CC\u5012\u771F\u98D8\u6765\u4E00\u80A1\u751C\u4E1D\u4E1D\u7684\u5F02\u9999\uFF0C\u8DDF\u5927\u4EBA\u8BF4\u7684\u9F99\u6D8E\u6C89\u9999\u6781\u50CF\uFF01",
          hint: "\u9999\u7070\u4E0E\u9ED1\u5F71\u5B8C\u7F8E\u547C\u5E94\uFF0C\u7EE7\u7EED\u6DF1\u6316\u80E1\u632F\u6D77\u5728\u77F3\u9636\u62FE\u5F97\u4E4B\u7269\uFF01"
        },
        broken: {
          reply: "\u6CA1\u9519\uFF0C\u90A3\u9ED1\u5F71\u8EAB\u4E0A\u5C31\u662F\u8FD9\u80A1\u94A6\u5929\u76D1\u7684\u6C89\u9999\u5473\uFF01",
          hint: "\u5FEB\u53BB\u5BA1\u8BAF\u9646\u627F\u6069\u5427\u3002"
        }
      },
      passage: {
        calm: {
          reply: "\u4EAB\u6BBF\u6697\u683C\uFF1F\u80E1\u8BF4\u516B\u9053\uFF01\u672B\u5C06\u5B88\u9675\u4E94\u5E74\uFF0C\u53EA\u77E5\u9053\u6B63\u95E8\u5C01\u6761\u4E25\u4E25\u5B9E\u5B9E\uFF0C\u54EA\u542C\u8FC7\u4EC0\u4E48\u6697\u683C\uFF01",
          hint: "\u6697\u683C\u4E4B\u4E8B\u80E1\u632F\u6D77\u5E76\u4E0D\u77E5\u60C5\uFF0C\u5E94\u53BB\u8BE2\u95EE\u5DE5\u90E8\u753B\u5E08\u6C88\u9752\u68A7\u3002"
        },
        shaken: {
          reply: "\u8981\u8BF4\u4EAB\u6BBF\u91CC\u5934\u6709\u4EC0\u4E48\u6697\u95E8\u5939\u9053\uFF0C\u5927\u4EBA\u5F97\u53BB\u95EE\u5DE5\u90E8\u4FEE\u6BBF\u7684\u6C88\u9752\u68A7\u3002",
          hint: "\u6697\u683C\u7EBF\u7D22\u5728\u6C88\u9752\u68A7\u5904\u3002"
        },
        broken: {
          reply: "\u96BE\u602A\u6B63\u95E8\u5C01\u6761\u5B8C\u597D\u7389\u572D\u5374\u6CA1\u4E86\uFF0C\u539F\u6765\u4EAB\u6BBF\u91CC\u7ADF\u85CF\u7740\u6697\u683C\uFF01",
          hint: "\u5FEB\u53BB\u6C47\u5408\u6240\u6709\u8BC1\u636E\u5B9A\u9646\u627F\u6069\u4E4B\u7F6A\u3002"
        }
      },
      motive_ritual: {
        calm: {
          reply: "\u82CD\u74A7\u7389\u572D\u662F\u7687\u9675\u796D\u5178\u5723\u7269\uFF0C\u5077\u4E86\u5B83\u4FBF\u662F\u51CC\u8FDF\u5904\u6B7B\u7684\u7F6A\u8FC7\uFF0C\u672B\u5C06\u6709\u51E0\u4E2A\u8111\u888B\u6562\u78B0\u5B83\uFF1F",
          hint: "\u80E1\u632F\u6D77\u786E\u5B9E\u7F3A\u4E4F\u76D7\u572D\u52A8\u673A\uFF0C\u91CD\u70B9\u67E5\u6E05\u4ED6\u7684\u7B26\u724C\u4E3A\u4F55\u4F1A\u51FA\u73B0\u5728\u73B0\u573A\u3002"
        },
        shaken: {
          reply: "\u8C01\u5077\u4E86\u7389\u572D\u672B\u5C06\u4E0D\u77E5\u9053\uFF0C\u4F46\u5077\u8D70\u672B\u5C06\u7B26\u724C\u7684\u4EBA\uFF0C\u80AF\u5B9A\u65E9\u5C31\u76D8\u7B97\u597D\u8981\u62FF\u672B\u5C06\u5F53\u66FF\u6B7B\u9B3C\uFF01",
          hint: "\u518D\u903C\u95EE\u4E00\u4E0B\u80E1\u632F\u6D77\uFF0C\u4ED6\u9774\u7B52\u91CC\u4F3C\u4E4E\u8FD8\u85CF\u7740\u4E1C\u897F\u3002"
        },
        broken: {
          reply: "\u539F\u6765\u662F\u6709\u4EBA\u65E9\u5E74\u8C03\u5305\u4E86\u5047\u7389\u572D\uFF0C\u6015\u660E\u65E5\u5185\u5E9C\u590D\u9A8C\u624D\u5077\u56DE\u53BB\u706D\u8FF9\uFF01\u8FD9\u624B\u6BB5\u5FD2\u6BD2\u8FA3\u4E86\uFF01",
          hint: "\u771F\u76F8\u5DF2\u5927\u767D\uFF0C\u53BB\u51FB\u6E83\u9646\u627F\u6069\u5E76\u5448\u9012\u594F\u758F\u5427\u3002"
        }
      },
      default: {
        calm: {
          reply: "\u5927\u4EBA\uFF0C\u672B\u5C06\u867D\u662F\u4E2A\u5927\u8001\u7C97\uFF0C\u53EF\u5FE0\u5FC3\u5B88\u9675\u7EDD\u4E0D\u542B\u7CCA\uFF01\u65E0\u51ED\u65E0\u636E\u53EF\u4E0D\u80FD\u51A4\u6789\u597D\u4EBA\uFF01",
          hint: "\u80E1\u632F\u6D77\u5403\u8F6F\u4E5F\u6015\u5B9E\u9524\uFF0C\u4E0D\u59A8\u51FA\u793A\u300C\u534A\u679A\u91D1\u4E1D\u6960\u6728\u7B26\u724C\u300D\u6216\u300C\u4EE5\u793C\u76F8\u5F85\u300D\u4EE4\u5176\u653E\u677E\u6212\u5907\u3002"
        },
        shaken: {
          reply: "\u672B\u5C06\u8D2A\u676F\u5931\u804C\u613F\u9886\u519B\u68CD\uFF0C\u53EF\u76D7\u572D\u4E4B\u4E8B\u771F\u4E0E\u672B\u5C06\u65E0\u5173\uFF01\u5927\u4EBA\u522B\u518D\u903C\u95EE\u4E86\u2026\u2026",
          hint: "\u80E1\u632F\u6D77\u9632\u7EBF\u5DF2\u964D\uFF0C\u51FA\u793A\u300C\u660C\u5E73\u9152\u8086\u4EA5\u521D\u8D4A\u8D26\u5355\u300D\u6216\u65BD\u4EE5\u300C\u7EE3\u6625\u5A01\u538B\u300D/\u300C\u4EE5\u793C\u76F8\u5F85\u300D\u53EF\u4EE4\u5176\u4EA4\u51FA\u6697\u85CF\u5BC6\u51FD\uFF01"
        },
        panicked: {
          reply: "\u5927\u4EBA\u9976\u547D\uFF0C\u672B\u5C06\u2026\u2026\u672B\u5C06\u771F\u4E0D\u662F\u6709\u610F\u85CF\u533F\u8BC1\u7269\u7684\uFF01",
          hint: "\u518D\u63A8\u4E00\u628A\u5373\u53EF\u5F7B\u5E95\u51FB\u6E83\u80E1\u632F\u6D77\uFF01"
        },
        broken: {
          reply: "\u672B\u5C06\u5DF2\u77E5\u65E0\u4E0D\u8A00\u3001\u8A00\u65E0\u4E0D\u5C3D\uFF0C\u5927\u4EBA\u5FEB\u53BB\u62FF\u529E\u771F\u51F6\uFF0C\u987A\u9053\u66FF\u672B\u5C06\u7F8E\u8A00\u51E0\u53E5\uFF0C\u5C11\u6253\u51E0\u677F\u5B50\u4FBF\u597D\uFF01",
          hint: "\u80E1\u632F\u6D77\u7EBF\u5DF2\u5B8C\u5168\u7A81\u7834\uFF0C\u53BB\u5BA1\u8BAF\u6C88\u9752\u68A7\u6216\u9646\u627F\u6069\u5427\u3002"
        }
      }
    }
  };
  var VERDICT_LABELS = {
    culprit: {
      lu_chengen: "\u94A6\u5929\u76D1\u76D1\u526F\u9646\u627F\u6069",
      shen_qingwu: "\u5DE5\u90E8\u8425\u7F2E\u53F8\u753B\u5E08\u6C88\u9752\u68A7",
      hu_zhenhai: "\u5929\u5BFF\u5C71\u5B88\u9675\u5343\u6237\u80E1\u632F\u6D77"
    },
    method: {
      hidden_passage_clock: "\u8C03\u5FEB\u89C2\u661F\u53F0\u66F4\u6F0F\u4F2A\u9020\u65F6\u8FB0\uFF0C\u501F\u4EAB\u6BBF\u897F\u58C1\u6697\u683C\u7ED5\u8FC7\u5C01\u6761\u6F5C\u5165\u76D7\u572D\uFF0C\u5E76\u6298\u65AD\u80E1\u632F\u6D77\u7B26\u724C\u5AC1\u7978",
      bribe_guard: "\u8D3F\u8D42\u5B88\u9675\u5175\u4E01\u5F00\u542F\u4EAB\u6BBF\u6B63\u95E8\uFF0C\u8D81\u591C\u76D7\u8D70\u7389\u572D\u540E\u91CD\u8D34\u5C01\u6761",
      fake_repair: "\u501F\u4FEE\u7F2E\u4EAB\u6BBF\u85FB\u4E95\u4E4B\u673A\u6697\u4E2D\u6389\u5305\u793C\u5668\u5E76\u987A\u624B\u7275\u7F8A"
    },
    motive: {
      cover_fake_jade: "\u4E09\u5E74\u524D\u56E0\u79C1\u503A\u4EE5\u5CAB\u7389\u5077\u6362\u82CD\u74A7\u7389\u572D\uFF0C\u95FB\u660E\u65E5\u5185\u5E9C\u9063\u826F\u5DE5\u590D\u9A8C\uFF0C\u754F\u7F6A\u76D7\u8D70\u5047\u572D\u706D\u8FF9",
      revenge_court: "\u56E0\u4E45\u4E0D\u5F97\u5347\u8FC1\u5FC3\u6000\u6028\u603C\uFF0C\u84C4\u610F\u7834\u574F\u79CB\u796D\u5927\u5178\u4EE5\u6CC4\u79C1\u6124",
      sell_treasure: "\u89CA\u89CE\u82CD\u74A7\u7389\u572D\u8FDE\u57CE\u4E4B\u4EF7\uFF0C\u4F01\u56FE\u76D7\u51FA\u7687\u9675\u8F6C\u5356\u897F\u57DF\u5DE8\u8D3E"
    }
  };
  var TRUTH_REVEAL = "\u771F\u76F8\u67E5\u660E\uFF1A\u4E09\u5E74\u524D\u82CD\u74A7\u7389\u572D\u6682\u79FB\u94A6\u5929\u76D1\u7948\u798F\u671F\u95F4\uFF0C\u76D1\u526F\u9646\u627F\u6069\u56E0\u79C1\u503A\u6240\u8FEB\uFF0C\u4EE5\u6B21\u7B49\u5CAB\u7389\u5077\u6362\u82CD\u74A7\u53D8\u5356\u3002\u4E07\u5386\u5341\u56DB\u5E74\u79CB\u796D\u524D\u591C\uFF0C\u9646\u627F\u6069\u83B7\u6089\u5185\u5E9C\u7389\u4F5C\u53F8\u5C06\u4E8E\u660E\u65E5\u9063\u826F\u5DE5\u590D\u9A8C\u7389\u572D\u6210\u8272\uFF0C\u6050\u4E1C\u7A97\u4E8B\u53D1\u62DB\u81F4\u6284\u65A9\uFF0C\u9042\u751F\u4E00\u8BA1\uFF1A\u5148\u987A\u8D70\u5B88\u9675\u5343\u6237\u80E1\u632F\u6D77\u8170\u724C\u6298\u65AD\u585E\u5165\u4EAB\u6BBF\u95E8\u7F1D\u4EE5\u5AC1\u7978\uFF0C\u620C\u672B\u4E8E\u897F\u5ECA\u711A\u6BC1\u4EAB\u6BBF\u6697\u683C\u5E95\u56FE\u706D\u8FF9\uFF0C\u590D\u8C03\u5FEB\u89C2\u661F\u53F0\u94DC\u58F6\u66F4\u6F0F\u534A\u523B\u4F2A\u9020\u4E0D\u5728\u573A\u65F6\u8FB0\uFF0C\u501F\u897F\u58C1\u68C0\u4FEE\u6697\u683C\u7ED5\u8FC7\u6B63\u95E8\u5C01\u6761\u6F5C\u5165\u4F9B\u684C\u7A83\u8D70\u5047\u572D\u3002\u4E0D\u6599\u8896\u53E3\u9057\u843D\u9F99\u6D8E\u6C89\u9999\u7070\uFF0C\u711A\u56FE\u6B8B\u9875\u4E3A\u5DE5\u90E8\u753B\u5E08\u6C88\u9752\u68A7\u6240\u62FE\uFF0C\u591C\u5F52\u89C2\u661F\u53F0\u77F3\u9636\u53C8\u9057\u843D\u5185\u5E9C\u9A8C\u7389\u5BC6\u51FD\u4E3A\u80E1\u632F\u6D77\u6240\u5F97\uFF0C\u7EC8\u5728\u5317\u9547\u629A\u53F8\u8FDE\u591C\u5BA1\u8BAF\u4E0B\u4EBA\u8D43\u5E76\u83B7\u3001\u753B\u62BC\u8BA4\u7F6A\u3002";

  // D:/SmallLightning-Portfolio/preview/jinyi-src/engine/caseLocalizer.mjs
  var CASE_PROFILES = {
    dingling: null,
    // 默认基准剧本，直接使用 caseData.mjs 原文
    yongling: {
      caseId: "yongling",
      caseTitle: "\u6C38\u9675\u5931\u94F6\u5DE8\u6848",
      caseTime: "\u4E07\u5386\u5341\u4E94\u5E74 \xB7 \u6625\u796D\u524D\u591C",
      introLogs: [
        {
          id: "log_1",
          turn: 0,
          type: "system",
          suspectId: null,
          speaker: "\u9547\u629A\u53F8\u6848\u724D",
          text: "\u4E07\u5386\u5341\u4E94\u5E74\u6625\u796D\u524D\u591C\uFF0C\u660C\u5E73\u6C38\u9675\u5185\u5E11\u94F6\u5E93\u7A81\u53D1\u5DE8\u6848\uFF1A\u4FEE\u7F2E\u7687\u9675\u6240\u7528\u300C\u5341\u4E07\u4E24\u5B98\u94F6\u300D\u4E00\u591C\u5316\u4F5C\u6697\u7070\u94C5\u952D\u3002\u94F6\u5E93\u94C1\u95E8\u5C01\u6F06\u5B8C\u597D\uFF0C\u552F\u6709\u95E8\u7F1D\u9057\u7559\u4E1C\u5382\u756A\u5B50\u6B8B\u724C\u4E0E\u4E09\u68F1\u98DE\u9556\uFF0C\u503C\u5B88\u6848\u51E0\u6B8B\u5B58\u8FF7\u9B42\u6C89\u9999\u7089\u3002",
          emotion: "calm"
        },
        {
          id: "log_2",
          turn: 0,
          type: "system",
          suspectId: null,
          speaker: "\u9547\u629A\u53F8\u6848\u724D",
          text: "\u5949\u5723\u8C15\uFF0C\u7531\u5317\u9547\u629A\u53F8\u8FDE\u591C\u63D0\u5BA1\u4E1C\u5382\u53DB\u6863\u5934\u9B4F\u5FE0\u826F\u3001\u6237\u90E8\u94F6\u5E93\u4E3B\u4E8B\u5468\u660E\u8FDC\u3001\u53DB\u9003\u756A\u5B50\u5934\u76EE\u8D75\u94C1\u8863\u4E09\u4EBA\u3002\u5929\u660E\u536F\u6B63\u524D\u987B\u5448\u9012\u594F\u758F\u5B9A\u6848\u5E76\u8FFD\u56DE\u5B98\u94F6\uFF01",
          emotion: "calm"
        }
      ],
      suspects: {
        lu_chengen: {
          name: "\u9B4F\u5FE0\u826F",
          title: "\u4E1C\u5382\u53DB\u6863\u5934",
          age: 45,
          portrait: "./assets/portrait_c2_eunuch.png",
          bio: "\u638C\u6C38\u9675\u4FEE\u7F2E\u6B3E\u9879\u6838\u67E5\u4E0E\u4E1C\u5382\u6697\u6869\u8C03\u5EA6\uFF0C\u9634\u9E37\u72E1\u8BC8\uFF0C\u53E3\u871C\u8179\u5251\uFF0C\u57CE\u5E9C\u6781\u6DF1\u3002",
          suggestedQuestions: [
            "\u4EA5\u521D\u4F60\u5728\u4F55\u5904\uFF1F",
            "\u8FD9\u5E93\u623F\u8FF7\u9999\u6B8B\u7089\u4F60\u53EF\u8BA4\u5F97\uFF1F",
            "\u660E\u65E5\u6237\u90E8\u76D8\u5E93\u4F60\u53EF\u77E5\u60C5\uFF1F"
          ]
        },
        shen_qingwu: {
          name: "\u5468\u660E\u8FDC",
          title: "\u6237\u90E8\u94F6\u5E93\u4E3B\u4E8B",
          age: 34,
          portrait: "./assets/portrait_c2_clerk.png",
          bio: "\u6267\u638C\u6C38\u9675\u94F6\u5E93\u8D26\u518C\u4E0E\u5730\u5E93\u4FEE\u7F2E\u56FE\u6837\uFF0C\u4E3A\u4EBA\u8C28\u614E\u80C6\u5C0F\uFF0C\u6DF1\u754F\u4E1C\u5382\u7F57\u7EC7\u7F6A\u540D\u3002",
          suggestedQuestions: [
            "\u94F6\u5E93\u5730\u5E95\u53EF\u6709\u8FD0\u94F6\u6697\u9053\uFF1F",
            "\u620C\u672B\u4F60\u5728\u897F\u5ECA\u89C1\u8FC7\u4F55\u4EBA\uFF1F",
            "\u5730\u5E93\u6697\u9053\u6B8B\u56FE\u5982\u4ECA\u5B89\u5728\uFF1F"
          ]
        },
        hu_zhenhai: {
          name: "\u8D75\u94C1\u8863",
          title: "\u53DB\u9003\u756A\u5B50\u5934\u76EE",
          age: 39,
          portrait: "./assets/portrait_c2_spy.png",
          bio: "\u539F\u9886\u6C38\u9675\u5916\u56F4\u591C\u5DE1\u756A\u5B50\uFF0C\u6027\u60C5\u608D\u52C7\u8D2A\u676F\uFF0C\u7231\u8D22\u60DC\u547D\u5374\u6700\u60E7\u8BCF\u72F1\u9177\u5211\u3002",
          suggestedQuestions: [
            "\u4F60\u7684\u591C\u5DE1\u6B8B\u724C\u4E0E\u98DE\u9556\u4F55\u5728\uFF1F",
            "\u4EA5\u521D\u5DE1\u591C\u4E3A\u4F55\u64C5\u79BB\u94F6\u5E93\uFF1F",
            "\u9675\u5916\u77F3\u9636\u53EF\u66FE\u62FE\u5F97\u5BC6\u4FE1\uFF1F"
          ]
        }
      },
      evidences: {
        ev_jade_record: {
          name: "\u5B98\u94F6\u94C5\u952D\u7BB1\u8D26",
          category: "\u5377\u5B97\u6587\u4E66",
          summary: "\u6237\u90E8\u94F6\u5E93\u6E05\u518C\uFF0C\u8BB0\u5341\u4E07\u4E24\u5B98\u94F6\u65E9\u88AB\u8C03\u5305\u6210\u94C5\u952D\uFF0C\u5E76\u6709\u6731\u7B14\u6539\u8D26\u3002",
          detail: "\u518C\u8F7D\u4FEE\u7F2E\u5B98\u94F6\u5341\u4E07\u4E24\u66FE\u7531\u4E1C\u5382\u7ECF\u624B\u8F6C\u8FD0\uFF1B\u6279\u6CE8\u63D0\u53CA\u660E\u65E5\u6625\u796D\u524D\uFF0C\u6237\u90E8\u94A6\u5DEE\u5C06\u5F53\u4F17\u5F00\u7BB1\u76D8\u9A8C\u6210\u8272\uFF0C\u94C5\u952D\u8C03\u5305\u5FC5\u5C06\u8D25\u9732\u3002"
        },
        ev_wood_token: {
          name: "\u94F6\u5E93\u94C1\u95E8\u6B8B\u724C",
          category: "\u73B0\u573A\u7269\u8BC1",
          summary: "\u94F6\u5E93\u94C1\u95E8\u7F1D\u62FE\u83B7\u7684\u4E1C\u5382\u591C\u5DE1\u8170\u724C\u6B8B\u7247\u4E0E\u4E09\u68F1\u98DE\u9556\u3002",
          detail: "\u65AD\u53E3\u5939\u7740\u94F6\u5E93\u65B0\u9C9C\u5C01\u6F06\u788E\u5C51\uFF0C\u663E\u7CFB\u88AB\u4EBA\u987A\u8D70\u523B\u610F\u6298\u65AD\u585E\u5165\u95E8\u7F1D\u5AC1\u7978\u5B88\u591C\u756A\u5B50\u5934\u76EE\u8D75\u94C1\u8863\u3002"
        },
        ev_incense_ash: {
          name: "\u5E93\u623F\u8FF7\u9999\u6B8B\u7089",
          category: "\u73B0\u573A\u7269\u8BC1",
          summary: "\u94F6\u5E93\u6848\u51E0\u63D0\u53D6\u7684\u4E1C\u5382\u79D8\u5236\u8FF7\u9B42\u6C89\u9999\u7089\u4E0E\u503E\u5012\u8336\u76CF\u3002",
          detail: "\u7089\u7070\u5939\u6742\u66FC\u9640\u7F57\u4E0E\u6C89\u9999\u7EC6\u672B\uFF0C\u4E43\u4E1C\u5382\u5BA1\u8BAF\u79D8\u5236\u8FF7\u9999\uFF0C\u5E93\u4E01\u4EA5\u521D\u660F\u7761\u4E0D\u9192\u7686\u56E0\u6B64\u7269\u6240\u81F4\u3002"
        },
        ev_wine_bill: {
          name: "\u660C\u5E73\u5BA2\u6808\u9500\u8D43\u8D26\u7C3F",
          category: "\u6697\u67E5\u6240\u5F97",
          summary: "\u660C\u5E73\u9547\u300C\u805A\u4E49\u6808\u300D\u8D26\u9875\uFF0C\u8BB0\u8D75\u94C1\u8863\u4EA5\u521D\u4E8C\u523B\u8D4A\u9152\u6309\u5370\u3002",
          detail: "\u5E97\u5C0F\u4E8C\u6279\u6CE8\uFF1A\u8D75\u5934\u76EE\u4EA5\u521D\u4E8C\u523B\u72EC\u996E\u70C8\u9152\uFF0C\u5E2D\u95F4\u5927\u9A82\u81EA\u5DF1\u8170\u724C\u4E0E\u98DE\u9556\u4E0D\u77E5\u88AB\u8C01\u987A\u8D70\u3002\u8DB3\u8BC1\u4EA5\u521D\u5176\u4EBA\u4E0D\u5728\u94F6\u5E93\u3002"
        },
        ev_blueprint: {
          name: "\u5730\u5E93\u6697\u9053\u6B8B\u56FE",
          category: "\u5377\u5B97\u6587\u4E66",
          summary: "\u8FB9\u7F18\u7126\u9ED1\u7684\u94F6\u5E93\u5730\u7A96\u56FE\u6B8B\u7247\uFF0C\u6807\u660E\u8FD0\u94F6\u6697\u9053\u76F4\u901A\u9675\u5916\u9A7F\u7AD9\u3002",
          detail: "\u56FE\u4E0A\u4EE5\u6731\u7B14\u52FE\u52D2\u94F6\u5E93\u897F\u58C1\u901A\u5F80\u9675\u5916\u9A6C\u8F66\u9A7F\u7AD9\u7684\u6697\u9053\uFF0C\u53EF\u7ED5\u8FC7\u94C1\u95E8\u5C01\u6F06\u8FD0\u8D70\u5B98\u94F6\u3002\u89D2\u843D\u6B8B\u7559\u706B\u711A\u7126\u75D5\u4E0E\u6731\u7802\u6307\u5370\u3002"
        },
        ev_secret_letter: {
          name: "\u4E1C\u5382\u5BC6\u8C03\u94F6\u5E93\u5BC6\u4FE1",
          category: "\u6697\u67E5\u6240\u5F97",
          summary: "\u53F8\u793C\u76D1\u5BC6\u67E5\u4E1C\u5382\u4EE5\u94C5\u952D\u8C03\u5305\u6C38\u9675\u5B98\u94F6\u7684\u5BC6\u4EE4\u6587\u4E66\u3002",
          detail: "\u5BC6\u4FE1\u6307\u660E\uFF1A\u6709\u5BC6\u62A5\u79F0\u6C38\u9675\u5341\u4E07\u4E24\u5B98\u94F6\u65E9\u906D\u4E1C\u5382\u6863\u5934\u9B4F\u5FE0\u826F\u4EE5\u94C5\u952D\u8C03\u5305\uFF0C\u660E\u65E5\u536F\u65F6\u94A6\u5DEE\u7A81\u51FB\u76D8\u5E93\uFF0C\u82E5\u5B9E\u5219\u7ACB\u65A9\u3002"
        }
      },
      testimonies: {
        t_lu_1: {
          suspectName: "\u9B4F\u5FE0\u826F",
          title: "\u4EA5\u521D\u6838\u8D26\u81EA\u8FF0",
          content: "\u4EA5\u521D\u4E4B\u65F6\uFF0C\u54B1\u5BB6\u6B63\u5728\u4E1C\u5382\u503C\u623F\u6838\u5BF9\u6625\u796D\u4EEA\u4ED7\uFF0C\u4ECE\u672A\u8E0F\u8DB3\u6C38\u9675\u94F6\u5E93\u534A\u6B65\uFF0C\u66F4\u4E0D\u77E5\u4EC0\u4E48\u5730\u5E93\u6697\u9053\u3002"
        },
        t_lu_2: {
          suspectName: "\u9B4F\u5FE0\u826F",
          title: "\u8FA9\u79F0\u8FF7\u9999\u975E\u5DF1\u6240\u7528",
          content: "\u90A3\u8FF7\u9B42\u6C89\u9999\u786E\u662F\u4E1C\u5382\u65E7\u65B9\uFF0C\u7136\u5E93\u623F\u9634\u6E7F\uFF0C\u8BB8\u662F\u624B\u4E0B\u756A\u5B50\u79C1\u81EA\u5E26\u5165\u9A71\u866B\uFF0C\u5C82\u80FD\u4EC5\u51ED\u4E00\u53EA\u6B8B\u7089\u4FBF\u6C61\u8511\u54B1\u5BB6\u76D7\u94F6\uFF1F"
        },
        t_lu_3: {
          suspectName: "\u9B4F\u5FE0\u826F",
          title: "\u66F4\u6F0F\u503C\u623F\u5076\u6709\u504F\u5DEE",
          content: "\u6625\u5BD2\u9732\u91CD\uFF0C\u503C\u623F\u66F4\u6F0F\u5076\u5FEB\u4E00\u4E24\u523B\u672C\u5C5E\u5BFB\u5E38\uFF01\u81F3\u4E8E\u94F6\u5E93\u897F\u58C1\u5E9F\u65E7\u5730\u7A96\uFF0C\u4E0D\u8FC7\u524D\u671D\u6392\u6C34\u9053\uFF0C\u5927\u4EBA\u4F11\u5F97\u8840\u53E3\u55B7\u4EBA\uFF01"
        },
        t_lu_4: {
          suspectName: "\u9B4F\u5FE0\u826F",
          title: "\u9B4F\u5FE0\u826F\u753B\u62BC\u8BA4\u7F6A\u72B6",
          content: "\u7F6A\u81E3\u62DB\u8BA4\uFF01\u53BB\u5E74\u4FEE\u9675\u65F6\u56E0\u8D2A\u58A8\u6325\u970D\uFF0C\u79C1\u4EE5\u6697\u7070\u94C5\u952D\u5077\u6362\u5341\u4E07\u4E24\u5B98\u94F6\u3002\u4ECA\u95FB\u660E\u65E5\u94A6\u5DEE\u7A81\u51FB\u76D8\u5E93\uFF0C\u9042\u8C03\u5FEB\u66F4\u6F0F\u3001\u987A\u8D70\u8D75\u94C1\u8863\u8170\u724C\u98DE\u9556\u5AC1\u7978\u3001\u711A\u6BC1\u5730\u5E93\u6B8B\u56FE\u3001\u8FF7\u5012\u5E93\u4E01\u6F5C\u5165\u6697\u9053\u6B32\u8FDE\u591C\u9500\u8D43\u706D\u8FF9\uFF01"
        },
        t_shen_1: {
          suspectName: "\u5468\u660E\u8FDC",
          title: "\u94F6\u5E93\u6E05\u518C\u65E7\u6863",
          content: "\u4E0B\u5B98\u5949\u6237\u90E8\u4E4B\u547D\u638C\u7BA1\u6C38\u9675\u94F6\u5E93\u6E05\u518C\uFF0C\u4E00\u7BB1\u4E00\u952D\u7686\u6709\u5C01\u6761\u9501\u94A5\uFF0C\u4ECE\u672A\u542C\u95FB\u5E93\u5185\u6709\u4F55\u8FD0\u94F6\u6697\u9053\u3002"
        },
        t_shen_2: {
          suspectName: "\u5468\u660E\u8FDC",
          title: "\u5730\u5E93\u6697\u9053\u66FE\u7ED8\u4E8E\u56FE",
          content: "\u4E0D\u6562\u518D\u7792\u5927\u4EBA\u3002\u524D\u5C81\u4FEE\u7F2E\u94F6\u5E93\u65F6\uFF0C\u897F\u58C1\u5730\u5E95\u786E\u7559\u6709\u4E00\u9053\u901A\u5F80\u9675\u5916\u9A7F\u7AD9\u7684\u6697\u9053\uFF0C\u4E0B\u5B98\u66FE\u7ED8\u5165\u6237\u90E8\u5E95\u56FE\uFF0C\u5374\u4E0D\u77E5\u4F55\u65F6\u88AB\u4EBA\u62BD\u8D70\u4E00\u9875\u3002"
        },
        t_shen_3: {
          suspectName: "\u5468\u660E\u8FDC",
          title: "\u620C\u672B\u897F\u5ECA\u89C1\u9B4F\u5FE0\u826F\u711A\u56FE",
          content: "\u620C\u672B\u4E4B\u65F6\uFF0C\u4E0B\u5B98\u5728\u5E93\u5916\u897F\u5ECA\u6574\u7406\u8D26\u5323\uFF0C\u4EB2\u773C\u89C1\u9B4F\u5FE0\u826F\u5728\u89D2\u7089\u65C1\u711A\u70E7\u5730\u5E93\u6697\u9053\u56FE\u6B8B\u9875\uFF0C\u5468\u8EAB\u5C3D\u662F\u8FF7\u9B42\u6C89\u9999\u4E4B\u6C14\uFF01\u4E0B\u5B98\u8D81\u5176\u79BB\u53BB\u4ECE\u7070\u4E2D\u62A2\u51FA\u8FD9\u534A\u9875\u6B8B\u56FE\u3002"
        },
        t_hu_1: {
          suspectName: "\u8D75\u94C1\u8863",
          title: "\u94F6\u5E93\u591C\u5DE1\u8FA9\u8F9E",
          content: "\u5C0F\u7684\u6574\u591C\u90FD\u5728\u6C38\u9675\u94F6\u5E93\u5916\u56F4\u5DE1\u54E8\uFF0C\u5BF8\u6B65\u672A\u79BB\uFF01\u90A3\u94C1\u95E8\u7F1D\u7684\u6B8B\u724C\u4E0E\u4E09\u68F1\u98DE\u9556\u5B9A\u662F\u5978\u4EBA\u4F2A\u9020\u683D\u8D43\uFF0C\u5927\u4EBA\u660E\u5BDF\uFF01"
        },
        t_hu_2: {
          suspectName: "\u8D75\u94C1\u8863",
          title: "\u4EA5\u6B63\u9675\u5916\u89C1\u9ED1\u5F71\u8FD0\u7BB1",
          content: "\u5C0F\u7684\u5B9E\u8BDD\u62DB\u4E86\uFF01\u4EA5\u521D\u786E\u56E0\u8D2A\u676F\u6E9C\u53BB\u660C\u5E73\u805A\u4E49\u6808\u8D4A\u9152\uFF0C\u8170\u724C\u98DE\u9556\u4E0D\u77E5\u4F55\u65F6\u88AB\u4EBA\u987A\u8D70\u3002\u4EA5\u6B63\u56DE\u9675\u9014\u7ECF\u897F\u5ECA\uFF0C\u649E\u89C1\u4E00\u87D2\u888D\u9ED1\u5F71\u6307\u6325\u8F66\u9A6C\u5F80\u6697\u9053\u53E3\u75BE\u884C\uFF0C\u8EAB\u5F62\u9177\u4F3C\u9B4F\u6863\u5934\uFF01"
        },
        t_hu_3: {
          suspectName: "\u8D75\u94C1\u8863",
          title: "\u5BC6\u4FE1\u62FE\u4E8E\u94F6\u5E93\u77F3\u9636",
          content: "\u90A3\u9ED1\u5F71\u4ED3\u7687\u907F\u8BA9\u65F6\uFF0C\u81EA\u8896\u4E2D\u6ED1\u843D\u4E00\u5C01\u4E1C\u5382\u5BC6\u8C03\u5BC6\u4FE1\u5728\u77F3\u9636\u4E0A\u3002\u5C0F\u7684\u62FE\u8D77\u4E00\u770B\u7ADF\u662F\u53F8\u793C\u76D1\u5BC6\u67E5\u516C\u6587\uFF0C\u552F\u6050\u706D\u53E3\u624D\u85CF\u8FDB\u9774\u7B52\u672A\u6562\u58F0\u5F20\uFF01"
        }
      },
      verdictOptions: {
        method: {
          hidden_passage_clock: "\u8C03\u5FEB\u66F4\u6F0F\u4F2A\u9020\u65F6\u8FB0\uFF0C\u501F\u8FF7\u9B42\u9999\u4E0E\u5730\u5E93\u6697\u9053\u8C03\u5305\u5341\u4E07\u4E24\u5B98\u94F6",
          bribe_guard: "\u8D3F\u8D42\u5B88\u5E93\u756A\u5B50\u8D75\u94C1\u8863\uFF0C\u591C\u534A\u5F00\u542F\u94F6\u5E93\u94C1\u95E8\u8FD0\u8D70\u5B98\u94F6",
          roof_breakin: "\u591C\u6F5C\u6C38\u9675\u5C4B\u810A\uFF0C\u64AC\u5F00\u94F6\u5E93\u6C14\u7A97\u540A\u8FD0\u5B98\u94F6"
        },
        motive: {
          cover_fake_jade: "\u65E9\u5E74\u8D2A\u58A8\u5B98\u94F6\u4EE5\u94C5\u952D\u5145\u6570\uFF0C\u754F\u60E7\u660E\u65E5\u94A6\u5DEE\u76D8\u5E93\u8D25\u9732\u706D\u8FF9",
          sell_treasure: "\u52FE\u7ED3\u9675\u5916\u9A6C\u5E2E\uFF0C\u76D7\u94F6\u53D8\u5356\u4E2D\u9971\u79C1\u56CA",
          frame_rival: "\u4E0E\u6237\u90E8\u4E3B\u4E8B\u5468\u660E\u8FDC\u7D20\u6709\u79EF\u6028\uFF0C\u84C4\u610F\u6784\u9677\u593A\u6743"
        }
      },
      truthReveal: "\u3010\u6C38\u9675\u5931\u94F6\u6848\u771F\u76F8\u8FD8\u539F\u3011\u4E00\u5E74\u524D\u6C38\u9675\u4FEE\u7F2E\u62E8\u94F6\u5341\u4E07\u4E24\uFF0C\u4E1C\u5382\u6863\u5934\u9B4F\u5FE0\u826F\u76D1\u5B88\u81EA\u76D7\uFF0C\u6697\u4EE5\u6697\u7070\u94C5\u952D\u5077\u6362\u7EB9\u94F6\u3002\u8FD1\u95FB\u53F8\u793C\u76D1\u4E0E\u6237\u90E8\u660E\u65E5\u536F\u65F6\u7A81\u51FB\u76D8\u5E93\uFF0C\u9B4F\u5FE0\u826F\u754F\u7F6A\u4E4B\u4E0B\u987A\u8D70\u756A\u5B50\u8D75\u94C1\u8863\u8170\u724C\u98DE\u9556\u5AC1\u7978\uFF0C\u620C\u672B\u711A\u6BC1\u5730\u5E93\u6697\u9053\u5E95\u56FE\uFF0C\u4EA5\u521D\u4EE5\u4E1C\u5382\u8FF7\u9999\u718F\u5012\u5E93\u4E01\u5E76\u8C03\u5FEB\u66F4\u6F0F\uFF0C\u501F\u5730\u5E93\u6697\u9053\u6B32\u8FDE\u591C\u8FD0\u8D70\u6B8B\u94F6\u706D\u8FF9\u3002\u5982\u4ECA\u94C1\u8BC1\u5982\u5C71\uFF0C\u53CC\u8D3C\u4F0F\u6CD5\uFF01",
      replacements: [
        ["\u5B9A\u9675\u82CD\u74A7\u7389\u572D\u5931\u7A83\u5DE8\u6848", "\u6C38\u9675\u5341\u4E07\u4E24\u5B98\u94F6\u5931\u7A83\u5DE8\u6848"],
        ["\u5B9A\u9675\u7389\u572D\u5931\u7A83\u6848", "\u6C38\u9675\u5931\u94F6\u5DE8\u6848"],
        ["\u5B9A\u9675\u7389\u572D\u5927\u6848", "\u6C38\u9675\u5931\u94F6\u5927\u6848"],
        ["\u5B9A\u9675\u7389\u572D\u6848", "\u6C38\u9675\u5931\u94F6\u6848"],
        ["\u82CD\u74A7\u7389\u572D\u793C\u5668\u6863", "\u5B98\u94F6\u94C5\u952D\u7BB1\u8D26"],
        ["\u82CD\u74A7\u7389\u572D", "\u5341\u4E07\u4E24\u5B98\u94F6"],
        ["\u534A\u679A\u91D1\u4E1D\u6960\u6728\u7B26\u724C", "\u94F6\u5E93\u94C1\u95E8\u6B8B\u724C"],
        ["\u91D1\u4E1D\u6960\u6728\u7B26\u724C", "\u94F6\u5E93\u591C\u5DE1\u6B8B\u724C"],
        ["\u9F99\u6D8E\u6C89\u9999\u7070\u6837\u672C", "\u5E93\u623F\u8FF7\u9999\u6B8B\u7089"],
        ["\u9F99\u6D8E\u6C89\u9999\u7070", "\u8FF7\u9B42\u6C89\u9999\u7089\u7070"],
        ["\u9F99\u6D8E\u6C89\u9999", "\u4E1C\u5382\u8FF7\u9B42\u6C89\u9999"],
        ["\u660C\u5E73\u9152\u8086\u4EA5\u521D\u8D4A\u8D26\u5355", "\u660C\u5E73\u5BA2\u6808\u9500\u8D43\u8D26\u7C3F"],
        ["\u660C\u5E73\u9152\u8086", "\u660C\u5E73\u805A\u4E49\u6808"],
        ["\u9189\u4ED9\u5C45", "\u805A\u4E49\u6808"],
        ["\u8D4A\u8D26\u5355", "\u9500\u8D43\u8D26\u7C3F"],
        ["\u4EAB\u6BBF\u6697\u683C\u56FE\u7EB8\u6B8B\u9875", "\u5730\u5E93\u6697\u9053\u6B8B\u56FE"],
        ["\u4EAB\u6BBF\u897F\u58C1\u6697\u683C\u66FE\u7ED8\u4E8E\u56FE", "\u5730\u5E93\u6697\u9053\u66FE\u7ED8\u4E8E\u56FE"],
        ["\u4EAB\u6BBF\u897F\u58C1\u6697\u683C", "\u94F6\u5E93\u5730\u5E95\u6697\u9053"],
        ["\u897F\u58C1\u6697\u683C", "\u5730\u5E93\u6697\u9053"],
        ["\u4EAB\u6BBF\u4FEE\u7F2E\u65E7\u6863", "\u94F6\u5E93\u6E05\u518C\u65E7\u6863"],
        ["\u5185\u5E9C\u9A8C\u7389\u5BC6\u51FD", "\u4E1C\u5382\u5BC6\u8C03\u94F6\u5E93\u5BC6\u4FE1"],
        ["\u9A8C\u7389\u5BC6\u51FD", "\u4E1C\u5382\u5BC6\u4FE1"],
        ["\u5185\u5E9C\u590D\u9A8C", "\u94A6\u5DEE\u76D8\u5E93"],
        ["\u4EE5\u5CAB\u7389\u5077\u6362\u82CD\u74A7", "\u4EE5\u94C5\u952D\u5077\u6362\u5B98\u94F6"],
        ["\u5CAB\u7389\u5077\u6362\u82CD\u74A7", "\u94C5\u952D\u5077\u6362\u5B98\u94F6"],
        ["\u5CAB\u7389", "\u6697\u7070\u94C5\u952D"],
        ["\u7389\u572D", "\u5B98\u94F6"],
        ["\u76D7\u572D", "\u76D7\u94F6"],
        ["\u94A6\u5929\u76D1\u76D1\u526F", "\u4E1C\u5382\u53DB\u6863\u5934"],
        ["\u94A6\u5929\u76D1", "\u4E1C\u5382"],
        ["\u5DE5\u90E8\u8425\u7F2E\u53F8\u753B\u5E08", "\u6237\u90E8\u94F6\u5E93\u4E3B\u4E8B"],
        ["\u5DE5\u90E8\u753B\u5E08", "\u6237\u90E8\u4E3B\u4E8B"],
        ["\u5DE5\u90E8", "\u6237\u90E8"],
        ["\u5929\u5BFF\u5C71\u5B88\u9675\u5343\u6237", "\u53DB\u9003\u756A\u5B50\u5934\u76EE"],
        ["\u5B88\u9675\u5343\u6237", "\u756A\u5B50\u5934\u76EE"],
        ["\u9646\u76D1\u526F", "\u9B4F\u6863\u5934"],
        ["\u9646\u627F\u6069", "\u9B4F\u5FE0\u826F"],
        ["\u6C88\u9752\u68A7", "\u5468\u660E\u8FDC"],
        ["\u80E1\u5343\u6237", "\u8D75\u5934\u76EE"],
        ["\u80E1\u632F\u6D77", "\u8D75\u94C1\u8863"],
        ["\u89C2\u661F\u53F0\u77F3\u9636", "\u94F6\u5E93\u77F3\u9636"],
        ["\u89C2\u661F\u53F0", "\u4E1C\u5382\u503C\u623F"],
        ["\u5B9A\u9675\u4EAB\u6BBF", "\u6C38\u9675\u94F6\u5E93"],
        ["\u4EAB\u6BBF", "\u94F6\u5E93"],
        ["\u79CB\u796D", "\u6625\u796D"],
        ["\u7B26\u724C", "\u6B8B\u724C"],
        ["\u5BC6\u51FD", "\u5BC6\u4FE1"],
        ["\u6F06\u76D2", "\u94F6\u7BB1"]
      ]
    },
    xuande: {
      caseId: "xuande",
      caseTitle: "\u5BA3\u5FB7\u91D1\u5370\u5931\u7A83\u6848",
      caseTime: "\u4E07\u5386\u5341\u516D\u5E74 \xB7 \u51AC\u796D\u524D\u591C",
      introLogs: [
        {
          id: "log_1",
          turn: 0,
          type: "system",
          suspectId: null,
          speaker: "\u9547\u629A\u53F8\u6848\u724D",
          text: "\u4E07\u5386\u5341\u516D\u5E74\u51AC\u796D\u524D\u591C\uFF0C\u5929\u5BFF\u5C71\u5BA3\u5FB7\u5B9D\u5370\u5927\u6BBF\u7A81\u53D1\u5947\u6848\uFF1A\u5FA1\u8D50\u300C\u5BA3\u5FB7\u76D8\u9F99\u91D1\u5370\u300D\u906D\u4EBA\u52AB\u593A\uFF01\u5927\u6BBF\u94DC\u9501\u5B8C\u597D\uFF0C\u552F\u6709\u91D1\u5370\u5C01\u5323\u65C1\u6563\u843D\u767D\u83B2\u6559\u96F7\u51FB\u9EC4\u7B26\uFF0C\u6848\u51E0\u6B8B\u7559\u5E7D\u84DD\u5E7B\u672F\u9752\u70DF\u7C89\u3002",
          emotion: "calm"
        },
        {
          id: "log_2",
          turn: 0,
          type: "system",
          suspectId: null,
          speaker: "\u9547\u629A\u53F8\u6848\u724D",
          text: "\u5949\u5723\u8C15\uFF0C\u7531\u5317\u9547\u629A\u53F8\u8FDE\u591C\u63D0\u5BA1\u767D\u83B2\u5996\u9053\u9996\u9886\u7384\u51A5\u9053\u4EBA\u3001\u5C1A\u5B9D\u53F8\u5973\u53F8\u5370\u6797\u6E05\u664F\u3001\u5BA3\u5FB7\u5B9D\u6BBF\u5B88\u5370\u6821\u5C09\u79E6\u767E\u5DDD\u4E09\u4EBA\u3002\u5929\u660E\u536F\u6B63\u524D\u987B\u7834\u9635\u64D2\u51F6\u3001\u8FFD\u56DE\u5BA3\u5FB7\u91D1\u5370\uFF01",
          emotion: "calm"
        }
      ],
      suspects: {
        lu_chengen: {
          name: "\u7384\u51A5\u9053\u4EBA",
          title: "\u767D\u83B2\u5996\u9053\u9996\u9886",
          age: 52,
          portrait: "./assets/portrait_c3_taoist.png",
          bio: "\u5047\u501F\u582A\u8206\u7948\u798F\u6DF7\u5165\u5929\u5BFF\u5C71\uFF0C\u7CBE\u901A\u5E7B\u672F\u9752\u70DF\u4E0E\u516B\u5366\u9635\u6CD5\uFF0C\u9AD8\u6DF1\u83AB\u6D4B\uFF0C\u5FC3\u673A\u6BD2\u8FA3\u3002",
          suggestedQuestions: [
            "\u4EA5\u521D\u4F60\u5728\u4F55\u5904\u4F5C\u6CD5\uFF1F",
            "\u8FD9\u5996\u9635\u9752\u70DF\u5E7B\u7C89\u4F60\u53EF\u8BA4\u5F97\uFF1F",
            "\u660E\u65E5\u94A6\u5DEE\u590D\u9A8C\u91D1\u5370\u4F60\u53EF\u77E5\u6653\uFF1F"
          ]
        },
        shen_qingwu: {
          name: "\u6797\u6E05\u664F",
          title: "\u5C1A\u5B9D\u53F8\u5973\u53F8\u5370",
          age: 28,
          portrait: "./assets/portrait_c3_keeper.png",
          bio: "\u6267\u638C\u5BA3\u5FB7\u5B9D\u5370\u52D8\u5408\u4E0E\u5B9D\u6BBF\u65E7\u56FE\uFF0C\u806A\u6167\u6C89\u9759\uFF0C\u56E0\u5FCC\u60EE\u767D\u83B2\u5996\u9053\u90AA\u672F\u800C\u4E0D\u6562\u8F7B\u8A00\u3002",
          suggestedQuestions: [
            "\u5B9D\u6BBF\u897F\u58C1\u53EF\u6709\u516B\u5366\u6697\u683C\uFF1F",
            "\u620C\u672B\u4F60\u5728\u897F\u5ECA\u89C1\u8FC7\u4F55\u4EBA\uFF1F",
            "\u516B\u5366\u7834\u76FE\u79D8\u56FE\u5982\u4ECA\u5B89\u5728\uFF1F"
          ]
        },
        hu_zhenhai: {
          name: "\u79E6\u767E\u5DDD",
          title: "\u5BA3\u5FB7\u5B9D\u6BBF\u5B88\u5370\u6821\u5C09",
          age: 41,
          portrait: "./assets/portrait_c3_guard.png",
          bio: "\u638C\u5BA3\u5FB7\u5B9D\u6BBF\u5916\u56F4\u5B88\u536B\uFF0C\u5FE0\u76F4\u521A\u70C8\u5374\u5076\u8D2A\u676F\u4E2D\u7269\uFF0C\u6700\u6015\u56E0\u5931\u804C\u8FDE\u7D2F\u888D\u6CFD\u3002",
          suggestedQuestions: [
            "\u91D1\u5370\u5C01\u5323\u65C1\u7684\u9EC4\u7B26\u4ECE\u4F55\u800C\u6765\uFF1F",
            "\u4EA5\u521D\u5B88\u6BBF\u4E3A\u4F55\u79BB\u5C97\uFF1F",
            "\u5B9D\u6BBF\u77F3\u9636\u53EF\u66FE\u62FE\u5F97\u6731\u6279\u5BC6\u6298\uFF1F"
          ]
        }
      },
      evidences: {
        ev_jade_record: {
          name: "\u660E\u9EC4\u5B9D\u5370\u52D8\u5408",
          category: "\u5377\u5B97\u6587\u4E66",
          summary: "\u5C1A\u5B9D\u53F8\u5FA1\u8D50\u52D8\u5408\uFF0C\u8F7D\u660E\u5BA3\u5FB7\u91D1\u5370\u5185\u85CF\u5929\u5BFF\u5C71\u582A\u8206\u79D8\u94A5\u3002",
          detail: "\u52D8\u5408\u8F7D\u660E\u5BA3\u5FB7\u76D8\u9F99\u91D1\u5370\u4E09\u5E74\u524D\u66FE\u79FB\u4EA4\u9053\u5F55\u53F8\u5F00\u5149\u7948\u798F\uFF1B\u6279\u6CE8\u63D0\u53CA\u660E\u65E5\u536F\u65F6\u94A6\u5DEE\u5C06\u4EB2\u4E34\u9A8C\u5370\uFF0C\u771F\u4F2A\u7ACB\u5224\u3002"
        },
        ev_wood_token: {
          name: "\u5B9D\u6BBF\u5FA1\u8D50\u91D1\u5370\u5323",
          category: "\u73B0\u573A\u7269\u8BC1",
          summary: "\u91D1\u5370\u5C01\u5323\u4E0E\u767D\u83B2\u6559\u96F7\u51FB\u7834\u7981\u9EC4\u7B26\uFF0C\u65AD\u53E3\u65B0\u88C2\u663E\u7CFB\u5AC1\u7978\u3002",
          detail: "\u5C01\u5323\u65C1\u9057\u7559\u5B88\u6BBF\u6821\u5C09\u79E6\u767E\u5DDD\u65AD\u7EF3\u8170\u724C\u4E0E\u7834\u7981\u9EC4\u7B26\uFF0C\u663E\u7136\u662F\u5996\u9053\u987A\u8D70\u8170\u724C\u6545\u610F\u7559\u4F5C\u66FF\u7F6A\u4E4B\u7269\u3002"
        },
        ev_incense_ash: {
          name: "\u5996\u9635\u9752\u70DF\u5E7B\u7C89",
          category: "\u73B0\u573A\u7269\u8BC1",
          summary: "\u9ED1\u9676\u7B26\u74F6\u5185\u5E7D\u84DD\u8367\u5149\u5E7B\u672F\u70DF\u7C89\uFF0C\u4E43\u5F71\u5080\u5206\u8EAB\u5316\u5F62\u4E4B\u6E90\u3002",
          detail: "\u70DF\u7C89\u6DF7\u6709\u6731\u7802\u4E0E\u767D\u83B2\u79D8\u8349\uFF0C\u9047\u706B\u751F\u5E7D\u84DD\u5E7B\u96FE\uFF0C\u5929\u5BFF\u5C71\u552F\u7384\u51A5\u9053\u4EBA\u7948\u798F\u575B\u72EC\u7528\u6B64\u7269\u3002"
        },
        ev_wine_bill: {
          name: "\u767D\u83B2\u9999\u5802\u591C\u4F1A\u5BC6\u5951",
          category: "\u6697\u67E5\u6240\u5F97",
          summary: "\u660C\u5E73\u57CE\u5916\u6697\u5802\u8D26\u5951\uFF0C\u8BB0\u79E6\u767E\u5DDD\u4EA5\u521D\u8BEF\u5165\u9152\u8086\u5931\u843D\u8170\u724C\u3002",
          detail: "\u6697\u5951\u65C1\u8BB0\u79E6\u6821\u5C09\u4EA5\u521D\u4E8C\u523B\u79BB\u5C97\u6CBD\u9152\u65F6\u8170\u724C\u906D\u7A83\uFF0C\u4EA5\u6B63\u56DE\u6BBF\u649E\u89C1\u7384\u51A5\u9053\u4EBA\u63D0\u5370\u5323\u65BD\u5C55\u5E7B\u96FE\u9041\u8D70\u3002"
        },
        ev_blueprint: {
          name: "\u516B\u5366\u7834\u76FE\u79D8\u56FE",
          category: "\u5377\u5B97\u6587\u4E66",
          summary: "\u8FB9\u7F18\u7126\u9ED1\u7684\u516B\u5366\u9635\u56FE\u6B8B\u7247\uFF0C\u7ED8\u6709\u5B9D\u6BBF\u6697\u683C\u4E0E\u7834\u76FE\u9635\u773C\u3002",
          detail: "\u56FE\u4E0A\u6731\u7B14\u6807\u660E\u5B9D\u6BBF\u897F\u58C1\u6697\u683C\u673A\u5173\uFF0C\u5E76\u6CE8\u5996\u9053\u62A4\u4F53\u91D1\u76FE\u754F\u7384\u94C1\u98DE\u9501\u4E0E\u9707\u8361\u91D1\u6CE2\u3002"
        },
        ev_secret_letter: {
          name: "\u94A6\u5DEE\u5BC6\u5BDF\u5996\u9053\u6731\u6279",
          category: "\u6697\u67E5\u6240\u5F97",
          summary: "\u671D\u5EF7\u5BC6\u5BDF\u767D\u83B2\u6559\u5077\u6362\u5BA3\u5FB7\u91D1\u5370\u7684\u6731\u6279\u5BC6\u6298\uFF0C\u660E\u65E5\u536F\u65F6\u56F4\u527F\u3002",
          detail: "\u5BC6\u6298\u6307\u660E\uFF1A\u5BC6\u62A5\u79F0\u5BA3\u5FB7\u91D1\u5370\u65E9\u906D\u767D\u83B2\u5996\u9053\u4EE5\u938F\u91D1\u94DC\u5370\u8C03\u5305\uFF0C\u660E\u65E5\u536F\u65F6\u94A6\u5DEE\u5F53\u4F17\u9A8C\u5370\u5E76\u56F4\u527F\u767D\u83B2\u4F59\u5B7D\u3002"
        }
      },
      testimonies: {
        t_lu_1: {
          suspectName: "\u7384\u51A5\u9053\u4EBA",
          title: "\u4EA5\u521D\u7948\u798F\u81EA\u8FF0",
          content: "\u4EA5\u521D\u4E4B\u65F6\uFF0C\u8D2B\u9053\u6B63\u5728\u89C2\u661F\u6CD5\u575B\u4E3A\u5723\u4E0A\u51AC\u796D\u7948\u798F\uFF0C\u4ECE\u672A\u8E0F\u8DB3\u5BA3\u5FB7\u5B9D\u6BBF\u534A\u6B65\uFF0C\u66F4\u4E0D\u8BC6\u4EC0\u4E48\u516B\u5366\u6697\u683C\u3002"
        },
        t_lu_2: {
          suspectName: "\u7384\u51A5\u9053\u4EBA",
          title: "\u8FA9\u79F0\u9752\u70DF\u7C89\u4EC5\u4F5C\u7948\u798F",
          content: "\u9752\u70DF\u5E7B\u7C89\u786E\u4E3A\u9053\u575B\u796D\u661F\u4E4B\u7269\uFF0C\u7136\u51AC\u591C\u6714\u98CE\u52B2\u6025\uFF0C\u7C89\u5C18\u968F\u98CE\u98D8\u5165\u5B9D\u6BBF\u4EA6\u4E0D\u8DB3\u4E3A\u5947\uFF0C\u5927\u4EBA\u5C82\u80FD\u51ED\u6B64\u6C61\u8511\u65B9\u5916\u4E4B\u4EBA\uFF1F"
        },
        t_lu_3: {
          suspectName: "\u7384\u51A5\u9053\u4EBA",
          title: "\u6CD5\u575B\u6F0F\u523B\u5076\u6709\u504F\u5DEE",
          content: "\u51AC\u5BD2\u51B0\u7ED3\uFF0C\u6CD5\u575B\u6F0F\u523B\u5076\u5FEB\u4E00\u4E24\u523B\u672C\u5C5E\u5BFB\u5E38\uFF01\u81F3\u4E8E\u5B9D\u6BBF\u897F\u58C1\u65E7\u5E74\u6697\u683C\uFF0C\u8D2B\u9053\u4E00\u4ECB\u9053\u4EBA\u5C82\u4F1A\u77E5\u6653\uFF1F"
        },
        t_lu_4: {
          suspectName: "\u7384\u51A5\u9053\u4EBA",
          title: "\u7384\u51A5\u9053\u4EBA\u753B\u62BC\u8BA4\u7F6A\u72B6",
          content: "\u8D2B\u9053\u8BA4\u683D\uFF01\u4E09\u5E74\u524D\u501F\u5F00\u5149\u4E4B\u673A\u4EE5\u938F\u91D1\u94DC\u5370\u5077\u6362\u5BA3\u5FB7\u771F\u5370\u3002\u4ECA\u95FB\u94A6\u5DEE\u660E\u65E5\u9A8C\u5370\u56F4\u527F\uFF0C\u9042\u987A\u8D70\u79E6\u767E\u5DDD\u8170\u724C\u5AC1\u7978\u3001\u711A\u6BC1\u516B\u5366\u9635\u56FE\u3001\u8C03\u5FEB\u6F0F\u523B\u6F5C\u5165\u897F\u58C1\u6697\u683C\u76D7\u8D70\u5047\u5370\u5E76\u5E03\u4E0B\u5F71\u5080\u5927\u9635\uFF01"
        },
        t_shen_1: {
          suspectName: "\u6797\u6E05\u664F",
          title: "\u5C1A\u5B9D\u53F8\u65E7\u6863\u8BC1\u8BCD",
          content: "\u6C11\u5973\u5949\u5C1A\u5B9D\u53F8\u4E4B\u547D\u6838\u9A8C\u5B9D\u5370\u52D8\u5408\uFF0C\u5B9D\u6BBF\u9501\u94A5\u68EE\u4E25\uFF0C\u4ECE\u672A\u542C\u95FB\u6BBF\u5185\u6709\u4F55\u79C1\u5BC6\u6697\u683C\u3002"
        },
        t_shen_2: {
          suspectName: "\u6797\u6E05\u664F",
          title: "\u5B9D\u6BBF\u6697\u683C\u66FE\u7ED8\u4E8E\u79D8\u56FE",
          content: "\u4E0D\u6562\u518D\u7792\u5927\u4EBA\u3002\u524D\u5C81\u4FEE\u7F2E\u5BA3\u5FB7\u5B9D\u6BBF\u65F6\uFF0C\u897F\u58C1\u786E\u7559\u6709\u4E00\u9053\u673A\u5173\u6697\u683C\u76F4\u901A\u5370\u53F0\uFF0C\u6C11\u5973\u66FE\u7ED8\u5165\u79D8\u56FE\uFF0C\u5374\u4E0D\u77E5\u4F55\u65F6\u88AB\u4EBA\u62BD\u8D70\u4E00\u9875\u3002"
        },
        t_shen_3: {
          suspectName: "\u6797\u6E05\u664F",
          title: "\u620C\u672B\u897F\u5ECA\u89C1\u7384\u51A5\u711A\u56FE",
          content: "\u620C\u672B\u4E4B\u65F6\uFF0C\u6C11\u5973\u5728\u897F\u5ECA\u5DE1\u68C0\u5370\u5323\uFF0C\u4EB2\u773C\u89C1\u7384\u51A5\u9053\u4EBA\u5728\u89D2\u7089\u65C1\u711A\u70E7\u516B\u5366\u6697\u683C\u56FE\u6B8B\u9875\uFF0C\u5468\u8EAB\u5C3D\u662F\u5E7D\u84DD\u9752\u70DF\u7C89\u6C14\u606F\uFF01\u6C11\u5973\u8D81\u5176\u79BB\u53BB\u4ECE\u7070\u4E2D\u62A2\u51FA\u8FD9\u534A\u9875\u6B8B\u56FE\u3002"
        },
        t_hu_1: {
          suspectName: "\u79E6\u767E\u5DDD",
          title: "\u5B9D\u6BBF\u591C\u5DE1\u8FA9\u8F9E",
          content: "\u672B\u5C06\u6574\u591C\u90FD\u5728\u5BA3\u5FB7\u5B9D\u6BBF\u5916\u56F4\u503C\u5B88\uFF0C\u5BF8\u6B65\u672A\u79BB\uFF01\u90A3\u5370\u5323\u65C1\u7684\u65AD\u724C\u4E0E\u5996\u7B26\u5B9A\u662F\u5996\u9053\u683D\u8D43\u9677\u5BB3\uFF01"
        },
        t_hu_2: {
          suspectName: "\u79E6\u767E\u5DDD",
          title: "\u4EA5\u6B63\u6CD5\u575B\u89C1\u9ED1\u888D\u63D0\u5370\u5323",
          content: "\u672B\u5C06\u5B9E\u8BDD\u62DB\u4E86\uFF01\u4EA5\u521D\u786E\u56E0\u8D2A\u676F\u6E9C\u53BB\u57CE\u5916\u6CBD\u9152\uFF0C\u8170\u724C\u4E0D\u77E5\u4F55\u65F6\u88AB\u987A\u8D70\u3002\u4EA5\u6B63\u56DE\u6BBF\u9014\u7ECF\u6CD5\u575B\u77F3\u9636\uFF0C\u649E\u89C1\u4E00\u9ED1\u888D\u5996\u9053\u63D0\u7740\u91D1\u5370\u5C01\u5323\u5FA1\u98CE\u75BE\u884C\uFF0C\u6B63\u662F\u7384\u51A5\u9053\u4EBA\uFF01"
        },
        t_hu_3: {
          suspectName: "\u79E6\u767E\u5DDD",
          title: "\u6731\u6279\u5BC6\u6298\u62FE\u4E8E\u6CD5\u575B\u77F3\u9636",
          content: "\u90A3\u5996\u9053\u4ED3\u7687\u907F\u8BA9\u65F6\uFF0C\u81EA\u8896\u4E2D\u6ED1\u843D\u4E00\u5C01\u94A6\u5DEE\u5BC6\u5BDF\u6731\u6279\u5728\u77F3\u9636\u4E0A\u3002\u672B\u5C06\u62FE\u8D77\u4E00\u770B\u4E8B\u5173\u767D\u83B2\u8C0B\u9006\uFF0C\u552F\u6050\u5996\u672F\u62A5\u590D\u624D\u85CF\u8FDB\u9774\u7B52\u672A\u6562\u58F0\u5F20\uFF01"
        }
      },
      verdictOptions: {
        method: {
          hidden_passage_clock: "\u8C03\u5FEB\u6CD5\u575B\u6F0F\u523B\uFF0C\u501F\u9752\u70DF\u5E7B\u7C89\u4E0E\u5B9D\u6BBF\u516B\u5366\u6697\u683C\u6F5C\u5165\u7A83\u5370",
          bribe_guard: "\u8D3F\u8D42\u5B88\u6BBF\u6821\u5C09\u79E6\u767E\u5DDD\uFF0C\u591C\u534A\u5F00\u6BBF\u95E8\u76D7\u8D70\u5BA3\u5FB7\u91D1\u5370",
          roof_breakin: "\u591C\u65BD\u8F7B\u529F\u8DC3\u4E0A\u5B9D\u6BBF\u5C4B\u810A\uFF0C\u7834\u7A97\u76D7\u53D6\u91D1\u5370"
        },
        motive: {
          cover_fake_jade: "\u4E09\u5E74\u524D\u4EE5\u938F\u91D1\u94DC\u5370\u5077\u6362\u771F\u5370\uFF0C\u754F\u60E7\u660E\u65E5\u94A6\u5DEE\u9A8C\u5370\u8D25\u9732\u706D\u8FF9",
          sell_treasure: "\u76D7\u53D6\u5FA1\u8D50\u91D1\u5370\u53D8\u5356\u7B79\u96C6\u767D\u83B2\u6559\u519B\u8D44",
          frame_rival: "\u84C4\u610F\u6784\u9677\u5C1A\u5B9D\u53F8\u5973\u53F8\u5370\u6797\u6E05\u664F\u4EE5\u593A\u53D6\u5B9D\u6BBF\u5927\u6743"
        }
      },
      truthReveal: "\u3010\u5BA3\u5FB7\u91D1\u5370\u6848\u771F\u76F8\u8FD8\u539F\u3011\u4E09\u5E74\u524D\u767D\u83B2\u5996\u9053\u9996\u9886\u7384\u51A5\u9053\u4EBA\u501F\u5F00\u5149\u7948\u798F\u4E4B\u673A\uFF0C\u4EE5\u938F\u91D1\u94DC\u5370\u5077\u6362\u5FA1\u8D50\u5BA3\u5FB7\u91D1\u5370\u3002\u4ECA\u95FB\u94A6\u5DEE\u660E\u65E5\u536F\u65F6\u590D\u9A8C\u771F\u4F2A\uFF0C\u7384\u51A5\u9053\u4EBA\u9042\u987A\u8D70\u6821\u5C09\u79E6\u767E\u5DDD\u8170\u724C\u5AC1\u7978\uFF0C\u620C\u672B\u711A\u6BC1\u516B\u5366\u6697\u683C\u79D8\u56FE\uFF0C\u4EA5\u521D\u8C03\u5FEB\u6CD5\u575B\u6F0F\u523B\u6F5C\u5165\u897F\u58C1\u6697\u683C\u76D7\u8D70\u5047\u5370\uFF0C\u5E76\u4E8E\u8D25\u9732\u540E\u53EC\u51FA\u5F71\u5080\u5927\u9635\u8D1F\u9685\u987D\u6297\u3002\u7EC8\u88AB\u9526\u8863\u536B\u7834\u76FE\u751F\u64D2\uFF01",
      replacements: [
        ["\u5B9A\u9675\u82CD\u74A7\u7389\u572D\u5931\u7A83\u5DE8\u6848", "\u5BA3\u5FB7\u76D8\u9F99\u91D1\u5370\u5931\u7A83\u5DE8\u6848"],
        ["\u5B9A\u9675\u7389\u572D\u5931\u7A83\u6848", "\u5BA3\u5FB7\u91D1\u5370\u5931\u7A83\u6848"],
        ["\u5B9A\u9675\u7389\u572D\u5927\u6848", "\u5BA3\u5FB7\u91D1\u5370\u5927\u6848"],
        ["\u5B9A\u9675\u7389\u572D\u6848", "\u5BA3\u5FB7\u91D1\u5370\u6848"],
        ["\u82CD\u74A7\u7389\u572D\u793C\u5668\u6863", "\u660E\u9EC4\u5B9D\u5370\u52D8\u5408"],
        ["\u82CD\u74A7\u7389\u572D", "\u5BA3\u5FB7\u91D1\u5370"],
        ["\u534A\u679A\u91D1\u4E1D\u6960\u6728\u7B26\u724C", "\u5B9D\u6BBF\u5FA1\u8D50\u91D1\u5370\u5323"],
        ["\u91D1\u4E1D\u6960\u6728\u7B26\u724C", "\u5B88\u6BBF\u8170\u724C\u4E0E\u9EC4\u7B26"],
        ["\u9F99\u6D8E\u6C89\u9999\u7070\u6837\u672C", "\u5996\u9635\u9752\u70DF\u5E7B\u7C89"],
        ["\u9F99\u6D8E\u6C89\u9999\u7070", "\u5996\u9635\u9752\u70DF\u5E7B\u7C89"],
        ["\u9F99\u6D8E\u6C89\u9999", "\u9752\u70DF\u5E7B\u7C89"],
        ["\u660C\u5E73\u9152\u8086\u4EA5\u521D\u8D4A\u8D26\u5355", "\u767D\u83B2\u9999\u5802\u591C\u4F1A\u5BC6\u5951"],
        ["\u660C\u5E73\u9152\u8086", "\u57CE\u5916\u6697\u5802\u9152\u8086"],
        ["\u9189\u4ED9\u5C45", "\u767D\u83B2\u6697\u5802"],
        ["\u8D4A\u8D26\u5355", "\u591C\u4F1A\u5BC6\u5951"],
        ["\u4EAB\u6BBF\u6697\u683C\u56FE\u7EB8\u6B8B\u9875", "\u516B\u5366\u7834\u76FE\u79D8\u56FE"],
        ["\u4EAB\u6BBF\u897F\u58C1\u6697\u683C\u66FE\u7ED8\u4E8E\u56FE", "\u5B9D\u6BBF\u6697\u683C\u66FE\u7ED8\u4E8E\u79D8\u56FE"],
        ["\u4EAB\u6BBF\u897F\u58C1\u6697\u683C", "\u5B9D\u6BBF\u516B\u5366\u6697\u683C"],
        ["\u897F\u58C1\u6697\u683C", "\u516B\u5366\u6697\u683C"],
        ["\u4EAB\u6BBF\u4FEE\u7F2E\u65E7\u6863", "\u5C1A\u5B9D\u53F8\u65E7\u6863\u8BC1\u8BCD"],
        ["\u5185\u5E9C\u9A8C\u7389\u5BC6\u51FD", "\u94A6\u5DEE\u5BC6\u5BDF\u5996\u9053\u6731\u6279"],
        ["\u9A8C\u7389\u5BC6\u51FD", "\u94A6\u5DEE\u6731\u6279"],
        ["\u5185\u5E9C\u590D\u9A8C", "\u94A6\u5DEE\u9A8C\u5370"],
        ["\u4EE5\u5CAB\u7389\u5077\u6362\u82CD\u74A7", "\u4EE5\u938F\u91D1\u94DC\u5370\u5077\u6362\u771F\u5370"],
        ["\u5CAB\u7389\u5077\u6362\u82CD\u74A7", "\u94DC\u5370\u5077\u6362\u771F\u5370"],
        ["\u5CAB\u7389", "\u938F\u91D1\u94DC\u5370"],
        ["\u7389\u572D", "\u5BA3\u5FB7\u91D1\u5370"],
        ["\u76D7\u572D", "\u7A83\u5370"],
        ["\u94A6\u5929\u76D1\u76D1\u526F", "\u767D\u83B2\u5996\u9053\u9996\u9886"],
        ["\u94A6\u5929\u76D1", "\u767D\u83B2\u6CD5\u575B"],
        ["\u5DE5\u90E8\u8425\u7F2E\u53F8\u753B\u5E08", "\u5C1A\u5B9D\u53F8\u5973\u53F8\u5370"],
        ["\u5DE5\u90E8\u753B\u5E08", "\u5C1A\u5B9D\u53F8\u53F8\u5370"],
        ["\u5DE5\u90E8", "\u5C1A\u5B9D\u53F8"],
        ["\u5929\u5BFF\u5C71\u5B88\u9675\u5343\u6237", "\u5BA3\u5FB7\u5B9D\u6BBF\u5B88\u5370\u6821\u5C09"],
        ["\u5B88\u9675\u5343\u6237", "\u5B88\u5370\u6821\u5C09"],
        ["\u9646\u76D1\u526F", "\u7384\u51A5\u5996\u9053"],
        ["\u9646\u627F\u6069", "\u7384\u51A5\u9053\u4EBA"],
        ["\u6C88\u9752\u68A7", "\u6797\u6E05\u664F"],
        ["\u80E1\u5343\u6237", "\u79E6\u6821\u5C09"],
        ["\u80E1\u632F\u6D77", "\u79E6\u767E\u5DDD"],
        ["\u89C2\u661F\u53F0\u77F3\u9636", "\u6CD5\u575B\u77F3\u9636"],
        ["\u89C2\u661F\u53F0", "\u89C2\u661F\u6CD5\u575B"],
        ["\u5B9A\u9675\u4EAB\u6BBF", "\u5BA3\u5FB7\u5B9D\u6BBF"],
        ["\u4EAB\u6BBF", "\u5BA3\u5FB7\u5B9D\u6BBF"],
        ["\u79CB\u796D", "\u51AC\u796D"],
        ["\u7B26\u724C", "\u9EC4\u7B26\u8170\u724C"],
        ["\u5BC6\u51FD", "\u6731\u6279\u5BC6\u6298"],
        ["\u6F06\u76D2", "\u91D1\u5370\u5C01\u5323"]
      ]
    }
  };
  function getCaseProfile(caseId) {
    return CASE_PROFILES[caseId] || null;
  }
  function localizeText(caseId, text) {
    if (!text || typeof text !== "string") return text;
    const profile = getCaseProfile(caseId);
    if (!profile) return text;
    let out = text;
    for (const [from, to] of profile.replacements) {
      out = out.replaceAll(from, to);
    }
    return out;
  }
  function applyProfileToSession(session) {
    const profile = getCaseProfile(session.caseId);
    if (!profile) return;
    session.caseTitle = profile.caseTitle;
    session.caseTime = profile.caseTime;
    session.logs = structuredClone(profile.introLogs);
    for (const sp of session.suspects) {
      const ov = profile.suspects[sp.id];
      if (ov) {
        sp.name = ov.name;
        sp.title = ov.title;
        sp.age = ov.age;
        sp.portrait = ov.portrait;
        sp.bio = ov.bio;
        sp.suggestedQuestions = [...ov.suggestedQuestions];
      }
    }
    for (const ev of session.evidences) {
      const ov = profile.evidences[ev.id];
      if (ov) {
        ev.name = ov.name;
        ev.category = ov.category;
        ev.summary = ov.summary;
        ev.detail = ov.detail;
      }
    }
    for (const t of session.testimonies) {
      const ov = profile.testimonies[t.id];
      if (ov) {
        t.suspectName = ov.suspectName;
        t.title = ov.title;
        t.content = ov.content;
      }
    }
  }
  function localizeTestimony(caseId, testimony) {
    const profile = getCaseProfile(caseId);
    if (!profile) return testimony;
    const ov = profile.testimonies[testimony.id];
    if (ov) {
      testimony.suspectName = ov.suspectName;
      testimony.title = ov.title;
      testimony.content = ov.content;
    } else {
      testimony.suspectName = localizeText(caseId, testimony.suspectName);
      testimony.title = localizeText(caseId, testimony.title);
      testimony.content = localizeText(caseId, testimony.content);
    }
    return testimony;
  }

  // D:/SmallLightning-Portfolio/preview/jinyi-src/engine/engine.mjs
  var randomUUID = () => globalThis.crypto?.randomUUID ? globalThis.crypto.randomUUID() : `sess-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  var sessions = /* @__PURE__ */ new Map();
  var EngineError = class extends Error {
    constructor(message, statusCode = 400) {
      super(message);
      this.name = "EngineError";
      this.statusCode = statusCode;
    }
  };
  function deepClone(value) {
    return structuredClone(value);
  }
  function computeEmotion(defense) {
    if (defense <= 0) return "broken";
    if (defense <= 40) return "panicked";
    if (defense <= 75) return "shaken";
    return "calm";
  }
  function serializeSession(session) {
    return {
      id: session.id,
      caseId: session.caseId || "dingling",
      caseTitle: session.caseTitle,
      caseTime: session.caseTime,
      timeLeft: session.timeLeft,
      maxTime: session.maxTime,
      authority: session.authority,
      maxAuthority: session.maxAuthority,
      status: session.status,
      suspects: deepClone(session.suspects),
      evidences: deepClone(session.evidences),
      testimonies: deepClone(session.testimonies),
      logs: deepClone(session.logs),
      verdict: deepClone(session.verdict)
    };
  }
  function createSession(caseId = "dingling") {
    const safeCaseId = getCaseProfile(caseId) ? caseId : "dingling";
    const id = randomUUID();
    const initialTestimonies = ["t_lu_1", "t_shen_1", "t_hu_1"].map(
      (tid) => deepClone(TESTIMONY_CATALOG[tid])
    );
    const session = {
      id,
      caseId: safeCaseId,
      caseTitle: CASE_META.caseTitle,
      caseTime: CASE_META.caseTime,
      timeLeft: CASE_META.maxTime,
      maxTime: CASE_META.maxTime,
      authority: CASE_META.maxAuthority,
      maxAuthority: CASE_META.maxAuthority,
      status: "investigating",
      suspects: deepClone(INITIAL_SUSPECTS),
      evidences: deepClone(INITIAL_EVIDENCES),
      testimonies: initialTestimonies,
      logs: deepClone(CASE_META.introLogs),
      verdict: null,
      _turn: 0,
      _logSeq: CASE_META.introLogs.length,
      _flags: {
        hu_stage1: false,
        hu_stage2: false,
        shen_stage1: false,
        shen_stage2: false,
        lu_stage1: false,
        lu_stage2: false,
        lu_stage3: false
      }
    };
    applyProfileToSession(session);
    sessions.set(id, session);
    return serializeSession(session);
  }
  function getRawSession(sessionId) {
    const session = sessions.get(sessionId);
    if (!session) {
      throw new EngineError("\u6848\u5377\u4E0D\u5B58\u5728\u6216\u5DF2\u5C01\u5B58", 404);
    }
    return session;
  }
  function appendLog(session, entry) {
    session._logSeq += 1;
    session.logs.push({
      id: `log_${session._logSeq}`,
      turn: session._turn,
      type: entry.type,
      suspectId: entry.suspectId ?? null,
      speaker: entry.speaker,
      text: entry.text,
      emotion: entry.emotion ?? "calm"
    });
  }
  function unlockEvidence(session, evidenceId) {
    const ev = session.evidences.find((item) => item.id === evidenceId);
    if (!ev || ev.unlocked) return null;
    ev.unlocked = true;
    return deepClone(ev);
  }
  function unlockTestimony(session, testimonyId) {
    if (session.testimonies.some((item) => item.id === testimonyId)) {
      return null;
    }
    const tpl = TESTIMONY_CATALOG[testimonyId];
    if (!tpl) return null;
    const testimony = localizeTestimony(session.caseId, deepClone(tpl));
    session.testimonies.push(testimony);
    const suspect = session.suspects.find((s) => s.id === testimony.suspectId);
    if (suspect && !suspect.unlockedTestimonyIds.includes(testimonyId)) {
      suspect.unlockedTestimonyIds.push(testimonyId);
    }
    return deepClone(testimony);
  }
  function detectIntent(message) {
    const text = String(message || "").trim();
    if (!text) return "default";
    let bestIntent = "default";
    let bestScore = 0;
    for (const rule of INTENT_RULES) {
      let score = 0;
      for (const kw of rule.keywords) {
        if (text.includes(kw)) {
          score += kw.length >= 3 ? 2 : 1;
        }
      }
      if (score > bestScore) {
        bestScore = score;
        bestIntent = rule.intent;
      }
    }
    return bestIntent;
  }
  function resolveAskResponse(suspect, message) {
    const intent = detectIntent(message);
    const suspectBank = ASK_RESPONSES[suspect.id] || {};
    const intentBank = suspectBank[intent] || suspectBank.default;
    const chosen = intentBank[suspect.emotion] || intentBank.calm || suspectBank.default[suspect.emotion] || suspectBank.default.calm;
    return {
      intent,
      reply: chosen.reply,
      hint: chosen.hint
    };
  }
  function updateSuggestedQuestions(suspect, flags) {
    if (suspect.id === "hu_zhenhai") {
      if (flags.hu_stage2) {
        suspect.suggestedQuestions = [
          "\u89C2\u661F\u53F0\u9ED1\u5F71\u662F\u4F55\u6A21\u6837\uFF1F",
          "\u5185\u5E9C\u5BC6\u51FD\u4ECE\u4F55\u800C\u6765\uFF1F",
          "\u7B26\u724C\u662F\u88AB\u8C01\u987A\u8D70\u7684\uFF1F"
        ];
      } else if (flags.hu_stage1) {
        suspect.suggestedQuestions = [
          "\u89C2\u661F\u53F0\u77F3\u9636\u53EF\u66FE\u62FE\u5F97\u5F02\u7269\uFF1F",
          "\u90A3\u63D0\u6F06\u76D2\u7684\u9ED1\u5F71\u5F80\u54EA\u53BB\u4E86\uFF1F",
          "\u4F60\u9774\u7B52\u91CC\u85CF\u4E86\u4F55\u7269\uFF1F"
        ];
      }
    } else if (suspect.id === "shen_qingwu") {
      if (flags.shen_stage2) {
        suspect.suggestedQuestions = [
          "\u9646\u627F\u6069\u5728\u897F\u5ECA\u711A\u6BC1\u4F55\u7269\uFF1F",
          "\u897F\u58C1\u6697\u683C\u901A\u5411\u4F55\u5904\uFF1F",
          "\u8896\u53E3\u6731\u7802\u4E0E\u6C89\u9999\u53EF\u66FE\u770B\u6E05\uFF1F"
        ];
      } else if (flags.shen_stage1) {
        suspect.suggestedQuestions = [
          "\u620C\u672B\u897F\u5ECA\u4F60\u7A76\u7ADF\u89C1\u4E86\u8C01\uFF1F",
          "\u8FD9\u9F99\u6D8E\u6C89\u9999\u4F60\u53EF\u66FE\u95FB\u8FC7\uFF1F",
          "\u6697\u683C\u5E95\u56FE\u662F\u88AB\u8C01\u62BD\u8D70\u7684\uFF1F"
        ];
      }
    } else if (suspect.id === "lu_chengen") {
      if (flags.lu_stage3) {
        suspect.suggestedQuestions = [
          "\u4E09\u5E74\u524D\u4E3A\u4F55\u4EE5\u5CAB\u7389\u6362\u82CD\u74A7\uFF1F",
          "\u66F4\u6F0F\u7A76\u7ADF\u8C03\u5FEB\u4E86\u591A\u5C11\uFF1F",
          "\u5047\u7389\u572D\u5982\u4ECA\u85CF\u5728\u4F55\u5904\uFF1F"
        ];
      } else if (flags.lu_stage2) {
        suspect.suggestedQuestions = [
          "\u660E\u65E5\u5185\u5E9C\u590D\u9A8C\u7389\u572D\u4F60\u53EF\u77E5\u6653\uFF1F",
          "\u89C2\u661F\u53F0\u77F3\u9636\u4F60\u53EF\u843D\u4E0B\u4F55\u7269\uFF1F",
          "\u82CD\u74A7\u7389\u572D\u5982\u4ECA\u662F\u771F\u662F\u5047\uFF1F"
        ];
      } else if (flags.lu_stage1) {
        suspect.suggestedQuestions = [
          "\u620C\u672B\u4F60\u4E3A\u4F55\u73B0\u8EAB\u897F\u5ECA\uFF1F",
          "\u4EAB\u6BBF\u897F\u58C1\u6697\u683C\u4F60\u53EF\u8BA4\u5F97\uFF1F",
          "\u94DC\u58F6\u66F4\u6F0F\u5F53\u771F\u6CA1\u6709\u504F\u5DEE\uFF1F"
        ];
      }
    }
  }
  async function generateLlmReply({ aiConfig, suspect, actionType, playerText, localOutcome }) {
    if (!aiConfig || !aiConfig.enabled || !aiConfig.apiKey) {
      return null;
    }
    const baseUrl = String(aiConfig.baseUrl || "https://api.openai.com/v1").replace(/\/+$/, "");
    const model = aiConfig.model || "gpt-4o-mini";
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8e3);
    const emotionDesc = {
      calm: "\u9547\u5B9A\u81EA\u82E5\u3001\u8A00\u8F9E\u5468\u5BC6",
      shaken: "\u5FC3\u795E\u5FAE\u4E71\u3001\u6697\u81EA\u6212\u5907",
      panicked: "\u4ED3\u7687\u5931\u63AA\u3001\u8BED\u65E0\u4F26\u6B21",
      broken: "\u5F7B\u5E95\u5D29\u6E83\u3001\u4F9B\u8BA4\u4E0D\u8BB3"
    }[localOutcome.nextEmotion] || "\u9547\u5B9A";
    const systemPrompt = [
      `\u4F60\u662F\u660E\u4EE3\u4E07\u5386\u5341\u56DB\u5E74\u5386\u53F2\u63A2\u6848\u6E38\u620F\u300A\u9526\u8863\u542C\u8F9E\uFF1A\u5B9A\u9675\u7389\u572D\u6848\u300B\u4E2D\u7684\u5ACC\u7591\u4EBA\u300C${suspect.name}\u300D\uFF08${suspect.title}\uFF0C${suspect.age}\u5C81\uFF09\u3002`,
      `\u4EBA\u7269\u5C0F\u4F20\uFF1A${suspect.bio}`,
      `\u5F53\u524D\u60C5\u7EEA\u72B6\u6001\uFF1A${emotionDesc}\u3002`,
      `\u8BF7\u7528\u6587\u767D\u76F8\u95F4\u7684\u660E\u4EE3\u5B98\u573A\u5BA1\u8BAF\u53E3\u543B\u56DE\u590D\u9526\u8863\u536B\u5BA1\u8BAF\u5B98\uFF0C\u5B57\u6570\u63A7\u5236\u5728 45 \u81F3 110 \u5B57\u4E4B\u95F4\uFF0C\u4E0D\u8981\u4F7F\u7528\u73B0\u4EE3\u7F51\u7EDC\u7528\u8BED\uFF0C\u4E0D\u8981\u8F93\u51FA\u52A8\u4F5C\u62EC\u53F7\u5916\u7684\u65C1\u767D\u3002`,
      localOutcome.isBreakthrough ? `\u672C\u56DE\u5408\u4F60\u7684\u5FC3\u7406\u9632\u7EBF\u88AB\u5173\u952E\u8BC1\u636E/\u8A00\u8F9E\u51FB\u7834\uFF08${localOutcome.breakthroughTitle}\uFF09\uFF0C\u4F60\u5FC5\u987B\u987A\u7740\u4EE5\u4E0B\u6838\u5FC3\u4E8B\u5B9E\u4F5C\u7B54\uFF0C\u4E0D\u53EF\u63A8\u7FFB\uFF1A${localOutcome.reply}` : `\u8BF7\u8D34\u5408\u4EE5\u4E0B\u57FA\u51C6\u610F\u56FE\u4E0E\u4E8B\u5B9E\u8FB9\u754C\u4F5C\u7B54\uFF0C\u4E0D\u53EF\u63D0\u524D\u5267\u900F\u672A\u89E3\u9501\u771F\u76F8\uFF1A${localOutcome.reply}`
    ].join("\n");
    try {
      const response = await fetch(`${baseUrl}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${aiConfig.apiKey}`
        },
        body: JSON.stringify({
          model,
          temperature: 0.7,
          max_tokens: 220,
          messages: [
            { role: "system", content: systemPrompt },
            {
              role: "user",
              content: `\u9526\u8863\u536B\u5BA1\u8BAF\u5B98\u91C7\u53D6\u300C${actionType}\u300D\u624B\u6BB5\uFF1A${playerText}`
            }
          ]
        }),
        signal: controller.signal
      });
      if (!response.ok) {
        return null;
      }
      const data = await response.json();
      const content = data?.choices?.[0]?.message?.content?.trim();
      return content || null;
    } catch {
      return null;
    } finally {
      clearTimeout(timeoutId);
    }
  }
  function evaluateLocalAction(session, suspect, { actionType, message, evidenceId, testimonyId }) {
    const flags = session._flags;
    const result = {
      defenseDelta: 0,
      authorityDelta: 0,
      timeDelta: actionType === "ask" ? 0 : -1,
      isBreakthrough: false,
      breakthroughTitle: "",
      unlockEvidenceIds: [],
      unlockTestimonyIds: [],
      reply: "",
      hint: "",
      playerLogText: ""
    };
    if (actionType === "ask") {
      const trimmed = String(message || "").trim();
      if (!trimmed) {
        throw new EngineError("\u5BA1\u95EE\u8F9E\u4EE4\u4E0D\u53EF\u4E3A\u7A7A", 400);
      }
      result.playerLogText = `\u3010\u5BA1\u95EE ${suspect.name}\u3011${trimmed}`;
      const askRes = resolveAskResponse(suspect, trimmed);
      result.reply = askRes.reply;
      result.hint = askRes.hint;
      return result;
    }
    if (actionType === "courtesy") {
      result.playerLogText = `\u3010\u4EE5\u793C\u76F8\u5F85 \xB7 ${suspect.name}\u3011\u8D50\u5EA7\u5949\u8336\uFF0C\u6E29\u8A00\u5B89\u629A\uFF0C\u8BF7\u5176\u5982\u5B9E\u9053\u6765\u3002`;
      if (suspect.id === "hu_zhenhai" && !flags.hu_stage1) {
        flags.hu_stage1 = true;
        result.defenseDelta = -50;
        result.isBreakthrough = true;
        result.breakthroughTitle = "\u3010\u7834\u7EFD\u51FB\u7834\u3011\u7B26\u724C\u5931\u7A83\u4E0E\u9152\u8086\u884C\u8E2A";
        result.unlockEvidenceIds = ["ev_wine_bill"];
        result.unlockTestimonyIds = ["t_hu_2"];
        result.reply = "\u5927\u4EBA\u5982\u6B64\u4F53\u6064\u6B66\u592B\uFF0C\u672B\u5C06\u82E5\u518D\u7792\u7740\u4FBF\u4E0D\u662F\u597D\u6C49\uFF01\u5B9E\u8BDD\u62DB\u4E86\u5427\uFF1A\u4EA5\u521D\u672B\u5C06\u5634\u998B\u6E9C\u53BB\u660C\u5E73\u300C\u9189\u4ED9\u5C45\u300D\u8D4A\u9152\uFF0C\u8170\u95F4\u91D1\u4E1D\u6960\u6728\u7B26\u724C\u65E9\u4E0D\u77E5\u88AB\u8C01\u987A\u8D70\u4E86\uFF01\u4EA5\u6B63\u56DE\u9675\u8DEF\u8FC7\u89C2\u661F\u53F0\u4E0B\uFF0C\u8FD8\u4EB2\u773C\u649E\u89C1\u4E2A\u9752\u888D\u9ED1\u5F71\u63D0\u7740\u9ED1\u6F06\u957F\u76D2\u6025\u5306\u5306\u5F80\u897F\u5ECA\u53BB\uFF01";
        result.hint = "\u5DF2\u89E3\u9501\u300C\u660C\u5E73\u9152\u8086\u4EA5\u521D\u8D4A\u8D26\u5355\u300D\u4E0E\u80E1\u632F\u6D77\u53E3\u4F9B\u300C\u4EA5\u521D\u89C2\u661F\u53F0\u89C1\u9ED1\u5F71\u63D0\u6F06\u76D2\u300D\u3002\u80E1\u632F\u6D77\u9632\u7EBF\u5DF2\u964D\u81F3 50\uFF0C\u4F3C\u4ECD\u6709\u9690\u7792\uFF0C\u53EF\u51FA\u793A\u8D4A\u8D26\u5355\u6216\u4EE5\u5A01\u538B/\u793C\u5F85\u5F7B\u5E95\u7A81\u7834\uFF01";
        return result;
      }
      if (suspect.id === "hu_zhenhai" && flags.hu_stage1 && !flags.hu_stage2 && suspect.defense <= 50) {
        flags.hu_stage2 = true;
        result.defenseDelta = -suspect.defense;
        result.isBreakthrough = true;
        result.breakthroughTitle = "\u3010\u9632\u7EBF\u6E83\u6563\u3011\u77F3\u9636\u5BC6\u51FD\u73B0\u4E16";
        result.unlockEvidenceIds = ["ev_secret_letter"];
        result.unlockTestimonyIds = ["t_hu_3"];
        result.reply = "\u5927\u4EBA\u771F\u4E43\u9752\u5929\uFF01\u672B\u5C06\u8FD9\u5C31\u628A\u9774\u7B52\u91CC\u7684\u4E1C\u897F\u638F\u51FA\u6765\u2014\u2014\u65B9\u624D\u649E\u89C1\u90A3\u9752\u888D\u9ED1\u5F71\u65F6\uFF0C\u4ED6\u4ED3\u7687\u907F\u8BA9\uFF0C\u4ECE\u8896\u91CC\u6ED1\u843D\u8FD9\u5C01\u70EB\u91D1\u5BC6\u51FD\u5728\u89C2\u661F\u53F0\u77F3\u9636\u4E0A\uFF01\u672B\u5C06\u89C1\u662F\u5185\u5E9C\u516C\u6587\u6015\u60F9\u7978\u4E0A\u8EAB\uFF0C\u624D\u85CF\u8D77\u6765\u6CA1\u6562\u62A5\u5B98\uFF01";
        result.hint = "\u5DF2\u5F7B\u5E95\u51FB\u6E83\u80E1\u632F\u6D77\uFF0C\u83B7\u5F97\u5173\u952E\u7269\u8BC1\u300C\u5185\u5E9C\u9A8C\u7389\u5BC6\u51FD\u300D\u4E0E\u53E3\u4F9B\u300C\u5BC6\u51FD\u62FE\u4E8E\u89C2\u661F\u53F0\u77F3\u9636\u300D\uFF01\u6B64\u7269\u8DB3\u4EE5\u6210\u4E3A\u538B\u57AE\u771F\u51F6\u7684\u6700\u540E\u4E00\u6839\u7A3B\u8349\u3002";
        return result;
      }
      if (suspect.id === "shen_qingwu" && !flags.shen_stage1) {
        flags.shen_stage1 = true;
        result.defenseDelta = -35;
        result.isBreakthrough = true;
        result.breakthroughTitle = "\u3010\u5FC3\u9632\u677E\u52A8\u3011\u897F\u58C1\u6697\u683C\u65E7\u56FE";
        result.unlockTestimonyIds = ["t_shen_2"];
        result.reply = "\u5927\u4EBA\u5F85\u4E0B\u5B98\u4EE5\u793C\uFF0C\u4E0B\u5B98\u5C82\u6562\u518D\u6709\u6240\u9690\u7792\uFF1F\u4E09\u5E74\u524D\u4FEE\u7F2E\u5B9A\u9675\u4EAB\u6BBF\u65F6\uFF0C\u897F\u58C1\u540E\u65B9\u786E\u7559\u6709\u4E00\u9053\u901A\u5F80\u4F9B\u684C\u5185\u5BA4\u7684\u68C0\u4FEE\u6697\u683C\u3002\u4E0B\u5B98\u66FE\u5C06\u5176\u7ED8\u5165\u5DE5\u90E8\u5E95\u56FE\uFF0C\u53EF\u8FD1\u65E5\u6838\u6863\u65F6\uFF0C\u72EC\u72EC\u90A3\u4E00\u9875\u4E0D\u7FFC\u800C\u98DE\u4E86\u2026\u2026";
        result.hint = "\u5DF2\u89E3\u9501\u53E3\u4F9B\u300C\u4EAB\u6BBF\u897F\u58C1\u6697\u683C\u66FE\u7ED8\u4E8E\u56FE\u300D\uFF0C\u6C88\u9752\u68A7\u9632\u5907\u5927\u51CF\u3002\u4E0D\u59A8\u51FA\u793A\u300C\u9F99\u6D8E\u6C89\u9999\u7070\u6837\u672C\u300D\u6216\u7528\u80E1\u632F\u6D77\u7684\u300C\u89C2\u661F\u53F0\u9ED1\u5F71\u300D\u53E3\u4F9B\u7EE7\u7EED\u5BF9\u8D28\uFF01";
        return result;
      }
      if (suspect.defense <= 0) {
        result.reply = `${suspect.name}\u62F1\u624B\u53F9\u9053\uFF1A\u5927\u4EBA\u539A\u6069\uFF0C\u4E0B\u5B98\u65E2\u5DF2\u636E\u5B9E\u62DB\u4F9B\uFF0C\u518D\u65E0\u534A\u5206\u9690\u60C5\u53EF\u8A00\u3002`;
        result.hint = `${suspect.name}\u9632\u7EBF\u5DF2\u7834\uFF0C\u4E0D\u5FC5\u518D\u8017\u8D39\u66F4\u6F0F\uFF0C\u8BF7\u8F6C\u5411\u5176\u4F59\u5ACC\u7591\u4EBA\u6216\u5448\u9012\u594F\u758F\u3002`;
        return result;
      }
      if (suspect.id === "lu_chengen") {
        result.defenseDelta = suspect.defense > 95 ? -5 : 0;
        result.reply = "\u5927\u4EBA\u793C\u8D24\u4E0B\u58EB\uFF0C\u4E0B\u5B98\u6DF1\u611F\u94A6\u4F69\u3002\u7136\u4E0B\u5B98\u4E8E\u6B64\u4E8B\u786E\u5B9E\u95EE\u5FC3\u65E0\u6127\uFF0C\u7EB5\u7136\u518D\u996E\u4E09\u76CF\u6E05\u8336\uFF0C\u6240\u8A00\u4EA6\u4E0E\u65B9\u624D\u65E0\u5F02\u3002";
        result.hint = "\u9646\u627F\u6069\u8001\u8C0B\u6DF1\u7B97\uFF0C\u5355\u9760\u4EE5\u793C\u76F8\u5F85\u96BE\u4EE5\u653B\u7834\uFF0C\u987B\u4EE5\u300C\u9F99\u6D8E\u6C89\u9999\u7070\u300D\u300C\u6697\u683C\u56FE\u7EB8\u300D\u300C\u5185\u5E9C\u5BC6\u51FD\u300D\u7B49\u94C1\u8BC1\u5C42\u5C42\u903C\u95EE\uFF01";
        return result;
      }
      result.reply = "\u5927\u4EBA\u5BBD\u539A\uFF0C\u4E0B\u5B98\u94ED\u611F\u4E94\u5185\u3002\u53EA\u662F\u6B64\u4E8B\u5173\u4E4E\u8EAB\u5BB6\u6027\u547D\uFF0C\u82E5\u65E0\u786E\u51FF\u7269\u8BC1\u4F50\u8BC1\uFF0C\u4E0B\u5B98\u5B9E\u5728\u4E0D\u6562\u5984\u4E0B\u65AD\u8BED\u3002";
      result.hint = "\u5BF9\u65B9\u5DF2\u6709\u6240\u7F13\u548C\uFF0C\u8BF7\u7ED3\u5408\u7269\u8BC1\u51FA\u793A\u6216\u53E3\u4F9B\u5BF9\u8D28\u5B8C\u6210\u7A81\u7834\u3002";
      return result;
    }
    if (actionType === "pressure") {
      result.playerLogText = `\u3010\u7EE3\u6625\u5A01\u538B \xB7 ${suspect.name}\u3011\u6309\u5200\u62CD\u6848\uFF0C\u4EE5\u8BCF\u72F1\u91CD\u5178\u5389\u58F0\u9707\u6151\uFF01`;
      if (suspect.id === "hu_zhenhai" && !flags.hu_stage2 && suspect.defense <= 50) {
        flags.hu_stage2 = true;
        result.defenseDelta = -suspect.defense;
        result.isBreakthrough = true;
        result.breakthroughTitle = "\u3010\u9632\u7EBF\u6E83\u6563\u3011\u77F3\u9636\u5BC6\u51FD\u73B0\u4E16";
        result.unlockEvidenceIds = ["ev_secret_letter"];
        result.unlockTestimonyIds = ["t_hu_3"];
        result.reply = "\u5927\u4EBA\u9976\u547D\uFF01\u522B\u3001\u522B\u52A8\u5927\u5211\uFF01\u672B\u5C06\u5168\u4EA4\u51FA\u6765\uFF01\u90A3\u9ED1\u5F71\u5728\u89C2\u661F\u53F0\u77F3\u9636\u4ED3\u7687\u907F\u8BA9\u65F6\uFF0C\u8896\u53E3\u6389\u51FA\u8FD9\u5C01\u5185\u5E9C\u9A8C\u7389\u5BC6\u51FD\uFF0C\u672B\u5C06\u4E00\u65F6\u7CCA\u6D82\u85CF\u5728\u9774\u7B52\u91CC\uFF0C\u8FD9\u5C31\u539F\u5C01\u4E0D\u52A8\u732E\u7ED9\u5927\u4EBA\uFF01";
        result.hint = "\u5A01\u538B\u594F\u6548\uFF01\u80E1\u632F\u6D77\u5F7B\u5E95\u5D29\u6E83\uFF0C\u4EA4\u51FA\u300C\u5185\u5E9C\u9A8C\u7389\u5BC6\u51FD\u300D\u4E0E\u53E3\u4F9B\u300C\u5BC6\u51FD\u62FE\u4E8E\u89C2\u661F\u53F0\u77F3\u9636\u300D\u3002";
        return result;
      }
      if (suspect.defense <= 0) {
        result.reply = `${suspect.name}\u9762\u5982\u6B7B\u7070\uFF0C\u4FEF\u9996\u9053\uFF1A\u5927\u4EBA\u606F\u6012\uFF0C\u6240\u77E5\u7686\u5DF2\u62DB\u8BA4\u753B\u62BC\uFF0C\u7EB5\u52A0\u4E25\u5211\u4E5F\u65E0\u65B0\u8F9E\u3002`;
        result.hint = `${suspect.name}\u5DF2\u5F7B\u5E95\u62DB\u4F9B\uFF0C\u5207\u52FF\u518D\u6D6A\u8D39\u66F4\u6F0F\u3002`;
        return result;
      }
      result.authorityDelta = -1;
      if (suspect.id === "lu_chengen") {
        result.reply = "\u5927\u4EBA\u7EB5\u638C\u5317\u9547\u629A\u53F8\uFF0C\u4E5F\u987B\u8BB2\u4E2A\u671D\u5EF7\u6CD5\u5EA6\uFF01\u65E0\u51ED\u65E0\u636E\u4FBF\u6B32\u4EE5\u7EE3\u6625\u5200\u76F8\u903C\uFF0C\u4E0B\u5B98\u867D\u4E3A\u4E94\u54C1\u6587\u81E3\uFF0C\u4EA6\u6562\u8D74\u5348\u95E8\u649E\u67F1\u9E23\u51A4\uFF01";
        result.hint = "\u5728\u7F3A\u4E4F\u5B9E\u8BC1\u65F6\u8D38\u7136\u5A01\u538B\u9646\u627F\u6069\uFF0C\u53CD\u635F\u9526\u8863\u5A01\u671B\uFF01\u8BF7\u5148\u7528\u7269\u8BC1\u4E0E\u53E3\u4F9B\u51FB\u7834\u5176\u9632\u7EBF\u3002";
      } else if (suspect.id === "shen_qingwu") {
        result.reply = "\u5927\u4EBA\u606F\u6012\u2026\u2026\u4E0B\u5B98\u5413\u5F97\u9B42\u98DE\u9B44\u6563\uFF0C\u8111\u4E2D\u4E00\u7247\u7A7A\u767D\uFF0C\u5B9E\u5728\u4EC0\u4E48\u90FD\u60F3\u4E0D\u8D77\u6765\u4E86\uFF01";
        result.hint = "\u6C88\u9752\u68A7\u751F\u6027\u80C6\u602F\uFF0C\u5A01\u538B\u53EA\u4F1A\u4EE4\u5176\u95ED\u53E3\u4E14\u635F\u8017\u5A01\u671B\uFF0C\u5BF9\u4ED6\u5E94\u4EE5\u793C\u76F8\u5F85\u6216\u793A\u4EE5\u5B9E\u8BC1\u3002";
      } else {
        result.reply = "\u597D\u6C49\u505A\u4E8B\u597D\u6C49\u5F53\uFF01\u6CA1\u51ED\u6CA1\u636E\u4FBF\u60F3\u5C48\u6253\u6210\u62DB\uFF0C\u672B\u5C06\u62FC\u4E86\u8FD9\u8EAB\u5B98\u76AE\u4E5F\u4E0D\u8BA4\u8FD9\u83AB\u987B\u6709\u7684\u7F6A\u540D\uFF01";
        result.hint = "\u80E1\u632F\u6D77\u9632\u7EBF\u4ECD\u9AD8\uFF08>50\uFF09\uFF0C\u5148\u7528\u300C\u534A\u679A\u91D1\u4E1D\u6960\u6728\u7B26\u724C\u300D\u6216\u300C\u4EE5\u793C\u76F8\u5F85\u300D\u6253\u7834\u5176\u786C\u58F3\uFF0C\u518D\u884C\u65BD\u538B\uFF01";
      }
      return result;
    }
    if (actionType === "present") {
      const ev = session.evidences.find((item) => item.id === evidenceId);
      if (!ev || !ev.unlocked) {
        throw new EngineError("\u8BE5\u7269\u8BC1\u5C1A\u672A\u67E5\u83B7\uFF0C\u65E0\u6CD5\u51FA\u793A", 400);
      }
      result.playerLogText = `\u3010\u51FA\u793A\u7269\u8BC1 \xB7 ${suspect.name}\u3011\u5448\u4E0A\u300C${ev.name}\u300D\u5F53\u5802\u8D28\u8BC1\uFF01`;
      if (suspect.id === "hu_zhenhai" && evidenceId === "ev_wood_token") {
        if (!flags.hu_stage1) {
          flags.hu_stage1 = true;
          result.defenseDelta = -50;
          result.isBreakthrough = true;
          result.breakthroughTitle = "\u3010\u7834\u7EFD\u51FB\u7834\u3011\u7B26\u724C\u5931\u7A83\u4E0E\u9152\u8086\u884C\u8E2A";
          result.unlockEvidenceIds = ["ev_wine_bill"];
          result.unlockTestimonyIds = ["t_hu_2"];
          result.reply = "\u8FD9\u3001\u8FD9\u771F\u662F\u672B\u5C06\u7684\u8170\u724C\uFF01\u65AD\u53E3\u6728\u832C\u8FD9\u4E48\u65B0\uFF0C\u5206\u660E\u662F\u6709\u4EBA\u987A\u8D70\u523B\u610F\u6298\u65AD\u585E\u8FDB\u95E8\u7F1D\u683D\u8D43\u7684\uFF01\u5927\u4EBA\u660E\u5BDF\uFF0C\u672B\u5C06\u62DB\u8BA4\u4EA5\u521D\u64C5\u79BB\u804C\u5B88\u53BB\u660C\u5E73\u300C\u9189\u4ED9\u5C45\u300D\u8D4A\u9152\uFF0C\u4EA5\u6B63\u56DE\u9675\u9014\u7ECF\u89C2\u661F\u53F0\u4E0B\uFF0C\u649E\u89C1\u4E00\u4E2A\u9752\u888D\u9ED1\u5F71\u63D0\u7740\u9ED1\u6F06\u957F\u76D2\u5F80\u897F\u5ECA\u75BE\u8D70\uFF01";
          result.hint = "\u5DF2\u89E3\u9501\u300C\u660C\u5E73\u9152\u8086\u4EA5\u521D\u8D4A\u8D26\u5355\u300D\u4E0E\u53E3\u4F9B\u300C\u4EA5\u521D\u89C2\u661F\u53F0\u89C1\u9ED1\u5F71\u63D0\u6F06\u76D2\u300D\uFF01\u80E1\u632F\u6D77\u9632\u7EBF\u964D\u81F3 50\uFF0C\u53EF\u518D\u51FA\u793A\u8D4A\u8D26\u5355\u6216\u65BD\u4EE5\u5A01\u538B/\u793C\u5F85\u5957\u51FA\u89C2\u661F\u53F0\u77F3\u9636\u7684\u79D8\u5BC6\u3002";
          return result;
        }
        result.reply = "\u90A3\u534A\u679A\u7B26\u724C\u672B\u5C06\u65B9\u624D\u5DF2\u8BA4\u4E0B\u4E86\uFF0C\u786E\u662F\u88AB\u8D3C\u4EBA\u987A\u8D70\u5AC1\u7978\u7684\uFF0C\u5927\u4EBA\u53EF\u53BB\u67E5\u660C\u5E73\u9152\u8086\u8D26\u5355\uFF01";
        result.hint = "\u6B64\u7269\u8BC1\u5DF2\u8D77\u6548\uFF0C\u8BF7\u6362\u7528\u300C\u660C\u5E73\u9152\u8086\u4EA5\u521D\u8D4A\u8D26\u5355\u300D\u6216\u5BF9\u9632\u7EBF \u2264 50 \u7684\u80E1\u632F\u6D77\u65BD\u538B/\u793C\u5F85\u3002";
        return result;
      }
      if (suspect.id === "hu_zhenhai" && evidenceId === "ev_wine_bill") {
        if (!flags.hu_stage2) {
          flags.hu_stage1 = true;
          flags.hu_stage2 = true;
          result.defenseDelta = -suspect.defense;
          result.isBreakthrough = true;
          result.breakthroughTitle = "\u3010\u9632\u7EBF\u6E83\u6563\u3011\u77F3\u9636\u5BC6\u51FD\u73B0\u4E16";
          result.unlockEvidenceIds = ["ev_secret_letter"];
          result.unlockTestimonyIds = ["t_hu_3"];
          result.reply = "\u54CE\u5440\uFF01\u5927\u4EBA\u8FDE\u9152\u8086\u8D4A\u8D26\u5355\u90FD\u67E5\u5F97\u4E00\u6E05\u4E8C\u695A\uFF0C\u672B\u5C06\u518D\u4E0D\u6562\u7792\u534A\u5206\uFF01\u4EA5\u6B63\u56DE\u9675\u649E\u89C1\u90A3\u9752\u888D\u9ED1\u5F71\u65F6\uFF0C\u4ED6\u4ED3\u7687\u8EB2\u95EA\uFF0C\u4ECE\u8896\u4E2D\u6389\u51FA\u4E00\u5C01\u70EB\u91D1\u5BC6\u51FD\u843D\u5728\u89C2\u661F\u53F0\u77F3\u9636\u4E0A\u3002\u672B\u5C06\u6015\u60F9\u7978\u85CF\u8FDB\u9774\u7B52\uFF0C\u5982\u4ECA\u4E00\u5E76\u5448\u4EA4\u5927\u4EBA\uFF01";
          result.hint = "\u80E1\u632F\u6D77\u9632\u7EBF\u5F7B\u5E95\u6E83\u6563\uFF01\u83B7\u5F97\u5173\u952E\u7269\u8BC1\u300C\u5185\u5E9C\u9A8C\u7389\u5BC6\u51FD\u300D\u4E0E\u53E3\u4F9B\u300C\u5BC6\u51FD\u62FE\u4E8E\u89C2\u661F\u53F0\u77F3\u9636\u300D\uFF0C\u5FEB\u53BB\u8D28\u8BC1\u9646\u627F\u6069\uFF01";
          return result;
        }
        result.reply = "\u9152\u8086\u8D4A\u8D26\u4E0E\u77F3\u9636\u5BC6\u51FD\u672B\u5C06\u90FD\u62DB\u4E86\u4E2A\u5E72\u51C0\uFF0C\u5927\u4EBA\u5FEB\u62FF\u90A3\u5BC6\u51FD\u53BB\u529E\u771F\u51F6\u5427\uFF01";
        result.hint = "\u80E1\u632F\u6D77\u5DF2\u5F7B\u5E95\u7A81\u7834\uFF0C\u8BF7\u8F6C\u5411\u6C88\u9752\u68A7\u6216\u9646\u627F\u6069\u3002";
        return result;
      }
      if (suspect.id === "shen_qingwu" && evidenceId === "ev_jade_record") {
        if (!flags.shen_stage1) {
          flags.shen_stage1 = true;
          result.defenseDelta = -35;
          result.isBreakthrough = true;
          result.breakthroughTitle = "\u3010\u5FC3\u9632\u677E\u52A8\u3011\u897F\u58C1\u6697\u683C\u65E7\u56FE";
          result.unlockTestimonyIds = ["t_shen_2"];
          result.reply = "\u793C\u5668\u6863\u4E0A\u7ADF\u5199\u7740\u660E\u65E5\u5185\u5E9C\u590D\u9A8C\u2026\u2026\u65E2\u5173\u4E4E\u79CB\u796D\u793E\u7A37\uFF0C\u4E0B\u5B98\u4E0D\u6562\u518D\u85CF\u79C1\u3002\u4E09\u5E74\u524D\u4FEE\u7F2E\u4EAB\u6BBF\u65F6\uFF0C\u897F\u58C1\u540E\u65B9\u786E\u7559\u6709\u4E00\u9053\u68C0\u4FEE\u6697\u683C\u76F4\u901A\u4F9B\u684C\u5185\u5BA4\uFF0C\u4E0B\u5B98\u66FE\u7ED8\u4E8E\u5DE5\u90E8\u5E95\u56FE\uFF0C\u524D\u65E5\u5374\u53D1\u73B0\u90A3\u4E00\u9875\u906D\u4EBA\u62BD\u8D70\u4E86\uFF01";
          result.hint = "\u5DF2\u89E3\u9501\u53E3\u4F9B\u300C\u4EAB\u6BBF\u897F\u58C1\u6697\u683C\u66FE\u7ED8\u4E8E\u56FE\u300D\uFF0C\u6C88\u9752\u68A7\u9632\u7EBF\u964D\u81F3 65\u3002\u51FA\u793A\u300C\u9F99\u6D8E\u6C89\u9999\u7070\u6837\u672C\u300D\u6216\u7528\u300C\u89C2\u661F\u53F0\u9ED1\u5F71\u300D\u53E3\u4F9B\u5BF9\u8D28\u53EF\u5F7B\u5E95\u6253\u7834\u5176\u987E\u8651\uFF01";
          return result;
        }
        result.reply = "\u7389\u572D\u793C\u5668\u6863\u7684\u5E72\u7CFB\u4E0B\u5B98\u5DF2\u7136\u660E\u767D\uFF0C\u897F\u58C1\u6697\u683C\u4E4B\u4E8B\u4E5F\u5DF2\u7980\u62A5\u5927\u4EBA\u3002";
        result.hint = "\u8BF7\u8FDB\u4E00\u6B65\u51FA\u793A\u300C\u9F99\u6D8E\u6C89\u9999\u7070\u6837\u672C\u300D\u6216\u7528\u80E1\u632F\u6D77\u53E3\u4F9B\u300C\u4EA5\u521D\u89C2\u661F\u53F0\u89C1\u9ED1\u5F71\u63D0\u6F06\u76D2\u300D\u5BF9\u8D28\u6C88\u9752\u68A7\u3002";
        return result;
      }
      if (suspect.id === "shen_qingwu" && evidenceId === "ev_incense_ash") {
        if (!flags.shen_stage2) {
          flags.shen_stage1 = true;
          flags.shen_stage2 = true;
          result.defenseDelta = -suspect.defense;
          result.isBreakthrough = true;
          result.breakthroughTitle = "\u3010\u7834\u7EFD\u51FB\u7834\u3011\u897F\u5ECA\u711A\u56FE\u5B9E\u8BC1";
          result.unlockEvidenceIds = ["ev_blueprint"];
          result.unlockTestimonyIds = ["t_shen_2", "t_shen_3"];
          result.reply = "\u8FD9\u3001\u8FD9\u6B63\u662F\u90A3\u80A1\u9F99\u6D8E\u6C89\u9999\u6DF7\u7740\u6731\u7802\u7684\u6C14\u5473\uFF01\u5927\u4EBA\u65E2\u5DF2\u67E5\u5230\u6BBF\u4E2D\u9999\u7070\uFF0C\u4E0B\u5B98\u4E0D\u518D\u6015\u62A5\u590D\u4E86\u2014\u2014\u620C\u672B\u65F6\u5206\uFF0C\u4E0B\u5B98\u5728\u897F\u5ECA\u4EB2\u773C\u89C1\u9646\u627F\u6069\u76D1\u526F\u5728\u89D2\u7089\u65C1\u711A\u70E7\u6697\u683C\u5E95\u56FE\uFF0C\u8896\u53E3\u6CBE\u6EE1\u6731\u7802\u4E0E\u6C89\u9999\uFF01\u4ED6\u8D70\u540E\uFF0C\u4E0B\u5B98\u4ECE\u7070\u70EC\u91CC\u62A2\u51FA\u8FD9\u534A\u9875\u6B8B\u56FE\uFF0C\u4ECA\u613F\u5448\u4F5C\u94C1\u8BC1\uFF01";
          result.hint = "\u6C88\u9752\u68A7\u5F7B\u5E95\u914D\u5408\uFF01\u89E3\u9501\u5173\u952E\u7269\u8BC1\u300C\u4EAB\u6BBF\u6697\u683C\u56FE\u7EB8\u6B8B\u9875\u300D\u4E0E\u53E3\u4F9B\u300C\u620C\u672B\u897F\u5ECA\u89C1\u9646\u627F\u6069\u711A\u7EB8\u300D\uFF0C\u5FEB\u53BB\u8D28\u8BC1\u9646\u627F\u6069\uFF01";
          return result;
        }
        result.reply = "\u90A3\u9F99\u6D8E\u6C89\u9999\u4E0E\u897F\u5ECA\u711A\u56FE\u6B8B\u9875\u7686\u5DF2\u5448\u4EA4\u5927\u4EBA\uFF0C\u9646\u76D1\u526F\u7EDD\u96BE\u62B5\u8D56\uFF01";
        result.hint = "\u6C88\u9752\u68A7\u7EBF\u5DF2\u5168\u90E8\u7A81\u7834\uFF0C\u8BF7\u643A\u5E26\u56FE\u7EB8\u6B8B\u9875\u4E0E\u53E3\u4F9B\u5BA1\u8BAF\u9646\u627F\u6069\u3002";
        return result;
      }
      if (suspect.id === "lu_chengen" && evidenceId === "ev_incense_ash") {
        if (!flags.lu_stage1) {
          flags.lu_stage1 = true;
          result.defenseDelta = -30;
          result.isBreakthrough = true;
          result.breakthroughTitle = "\u3010\u7834\u7EFD\u51FB\u7834\u3011\u6C89\u9999\u6EAF\u6E90";
          result.unlockTestimonyIds = ["t_lu_2"];
          result.reply = "\uFF08\u9762\u8272\u5FAE\u53D8\uFF0C\u5F3A\u81EA\u9547\u5B9A\uFF09\u9F99\u6D8E\u6C89\u9999\u7070\u2026\u2026\u6B64\u9999\u786E\u4E3A\u94A6\u5929\u76D1\u89C2\u661F\u53F0\u72EC\u7528\uFF0C\u7136\u79CB\u591C\u5C71\u98CE\u51DB\u51BD\uFF0C\u4E9B\u8BB8\u9999\u7070\u968F\u98CE\u98D8\u5165\u4EAB\u6BBF\uFF0C\u6216\u6CBE\u67D3\u793C\u5B98\u888D\u8896\u5E26\u5165\u5185\u5BA4\uFF0C\u5C82\u80FD\u4EC5\u51ED\u4E00\u64AE\u7070\u672B\u4FBF\u6C61\u8511\u4E0B\u5B98\u76D7\u572D\uFF1F";
          result.hint = "\u9646\u627F\u6069\u9996\u5EA6\u52A8\u6447\uFF0C\u89E3\u9501\u53E3\u4F9B\u300C\u8FA9\u79F0\u6C89\u9999\u4EC5\u9650\u89C2\u661F\u53F0\u300D\uFF01\u63A5\u4E0B\u6765\u7528\u300C\u4EAB\u6BBF\u6697\u683C\u56FE\u7EB8\u6B8B\u9875\u300D\u6216\u6C88\u9752\u68A7\u7684\u300C\u620C\u672B\u897F\u5ECA\u89C1\u9646\u627F\u6069\u711A\u7EB8\u300D\u53E3\u4F9B\u91CD\u521B\u4ED6\uFF01";
          return result;
        }
        result.reply = "\u9999\u7070\u4E4B\u4E8B\u4E0B\u5B98\u5DF2\u7ECF\u89E3\u91CA\u8FC7\uFF0C\u5C71\u98CE\u88F9\u631F\u5FAE\u5C18\uFF0C\u7B97\u4E0D\u5F97\u94C1\u8BC1\uFF01";
        result.hint = "\u9999\u7070\u5DF2\u4EE4\u9646\u627F\u6069\u52A8\u6447\uFF0C\u8BF7\u6539\u7528\u300C\u4EAB\u6BBF\u6697\u683C\u56FE\u7EB8\u6B8B\u9875\u300D\u300C\u5185\u5E9C\u9A8C\u7389\u5BC6\u51FD\u300D\u6216\u5173\u952E\u53E3\u4F9B\u7EE7\u7EED\u8D28\u8BC1\u3002";
        return result;
      }
      if (suspect.id === "lu_chengen" && evidenceId === "ev_blueprint") {
        if (!flags.lu_stage2) {
          flags.lu_stage2 = true;
          result.defenseDelta = -35;
          result.isBreakthrough = true;
          result.breakthroughTitle = "\u3010\u91CD\u521B\u9632\u7EBF\u3011\u6697\u683C\u4E0E\u66F4\u6F0F\u4E4B\u8BE1";
          result.unlockTestimonyIds = ["t_lu_3"];
          result.reply = "\uFF08\u77B3\u5B54\u9AA4\u7F29\uFF0C\u51B7\u6C57\u6D94\u6D94\uFF09\u8FD9\u534A\u9875\u7126\u9ED1\u56FE\u7EB8\u2026\u2026\u6C88\u9752\u68A7\u7ADF\u6562\u79C1\u85CF\u6B8B\u9875\u6784\u9677\u4E0A\u5B98\uFF01\u7EB5\u7136\u897F\u58C1\u6709\u65E7\u5E74\u6697\u683C\uFF0C\u4EA5\u521D\u4E0B\u5B98\u5206\u660E\u5728\u89C2\u661F\u53F0\u5B88\u7740\u66F4\u6F0F\u2014\u2014\u79CB\u5BD2\u9732\u91CD\uFF0C\u94DC\u58F6\u66F4\u6F0F\u5076\u5FEB\u4E00\u4E24\u523B\u4E43\u5E38\u4E8B\uFF0C\u5927\u4EBA\u65E0\u51ED\u65E0\u636E\u4F11\u60F3\u5B9A\u4E0B\u5B98\u4E4B\u7F6A\uFF01";
          result.hint = "\u9646\u627F\u6069\u9632\u7EBF\u906D\u53D7\u91CD\u521B\uFF0C\u7ADF\u8131\u53E3\u66B4\u9732\u300C\u66F4\u6F0F\u5076\u5FEB\u4E00\u4E24\u523B\u300D\uFF01\u5FEB\u51FA\u793A\u300C\u5185\u5E9C\u9A8C\u7389\u5BC6\u51FD\u300D\u6216\u7528\u80E1\u632F\u6D77\u7684\u300C\u5BC6\u51FD\u62FE\u4E8E\u89C2\u661F\u53F0\u77F3\u9636\u300D\u53E3\u4F9B\u5C06\u5176\u5F7B\u5E95\u51FB\u6E83\uFF01";
          return result;
        }
        result.reply = "\u8FD9\u6B8B\u9875\u56FE\u7EB8\u4E0D\u8FC7\u5DE5\u90E8\u5E9F\u7EB8\uFF0C\u5927\u4EBA\u83AB\u8981\u4E00\u518D\u62FF\u6765\u606B\u5413\u4E0B\u5B98\uFF01";
        result.hint = "\u6697\u683C\u4E0E\u66F4\u6F0F\u5DF2\u7834\uFF0C\u8BF7\u51FA\u793A\u300C\u5185\u5E9C\u9A8C\u7389\u5BC6\u51FD\u300D\u6216\u7528\u300C\u5BC6\u51FD\u62FE\u4E8E\u89C2\u661F\u53F0\u77F3\u9636\u300D\u5BF9\u8D28\u5B8C\u6210\u7EDD\u6740\uFF01";
        return result;
      }
      if (suspect.id === "lu_chengen" && evidenceId === "ev_secret_letter") {
        if (!flags.lu_stage3) {
          flags.lu_stage3 = true;
          result.defenseDelta = -suspect.defense;
          result.isBreakthrough = true;
          result.breakthroughTitle = "\u3010\u94C1\u8BC1\u5982\u5C71\u3011\u753B\u62BC\u8BA4\u7F6A";
          result.unlockTestimonyIds = ["t_lu_4"];
          result.reply = "\uFF08\u5982\u906D\u96F7\u51FB\uFF0C\u762B\u5750\u4E8E\u5730\uFF09\u5185\u5E9C\u9A8C\u7389\u5BC6\u51FD\u2026\u2026\u7ADF\u843D\u5728\u4E86\u5927\u4EBA\u624B\u91CC\uFF01\u7F62\u4E86\uFF0C\u5929\u610F\u5982\u6B64\uFF01\u7F6A\u81E3\u62DB\u8BA4\uFF1A\u4E09\u5E74\u524D\u56E0\u8D4C\u503A\u903C\u8FEB\uFF0C\u79C1\u4EE5\u5CAB\u7389\u5077\u6362\u82CD\u74A7\u7389\u572D\uFF1B\u4ECA\u95FB\u660E\u65E5\u5185\u5E9C\u590D\u9A8C\uFF0C\u754F\u7F6A\u4E4B\u4E0B\u9042\u987A\u8D70\u80E1\u632F\u6D77\u7B26\u724C\u5AC1\u7978\uFF0C\u711A\u56FE\u706D\u8FF9\uFF0C\u8C03\u5FEB\u66F4\u6F0F\u6F5C\u5165\u897F\u58C1\u6697\u683C\u76D7\u8D70\u5047\u572D\u2026\u2026\u7F6A\u81E3\u613F\u753B\u62BC\u4F0F\u6CD5\uFF01";
          result.hint = "\u771F\u51F6\u9646\u627F\u6069\u5F7B\u5E95\u6E83\u8D25\u5E76\u89E3\u9501\u300C\u9646\u627F\u6069\u753B\u62BC\u8BA4\u7F6A\u72B6\u300D\uFF01\u4EBA\u8D43\u5E76\u83B7\uFF0C\u8BF7\u5373\u523B\u524D\u5F80\u300C\u5448\u9012\u594F\u758F\u300D\u5B9A\u6848\uFF01";
          return result;
        }
        result.reply = "\u7F6A\u81E3\u65E2\u5DF2\u753B\u62BC\u8BA4\u7F6A\uFF0C\u613F\u542C\u5723\u88C1\u2026\u2026";
        result.hint = "\u9646\u627F\u6069\u5DF2\u8BA4\u7F6A\u4F0F\u6CD5\uFF0C\u8BF7\u5448\u9012\u594F\u758F\u7ED3\u6848\u3002";
        return result;
      }
      result.authorityDelta = -1;
      result.reply = `${suspect.name}\u626B\u4E86\u4E00\u773C\u300C${ev.name}\u300D\uFF0C\u6447\u5934\u9053\uFF1A\u6B64\u7269\u4E0E\u4E0B\u5B98\u6240\u8A00\u98CE\u9A6C\u725B\u4E0D\u76F8\u53CA\uFF0C\u5927\u4EBA\u83AB\u975E\u62FF\u9519\u4E86\u6848\u5377\uFF1F`;
      result.hint = `\u300C${ev.name}\u300D\u672A\u80FD\u51FB\u4E2D${suspect.name}\u7684\u8981\u5BB3\uFF0C\u53CD\u800C\u635F\u8017\u4E86 1 \u70B9\u9526\u8863\u5A01\u671B\u3002\u8BF7\u4ED4\u7EC6\u7814\u8BFB\u7269\u8BC1\u8BE6\u60C5\u4E0E\u53E3\u4F9B\u5173\u8054\u3002`;
      return result;
    }
    if (actionType === "confront") {
      const testimony = session.testimonies.find((item) => item.id === testimonyId);
      if (!testimony) {
        throw new EngineError("\u8BE5\u53E3\u4F9B\u5C1A\u672A\u53D6\u5F97\uFF0C\u65E0\u6CD5\u5BF9\u8D28", 400);
      }
      result.playerLogText = `\u3010\u53E3\u4F9B\u5BF9\u8D28 \xB7 ${suspect.name}\u3011\u5F15\u300C${testimony.suspectName} \xB7 ${testimony.title}\u300D\u5F53\u5802\u5BF9\u8D28\uFF01`;
      if (suspect.id === "hu_zhenhai" && (testimonyId === "t_lu_1" || testimonyId === "t_shen_2")) {
        if (!flags.hu_stage1) {
          flags.hu_stage1 = true;
          result.defenseDelta = -50;
          result.isBreakthrough = true;
          result.breakthroughTitle = "\u3010\u7834\u7EFD\u51FB\u7834\u3011\u591C\u5DE1\u79BB\u5C97\u4F9B\u8BA4";
          result.unlockEvidenceIds = ["ev_wine_bill"];
          result.unlockTestimonyIds = ["t_hu_2"];
          result.reply = "\u65E2\u5DF2\u5BF9\u4E0A\u65F6\u8FB0\uFF0C\u672B\u5C06\u518D\u4E0D\u6562\u72E1\u8FA9\uFF01\u4EA5\u521D\u672B\u5C06\u786E\u56E0\u5634\u998B\u6E9C\u53BB\u660C\u5E73\u300C\u9189\u4ED9\u5C45\u300D\u8D4A\u9152\uFF0C\u8170\u95F4\u91D1\u4E1D\u6960\u6728\u7B26\u724C\u65E9\u4E0D\u77E5\u88AB\u8C01\u987A\u8D70\u4E86\uFF01\u4EA5\u6B63\u56DE\u9675\u8DEF\u8FC7\u89C2\u661F\u53F0\u4E0B\uFF0C\u8FD8\u4EB2\u773C\u649E\u89C1\u4E2A\u9752\u888D\u9ED1\u5F71\u63D0\u7740\u9ED1\u6F06\u957F\u76D2\u5F80\u897F\u5ECA\u75BE\u884C\uFF01";
          result.hint = "\u53E3\u4F9B\u5BF9\u8D28\u594F\u6548\uFF01\u5DF2\u89E3\u9501\u300C\u660C\u5E73\u9152\u8086\u4EA5\u521D\u8D4A\u8D26\u5355\u300D\u4E0E\u80E1\u632F\u6D77\u53E3\u4F9B\u300C\u4EA5\u521D\u89C2\u661F\u53F0\u89C1\u9ED1\u5F71\u63D0\u6F06\u76D2\u300D\u3002\u7EE7\u7EED\u65BD\u538B\u6216\u51FA\u793A\u8D4A\u8D26\u5355\u5373\u53EF\u5F7B\u5E95\u51FB\u6E83\u4ED6\uFF01";
          return result;
        }
        result.reply = "\u4EA5\u521D\u79BB\u5C97\u4E4B\u4E8B\u672B\u5C06\u65B9\u624D\u5DF2\u5168\u76D8\u6258\u51FA\uFF0C\u5927\u4EBA\u5FEB\u67E5\u90A3\u9752\u888D\u9ED1\u5F71\u5427\uFF01";
        result.hint = "\u6B64\u9636\u6BB5\u5DF2\u7A81\u7834\uFF0C\u8BF7\u51FA\u793A\u300C\u660C\u5E73\u9152\u8086\u4EA5\u521D\u8D4A\u8D26\u5355\u300D\u6216\u76F4\u63A5\u300C\u7EE3\u6625\u5A01\u538B\u300D\u903C\u51FA\u5BC6\u51FD\uFF01";
        return result;
      }
      if (suspect.id === "hu_zhenhai" && testimonyId === "t_shen_3") {
        if (!flags.hu_stage2) {
          flags.hu_stage1 = true;
          flags.hu_stage2 = true;
          result.defenseDelta = -suspect.defense;
          result.isBreakthrough = true;
          result.breakthroughTitle = "\u3010\u9632\u7EBF\u6E83\u6563\u3011\u77F3\u9636\u5BC6\u51FD\u73B0\u4E16";
          result.unlockEvidenceIds = ["ev_secret_letter"];
          result.unlockTestimonyIds = ["t_hu_3"];
          result.reply = "\u8FDE\u6C88\u753B\u5E08\u90FD\u4EB2\u773C\u89C1\u7740\u9646\u627F\u6069\u5728\u897F\u5ECA\u711A\u56FE\u4E86\uFF1F\uFF01\u672B\u5C06\u8FD9\u5C31\u628A\u9774\u7B52\u91CC\u7684\u4E1C\u897F\u638F\u51FA\u6765\u2014\u2014\u4EA5\u6B63\u649E\u89C1\u90A3\u9ED1\u5F71\u65F6\uFF0C\u4ED6\u8896\u4E2D\u6ED1\u843D\u8FD9\u5C01\u70EB\u91D1\u5BC6\u51FD\u5728\u89C2\u661F\u53F0\u77F3\u9636\u4E0A\uFF0C\u4ECA\u5168\u76D8\u5448\u4EA4\u5927\u4EBA\uFF01";
          result.hint = "\u53E3\u4F9B\u4EA4\u53C9\u5370\u8BC1\u5927\u83B7\u5168\u80DC\uFF01\u80E1\u632F\u6D77\u5F7B\u5E95\u6E83\u8D25\uFF0C\u4EA4\u51FA\u300C\u5185\u5E9C\u9A8C\u7389\u5BC6\u51FD\u300D\u4E0E\u5173\u952E\u53E3\u4F9B\uFF01";
          return result;
        }
        result.reply = "\u77F3\u9636\u5BC6\u51FD\u672B\u5C06\u5DF2\u5448\u4EA4\u5927\u4EBA\uFF0C\u7EDD\u65E0\u534A\u53E5\u865A\u8A00\uFF01";
        result.hint = "\u80E1\u632F\u6D77\u5DF2\u5F7B\u5E95\u7A81\u7834\uFF0C\u8BF7\u8F6C\u5411\u4E3B\u72AF\u8D28\u8BC1\u3002";
        return result;
      }
      if (suspect.id === "shen_qingwu" && (testimonyId === "t_lu_1" || testimonyId === "t_lu_2")) {
        if (!flags.shen_stage1) {
          flags.shen_stage1 = true;
          result.defenseDelta = -40;
          result.isBreakthrough = true;
          result.breakthroughTitle = "\u3010\u5FC3\u9632\u677E\u52A8\u3011\u897F\u58C1\u6697\u683C\u65E7\u56FE";
          result.unlockTestimonyIds = ["t_shen_2"];
          result.reply = "\u9646\u627F\u6069\u7ADF\u6562\u5728\u5802\u4E0A\u77E2\u53E3\u5426\u8BA4\u6697\u683C\u4E0E\u6C89\u9999\uFF1F\u5927\u4EBA\u660E\u9274\uFF0C\u4E09\u5E74\u524D\u4FEE\u7F2E\u4EAB\u6BBF\u65F6\uFF0C\u897F\u58C1\u540E\u65B9\u786E\u7559\u6709\u4E00\u9053\u68C0\u4FEE\u6697\u683C\u76F4\u901A\u4F9B\u684C\u5185\u5BA4\uFF0C\u4E0B\u5B98\u66FE\u5C06\u5176\u7ED8\u5165\u5DE5\u90E8\u5E95\u56FE\uFF0C\u524D\u65E5\u5374\u53D1\u73B0\u90A3\u4E00\u9875\u88AB\u4EBA\u62BD\u8D70\u4E86\uFF01";
          result.hint = "\u53E3\u4F9B\u5BF9\u8D28\u594F\u6548\uFF01\u5DF2\u89E3\u9501\u53E3\u4F9B\u300C\u4EAB\u6BBF\u897F\u58C1\u6697\u683C\u66FE\u7ED8\u4E8E\u56FE\u300D\u3002\u518D\u51FA\u793A\u300C\u9F99\u6D8E\u6C89\u9999\u7070\u6837\u672C\u300D\u6216\u7528\u300C\u89C2\u661F\u53F0\u9ED1\u5F71\u300D\u53E3\u4F9B\u5BF9\u8D28\u5373\u53EF\u5F7B\u5E95\u7834\u9632\uFF01";
          return result;
        }
        result.reply = "\u897F\u58C1\u6697\u683C\u4E4B\u4E8B\u4E0B\u5B98\u5DF2\u636E\u5B9E\u7980\u62A5\uFF0C\u82E5\u80FD\u5370\u8BC1\u6628\u591C\u9ED1\u5F71\u884C\u8E2A\uFF0C\u4E0B\u5B98\u5B9A\u4EA4\u51FA\u94C1\u8BC1\uFF01";
        result.hint = "\u8BF7\u7528\u300C\u9F99\u6D8E\u6C89\u9999\u7070\u6837\u672C\u300D\u6216\u80E1\u632F\u6D77\u53E3\u4F9B\u300C\u4EA5\u521D\u89C2\u661F\u53F0\u89C1\u9ED1\u5F71\u63D0\u6F06\u76D2\u300D\u5B8C\u6210\u7A81\u7834\uFF01";
        return result;
      }
      if (suspect.id === "shen_qingwu" && testimonyId === "t_hu_2") {
        if (!flags.shen_stage2 && (suspect.defense <= 65 || flags.shen_stage1)) {
          flags.shen_stage1 = true;
          flags.shen_stage2 = true;
          result.defenseDelta = -suspect.defense;
          result.isBreakthrough = true;
          result.breakthroughTitle = "\u3010\u7834\u7EFD\u51FB\u7834\u3011\u897F\u5ECA\u711A\u56FE\u5B9E\u8BC1";
          result.unlockEvidenceIds = ["ev_blueprint"];
          result.unlockTestimonyIds = ["t_shen_2", "t_shen_3"];
          result.reply = "\u80E1\u5343\u6237\u4EA5\u6B63\u7ADF\u5728\u89C2\u661F\u53F0\u4E0B\u649E\u89C1\u63D0\u6F06\u76D2\u7684\u9752\u888D\u9ED1\u5F71\uFF1F\uFF01\u5982\u6B64\u8BF4\u6765\uFF0C\u4E0B\u5B98\u4FBF\u4E0D\u518D\u60E7\u6015\u9646\u76D1\u526F\u6743\u52BF\u4E86\uFF01\u620C\u672B\u65F6\u5206\uFF0C\u4E0B\u5B98\u5728\u897F\u5ECA\u4EB2\u773C\u89C1\u9646\u627F\u6069\u5728\u89D2\u7089\u65C1\u711A\u70E7\u6697\u683C\u5E95\u56FE\uFF0C\u8896\u6CBE\u6731\u7802\u4E0E\u9F99\u6D8E\u6C89\u9999\uFF0C\u8FD9\u534A\u9875\u62A2\u51FA\u7684\u6B8B\u56FE\u8BF7\u5927\u4EBA\u6536\u4F5C\u94C1\u8BC1\uFF01";
          result.hint = "\u6C88\u9752\u68A7\u5F7B\u5E95\u6D88\u9664\u987E\u8651\uFF01\u89E3\u9501\u5173\u952E\u7269\u8BC1\u300C\u4EAB\u6BBF\u6697\u683C\u56FE\u7EB8\u6B8B\u9875\u300D\u4E0E\u53E3\u4F9B\u300C\u620C\u672B\u897F\u5ECA\u89C1\u9646\u627F\u6069\u711A\u7EB8\u300D\uFF0C\u5FEB\u53BB\u8D28\u8BC1\u9646\u627F\u6069\uFF01";
          return result;
        }
        if (!flags.shen_stage1) {
          flags.shen_stage1 = true;
          result.defenseDelta = -45;
          result.isBreakthrough = true;
          result.breakthroughTitle = "\u3010\u5FC3\u9632\u677E\u52A8\u3011\u897F\u58C1\u6697\u683C\u65E7\u56FE";
          result.unlockTestimonyIds = ["t_shen_2"];
          result.reply = "\uFF08\u795E\u8272\u9AA4\u53D8\uFF09\u80E1\u5343\u6237\u6628\u591C\u679C\u771F\u649E\u89C1\u4E86\u63D0\u6F06\u76D2\u7684\u9752\u888D\u9ED1\u5F71\u2026\u2026\u5927\u4EBA\uFF0C\u4E0B\u5B98\u4E0D\u6562\u518D\u7792\uFF1A\u4E09\u5E74\u524D\u4FEE\u7F2E\u4EAB\u6BBF\u65F6\uFF0C\u897F\u58C1\u786E\u7559\u6709\u4E00\u9053\u68C0\u4FEE\u6697\u683C\uFF0C\u5E95\u56FE\u524D\u65E5\u88AB\u4EBA\u62BD\u8D70\u4E86\uFF01";
          result.hint = "\u6C88\u9752\u68A7\u5FC3\u9632\u5DF2\u5927\u5E45\u52A8\u6447\uFF01\u518D\u6B21\u7528\u6B64\u53E3\u4F9B\u5BF9\u8D28\u6216\u51FA\u793A\u300C\u9F99\u6D8E\u6C89\u9999\u7070\u6837\u672C\u300D\u5373\u53EF\u4EE4\u5176\u4EA4\u51FA\u6697\u683C\u6B8B\u56FE\uFF01";
          return result;
        }
        if (flags.shen_stage2) {
          result.reply = "\u80E1\u5343\u6237\u6240\u89C1\u4E0E\u4E0B\u5B98\u5728\u897F\u5ECA\u76EE\u51FB\u524D\u540E\u5370\u8BC1\uFF0C\u9646\u76D1\u526F\u5DF2\u65E0\u8DEF\u53EF\u9003\uFF01";
          result.hint = "\u6C88\u9752\u68A7\u5DF2\u5168\u90E8\u4EA4\u4EE3\uFF0C\u8BF7\u8F6C\u5411\u9646\u627F\u6069\u8D28\u8BC1\u3002";
          return result;
        }
      }
      if (suspect.id === "lu_chengen" && (testimonyId === "t_hu_2" || testimonyId === "t_shen_2")) {
        if (!flags.lu_stage1) {
          flags.lu_stage1 = true;
          result.defenseDelta = -30;
          result.isBreakthrough = true;
          result.breakthroughTitle = "\u3010\u7834\u7EFD\u51FB\u7834\u3011\u884C\u8E2A\u4E0E\u6697\u683C\u9732\u9985";
          result.unlockTestimonyIds = ["t_lu_2"];
          result.reply = "\uFF08\u773C\u795E\u9AA4\u51B7\uFF0C\u5F3A\u4F5C\u9547\u5B9A\uFF09\u80E1\u8A00\u4E71\u8BED\uFF01\u591C\u8272\u660F\u6697\uFF0C\u5355\u51ED\u4E00\u62B9\u9ED1\u5F71\u6216\u65E7\u5E74\u4FEE\u7F2E\u6697\u683C\u4FBF\u6B32\u6784\u9677\u671D\u5EF7\u547D\u5B98\uFF1F\u7EB5\u7136\u9F99\u6D8E\u6C89\u9999\u4E3A\u89C2\u661F\u53F0\u72EC\u7528\uFF0C\u79CB\u98CE\u5439\u62C2\u5E26\u5165\u4EAB\u6BBF\u4EA6\u4E0D\u8DB3\u4E3A\u5947\uFF01";
          result.hint = "\u53E3\u4F9B\u5BF9\u8D28\u91CD\u632B\u9646\u627F\u6069\uFF01\u89E3\u9501\u53E3\u4F9B\u300C\u8FA9\u79F0\u6C89\u9999\u4EC5\u9650\u89C2\u661F\u53F0\u300D\uFF0C\u7EE7\u7EED\u7528\u300C\u4EAB\u6BBF\u6697\u683C\u56FE\u7EB8\u6B8B\u9875\u300D\u6216\u300C\u620C\u672B\u897F\u5ECA\u89C1\u9646\u627F\u6069\u711A\u7EB8\u300D\u91CD\u521B\u4ED6\uFF01";
          return result;
        }
        result.reply = "\u90A3\u4E9B\u6355\u98CE\u6349\u5F71\u7684\u65C1\u8BC1\u65B9\u624D\u5DF2\u8FA9\u9A73\u8FC7\uFF0C\u5927\u4EBA\u82E5\u65E0\u786E\u51FF\u5B9E\u8BC1\uFF0C\u4F11\u60F3\u6C61\u8511\u4E0B\u5B98\uFF01";
        result.hint = "\u7B2C\u4E00\u9053\u9632\u7EBF\u5DF2\u7834\uFF0C\u8BF7\u7528\u300C\u4EAB\u6BBF\u6697\u683C\u56FE\u7EB8\u6B8B\u9875\u300D\u300C\u5185\u5E9C\u9A8C\u7389\u5BC6\u51FD\u300D\u6216\u66F4\u6838\u5FC3\u7684\u76EE\u51FB\u53E3\u4F9B\u7EE7\u7EED\u65BD\u538B\uFF01";
        return result;
      }
      if (suspect.id === "lu_chengen" && testimonyId === "t_shen_3") {
        if (!flags.lu_stage2) {
          flags.lu_stage2 = true;
          result.defenseDelta = -35;
          result.isBreakthrough = true;
          result.breakthroughTitle = "\u3010\u91CD\u521B\u9632\u7EBF\u3011\u6697\u683C\u4E0E\u66F4\u6F0F\u4E4B\u8BE1";
          result.unlockTestimonyIds = ["t_lu_3"];
          result.reply = "\uFF08\u5F3A\u6491\u9547\u5B9A\uFF0C\u989D\u5934\u9752\u7B4B\u66B4\u8D77\uFF09\u4E00\u6D3E\u80E1\u8A00\uFF01\u6C88\u9752\u68A7\u7ADF\u6562\u8840\u53E3\u55B7\u4EBA\uFF0C\u6C61\u8511\u4E0B\u5B98\u5728\u897F\u5ECA\u711A\u70E7\u6697\u683C\u56FE\u7EB8\uFF01\u4EA5\u521D\u4E4B\u65F6\u4E0B\u5B98\u6B63\u5728\u89C2\u661F\u53F0\u2026\u2026\u94DC\u58F6\u66F4\u6F0F\u53D7\u5BD2\u5076\u5FEB\u4E00\u4E24\u523B\u672C\u662F\u5E38\u60C5\uFF0C\u7EDD\u975E\u4E0B\u5B98\u6709\u610F\u4F5C\u4F2A\uFF01";
          result.hint = "\u9646\u627F\u6069\u5DF2\u88AB\u91CD\u521B\u5E76\u9732\u51FA\u300C\u66F4\u6F0F\u4F5C\u4F2A\u300D\u7834\u7EFD\uFF01\u8BF7\u51FA\u793A\u300C\u5185\u5E9C\u9A8C\u7389\u5BC6\u51FD\u300D\u6216\u7528\u80E1\u632F\u6D77\u53E3\u4F9B\u300C\u5BC6\u51FD\u62FE\u4E8E\u89C2\u661F\u53F0\u77F3\u9636\u300D\u5B8C\u6210\u7EDD\u6740\uFF01";
          return result;
        }
        result.reply = "\u6C88\u9752\u68A7\u7684\u4E00\u9762\u4E4B\u8BCD\u65B9\u624D\u5DF2\u8FA9\u9A73\u8FC7\uFF0C\u5927\u4EBA\u82E5\u65E0\u66F4\u786C\u7684\u94C1\u8BC1\uFF0C\u4E0B\u5B98\u7EDD\u4E0D\u8BA4\u7F6A\uFF01";
        result.hint = "\u8BF7\u4F7F\u7528\u300C\u5185\u5E9C\u9A8C\u7389\u5BC6\u51FD\u300D\u6216\u300C\u5BC6\u51FD\u62FE\u4E8E\u89C2\u661F\u53F0\u77F3\u9636\u300D\u5BF9\u8D28\u4EE5\u5F7B\u5E95\u51FB\u6E83\u9646\u627F\u6069\uFF01";
        return result;
      }
      if (suspect.id === "lu_chengen" && testimonyId === "t_hu_3") {
        if (!flags.lu_stage3) {
          flags.lu_stage3 = true;
          result.defenseDelta = -suspect.defense;
          result.isBreakthrough = true;
          result.breakthroughTitle = "\u3010\u94C1\u8BC1\u5982\u5C71\u3011\u753B\u62BC\u8BA4\u7F6A";
          result.unlockTestimonyIds = ["t_lu_4"];
          result.reply = "\uFF08\u8138\u8272\u60E8\u767D\uFF0C\u957F\u53F9\u8DEA\u5730\uFF09\u89C2\u661F\u53F0\u77F3\u9636\u2026\u2026\u7ADF\u88AB\u80E1\u632F\u6D77\u6361\u53BB\u4E86\u90A3\u5C01\u5185\u5E9C\u9A8C\u7389\u5BC6\u51FD\uFF01\u4E8B\u5230\u5982\u4ECA\uFF0C\u8FA9\u65E0\u53EF\u8FA9\uFF01\u4E09\u5E74\u524D\u7F6A\u81E3\u56E0\u503A\u6240\u8FEB\u4EE5\u5CAB\u7389\u5077\u6362\u82CD\u74A7\uFF0C\u95FB\u660E\u65E5\u590D\u9A8C\u6050\u6284\u5BB6\u706D\u65CF\uFF0C\u9042\u5AC1\u7978\u80E1\u632F\u6D77\u3001\u711A\u56FE\u8C03\u6F0F\u3001\u6F5C\u5165\u897F\u58C1\u6697\u683C\u76D7\u8D70\u5047\u572D\u2026\u2026\u7F6A\u81E3\u8BA4\u7F6A\u753B\u62BC\uFF01";
          result.hint = "\u9646\u627F\u6069\u9632\u7EBF\u5F52\u96F6\uFF0C\u89E3\u9501\u300C\u9646\u627F\u6069\u753B\u62BC\u8BA4\u7F6A\u72B6\u300D\uFF01\u771F\u76F8\u5DF2\u7136\u5927\u767D\uFF0C\u8BF7\u524D\u5F80\u300C\u5448\u9012\u594F\u758F\u300D\u5B9A\u6848\uFF01";
          return result;
        }
        result.reply = "\u7F6A\u81E3\u5DF2\u7136\u8BA4\u7F6A\u4F0F\u6CD5\uFF0C\u7518\u53D7\u56FD\u6CD5\u60E9\u5904\u3002";
        result.hint = "\u771F\u51F6\u5DF2\u4F0F\u6CD5\uFF0C\u8BF7\u5448\u9012\u594F\u758F\u7ED3\u6848\u3002";
        return result;
      }
      result.authorityDelta = -1;
      result.reply = `${suspect.name}\u51B7\u54FC\u4E00\u58F0\uFF1A\u62FF\u300C${testimony.title}\u300D\u6765\u8D28\u95EE\u4E0B\u5B98\uFF0C\u672A\u514D\u7275\u5F3A\u9644\u4F1A\uFF0C\u5C82\u80FD\u4EE4\u4EBA\u4FE1\u670D\uFF1F`;
      result.hint = `\u6B64\u53E3\u4F9B\u672A\u80FD\u51FB\u4E2D${suspect.name}\u7684\u77DB\u76FE\u70B9\uFF0C\u635F\u8017 1 \u70B9\u9526\u8863\u5A01\u671B\u3002\u8BF7\u6BD4\u5BF9\u5404\u4EBA\u65F6\u95F4\u7EBF\u4E0E\u5173\u952E\u7269\u8BC1\u540E\u518D\u884C\u5BF9\u8D28\u3002`;
      return result;
    }
    throw new EngineError(`\u4E0D\u652F\u6301\u7684\u5BA1\u8BAF\u624B\u6BB5\uFF1A${actionType}`, 400);
  }
  async function handleAction(sessionId, payload = {}) {
    const session = getRawSession(sessionId);
    if (session.status === "concluded") {
      throw new EngineError("\u672C\u6848\u5DF2\u5448\u9012\u594F\u758F\u7ED3\u6848\uFF0C\u8BF7\u91CD\u5F00\u65B0\u6848", 400);
    }
    const { suspectId, actionType, message, evidenceId, testimonyId, aiConfig } = payload;
    const validActions = ["ask", "courtesy", "present", "confront", "pressure"];
    if (!validActions.includes(actionType)) {
      throw new EngineError(`\u65E0\u6548\u7684\u5BA1\u8BAF\u52A8\u4F5C\uFF1A${actionType}`, 400);
    }
    const suspect = session.suspects.find((s) => s.id === suspectId);
    if (!suspect) {
      throw new EngineError("\u6307\u5B9A\u7684\u5ACC\u7591\u4EBA\u4E0D\u5728\u63D0\u5BA1\u540D\u518C\u4E4B\u4E2D", 400);
    }
    if (actionType !== "ask" && session.timeLeft <= 0) {
      throw new EngineError("\u66F4\u6F0F\u5DF2\u5C3D\uFF0C\u5929\u660E\u536F\u6B63\u5728\u5373\uFF0C\u8BF7\u5373\u523B\u5448\u9012\u594F\u758F\u7ED3\u6848", 400);
    }
    const outcome = evaluateLocalAction(session, suspect, {
      actionType,
      message,
      evidenceId,
      testimonyId
    });
    if (actionType !== "ask") {
      session._turn += 1;
    }
    session.timeLeft = Math.max(0, Math.min(session.maxTime, session.timeLeft + outcome.timeDelta));
    session.authority = Math.max(
      0,
      Math.min(session.maxAuthority, session.authority + outcome.authorityDelta)
    );
    suspect.defense = Math.max(0, Math.min(suspect.maxDefense, suspect.defense + outcome.defenseDelta));
    suspect.emotion = computeEmotion(suspect.defense);
    const unlockedEvidences = [];
    for (const evId of outcome.unlockEvidenceIds) {
      const unlocked = unlockEvidence(session, evId);
      if (unlocked) unlockedEvidences.push(unlocked);
    }
    const unlockedTestimonies = [];
    for (const tId of outcome.unlockTestimonyIds) {
      const unlocked = unlockTestimony(session, tId);
      if (unlocked) unlockedTestimonies.push(unlocked);
    }
    updateSuggestedQuestions(suspect, session._flags);
    if (session.caseId && session.caseId !== "dingling") {
      suspect.suggestedQuestions = (suspect.suggestedQuestions || []).map(
        (q) => localizeText(session.caseId, q)
      );
      outcome.reply = localizeText(session.caseId, outcome.reply);
      outcome.hint = localizeText(session.caseId, outcome.hint);
      outcome.breakthroughTitle = localizeText(session.caseId, outcome.breakthroughTitle);
      outcome.playerLogText = localizeText(session.caseId, outcome.playerLogText);
    }
    let finalReply = outcome.reply;
    let usedLlm = false;
    if (aiConfig?.enabled && aiConfig?.apiKey) {
      const llmReply = await generateLlmReply({
        aiConfig,
        suspect,
        actionType,
        playerText: outcome.playerLogText,
        localOutcome: {
          ...outcome,
          nextEmotion: suspect.emotion
        }
      });
      if (llmReply) {
        finalReply = llmReply;
        usedLlm = true;
      }
    }
    appendLog(session, {
      type: "player",
      suspectId: suspect.id,
      speaker: "\u5317\u9547\u629A\u53F8\u7ECF\u5386",
      text: outcome.playerLogText,
      emotion: "calm"
    });
    appendLog(session, {
      type: outcome.isBreakthrough ? "breakthrough" : "suspect",
      suspectId: suspect.id,
      speaker: suspect.name,
      text: outcome.isBreakthrough ? `${outcome.breakthroughTitle} ${finalReply}` : finalReply,
      emotion: suspect.emotion
    });
    const feedback = {
      suspectId: suspect.id,
      speaker: suspect.name,
      emotion: suspect.emotion,
      reply: finalReply,
      defenseDelta: outcome.defenseDelta,
      authorityDelta: outcome.authorityDelta,
      timeDelta: outcome.timeDelta,
      isBreakthrough: outcome.isBreakthrough,
      breakthroughTitle: outcome.breakthroughTitle,
      unlockedEvidences,
      unlockedTestimonies,
      hint: outcome.hint,
      usedLlm
    };
    return {
      ok: true,
      session: serializeSession(session),
      feedback
    };
  }
  function evaluateVerdict(sessionId, payload = {}) {
    const session = getRawSession(sessionId);
    if (session.status === "concluded" && session.verdict) {
      return {
        ok: true,
        session: serializeSession(session),
        result: deepClone(session.verdict)
      };
    }
    const { culpritId, methodKey, motiveKey } = payload;
    if (!VERDICT_LABELS.culprit[culpritId]) {
      throw new EngineError("\u8BF7\u9009\u62E9\u6709\u6548\u7684\u5B9A\u6848\u771F\u51F6", 400);
    }
    if (!VERDICT_LABELS.method[methodKey]) {
      throw new EngineError("\u8BF7\u9009\u62E9\u6709\u6548\u7684\u4F5C\u6848\u624B\u6CD5", 400);
    }
    if (!VERDICT_LABELS.motive[motiveKey]) {
      throw new EngineError("\u8BF7\u9009\u62E9\u6709\u6548\u7684\u4F5C\u6848\u52A8\u673A", 400);
    }
    const culpritCorrect = culpritId === CASE_META.truth.culpritId;
    const methodCorrect = methodKey === CASE_META.truth.methodKey;
    const motiveCorrect = motiveKey === CASE_META.truth.motiveKey;
    const lu = session.suspects.find((s) => s.id === "lu_chengen");
    const luBroken = Boolean(lu && lu.defense === 0);
    const unlockedEvCount = session.evidences.filter((e) => e.unlocked).length;
    const unlockedKeyTestimonies = session.testimonies.filter((t) => t.isKey).length;
    let endingId;
    let endingTitle;
    let rank;
    let score;
    let summary;
    let memorialText;
    const culpritName = VERDICT_LABELS.culprit[culpritId];
    const methodDesc = VERDICT_LABELS.method[methodKey];
    const motiveDesc = VERDICT_LABELS.motive[motiveKey];
    if (culpritCorrect && methodCorrect && motiveCorrect && luBroken) {
      endingId = "perfect";
      endingTitle = "\u771F\u76F8\u5927\u767D \xB7 \u5723\u7737\u6B63\u9686";
      rank = "\u7532\u4E0A";
      score = Math.min(
        100,
        86 + Math.min(6, session.timeLeft) + Math.min(5, session.authority) + (unlockedEvCount === 6 ? 3 : 0)
      );
      summary = `\u4E00\u591C\u5BA1\u660E\u5B9A\u9675\u7389\u572D\u5927\u6848\uFF01\u6210\u529F\u67E5\u83B7\u5168\u90E8 ${unlockedEvCount}/6 \u4EF6\u7269\u8BC1\u4E0E ${unlockedKeyTestimonies} \u4EFD\u5173\u952E\u53E3\u4F9B\uFF0C\u4EE4\u771F\u51F6\u9646\u627F\u6069\u753B\u62BC\u8BA4\u7F6A\uFF0C\u79CB\u796D\u5927\u5178\u5F97\u4EE5\u5982\u671F\u4E3E\u884C\uFF0C\u5723\u4E0A\u5927\u60A6\uFF0C\u94A6\u8D50\u87D2\u670D\u98DE\u9C7C\u3002`;
      memorialText = [
        "\u81E3\u9526\u8863\u536B\u5317\u9547\u629A\u53F8\u7ECF\u5386\u8C28\u594F\uFF1A\u4E3A\u5BA1\u660E\u5B9A\u9675\u82CD\u74A7\u7389\u572D\u5931\u7A83\u5DE8\u6848\u3001\u62FF\u83B7\u771F\u51F6\u5E76\u8FFD\u56DE\u793C\u5668\u4E8B\u3002",
        `\u81E3\u5949\u5723\u8C15\u8FDE\u591C\u63D0\u5BA1\u6D89\u6848\u5B98\u540F\uFF0C\u67E5\u5F97\u771F\u51F6\u5B9E\u7CFB${culpritName}\u3002\u5176\u4EBA${motiveDesc}\uFF1B\u6628\u591C\u590D${methodDesc}\u3002`,
        "\u81E3\u7B49\u62BD\u4E1D\u5265\u8327\uFF0C\u8D77\u83B7\u9F99\u6D8E\u6C89\u9999\u7070\u3001\u897F\u58C1\u6697\u683C\u6B8B\u56FE\u53CA\u5185\u5E9C\u9A8C\u7389\u5BC6\u51FD\u7B49\u94C1\u8BC1\uFF0C\u9646\u627F\u6069\u4FEF\u9996\u753B\u62BC\uFF0C\u4F9B\u8BA4\u4E0D\u8BB3\uFF0C\u5B88\u9675\u5343\u6237\u80E1\u632F\u6D77\u4E0E\u5DE5\u90E8\u753B\u5E08\u6C88\u9752\u68A7\u4EA6\u5DF2\u6D17\u96EA\u51A4\u5C48\u3002",
        "\u8C28\u5177\u758F\u4E0A\u95FB\uFF0C\u4F0F\u4E5E\u5723\u88C1\u3002\u4E07\u5386\u5341\u56DB\u5E74\u79CB\u796D\u536F\u6B63\u8C28\u5448\u3002"
      ].join("\n");
    } else if (session.timeLeft <= 0 && (!luBroken || !methodCorrect || !motiveCorrect)) {
      endingId = "timeout";
      endingTitle = "\u66F4\u6F0F\u5DF2\u5C3D \xB7 \u4ED3\u4FC3\u7ED3\u6848";
      rank = culpritCorrect ? "\u4E19\u4E0A" : "\u4E01\u4E2D";
      score = Math.min(
        69,
        30 + (culpritCorrect ? 20 : 0) + (methodCorrect ? 8 : 0) + (motiveCorrect ? 8 : 0) + unlockedEvCount
      );
      summary = "\u5929\u660E\u536F\u6B63\u9F13\u54CD\uFF0C\u66F4\u6F0F\u5DF2\u5C3D\u800C\u5BA1\u8BAF\u672A\u7ADF\u3002\u5317\u9547\u629A\u53F8\u53EA\u5F97\u4ED3\u4FC3\u5448\u9012\u594F\u758F\uFF0C\u867D\u52C9\u5F3A\u6307\u9648\u6848\u60C5\uFF0C\u7136\u8BC1\u636E\u94FE\u5C1A\u6709\u7F3A\u73AF\uFF0C\u672A\u80FD\u4EE4\u771F\u51F6\u5F53\u5802\u753B\u62BC\uFF0C\u53F8\u793C\u76D1\u4E0E\u90FD\u5BDF\u9662\u9887\u6709\u5FAE\u8BCD\u3002";
      memorialText = [
        "\u81E3\u9526\u8863\u536B\u5317\u9547\u629A\u53F8\u7ECF\u5386\u8C28\u594F\uFF1A\u4E3A\u5B9A\u9675\u7389\u572D\u6848\u9650\u671F\u5DF2\u81F3\u3001\u5148\u5448\u521D\u52D8\u60C5\u7531\u4E8B\u3002",
        `\u56E0\u5929\u660E\u79CB\u796D\u8FEB\u5728\u7709\u776B\uFF0C\u81E3\u8FDE\u591C\u52D8\u95EE\uFF0C\u62DF\u5B9A${culpritName}\u4E3A\u9996\u6076\uFF0C\u7591\u5176${motiveDesc}\uFF0C\u5E76\u4EE5${methodDesc}\u884C\u7A83\u3002`,
        "\u60DF\u65F6\u8FB0\u7D27\u8FEB\uFF0C\u5C1A\u7F3A\u771F\u51F6\u5F53\u5802\u753B\u62BC\u4E0E\u90E8\u5206\u65C1\u8BC1\uFF0C\u5BB9\u81E3\u5019\u65E8\u7EED\u67E5\u8865\u5448\u3002\u4F0F\u4E5E\u5723\u9274\u3002"
      ].join("\n");
    } else if (!culpritCorrect) {
      endingId = "wrong_culprit";
      endingTitle = "\u51A4\u72F1\u9519\u5224 \xB7 \u9F99\u989C\u9707\u6012";
      rank = "\u4E01\u4E0B";
      score = Math.max(15, Math.min(48, 20 + unlockedEvCount * 3 + session.authority * 2));
      summary = `\u594F\u758F\u8BEF\u5C06\u65E0\u8F9C\u4E4B${culpritName}\u5B9A\u4E3A\u9996\u6076\uFF01\u4E09\u65E5\u540E\u5185\u5E9C\u67E5\u5B9E\u771F\u51F6\u4E43\u94A6\u5929\u76D1\u76D1\u526F\u9646\u627F\u6069\uFF0C\u9646\u6C0F\u5DF2\u754F\u7F6A\u6F5C\u9003\uFF0C\u5723\u4E0A\u9707\u6012\uFF0C\u964D\u65E8\u5207\u8D23\u5317\u9547\u629A\u53F8\u5931\u5BDF\u8BEF\u56FD\u3002`;
      memorialText = [
        "\u81E3\u9526\u8863\u536B\u5317\u9547\u629A\u53F8\u7ECF\u5386\u8C28\u594F\uFF1A\u4E3A\u5B9A\u9675\u7389\u572D\u5931\u7A83\u6848\u62DF\u7F6A\u8BF7\u65E8\u4E8B\u3002",
        `\u81E3\u8FDE\u591C\u8BAF\u95EE\uFF0C\u65AD\u5B9A${culpritName}\u7CFB\u76D7\u572D\u5143\u51F6\uFF0C\u6307\u5176${motiveDesc}\uFF0C\u4E14${methodDesc}\u3002`,
        "\u3010\u5FA1\u6279\u6731\u7EA2\u3011\u6240\u594F\u758F\u6F0F\u767E\u51FA\uFF0C\u7ADF\u4EE5\u65E0\u8F9C\u5B98\u540F\u5145\u6570\uFF0C\u81F4\u4F7F\u771F\u51F6\u6F0F\u7F51\uFF01\u7740\u5317\u9547\u629A\u53F8\u7F5A\u4FF8\u964D\u7EA7\uFF0C\u5373\u523B\u91CD\u5BA1\uFF01"
      ].join("\n");
    } else {
      endingId = "good";
      endingTitle = "\u5143\u51F6\u4F0F\u6CD5 \xB7 \u5C1A\u7559\u4F59\u7591";
      rank = luBroken ? "\u7532\u4E0B" : "\u4E59\u4E0A";
      score = Math.min(
        89,
        62 + (methodCorrect ? 10 : 0) + (motiveCorrect ? 10 : 0) + (luBroken ? 5 : 0) + Math.min(2, session.authority)
      );
      summary = `\u6210\u529F\u9501\u5B9A\u771F\u51F6\u9646\u627F\u6069\uFF0C\u907F\u514D\u51A4\u72F1\u9519\u5224\uFF01\u4F46${!luBroken ? "\u5C1A\u672A\u5728\u5802\u4E0A\u5F7B\u5E95\u51FB\u6E83\u9646\u627F\u6069\u4F7F\u5176\u753B\u62BC\u8BA4\u7F6A\uFF0C" : ""}${!methodCorrect || !motiveCorrect ? "\u594F\u758F\u4E2D\u5BF9\u4F5C\u6848\u624B\u6CD5\u6216\u52A8\u673A\u7684\u63A8\u65AD\u4ECD\u6709\u504F\u5DEE\uFF0C" : ""}\u867D\u83B7\u5609\u8BB8\uFF0C\u5C1A\u8DDD\u300C\u7532\u4E0A\u300D\u5B8C\u7F8E\u65AD\u6848\u4E00\u6B65\u4E4B\u9065\u3002`;
      memorialText = [
        "\u81E3\u9526\u8863\u536B\u5317\u9547\u629A\u53F8\u7ECF\u5386\u8C28\u594F\uFF1A\u4E3A\u5B9A\u9675\u7389\u572D\u5931\u7A83\u6848\u7F09\u62FF\u5143\u51F6\u4E8B\u3002",
        `\u81E3\u8BE6\u52D8\u73B0\u573A\u7269\u8BC1\u5E76\u8FDE\u591C\u63D0\u5BA1\uFF0C\u67E5\u660E${culpritName}\u5B9E\u4E3A\u4E3B\u8C0B\uFF0C\u594F\u79F0\u5176${motiveDesc}\uFF0C\u5E76${methodDesc}\u3002`,
        "\u867D\u5143\u51F6\u5DF2\u5165\u8BCF\u72F1\u5019\u5BA1\uFF0C\u7136\u5802\u4E0A\u4F9B\u8BCD\u4E0E\u90E8\u5206\u7EC6\u8282\u5C1A\u5F85\u4E09\u6CD5\u53F8\u4F1A\u5BA1\u8986\u6838\u3002\u8C28\u6B64\u594F\u95FB\uFF0C\u4F0F\u4E5E\u5723\u88C1\u3002"
      ].join("\n");
    }
    const profile = getCaseProfile(session.caseId);
    const verdictResult = {
      endingId,
      endingTitle,
      rank,
      score,
      memorialText: localizeText(session.caseId, memorialText),
      summary: localizeText(session.caseId, summary),
      truthReveal: profile?.truthReveal || TRUTH_REVEAL
    };
    session.status = "concluded";
    session.verdict = verdictResult;
    appendLog(session, {
      type: "system",
      suspectId: null,
      speaker: "\u9547\u629A\u53F8\u6848\u724D",
      text: `\u3010\u5448\u9012\u594F\u758F \xB7 ${endingTitle}\uFF08${rank} / ${score}\u5206\uFF09\u3011${summary}`,
      emotion: "calm"
    });
    return {
      ok: true,
      session: serializeSession(session),
      result: deepClone(verdictResult)
    };
  }

  // D:/SmallLightning-Portfolio/preview/jinyi-src/audio.js
  var PENTA = {
    D3: 146.83,
    E3: 164.81,
    Fs3: 185,
    A3: 220,
    B3: 246.94,
    D4: 293.66,
    E4: 329.63,
    Fs4: 369.99,
    A4: 440,
    B4: 493.88,
    D5: 587.33,
    E5: 659.25,
    Fs5: 739.99,
    A5: 880
  };
  var MELODIES = {
    // 主界面：堂皇大气的宫廷雅乐（高位古筝+玉磬泛音+宏亮五声上行）
    menu: [
      PENTA.D5,
      null,
      PENTA.B4,
      PENTA.A4,
      PENTA.D5,
      null,
      PENTA.E5,
      null,
      PENTA.Fs5,
      null,
      PENTA.E5,
      PENTA.D5,
      PENTA.B4,
      null,
      PENTA.A4,
      null,
      PENTA.A4,
      PENTA.B4,
      PENTA.D5,
      null,
      PENTA.E5,
      PENTA.D5,
      PENTA.B4,
      PENTA.A4,
      PENTA.Fs4,
      null,
      PENTA.A4,
      PENTA.B4,
      PENTA.D5,
      null,
      null,
      null
    ],
    // 第一幕提灯夜勘：幽暗低沉的深夜古琴+洞箫悬疑氛围
    explore: [
      PENTA.A3,
      null,
      null,
      PENTA.B3,
      PENTA.D4,
      null,
      PENTA.B3,
      null,
      PENTA.A3,
      null,
      PENTA.E3,
      null,
      PENTA.Fs3,
      null,
      null,
      null,
      PENTA.E4,
      null,
      PENTA.D4,
      null,
      PENTA.B3,
      null,
      PENTA.A3,
      null,
      PENTA.B3,
      null,
      PENTA.A3,
      PENTA.Fs3,
      PENTA.E3,
      null,
      null,
      null
    ],
    trial: [
      PENTA.D4,
      PENTA.E4,
      PENTA.Fs4,
      null,
      PENTA.A4,
      null,
      PENTA.B4,
      PENTA.A4,
      PENTA.Fs4,
      null,
      PENTA.E4,
      PENTA.D4,
      PENTA.B3,
      null,
      PENTA.D4,
      null,
      PENTA.A4,
      null,
      PENTA.B4,
      PENTA.D5,
      PENTA.B4,
      PENTA.A4,
      PENTA.Fs4,
      null,
      PENTA.E4,
      PENTA.Fs4,
      PENTA.A4,
      null,
      PENTA.D4,
      null,
      null,
      null
    ],
    climax: [
      PENTA.A4,
      null,
      PENTA.B4,
      PENTA.A4,
      PENTA.Fs4,
      PENTA.E4,
      PENTA.D4,
      null,
      PENTA.Fs4,
      PENTA.A4,
      PENTA.B4,
      PENTA.D5,
      PENTA.B4,
      PENTA.A4,
      PENTA.Fs4,
      null,
      PENTA.D5,
      PENTA.B4,
      PENTA.A4,
      PENTA.Fs4,
      PENTA.E4,
      PENTA.Fs4,
      PENTA.A4,
      null,
      PENTA.E4,
      PENTA.D4,
      PENTA.B3,
      PENTA.D4,
      PENTA.A3,
      null,
      PENTA.D4,
      null
    ],
    chase: [
      PENTA.D5,
      PENTA.A4,
      PENTA.B4,
      PENTA.D5,
      PENTA.E5,
      PENTA.D5,
      PENTA.B4,
      PENTA.A4,
      PENTA.Fs4,
      PENTA.A4,
      PENTA.B4,
      PENTA.A4,
      PENTA.Fs4,
      PENTA.E4,
      PENTA.D4,
      PENTA.E4,
      PENTA.A4,
      PENTA.B4,
      PENTA.D5,
      PENTA.E5,
      PENTA.Fs5,
      PENTA.E5,
      PENTA.D5,
      PENTA.B4,
      PENTA.A4,
      PENTA.Fs4,
      PENTA.E4,
      PENTA.Fs4,
      PENTA.A4,
      PENTA.B4,
      PENTA.D5,
      null
    ]
  };
  function createWarmPluckBuffer(ctx, freq, duration = 2.6, softness = 0.28, damping = 0.9965) {
    const sr = ctx.sampleRate;
    const len = Math.floor(sr * duration);
    const buffer = ctx.createBuffer(1, len, sr);
    const out = buffer.getChannelData(0);
    const period = Math.max(4, Math.round(sr / freq));
    const ring = new Float32Array(period);
    let smooth = 0;
    for (let i = 0; i < period; i += 1) {
      const raw = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / period);
      smooth = smooth * (1 - softness) + raw * softness;
      ring[i] = smooth;
    }
    let idx = 0;
    let lp = 0;
    for (let i = 0; i < len; i += 1) {
      const nextIdx = (idx + 1) % period;
      const avg = 0.5 * (ring[idx] + ring[nextIdx]) * damping;
      ring[idx] = avg;
      lp = lp * 0.3 + avg * 0.7;
      out[i] = lp * 1.45;
      idx = nextIdx;
    }
    return buffer;
  }
  var UnifiedMingAudioEngine = class {
    constructor() {
      this.enabled = true;
      this.ctx = null;
      this.master = null;
      this.musicGain = null;
      this.sfxGain = null;
      this.reverb = null;
      this.pluckCache = /* @__PURE__ */ new Map();
      this.mode = "explore";
      this.started = false;
      this.step = 0;
      this.timer = null;
      this.lastHoverAt = 0;
    }
    ensureCtx() {
      if (!this.enabled) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
        const compressor = this.ctx.createDynamicsCompressor();
        compressor.threshold.value = -14;
        compressor.knee.value = 18;
        compressor.ratio.value = 4;
        compressor.attack.value = 5e-3;
        compressor.release.value = 0.16;
        compressor.connect(this.ctx.destination);
        this.master = this.ctx.createGain();
        this.master.gain.value = 1.65;
        this.master.connect(compressor);
        this.reverb = this._createHallReverb(this.ctx, 2, 2.6);
        const reverbWet = this.ctx.createGain();
        reverbWet.gain.value = 0.36;
        this.reverb.connect(reverbWet).connect(this.master);
        this.musicTone = this.ctx.createBiquadFilter();
        this.musicTone.type = "lowpass";
        this.musicTone.frequency.value = 1580;
        this.musicGain = this.ctx.createGain();
        this.musicGain.gain.value = 0.56;
        this.musicGain.connect(this.musicTone);
        this.musicTone.connect(this.master);
        this.musicTone.connect(this.reverb);
        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = 1.05;
        this.sfxGain.connect(this.master);
        this.sfxGain.connect(this.reverb);
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {
        });
      }
      return this.ctx;
    }
    _createHallReverb(ctx, seconds = 2, decay = 2.6) {
      const rate = ctx.sampleRate;
      const len = Math.floor(rate * seconds);
      const impulse = ctx.createBuffer(2, len, rate);
      for (let ch = 0; ch < 2; ch += 1) {
        const data = impulse.getChannelData(ch);
        for (let i = 0; i < len; i += 1) {
          data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
        }
      }
      const conv = ctx.createConvolver();
      conv.buffer = impulse;
      return conv;
    }
    _getPluck(freq, type2 = "guzheng") {
      const key = `${type2}_${Math.round(freq * 10)}`;
      if (!this.pluckCache.has(key)) {
        const cfg = type2 === "guqin" ? { dur: 3, soft: 0.22, damp: 0.9972 } : { dur: 2.3, soft: 0.38, damp: 0.9962 };
        this.pluckCache.set(key, createWarmPluckBuffer(this.ctx, freq, cfg.dur, cfg.soft, cfg.damp));
      }
      return this.pluckCache.get(key);
    }
    playString(freq, type2 = "guzheng", vol = 0.34, delay = 0, target = "music") {
      const ctx = this.ensureCtx();
      if (!ctx) return;
      const t = ctx.currentTime + delay;
      const src = ctx.createBufferSource();
      src.buffer = this._getPluck(freq, type2);
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = target === "sfx" ? 2900 : type2 === "guqin" ? 1450 : 2e3;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(1e-4, t);
      gain.gain.linearRampToValueAtTime(vol, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(8e-4, t + src.buffer.duration);
      src.connect(filter).connect(gain).connect(target === "sfx" ? this.sfxGain : this.musicGain);
      src.start(t);
    }
    // 青玉编磬（清越圆润的钟磬泛音，用作所有交互反馈的标志性国风音色）
    _playJadeChime(freq, vol = 0.24, dur = 0.65, delay = 0) {
      const ctx = this.ensureCtx();
      if (!ctx) return;
      const t = ctx.currentTime + delay;
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();
      osc1.type = "sine";
      osc1.frequency.setValueAtTime(freq, t);
      osc2.type = "sine";
      osc2.frequency.setValueAtTime(freq * 2, t);
      const g2 = ctx.createGain();
      g2.gain.value = 0.18;
      gain.gain.setValueAtTime(1e-4, t);
      gain.gain.linearRampToValueAtTime(vol, t + 8e-3);
      gain.gain.exponentialRampToValueAtTime(6e-4, t + dur);
      osc1.connect(gain);
      osc2.connect(g2).connect(gain);
      gain.connect(this.sfxGain);
      osc1.start(t);
      osc2.start(t);
      osc1.stop(t + dur + 0.05);
      osc2.stop(t + dur + 0.05);
    }
    playGuzhengGliss(ascending = true, vol = 0.22, target = "sfx") {
      const notes = [PENTA.D4, PENTA.E4, PENTA.Fs4, PENTA.A4, PENTA.B4, PENTA.D5, PENTA.E5];
      const seq = ascending ? notes : [...notes].reverse();
      seq.forEach((f, idx) => {
        this.playString(f, "guzheng", vol * (0.75 + idx * 0.05), idx * 0.046, target);
      });
    }
    _playXiao(t, freq, dur = 2.8, vol = 0.12) {
      const ctx = this.ctx;
      const osc = ctx.createOscillator();
      const vib = ctx.createOscillator();
      const vibGain = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq * 0.985, t);
      osc.frequency.exponentialRampToValueAtTime(freq, t + 0.22);
      vib.frequency.value = 4.5;
      vibGain.gain.value = 2;
      vib.connect(vibGain).connect(osc.frequency);
      filter.type = "lowpass";
      filter.frequency.value = freq * 1.8;
      gain.gain.setValueAtTime(1e-4, t);
      gain.gain.linearRampToValueAtTime(vol, t + 0.55);
      gain.gain.setValueAtTime(vol * 0.85, t + dur * 0.65);
      gain.gain.exponentialRampToValueAtTime(5e-4, t + dur);
      osc.connect(filter).connect(gain).connect(this.musicGain);
      osc.start(t);
      vib.start(t);
      osc.stop(t + dur + 0.06);
      vib.stop(t + dur + 0.06);
    }
    _playTanggu(t, vol = 0.3, target = "music") {
      const ctx = this.ctx;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(100, t);
      osc.frequency.exponentialRampToValueAtTime(44, t + 0.26);
      gain.gain.setValueAtTime(1e-3, t);
      gain.gain.linearRampToValueAtTime(vol, t + 0.012);
      gain.gain.exponentialRampToValueAtTime(8e-4, t + 0.42);
      osc.connect(gain).connect(target === "sfx" ? this.sfxGain : this.musicGain);
      osc.start(t);
      osc.stop(t + 0.44);
    }
    _playWarGong(t, vol = 0.24) {
      const ctx = this.ctx;
      if (!ctx) return;
      [110, 165, 247, 330].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = i === 0 ? "triangle" : "sine";
        osc.frequency.setValueAtTime(freq, t);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.96, t + 0.9);
        const amp = vol / (i + 1);
        gain.gain.setValueAtTime(1e-3, t);
        gain.gain.linearRampToValueAtTime(amp, t + 0.015);
        gain.gain.exponentialRampToValueAtTime(6e-4, t + 1.15);
        osc.connect(gain).connect(this.musicGain);
        osc.start(t);
        osc.stop(t + 1.2);
      });
    }
    startMusic(mode = "explore") {
      const ctx = this.ensureCtx();
      if (!ctx) return;
      if (this.started) {
        this.setMode(mode);
        return;
      }
      this.mode = mode;
      this.started = true;
      this._applyModeTone(mode);
      if (mode === "chase") {
        this._playWarGong(ctx.currentTime, 0.28);
      } else {
        this.playGuzhengGliss(true, 0.18, "music");
      }
      this._scheduleLoop();
    }
    _applyModeTone(mode) {
      if (!this.ctx || !this.musicTone || !this.musicGain) return;
      const now = this.ctx.currentTime;
      const freq = mode === "chase" ? 3200 : mode === "climax" ? 2300 : mode === "menu" ? 2100 : 1500;
      const gain = mode === "chase" ? 0.72 : mode === "climax" ? 0.62 : 0.54;
      this.musicTone.frequency.setTargetAtTime(freq, now, 0.12);
      this.musicGain.gain.setTargetAtTime(gain, now, 0.12);
    }
    setMode(mode) {
      if (this.mode === mode) return;
      this.mode = mode;
      this.step = 0;
      this._applyModeTone(mode);
      if (this.started && this.timer) {
        clearInterval(this.timer);
        if (mode === "menu") {
          this.playGuzhengGliss(true, 0.2, "music");
        } else if (mode === "chase" && this.ctx) {
          this._playWarGong(this.ctx.currentTime, 0.28);
        }
        this._scheduleLoop();
      }
    }
    toggle() {
      this.enabled = !this.enabled;
      if (this.master && this.ctx) {
        this.master.gain.setTargetAtTime(this.enabled ? 1.65 : 1e-4, this.ctx.currentTime, 0.08);
      }
      if (this.enabled && !this.started) {
        this.startMusic(this.mode);
      }
      return this.enabled;
    }
    _playClapper(t, vol = 0.16) {
      const ctx = this.ctx;
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(920, t);
      osc.frequency.exponentialRampToValueAtTime(340, t + 0.045);
      filter.type = "bandpass";
      filter.frequency.value = 1100;
      filter.Q.value = 2.4;
      gain.gain.setValueAtTime(1e-3, t);
      gain.gain.linearRampToValueAtTime(vol, t + 4e-3);
      gain.gain.exponentialRampToValueAtTime(8e-4, t + 0.065);
      osc.connect(filter).connect(gain).connect(this.musicGain);
      osc.start(t);
      osc.stop(t + 0.08);
    }
    _scheduleLoop() {
      const intervalMs = this.mode === "chase" ? 185 : this.mode === "climax" ? 305 : this.mode === "trial" ? 430 : this.mode === "menu" ? 470 : 660;
      this.timer = setInterval(() => {
        if (!this.enabled || !this.ctx) return;
        if (this.ctx.state === "suspended") {
          this.ctx.resume().catch(() => {
          });
          return;
        }
        if (this.ctx.state !== "running") return;
        const now = this.ctx.currentTime;
        const seq = MELODIES[this.mode] || MELODIES.explore;
        const note = seq[this.step % seq.length];
        if (note) {
          const inst = this.mode === "explore" ? "guqin" : "guzheng";
          const vol = this.mode === "chase" ? 0.36 : this.mode === "menu" ? 0.32 : this.mode === "climax" ? 0.34 : 0.28;
          this.playString(note, inst, vol, 0, "music");
        }
        if (this.mode === "menu") {
          if (this.step % 8 === 0) {
            this.playString(this.step / 8 % 2 === 0 ? PENTA.D3 : PENTA.A3, "guqin", 0.38, 0, "music");
            this._playJadeChime(this.step / 8 % 2 === 0 ? PENTA.D5 : PENTA.A5, 0.12, 1.4, 0.04);
          }
          if (this.step % 16 === 0) {
            this._playTanggu(now, 0.22, "music");
          }
        } else if (this.mode === "chase") {
          if (this.step % 16 === 0) {
            this._playWarGong(now, 0.24);
            this.playString(PENTA.D5, "guzheng", 0.36, 0.04, "music");
          }
          if (this.step % 4 === 0) {
            this._playTanggu(now, 0.52, "music");
            const bass = this.step / 4 % 2 === 0 ? PENTA.D3 : PENTA.A3;
            this.playString(bass, "guqin", 0.46, 0, "music");
          } else if (this.step % 4 === 2 || this.step % 8 === 7) {
            this._playTanggu(now, 0.36, "music");
          } else if (this.step % 2 === 1) {
            this._playClapper(now, 0.2);
          }
          if (this.step % 8 === 4) {
            this._playXiao(now, PENTA.A4, 0.9, 0.14);
          }
        } else {
          if (this.step % 8 === 0) {
            const bass = this.step / 8 % 2 === 0 ? PENTA.D3 : PENTA.A3;
            this.playString(bass, "guqin", 0.36, 0, "music");
          }
          if (this.step % 16 === 4) {
            const xiaoPool = [PENTA.D4, PENTA.A4, PENTA.Fs4, PENTA.E4];
            const f = xiaoPool[Math.floor(this.step / 16) % xiaoPool.length];
            this._playXiao(now, f, this.mode === "explore" ? 3 : 2.2, 0.12);
          }
          if (this.step > 0 && this.step % 32 === 0 && this.mode !== "climax") {
            this.playGuzhengGliss(true, 0.14, "music");
          }
          if (this.mode === "trial" && this.step % 8 === 0) {
            this._playTanggu(now, 0.25, "music");
          } else if (this.mode === "climax" && this.step % 4 === 0) {
            this._playTanggu(now, 0.32, "music");
          }
        }
        this.step += 1;
      }, intervalMs);
    }
    // ===== 声场统一的国风乐器交互音效 =====
    playClick() {
      this._playJadeChime(PENTA.A4, 0.16, 0.28);
    }
    playHover() {
      const nowMs = performance.now();
      if (nowMs - this.lastHoverAt < 100) return;
      this.lastHoverAt = nowMs;
      this._playJadeChime(PENTA.E5, 0.08, 0.22);
    }
    // 展卷/切换案卷：轻柔双音泛音，与古琴配乐完全同源
    playPaper() {
      this.playString(PENTA.D5, "guqin", 0.18, 0, "sfx");
      this._playJadeChime(PENTA.A4, 0.12, 0.32, 0.05);
    }
    playInspectProgress(pct) {
      const ladder = [PENTA.D4, PENTA.E4, PENTA.Fs4, PENTA.A4, PENTA.B4, PENTA.D5];
      const idx = Math.min(ladder.length - 1, Math.floor(pct / 100 * ladder.length));
      this._playJadeChime(ladder[idx], 0.2, 0.42);
      this.playString(ladder[idx], "guzheng", 0.2, 0.02, "sfx");
    }
    playSwitch() {
      this._playJadeChime(PENTA.Fs4, 0.18, 0.35);
      this._playJadeChime(PENTA.A4, 0.18, 0.45, 0.07);
    }
    playDragStart() {
      this._playJadeChime(PENTA.D5, 0.18, 0.3);
    }
    playDrop() {
      const ctx = this.ensureCtx();
      if (!ctx) return;
      this._playTanggu(ctx.currentTime, 0.36, "sfx");
      this.playString(PENTA.A4, "guzheng", 0.26, 0.02, "sfx");
    }
    // 嫌疑人心防动摇/受挫专属音效：低沉心跳堂鼓 + 悬疑下行滑音古琴
    playShaken() {
      const ctx = this.ensureCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      this._playTanggu(now, 0.44, "sfx");
      this.playString(PENTA.E4, "guzheng", 0.34, 0.02, "sfx");
      this.playString(PENTA.D4, "guqin", 0.36, 0.12, "sfx");
      const slide = ctx.createOscillator();
      const g = ctx.createGain();
      slide.type = "sine";
      slide.frequency.setValueAtTime(PENTA.Fs4, now);
      slide.frequency.exponentialRampToValueAtTime(PENTA.D4, now + 0.38);
      g.gain.setValueAtTime(1e-3, now);
      g.gain.linearRampToValueAtTime(0.18, now + 0.03);
      g.gain.exponentialRampToValueAtTime(8e-4, now + 0.48);
      slide.connect(g).connect(this.sfxGain);
      slide.start(now);
      slide.stop(now + 0.5);
    }
    // 错呈物证 / 嫌疑人护盾格挡音效（清脆玉石格挡双音，区分于扣血动摇）
    playDefend() {
      this._playJadeChime(PENTA.D5, 0.22, 0.26, 0);
      this._playJadeChime(PENTA.A4, 0.24, 0.36, 0.06);
    }
    playTick() {
    }
    playDiscover() {
      this.playGuzhengGliss(true, 0.26, "sfx");
      this._playJadeChime(PENTA.D5, 0.24, 0.9, 0.28);
    }
    playGavel(perfect = false) {
      const ctx = this.ensureCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      this._playTanggu(now, perfect ? 0.68 : 0.46, "sfx");
      this.playString(PENTA.D3, "guqin", perfect ? 0.48 : 0.34, 0, "sfx");
      if (perfect) {
        this.playGuzhengGliss(true, 0.26, "sfx");
        this._playJadeChime(PENTA.A5, 0.22, 0.9, 0.2);
      } else {
        this._playJadeChime(PENTA.A4, 0.2, 0.45, 0.03);
      }
    }
    playBreakthrough() {
      this.playGavel(true);
    }
    playVerdict() {
      this.playGuzhengGliss(false, 0.22, "sfx");
      this._playJadeChime(PENTA.D5, 0.26, 1.3, 0.1);
      this.playString(PENTA.D3, "guqin", 0.46, 0.18, "sfx");
    }
  };
  var sound = new UnifiedMingAudioEngine();

  // D:/SmallLightning-Portfolio/preview/jinyi-src/icons.js
  var BASE = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"';
  var ICONS = {
    // 顶栏与系统图标
    hourglass: `<svg ${BASE}><path d="M6 3h12M6 21h12M7 3v3a5 5 0 0 0 5 5 5 5 0 0 0 5-5V3M7 21v-3a5 5 0 0 1 5-5 5 5 0 0 1 5 5v3"/><path d="M10 18h4"/></svg>`,
    authority: `<svg ${BASE}><path d="M12 2 5 5v6c0 5 3.1 8.8 7 11 3.9-2.2 7-6 7-11V5l-7-3Z"/><path d="M12 7v6M9.5 10h5"/></svg>`,
    soundOn: `<svg ${BASE}><path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12"/></svg>`,
    soundOff: `<svg ${BASE}><path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="m16 9 5 6M21 9l-5 6"/></svg>`,
    scroll: `<svg ${BASE}><path d="M6 4h11a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6"/><path d="M6 4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2 2 2 0 0 0 2-2V6a2 2 0 0 0-2-2Z"/><path d="M11 9h5M11 13h4"/></svg>`,
    seal: `<svg ${BASE}><rect x="5" y="13" width="14" height="7" rx="1.5"/><path d="M9 13V8a3 3 0 0 1 6 0v5"/><path d="M4 20h16"/></svg>`,
    // 四大锦衣审讯令图标
    courtesy: `<svg ${BASE}><path d="M12 3c2.5 0 4.5 2 4.5 4.5S14.5 12 12 12 7.5 10 7.5 7.5 9.5 3 12 3Z"/><path d="M5 20c1.4-3.2 4.1-5 7-5s5.6 1.8 7 5"/><path d="M9.5 15.5 12 17l2.5-1.5"/></svg>`,
    present: `<svg ${BASE}><path d="M4 7h16v12H4z"/><path d="M8 7V5a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2"/><path d="M9 12h6M9 15h4"/></svg>`,
    confront: `<svg ${BASE}><path d="M4 5h9v10H4z"/><path d="M11 9h9v10h-9z"/><path d="m7 9 3 2-3 2"/></svg>`,
    pressure: `<svg ${BASE}><path d="M14.5 4.5 19.5 9.5 9 20H4v-5L14.5 4.5Z"/><path d="m12 7 5 5"/><path d="M16 4l4 4"/></svg>`,
    // 6 件物证专属图标
    ev_jade_record: `<svg ${BASE}><path d="M12 3 16 7v12a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2V7l4-4Z"/><circle cx="12" cy="12" r="2.2"/><path d="M12 7v2.5M12 14.5V17"/></svg>`,
    ev_wood_token: `<svg ${BASE}><path d="M7 3h10l-1 8-3 2 2 2-2 6H7V3Z"/><path d="M10 7h3M10 11h2"/></svg>`,
    ev_incense_ash: `<svg ${BASE}><path d="M5 14h14l-1.5 5a2 2 0 0 1-1.9 1.5H8.4A2 2 0 0 1 6.5 19L5 14Z"/><path d="M9 10c0-2 1.5-2.5 1.5-4.5M13.5 10c0-2 1.5-2.5 1.5-4.5"/><path d="M4 14h16"/></svg>`,
    ev_blueprint: `<svg ${BASE}><rect x="4" y="4" width="16" height="16" rx="1.5"/><path d="M4 10h16M10 4v16M14 14h3v3h-3z"/></svg>`,
    ev_wine_bill: `<svg ${BASE}><path d="M9 3h6l-1 4a5 5 0 0 1 3 4.6V19a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2v-7.4A5 5 0 0 1 10 7L9 3Z"/><path d="M9 14h6"/></svg>`,
    ev_secret_letter: `<svg ${BASE}><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/><circle cx="12" cy="13" r="1.8" fill="currentColor"/></svg>`,
    // 口供默认图标
    testimony: `<svg ${BASE}><path d="M5 5h14v11H9l-4 3V5Z"/><path d="M8.5 9.5h7M8.5 12.5h4.5"/></svg>`
  };

  // D:/SmallLightning-Portfolio/preview/jinyi-src/fx.js
  var VisualFxEngine = class {
    constructor() {
      this.canvas = null;
      this.ctx = null;
      this.ambient = [];
      this.bursts = [];
      this.running = false;
    }
    init() {
      if (this.canvas) return;
      this.canvas = document.createElement("canvas");
      this.canvas.id = "fxCanvas";
      this.canvas.className = "fx-canvas";
      document.body.appendChild(this.canvas);
      this.ctx = this.canvas.getContext("2d");
      const resize = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        this.canvas.width = Math.floor(window.innerWidth * dpr);
        this.canvas.height = Math.floor(window.innerHeight * dpr);
        this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };
      resize();
      window.addEventListener("resize", resize);
      for (let i = 0; i < 30; i += 1) {
        const depth = 0.35 + Math.random() * 0.65;
        this.ambient.push({
          x: Math.random() * window.innerWidth,
          y: Math.random() * window.innerHeight,
          r: (0.8 + Math.random() * 1.6) * depth,
          vx: (Math.random() - 0.5) * 0.16 * depth,
          vy: -(0.12 + Math.random() * 0.25) * depth,
          alpha: 0.08 + Math.random() * 0.16 * depth,
          phase: Math.random() * Math.PI * 2,
          warm: Math.random() > 0.38
        });
      }
      this.running = true;
      this.loop();
    }
    // 在目标 DOM 元素处精准触发朱砂金粉破绽微粒（拒绝廉价方块贴片）
    spawnBurstAtElement(targetEl, colorMode = "crimson") {
      if (!targetEl || !this.canvas) return;
      const rect = targetEl.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.5;
      const count = 26;
      for (let i = 0; i < count; i += 1) {
        const angle = Math.PI * 2 * i / count + (Math.random() - 0.5) * 0.35;
        const speed = 1.6 + Math.random() * 4.4;
        const depth = 0.5 + Math.random() * 0.8;
        this.bursts.push({
          x: cx + (Math.random() - 0.5) * rect.width * 0.35,
          y: cy + (Math.random() - 0.5) * rect.height * 0.25,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.7,
          r: (1.5 + Math.random() * 2.6) * depth,
          life: 1,
          decay: 0.018 + Math.random() * 0.016,
          color: colorMode === "gold" ? Math.random() > 0.4 ? "240, 210, 149" : "143, 209, 200" : Math.random() > 0.35 ? "228, 88, 74" : "240, 205, 134"
        });
      }
    }
    // 在目标元素上方精准弹出数值飘字（如 -30 防线 / -1 公信）
    spawnFloatText(targetEl, text, variant = "damage") {
      if (!targetEl) return;
      const rect = targetEl.getBoundingClientRect();
      const node = document.createElement("div");
      node.className = `float-delta float-${variant}`;
      node.textContent = text;
      node.style.left = `${rect.left + rect.width * 0.5}px`;
      node.style.top = `${rect.top + 4}px`;
      document.body.appendChild(node);
      setTimeout(() => node.remove(), 1150);
    }
    loop() {
      if (!this.running || !this.ctx) return;
      const ctx = this.ctx;
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);
      for (const p of this.ambient) {
        p.phase += 0.012;
        p.x += p.vx + Math.sin(p.phase) * 0.1;
        p.y += p.vy;
        if (p.y < -10) {
          p.y = h + 10;
          p.x = Math.random() * w;
        }
        if (p.x < -10) p.x = w + 10;
        if (p.x > w + 10) p.x = -10;
        const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 2.6);
        const rgb = p.warm ? "232, 194, 126" : "140, 198, 192";
        glow.addColorStop(0, `rgba(${rgb}, ${p.alpha})`);
        glow.addColorStop(1, `rgba(${rgb}, 0)`);
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
      for (let i = this.bursts.length - 1; i >= 0; i -= 1) {
        const b = this.bursts[i];
        b.vx *= 0.94;
        b.vy = b.vy * 0.94 + 0.04;
        b.x += b.vx;
        b.y += b.vy;
        b.life -= b.decay;
        if (b.life <= 0) {
          this.bursts.splice(i, 1);
          continue;
        }
        const grad = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r * 2.2);
        grad.addColorStop(0, `rgba(${b.color}, ${b.life * 0.95})`);
        grad.addColorStop(1, `rgba(${b.color}, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r * 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      requestAnimationFrame(() => this.loop());
    }
  };
  var fx = new VisualFxEngine();

  // D:/SmallLightning-Portfolio/preview/jinyi-src/app.js
  init_sharePoster();
  var EMOTION_META = {
    calm: { label: "\u{1F60C} \u9547\u5B9A", emoji: "\u{1F60C}", cls: "emotion-calm" },
    shaken: { label: "\u{1F625} \u52A8\u6447", emoji: "\u{1F625}\u{1F4A6}", cls: "emotion-shaken" },
    panicked: { label: "\u{1F630} \u614C\u4E71", emoji: "\u{1F630}\u2757", cls: "emotion-panicked" },
    broken: { label: "\u{1F635} \u6E83\u8D25", emoji: "\u{1F635}\u{1F494}", cls: "emotion-broken" }
  };
  function spawnEmotionBubble(emotionKey) {
    const em = EMOTION_META[emotionKey] || EMOTION_META.shaken;
    const rect = el.portraitFrame.getBoundingClientRect();
    const node = document.createElement("div");
    node.className = "emotion-bubble";
    node.textContent = em.emoji;
    node.style.left = `${rect.right - 24}px`;
    node.style.top = `${rect.top + 38}px`;
    document.body.appendChild(node);
    setTimeout(() => node.remove(), 1400);
  }
  var KEY_TERMS = [
    "\u82CD\u74A7\u7389\u572D",
    "\u534A\u679A\u91D1\u4E1D\u6960\u6728\u7B26\u724C",
    "\u91D1\u4E1D\u6960\u6728\u7B26\u724C",
    "\u9F99\u6D8E\u6C89\u9999\u7070\u6837\u672C",
    "\u9F99\u6D8E\u6C89\u9999\u7070",
    "\u4EAB\u6BBF\u6697\u683C\u56FE\u7EB8\u6B8B\u9875",
    "\u4EAB\u6BBF\u6697\u683C",
    "\u660C\u5E73\u9152\u8086\u4EA5\u521D\u8D4A\u8D26\u5355",
    "\u8D4A\u8D26\u5355",
    "\u5185\u5E9C\u9A8C\u7389\u5BC6\u51FD",
    "\u9A8C\u7389\u5BC6\u51FD",
    "\u4EE5\u5CAB\u7389\u5145\u82CD\u74A7",
    "\u8C03\u5FEB\u66F4\u6F0F",
    "\u901A\u98CE\u6697\u683C",
    "\u6731\u7802",
    "\u4EA5\u521D",
    "\u4EA5\u6B63",
    "\u620C\u672B",
    "\u9646\u627F\u6069",
    "\u6C88\u9752\u68A7",
    "\u80E1\u632F\u6D77",
    "\u89C2\u661F\u53F0",
    "\u9189\u4ED9\u5C45",
    "\u7EE3\u6625\u5A01\u538B",
    "\u4EE5\u793C\u76F8\u5F85",
    "\u5448\u9012\u594F\u758F",
    "\u5341\u4E07\u4E24\u5B98\u94F6",
    "\u5B98\u94F6\u94C5\u952D\u7BB1\u8D26",
    "\u94F6\u5E93\u94C1\u95E8\u6B8B\u724C",
    "\u5E93\u623F\u8FF7\u9999\u6B8B\u7089",
    "\u660C\u5E73\u5BA2\u6808\u9500\u8D43\u8D26\u7C3F",
    "\u5730\u5E93\u6697\u9053\u6B8B\u56FE",
    "\u4E1C\u5382\u5BC6\u8C03\u94F6\u5E93\u5BC6\u4FE1",
    "\u9B4F\u5FE0\u826F",
    "\u5468\u660E\u8FDC",
    "\u8D75\u94C1\u8863",
    "\u6697\u7070\u94C5\u952D",
    "\u805A\u4E49\u6808",
    "\u5BA3\u5FB7\u91D1\u5370",
    "\u660E\u9EC4\u5B9D\u5370\u52D8\u5408",
    "\u5B9D\u6BBF\u5FA1\u8D50\u91D1\u5370\u5323",
    "\u5996\u9635\u9752\u70DF\u5E7B\u7C89",
    "\u767D\u83B2\u9999\u5802\u591C\u4F1A\u5BC6\u5951",
    "\u516B\u5366\u7834\u76FE\u79D8\u56FE",
    "\u94A6\u5DEE\u5BC6\u5BDF\u5996\u9053\u6731\u6279",
    "\u7384\u51A5\u9053\u4EBA",
    "\u6797\u6E05\u664F",
    "\u79E6\u767E\u5DDD",
    "\u938F\u91D1\u94DC\u5370"
  ];
  function highlightKeyTerms(raw = "") {
    let html = escapeHtml(raw);
    for (const term of KEY_TERMS) {
      html = html.replaceAll(term, `<strong class="kw-red">${term}</strong>`);
    }
    return html;
  }
  var CASE_SUSPECT_THEMES = {
    dingling: {
      lu_chengen: { name: "\u9646\u627F\u6069", title: "\u94A6\u5929\u76D1\u76D1\u526F", portrait: "./assets/portrait_lu.png" },
      shen_qingwu: { name: "\u6C88\u9752\u68A7", title: "\u5DE5\u90E8\u8425\u9020\u53F8\u753B\u5E08", portrait: "./assets/portrait_shen.png" },
      hu_zhenhai: { name: "\u80E1\u632F\u6D77", title: "\u5929\u5BFF\u5C71\u5B88\u9675\u5343\u6237", portrait: "./assets/portrait_hu.png" }
    },
    yongling: {
      lu_chengen: { name: "\u9B4F\u5FE0\u826F", title: "\u4E1C\u5382\u53DB\u6863\u5934", portrait: "./assets/portrait_c2_eunuch.png" },
      shen_qingwu: { name: "\u5468\u660E\u8FDC", title: "\u6237\u90E8\u94F6\u5E93\u4E3B\u4E8B", portrait: "./assets/portrait_c2_clerk.png" },
      hu_zhenhai: { name: "\u8D75\u94C1\u8863", title: "\u53DB\u9003\u756A\u5B50\u5934\u76EE", portrait: "./assets/portrait_c2_spy.png" }
    },
    xuande: {
      lu_chengen: { name: "\u7384\u51A5\u9053\u4EBA", title: "\u767D\u83B2\u5996\u9053\u9996\u9886", portrait: "./assets/portrait_c3_taoist.png" },
      shen_qingwu: { name: "\u6797\u6E05\u664F", title: "\u5C1A\u5B9D\u53F8\u5973\u53F8\u5370", portrait: "./assets/portrait_c3_keeper.png" },
      hu_zhenhai: { name: "\u79E6\u767E\u5DDD", title: "\u5BA3\u5FB7\u5B9D\u6BBF\u5B88\u5370\u6821\u5C09", portrait: "./assets/portrait_c3_guard.png" }
    }
  };
  function getSuspectTheme(suspectId) {
    const caseTheme = CASE_SUSPECT_THEMES[state.activeChaseCase] || CASE_SUSPECT_THEMES.dingling;
    return caseTheme[suspectId] || CASE_SUSPECT_THEMES.dingling[suspectId];
  }
  function applyCaseSuspectThemesToSession() {
    if (!state.session) return;
    state.session.suspects.forEach((sp) => {
      const t = getSuspectTheme(sp.id);
      if (t) {
        sp.name = t.name;
        sp.title = t.title;
        sp.portrait = t.portrait;
      }
    });
    state.session.testimonies.forEach((tm) => {
      const t = getSuspectTheme(tm.suspectId);
      if (t) tm.suspectName = t.name;
    });
    el.culpritGrid?.querySelectorAll(".culprit-pick").forEach((btn) => {
      const t = getSuspectTheme(btn.dataset.culprit);
      if (!t) return;
      const img = btn.querySelector("img");
      const strong = btn.querySelector("strong");
      const span = btn.querySelector("span");
      if (img) img.src = t.portrait;
      if (strong) strong.textContent = t.name;
      if (span) span.textContent = t.title;
    });
  }
  var SUSPECT_PORTRAIT_MAP = {
    lu_chengen: "./assets/portrait_lu.png",
    shen_qingwu: "./assets/portrait_shen.png",
    hu_zhenhai: "./assets/portrait_hu.png"
  };
  var CASE_EVIDENCE_ART = {
    dingling: {
      ev_wood_token: "./assets/ev_wood_token.png",
      ev_jade_record: "./assets/ev_jade_record.png",
      ev_incense_ash: "./assets/ev_incense_ash.png",
      ev_blueprint: "./assets/ev_blueprint.png",
      ev_wine_bill: "./assets/ev_wine_bill.png",
      ev_secret_letter: "./assets/ev_secret_letter.png"
    },
    yongling: {
      ev_wood_token: "./assets/case2_dart_token.png",
      ev_jade_record: "./assets/case2_yongling_cover.png",
      ev_incense_ash: "./assets/case2_sleep_censer.png",
      ev_blueprint: "./assets/case2_tunnel_map.png",
      ev_wine_bill: "./assets/case2_inn_ledger.png",
      ev_secret_letter: "./assets/case2_eunuch_edict.png"
    },
    xuande: {
      ev_wood_token: "./assets/case3_xuande_cover.png",
      ev_jade_record: "./assets/case3_seal_edict.png",
      ev_incense_ash: "./assets/case3_mystic_powder.png",
      ev_blueprint: "./assets/case3_array_scroll.png",
      ev_wine_bill: "./assets/case3_lotus_pact.png",
      ev_secret_letter: "./assets/case3_imperial_dossier.png"
    }
  };
  function getEvidenceArt(id) {
    const map = CASE_EVIDENCE_ART[state.activeChaseCase] || CASE_EVIDENCE_ART.dingling;
    return map[id] || CASE_EVIDENCE_ART.dingling[id] || "./assets/ev_jade_record.png";
  }
  var CASE_CATALOG = {
    dingling: {
      id: "dingling",
      title: "\u5377\u4E00 \xB7 \u5B9A\u9675\u7389\u572D\u6848",
      meta: "\u4E07\u5386\u5341\u56DB\u5E74\u79CB \xB7 \u660C\u5E73\u5929\u5BFF\u5C71\u5B9A\u9675\u4EAB\u6BBF",
      exploreBg: "./assets/bg_hall.png",
      chaseHeading: "\u5377\u4E00 \xB7 \u5B9A\u9675\u7389\u572D\u6848 \xB7 \u6BBF\u5185\u64D2\u51F6",
      exploreIntro: "\u4ECA\u591C\u4EA5\u521D\u300C\u82CD\u74A7\u7389\u572D\u300D\u4E8E\u5B9A\u9675\u4EAB\u6BBF\u5931\u7A83\u3002\u63D0\u706F\u67E5\u660E 4 \u5904\u7591\u70B9\u540E\u79FB\u6B65\u516C\u5802\uFF0C\u7EC8\u5C40\u64D2\u62FF\u9646\u627F\u6069\u4E0E\u6697\u536B\uFF01",
      spots: {
        spot_token: { label: "\u4EAB\u6BBF\u6731\u7EA2\u95E8\u7F1D", title: "\u4EAB\u6BBF\u6731\u7EA2\u95E8\u7F1D \xB7 \u653E\u5927\u955C\u627E\u7834\u7EFD", desc: "\u79FB\u52A8\u653E\u5927\u955C\u7EC6\u67E5\u6728\u724C\uFF0C\u955C\u6846\u6CDB\u7EA2\u65F6\u70B9\u51FB\u300C\u65B0\u9C9C\u952F\u65AD\u6728\u832C\u300D\u5904\uFF01", art: "./assets/ev_wood_token.png", targetX: 50, targetY: 48, radius: 22, clue: "\u534A\u679A\u300C\u91D1\u4E1D\u6960\u6728\u7B26\u724C\u300D\uFF0C\u523B\u300C\u5B88\u9675\u5343\u6237\u300D\uFF1B\u65AD\u53E3\u6728\u832C\u6781\u65B0\uFF0C\u663E\u7CFB\u523B\u610F\u6298\u65AD\u5AC1\u7978\uFF01" },
        spot_record: { label: "\u4F9B\u684C\u793C\u5668\u6863\u518C", title: "\u4F9B\u684C\u793C\u5668\u6863\u518C \xB7 \u653E\u5927\u955C\u627E\u7834\u7EFD", desc: "\u79FB\u52A8\u653E\u5927\u955C\u7EC6\u67E5\u6863\u518C\uFF0C\u955C\u6846\u6CDB\u7EA2\u65F6\u70B9\u51FB\u300C\u82CD\u74A7\u7389\u572D\u56FE\u6837\u4E0E\u6731\u6279\u300D\u5904\uFF01", art: "./assets/ev_jade_record.png", targetX: 54, targetY: 45, radius: 24, clue: "\u300A\u82CD\u74A7\u7389\u572D\u793C\u5668\u6863\u300B\u6CE8\uFF1A\u4E09\u5E74\u524D\u66FE\u79FB\u4EA4\u94A6\u5929\u76D1\uFF0C\u660E\u65E5\u536F\u65F6\u5185\u5E9C\u590D\u9A8C\u6210\u8272\uFF01" },
        spot_incense: { label: "\u9752\u94DC\u9999\u7089\u6848\u51E0", title: "\u9752\u94DC\u9999\u7089\u6848\u51E0 \xB7 \u653E\u5927\u955C\u627E\u7834\u7EFD", desc: "\u79FB\u52A8\u653E\u5927\u955C\u7EC6\u67E5\u6848\u51E0\uFF0C\u955C\u6846\u6CDB\u7EA2\u65F6\u70B9\u51FB\u300C\u6DE1\u9752\u9F99\u6D8E\u6C89\u9999\u7070\u5305\u300D\u5904\uFF01", art: "./assets/ev_incense_ash.png", targetX: 36, targetY: 64, radius: 24, clue: "\u300C\u9F99\u6D8E\u6C89\u9999\u7070\u300D\u6837\u672C\uFF0C\u6C14\u5473\u6E05\u51B7\uFF0C\u4E43\u5BAB\u4E2D\u4E13\u8D50\u94A6\u5929\u76D1\u5360\u661F\u5BC6\u5BA4\u4E4B\u7269\uFF01" },
        spot_vent: { label: "\u897F\u58C1\u85FB\u4E95\u6697\u683C", title: "\u897F\u58C1\u85FB\u4E95\u6697\u683C \xB7 \u653E\u5927\u955C\u627E\u7834\u7EFD", desc: "\u79FB\u52A8\u653E\u5927\u955C\u7EC6\u67E5\u56FE\u7EB8\uFF0C\u955C\u6846\u6CDB\u7EA2\u65F6\u70B9\u51FB\u300C\u7EA2\u5708\u6697\u683C\u4E0E\u6731\u7802\u75D5\u300D\u5904\uFF01", art: "./assets/ev_blueprint.png", targetX: 55, targetY: 46, radius: 24, clue: "\u6697\u683C\u5185\u7F18\u6CBE\u6709\u65B0\u9C9C\u6731\u7802\u4E0E\u6C89\u9999\u7C89\uFF0C\u51F6\u624B\u6B63\u662F\u7ED5\u8FC7\u6B63\u95E8\u5C01\u6761\u7531\u6B64\u6F5C\u5165\uFF01" }
      }
    },
    yongling: {
      id: "yongling",
      title: "\u5377\u4E8C \xB7 \u6C38\u9675\u5931\u94F6\u6848",
      meta: "\u4E07\u5386\u5341\u4E94\u5E74\u6625 \xB7 \u660C\u5E73\u6C38\u9675\u5185\u5E11\u94F6\u5E93",
      exploreBg: "./assets/case2_yongling_bg.png",
      chaseHeading: "\u5377\u4E8C \xB7 \u6C38\u9675\u5931\u94F6\u6848 \xB7 \u53CC\u8D3C\u4E0E\u756A\u5B50\u4F0F\u5175\u6FC0\u6218",
      exploreIntro: "\u6C38\u9675\u4FEE\u7F2E\u5B98\u94F6\u5341\u4E07\u4E24\u4E0D\u7FFC\u800C\u98DE\uFF01\u8BF7\u63D0\u706F\u67E5\u9A8C\u94F6\u5E93 4 \u5904\u7834\u7EFD\uFF0C\u516C\u5802\u6233\u7A7F\u53CC\u8D3C\u4F9B\u8BCD\uFF0C\u7EC8\u5C40\u8FCE\u6218\u4E1C\u5382\u53DB\u6863\u5934\u4E0E\u756A\u5B50\u4F0F\u5175\uFF01",
      spots: {
        spot_token: { label: "\u94F6\u5E93\u94C1\u95E8\u6B8B\u724C", title: "\u94F6\u5E93\u94C1\u95E8\u6B8B\u724C \xB7 \u653E\u5927\u955C\u627E\u7834\u7EFD", desc: "\u79FB\u52A8\u653E\u5927\u955C\u7EC6\u67E5\u6B8B\u724C\u4E0E\u98DE\u9556\uFF0C\u955C\u6846\u6CDB\u7EA2\u65F6\u70B9\u51FB\u300C\u65AD\u53E3\u5C01\u6F06\u4E0E\u4E09\u68F1\u9556\u300D\u5904\uFF01", art: "./assets/case2_dart_token.png", targetX: 50, targetY: 50, radius: 24, clue: "\u4E1C\u5382\u756A\u5B50\u591C\u5DE1\u8170\u724C\u6B8B\u7247\u4E0E\u94C1\u84BA\u85DC\u98DE\u9556\uFF0C\u65AD\u53E3\u5939\u7740\u94F6\u5E93\u5C01\u6F06\u788E\u5C51\uFF0C\u663E\u7CFB\u5185\u9B3C\u91CC\u5E94\u5916\u5408\uFF01" },
        spot_record: { label: "\u5B98\u94F6\u94C5\u952D\u7BB1\u8D26", title: "\u5B98\u94F6\u94C5\u952D\u7BB1\u8D26 \xB7 \u653E\u5927\u955C\u627E\u7834\u7EFD", desc: "\u79FB\u52A8\u653E\u5927\u955C\u7EC6\u67E5\u7FFB\u5012\u94F6\u7BB1\uFF0C\u955C\u6846\u6CDB\u7EA2\u65F6\u70B9\u51FB\u300C\u8C03\u5305\u94C5\u952D\u4E0E\u6539\u8D26\u300D\u5904\uFF01", art: "./assets/case2_yongling_cover.png", targetX: 50, targetY: 50, radius: 24, clue: "\u5341\u4E07\u4E24\u7EB9\u94F6\u7ADF\u65E9\u88AB\u8C03\u5305\u6210\u6697\u7070\u94C5\u952D\uFF0C\u7BB1\u76D6\u8FD8\u63D2\u7740\u4E1C\u5382\u98DE\u9556\u4E0E\u6731\u7B14\u6539\u8D26\uFF01" },
        spot_incense: { label: "\u5E93\u623F\u8FF7\u9999\u6B8B\u7089", title: "\u5E93\u623F\u8FF7\u9999\u6B8B\u7089 \xB7 \u653E\u5927\u955C\u627E\u7834\u7EFD", desc: "\u79FB\u52A8\u653E\u5927\u955C\u7EC6\u67E5\u94DC\u517D\u7089\uFF0C\u955C\u6846\u6CDB\u7EA2\u65F6\u70B9\u51FB\u300C\u8FF7\u70DF\u7089\u76D6\u4E0E\u503E\u5012\u8336\u76CF\u300D\u5904\uFF01", art: "./assets/case2_sleep_censer.png", targetX: 48, targetY: 52, radius: 24, clue: "\u4E1C\u5382\u79D8\u5236\u8FF7\u9B42\u6C89\u9999\u7089\u4E0E\u6B8B\u8336\uFF0C\u5E93\u4E01\u4EA5\u521D\u660F\u7761\u7686\u56E0\u6B64\u7269\u6240\u81F4\uFF01" },
        spot_vent: { label: "\u5730\u5E93\u6697\u9053\u6B8B\u56FE", title: "\u5730\u5E93\u6697\u9053\u6B8B\u56FE \xB7 \u653E\u5927\u955C\u627E\u7834\u7EFD", desc: "\u79FB\u52A8\u653E\u5927\u955C\u7EC6\u67E5\u6697\u9053\u8349\u56FE\uFF0C\u955C\u6846\u6CDB\u7EA2\u65F6\u70B9\u51FB\u300C\u7EA2\u6F06\u6807\u8BB0\u8FD0\u94F6\u6697\u9053\u53E3\u300D\u5904\uFF01", art: "./assets/case2_tunnel_map.png", targetX: 52, targetY: 48, radius: 24, clue: "\u94F6\u5E93\u5730\u4E0B\u6697\u9053\u76F4\u901A\u9675\u5916\u9A6C\u8F66\u9A7F\u7AD9\uFF0C\u53CC\u8D3C\u6B63\u6B32\u7387\u756A\u5B50\u8FDE\u591C\u7A81\u56F4\uFF01" }
      }
    },
    xuande: {
      id: "xuande",
      title: "\u5377\u4E09 \xB7 \u5BA3\u5FB7\u91D1\u5370\u6848",
      meta: "\u4E07\u5386\u5341\u516D\u5E74\u51AC \xB7 \u5929\u5BFF\u5C71\u5BA3\u5FB7\u5B9D\u5370\u5927\u6BBF",
      exploreBg: "./assets/case3_xuande_bg.png",
      chaseHeading: "\u5377\u4E09 \xB7 \u5BA3\u5FB7\u91D1\u5370\u6848 \xB7 \u767D\u83B2\u5996\u9053\u4E0E\u5F71\u5080\u5927\u9635",
      exploreIntro: "\u5FA1\u8D50\u300C\u5BA3\u5FB7\u91D1\u5370\u300D\u906D\u767D\u83B2\u5996\u9053\u52AB\u593A\uFF01\u8BF7\u63D0\u706F\u67E5\u9A8C\u5927\u6BBF 4 \u5904\u5996\u9635\u7834\u7EFD\uFF0C\u516C\u5802\u7834\u5C40\u540E\u8FCE\u6218\u62A4\u4F53\u91D1\u76FE\u5996\u9053\u4E0E\u6210\u7FA4\u5F71\u5080\uFF01",
      spots: {
        spot_token: { label: "\u5B9D\u6BBF\u5FA1\u8D50\u91D1\u5370\u5323", title: "\u5B9D\u6BBF\u5FA1\u8D50\u91D1\u5370\u5323 \xB7 \u653E\u5927\u955C\u627E\u7834\u7EFD", desc: "\u79FB\u52A8\u653E\u5927\u955C\u7EC6\u67E5\u76D8\u9F99\u91D1\u5370\u4E0E\u9EC4\u7B26\uFF0C\u955C\u6846\u6CDB\u7EA2\u65F6\u70B9\u51FB\u300C\u6731\u7802\u5996\u7B26\u4E0E\u5370\u5323\u300D\u5904\uFF01", art: "./assets/case3_xuande_cover.png", targetX: 50, targetY: 50, radius: 24, clue: "\u5FA1\u8D50\u76D8\u9F99\u5BA3\u5FB7\u91D1\u5370\u65C1\u6563\u843D\u767D\u83B2\u6559\u7834\u7981\u96F7\u51FB\u9EC4\u7B26\uFF0C\u4E13\u7834\u5927\u6BBF\u94DC\u9501\u4E0E\u91D1\u5370\u5C01\u5323\uFF01" },
        spot_record: { label: "\u660E\u9EC4\u5B9D\u5370\u52D8\u5408", title: "\u660E\u9EC4\u5B9D\u5370\u52D8\u5408 \xB7 \u653E\u5927\u955C\u627E\u7834\u7EFD", desc: "\u79FB\u52A8\u653E\u5927\u955C\u7EC6\u67E5\u5723\u65E8\u52D8\u5408\uFF0C\u955C\u6846\u6CDB\u7EA2\u65F6\u70B9\u51FB\u300C\u6731\u7EA2\u9F99\u5370\u62D3\u7EB9\u300D\u5904\uFF01", art: "./assets/case3_seal_edict.png", targetX: 50, targetY: 48, radius: 24, clue: "\u660E\u9EC4\u52D8\u5408\u8F7D\u660E\u91D1\u5370\u5185\u85CF\u5929\u5BFF\u5C71\u582A\u8206\u79D8\u94A5\uFF0C\u82E5\u843D\u5165\u5996\u9053\u4E4B\u624B\u5FC5\u751F\u5927\u4E71\uFF01" },
        spot_incense: { label: "\u5996\u9635\u9752\u70DF\u5E7B\u7C89", title: "\u5996\u9635\u9752\u70DF\u5E7B\u7C89 \xB7 \u653E\u5927\u955C\u627E\u7834\u7EFD", desc: "\u79FB\u52A8\u653E\u5927\u955C\u7EC6\u67E5\u9ED1\u9676\u7B26\u74F6\uFF0C\u955C\u6846\u6CDB\u7EA2\u65F6\u70B9\u51FB\u300C\u5E7D\u84DD\u8367\u5149\u5E7B\u672F\u70DF\u7C89\u300D\u5904\uFF01", art: "./assets/case3_mystic_powder.png", targetX: 48, targetY: 56, radius: 24, clue: "\u767D\u83B2\u6559\u5E7B\u672F\u9752\u70DF\u7C89\uFF0C\u6B63\u662F\u6BBF\u5185\u8BF8\u591A\u5F71\u5080\u5206\u8EAB\u5316\u5F62\u4E4B\u6E90\uFF0C\u53EF\u7528\u7EE3\u6625\u9707\u8361\u4E00\u4E3E\u9707\u6563\uFF01" },
        spot_vent: { label: "\u516B\u5366\u7834\u76FE\u79D8\u56FE", title: "\u516B\u5366\u7834\u76FE\u79D8\u56FE \xB7 \u653E\u5927\u955C\u627E\u7834\u7EFD", desc: "\u79FB\u52A8\u653E\u5927\u955C\u7EC6\u67E5\u516B\u5366\u9635\u56FE\uFF0C\u955C\u6846\u6CDB\u7EA2\u65F6\u70B9\u51FB\u300C\u4E2D\u592E\u6731\u7802\u9635\u773C\u300D\u5904\uFF01", art: "./assets/case3_array_scroll.png", targetX: 50, targetY: 50, radius: 24, clue: "\u79D8\u56FE\u6807\u660E\u5996\u9053\u62A4\u4F53\u91D1\u76FE\u754F\u7384\u94C1\u98DE\u9501\u4E0E\u9707\u8361\u91D1\u6CE2\uFF0C\u7834\u76FE\u540E\u5373\u53EF\u4E00\u4E3E\u64D2\u62FF\uFF01" }
      }
    }
  };
  function getActiveCase() {
    return CASE_CATALOG[state.activeChaseCase] || CASE_CATALOG.dingling;
  }
  function getExploreSpot(spotId) {
    return getActiveCase().spots[spotId] || CASE_CATALOG.dingling.spots[spotId];
  }
  var CASE_STATEMENTS = {
    dingling: {
      hu_zhenhai: [
        { text: "\u672B\u5C06\u9A7B\u5B88\u5929\u5BFF\u5C71\u5341\u4F59\u8F7D\uFF0C\u5E73\u65E5\u867D\u597D\u559D\u4E24\u53E3\u70E7\u5200\u5B50\uFF0C\u5374\u7EDD\u4E0D\u6562\u67D3\u6307\u7687\u9675\u91CD\u5668\uFF01", isLie: false },
        { text: "\u90A3\u4EAB\u6BBF\u95E8\u7F1D\u91CC\u7684\u534A\u679A\u91D1\u4E1D\u6960\u6728\u7B26\u724C\u7EDD\u975E\u672B\u5C06\u6240\u6709\uFF0C\u672B\u5C06\u4EA5\u521D\u4E00\u76F4\u5BF8\u6B65\u672A\u79BB\u795E\u9053\u5DE1\u9632\uFF01", isLie: true, hintEv: "ev_wood_token" },
        { text: "\u51B5\u4E14\u591C\u91CC\u96FE\u5927\u5929\u9ED1\uFF0C\u672B\u5C06\u5565\u4E5F\u6CA1\u77A7\u89C1\uFF0C\u66F4\u6CA1\u53BB\u8FC7\u89C2\u661F\u53F0\u9644\u8FD1\uFF01", isLie: true, hintEv: "ev_wine_bill" }
      ],
      shen_qingwu: [
        { text: "\u6C11\u5973\u5949\u5DE5\u90E8\u4E4B\u547D\u4FEE\u7F2E\u4EAB\u6BBF\u85FB\u4E95\u5F69\u753B\uFF0C\u620C\u672B\u6536\u5DE5\u540E\u4FBF\u5F84\u76F4\u56DE\u4E86\u5DE5\u68DA\u6B47\u606F\u3002", isLie: false },
        { text: "\u4EAB\u6BBF\u56DB\u58C1\u7686\u662F\u539A\u7816\u5B9E\u5899\uFF0C\u54EA\u6709\u4EC0\u4E48\u80FD\u901A\u5F80\u5BC6\u5BA4\u7684\u6697\u683C\u56FE\u7EB8\uFF1F\u5927\u4EBA\u5B9A\u662F\u542C\u4FE1\u6D41\u8A00\u4E86\u3002", isLie: true, hintEv: "ev_incense_ash" },
        { text: "\u897F\u5ECA\u90A3\u665A\u9759\u6084\u6084\u7684\uFF0C\u6C11\u5973\u65E2\u672A\u95FB\u89C1\u5F02\u9999\uFF0C\u4E5F\u4E0D\u66FE\u649E\u89C1\u4EFB\u4F55\u7A7F\u5B98\u888D\u4E4B\u4EBA\u3002", isLie: true, hintEv: "ev_incense_ash" }
      ],
      lu_chengen: [
        { text: "\u4E0B\u5B98\u4E43\u94A6\u5929\u76D1\u76D1\u526F\uFF0C\u79CB\u796D\u62E9\u5409\u4E43\u5206\u5185\u4E4B\u4E8B\uFF0C\u5C82\u4F1A\u884C\u6B64\u5BB5\u5C0F\u7A83\u76D7\u4E4B\u4E3E\uFF1F", isLie: false },
        { text: "\u4EA5\u521D\u4E0B\u5B98\u4E00\u76F4\u5728\u89C2\u661F\u53F0\u6821\u51C6\u66F4\u6F0F\uFF0C\u4ECE\u672A\u8E0F\u8DB3\u4EAB\u6BBF\u534A\u6B65\uFF0C\u9F99\u6D8E\u6C89\u9999\u66F4\u4E0E\u4EAB\u6BBF\u65E0\u5173\uFF01", isLie: true, hintEv: "ev_incense_ash" },
        { text: "\u81F3\u4E8E\u660E\u65E5\u5185\u5E9C\u590D\u9A8C\u82CD\u74A7\u7389\u572D\u6210\u8272\uFF0C\u4E0B\u5B98\u95EE\u5FC3\u65E0\u6127\uFF0C\u4E09\u5E74\u524D\u76D1\u9020\u5E76\u65E0\u4EFB\u4F55\u9690\u60C5\uFF01", isLie: true, hintEv: "ev_secret_letter" }
      ]
    },
    yongling: {
      hu_zhenhai: [
        { text: "\u5C0F\u7684\u9886\u7740\u5F1F\u5144\u4EEC\u5728\u6C38\u9675\u94F6\u5E93\u5916\u56F4\u5DE1\u591C\uFF0C\u7EB5\u7136\u7231\u8D2A\u4E24\u53E3\u9152\uFF0C\u4E5F\u7EDD\u4E0D\u6562\u52AB\u63A0\u7687\u9675\u5B98\u94F6\uFF01", isLie: false },
        { text: "\u94F6\u5E93\u94C1\u95E8\u7F1D\u91CC\u7684\u6B8B\u724C\u4E0E\u4E09\u68F1\u98DE\u9556\u5B9A\u662F\u5978\u4EBA\u683D\u8D43\uFF0C\u5C0F\u7684\u4EA5\u521D\u4E00\u76F4\u5BF8\u6B65\u672A\u79BB\u94F6\u5E93\uFF01", isLie: true, hintEv: "ev_wood_token" },
        { text: "\u591C\u91CC\u9ED1\u6F06\u6F06\u7684\uFF0C\u5C0F\u7684\u6CA1\u53BB\u8FC7\u660C\u5E73\u805A\u4E49\u6808\uFF0C\u66F4\u6CA1\u5728\u897F\u5ECA\u649E\u89C1\u4EC0\u4E48\u8FD0\u94F6\u9ED1\u5F71\uFF01", isLie: true, hintEv: "ev_wine_bill" }
      ],
      shen_qingwu: [
        { text: "\u4E0B\u5B98\u5949\u6237\u90E8\u4E4B\u547D\u6E05\u70B9\u94F6\u5E93\u8D26\u518C\uFF0C\u620C\u672B\u5C01\u5E93\u540E\u4FBF\u56DE\u4E86\u503C\u623F\u6838\u8D26\u3002", isLie: false },
        { text: "\u94F6\u5E93\u56DB\u58C1\u7686\u662F\u94C1\u76AE\u9752\u7816\uFF0C\u54EA\u6709\u4EC0\u4E48\u80FD\u901A\u5F80\u9675\u5916\u9A7F\u7AD9\u7684\u5730\u5E93\u6697\u9053\uFF1F\u5927\u4EBA\u83AB\u4FE1\u6D41\u8A00\u3002", isLie: true, hintEv: "ev_incense_ash" },
        { text: "\u897F\u5ECA\u90A3\u665A\u6BEB\u65E0\u52A8\u9759\uFF0C\u4E0B\u5B98\u65E2\u672A\u95FB\u89C1\u4E1C\u5382\u8FF7\u9B42\u9999\uFF0C\u4E5F\u4E0D\u66FE\u89C1\u9B4F\u6863\u5934\u711A\u70E7\u6B8B\u56FE\u3002", isLie: true, hintEv: "ev_incense_ash" }
      ],
      lu_chengen: [
        { text: "\u54B1\u5BB6\u5949\u65E8\u7763\u529E\u6C38\u9675\u4FEE\u7F2E\u6B3E\u9879\uFF0C\u5FE0\u541B\u62A5\u56FD\uFF0C\u5C82\u4F1A\u884C\u6B64\u76D1\u5B88\u81EA\u76D7\u4E4B\u4E3E\uFF1F", isLie: false },
        { text: "\u4EA5\u521D\u54B1\u5BB6\u4E00\u76F4\u5728\u4E1C\u5382\u503C\u623F\u6838\u8D26\uFF0C\u4ECE\u672A\u8E0F\u8DB3\u94F6\u5E93\u534A\u6B65\uFF0C\u90A3\u8FF7\u9999\u6B8B\u7089\u66F4\u4E0E\u54B1\u5BB6\u65E0\u5173\uFF01", isLie: true, hintEv: "ev_incense_ash" },
        { text: "\u81F3\u4E8E\u660E\u65E5\u6237\u90E8\u94A6\u5DEE\u5F00\u7BB1\u76D8\u5E93\uFF0C\u54B1\u5BB6\u95EE\u5FC3\u65E0\u6127\uFF0C\u5341\u4E07\u4E24\u5B98\u94F6\u7EDD\u65E0\u534A\u70B9\u94C5\u952D\u8C03\u5305\uFF01", isLie: true, hintEv: "ev_secret_letter" }
      ]
    },
    xuande: {
      hu_zhenhai: [
        { text: "\u672B\u5C06\u5B88\u536B\u5BA3\u5FB7\u5B9D\u6BBF\u591A\u5E74\uFF0C\u5FE0\u5FC3\u803F\u803F\uFF0C\u7EDD\u4E0D\u6562\u52FE\u7ED3\u5996\u9053\u7A83\u53D6\u5FA1\u8D50\u91D1\u5370\uFF01", isLie: false },
        { text: "\u91D1\u5370\u5C01\u5323\u65C1\u7684\u65AD\u724C\u4E0E\u96F7\u51FB\u9EC4\u7B26\u7EDD\u975E\u672B\u5C06\u9057\u843D\uFF0C\u672B\u5C06\u4EA5\u521D\u4E00\u76F4\u5BF8\u6B65\u672A\u79BB\u5B9D\u6BBF\uFF01", isLie: true, hintEv: "ev_wood_token" },
        { text: "\u591C\u91CC\u5927\u98CE\u522E\u5F97\u7D27\uFF0C\u672B\u5C06\u6CA1\u53BB\u8FC7\u57CE\u5916\u9152\u8086\uFF0C\u66F4\u6CA1\u5728\u6CD5\u575B\u77F3\u9636\u62FE\u8FC7\u4EC0\u4E48\u6731\u6279\u5BC6\u6298\uFF01", isLie: true, hintEv: "ev_wine_bill" }
      ],
      shen_qingwu: [
        { text: "\u6C11\u5973\u5949\u5C1A\u5B9D\u53F8\u4E4B\u547D\u6838\u9A8C\u5B9D\u5370\u52D8\u5408\uFF0C\u620C\u672B\u9A8C\u6BD5\u4FBF\u5F84\u76F4\u56DE\u4E86\u503C\u820D\u3002", isLie: false },
        { text: "\u5BA3\u5FB7\u5B9D\u6BBF\u94DC\u9501\u68EE\u4E25\uFF0C\u54EA\u6709\u4EC0\u4E48\u80FD\u76F4\u901A\u5370\u53F0\u7684\u516B\u5366\u6697\u683C\u79D8\u56FE\uFF1F", isLie: true, hintEv: "ev_incense_ash" },
        { text: "\u897F\u5ECA\u90A3\u665A\u5BC2\u9759\u65E0\u58F0\uFF0C\u6C11\u5973\u65E2\u672A\u95FB\u89C1\u9752\u70DF\u5E7B\u7C89\uFF0C\u4E5F\u4E0D\u66FE\u89C1\u7384\u51A5\u9053\u4EBA\u711A\u70E7\u9635\u56FE\u3002", isLie: true, hintEv: "ev_incense_ash" }
      ],
      lu_chengen: [
        { text: "\u8D2B\u9053\u4E43\u53D7\u9080\u4E3A\u51AC\u796D\u7948\u798F\u7684\u65B9\u5916\u4E4B\u4EBA\uFF0C\u5C82\u4F1A\u89CA\u89CE\u671D\u5EF7\u5FA1\u8D50\u7684\u5BA3\u5FB7\u91D1\u5370\uFF1F", isLie: false },
        { text: "\u4EA5\u521D\u8D2B\u9053\u4E00\u76F4\u5728\u6CD5\u575B\u4F5C\u6CD5\uFF0C\u4ECE\u672A\u8E0F\u8DB3\u5B9D\u6BBF\u534A\u6B65\uFF0C\u5996\u9635\u9752\u70DF\u5E7B\u7C89\u66F4\u4E0E\u5B9D\u6BBF\u65E0\u5173\uFF01", isLie: true, hintEv: "ev_incense_ash" },
        { text: "\u81F3\u4E8E\u660E\u65E5\u94A6\u5DEE\u590D\u9A8C\u5BA3\u5FB7\u91D1\u5370\u771F\u4F2A\uFF0C\u8D2B\u9053\u6E05\u767D\u5766\u8361\uFF0C\u7EDD\u65E0\u938F\u91D1\u94DC\u5370\u8C03\u5305\u4E4B\u4E8B\uFF01", isLie: true, hintEv: "ev_secret_letter" }
      ]
    }
  };
  function getSuspectStatements(suspectId) {
    const bank = CASE_STATEMENTS[state.activeChaseCase] || CASE_STATEMENTS.dingling;
    return bank[suspectId] || [];
  }
  var state = {
    session: null,
    scene: "explore",
    // 'explore' | 'trial'
    inspectedSpots: /* @__PURE__ */ new Set(),
    uncoveredSpots: /* @__PURE__ */ new Set(),
    currentInspectSpotId: null,
    inspectProgress: 0,
    inspectHolding: false,
    inspectRaf: null,
    currentSuspectId: "lu_chengen",
    statementIndex: 0,
    chaseController: null,
    chaseTriggered: false,
    activeChaseCase: "dingling",
    clearedChaseCases: /* @__PURE__ */ new Set(),
    dossierTab: "evidences",
    busy: false,
    newEvidenceIds: /* @__PURE__ */ new Set(),
    newTestimonyIds: /* @__PURE__ */ new Set(),
    unreadEvidences: false,
    unreadTestimonies: false,
    typewriterTimer: null,
    fullDialogueText: "",
    gavelActive: false,
    gavelPos: 0,
    gavelDir: 1,
    gavelRaf: null,
    gavelResolve: null,
    aiConfig: {
      enabled: false,
      baseUrl: "",
      apiKey: "",
      model: ""
    }
  };
  var el = {
    activeCasePill: document.getElementById("activeCasePill"),
    mainMenu: document.getElementById("mainMenu"),
    menuCaseGrid: document.getElementById("menuCaseGrid"),
    btnMenuStartStory: document.getElementById("btnMenuStartStory"),
    btnMenuEndless: document.getElementById("btnMenuEndless"),
    btnBackMenu: document.getElementById("btnBackMenu"),
    btnCenterScrollConfirm: document.getElementById("btnCenterScrollConfirm"),
    btnResultMenu: document.getElementById("btnResultMenu"),
    btnResultShare: document.getElementById("btnResultShare"),
    btnNextCase: document.getElementById("btnNextCase"),
    sceneSwitcher: document.getElementById("sceneSwitcher"),
    statusCluster: document.querySelector(".status-cluster"),
    chaseCaseSubtitle: document.getElementById("chaseCaseSubtitle"),
    cutsceneOverlay: document.getElementById("cutsceneOverlay"),
    cutsceneKicker: document.getElementById("cutsceneKicker"),
    cutsceneImg: document.getElementById("cutsceneImg"),
    cutsceneTitle: document.getElementById("cutsceneTitle"),
    cutsceneBody: document.getElementById("cutsceneBody"),
    btnCutsceneContinue: document.getElementById("btnCutsceneContinue"),
    brandMeta: document.getElementById("brandMeta"),
    chaseCaseHeading: document.getElementById("chaseCaseHeading"),
    sceneCurtain: document.getElementById("sceneCurtain"),
    curtainKicker: document.getElementById("curtainKicker"),
    curtainTitle: document.getElementById("curtainTitle"),
    tabSceneExplore: document.getElementById("tabSceneExplore"),
    tabSceneTrial: document.getElementById("tabSceneTrial"),
    tabSceneChase: document.getElementById("tabSceneChase"),
    exploreBadge: document.getElementById("exploreBadge"),
    sceneExplore: document.getElementById("sceneExplore"),
    sceneTrial: document.getElementById("sceneTrial"),
    sceneChase: document.getElementById("sceneChase"),
    chaseMount: document.getElementById("chaseMount"),
    chaseCaseTabs: document.getElementById("chaseCaseTabs"),
    btnChaseBackTrial: document.getElementById("btnChaseBackTrial"),
    btnChaseSkip: document.getElementById("btnChaseSkip"),
    exploreCanvas: document.getElementById("exploreCanvas"),
    exploreStatusText: document.getElementById("exploreStatusText"),
    exploreProgressText: document.getElementById("exploreProgressText"),
    btnGoTrial: document.getElementById("btnGoTrial"),
    inspectModal: document.getElementById("inspectModal"),
    inspectTitle: document.getElementById("inspectTitle"),
    inspectDesc: document.getElementById("inspectDesc"),
    inspectIconWrap: document.getElementById("inspectIconWrap"),
    inspectArtImg: document.getElementById("inspectArtImg"),
    inspectVeil: document.getElementById("inspectVeil"),
    inspectSearchControls: document.getElementById("inspectSearchControls"),
    inspectProgressFill: document.getElementById("inspectProgressFill"),
    btnInspectHold: document.getElementById("btnInspectHold"),
    inspectLens: document.getElementById("inspectLens"),
    inspectStampMark: document.getElementById("inspectStampMark"),
    inspectClueText: document.getElementById("inspectClueText"),
    inspectDoneFooter: document.getElementById("inspectDoneFooter"),
    btnInspectCollect: document.getElementById("btnInspectCollect"),
    btnToggleCompass: document.getElementById("btnToggleCompass"),
    compassCard: document.getElementById("compassCard"),
    btnStmtPrev: document.getElementById("btnStmtPrev"),
    btnStmtNext: document.getElementById("btnStmtNext"),
    stmtIndexLabel: document.getElementById("stmtIndexLabel"),
    btnCallOutLie: document.getElementById("btnCallOutLie"),
    verdictEvidenceStrip: document.getElementById("verdictEvidenceStrip"),
    timeStatPill: document.getElementById("timeStatPill"),
    authorityStatPill: document.getElementById("authorityStatPill"),
    timeLeftValue: document.getElementById("timeLeftValue"),
    timeBarFill: document.getElementById("timeBarFill"),
    authorityValue: document.getElementById("authorityValue"),
    authorityTokens: document.getElementById("authorityTokens"),
    suspectList: document.getElementById("suspectList"),
    dossierList: document.getElementById("dossierList"),
    evidenceCount: document.getElementById("evidenceCount"),
    testimonyCount: document.getElementById("testimonyCount"),
    unreadEvDot: document.getElementById("unreadEvDot"),
    unreadTestDot: document.getElementById("unreadTestDot"),
    tabEvidences: document.getElementById("tabEvidences"),
    tabTestimonies: document.getElementById("tabTestimonies"),
    stagePanel: document.getElementById("stagePanel"),
    vnArena: document.getElementById("vnArena"),
    vnDropHalo: document.getElementById("vnDropHalo"),
    portraitFrame: document.getElementById("portraitFrame"),
    suspectPortrait: document.getElementById("suspectPortrait"),
    emotionBadge: document.getElementById("emotionBadge"),
    suspectName: document.getElementById("suspectName"),
    suspectTitle: document.getElementById("suspectTitle"),
    defenseBox: document.getElementById("defenseBox"),
    defenseValue: document.getElementById("defenseValue"),
    defenseFill: document.getElementById("defenseFill"),
    breakthroughOverlay: document.getElementById("breakthroughOverlay"),
    stampKicker: document.getElementById("stampKicker"),
    breakthroughTitle: document.getElementById("breakthroughTitle"),
    centerMeterCutin: document.getElementById("centerMeterCutin"),
    cutinKicker: document.getElementById("cutinKicker"),
    cutinDelta: document.getElementById("cutinDelta"),
    cutinTitle: document.getElementById("cutinTitle"),
    cutinBarTrack: document.getElementById("cutinBarTrack"),
    cutinBarGhost: document.getElementById("cutinBarGhost"),
    cutinBarFill: document.getElementById("cutinBarFill"),
    cutinTransition: document.getElementById("cutinTransition"),
    vnDialogueBox: document.getElementById("vnDialogueBox"),
    vnSpeaker: document.getElementById("vnSpeaker"),
    vnDialogueMeta: document.getElementById("vnDialogueMeta"),
    vnDialogueText: document.getElementById("vnDialogueText"),
    btnOpenHistory: document.getElementById("btnOpenHistory"),
    historyModal: document.getElementById("historyModal"),
    historyList: document.getElementById("historyList"),
    askForm: document.getElementById("askForm"),
    askInput: document.getElementById("askInput"),
    quickQuestions: document.getElementById("quickQuestions"),
    hintText: document.getElementById("hintText"),
    btnAudio: document.getElementById("btnAudio"),
    btnAiConfig: document.getElementById("btnAiConfig"),
    aiStatusDot: document.getElementById("aiStatusDot"),
    aiModeLabel: document.getElementById("aiModeLabel"),
    btnRestart: document.getElementById("btnRestart"),
    btnVerdict: document.getElementById("btnVerdict"),
    btnCourtesy: document.getElementById("btnCourtesy"),
    btnPresent: document.getElementById("btnPresent"),
    btnConfront: document.getElementById("btnConfront"),
    btnPressure: document.getElementById("btnPressure"),
    pressureDesc: document.getElementById("pressureDesc"),
    btnToggleTally: document.getElementById("btnToggleTally"),
    btnToggleInquiry: document.getElementById("btnToggleInquiry"),
    tallyPopover: document.getElementById("tallyPopover"),
    inquiryPopover: document.getElementById("inquiryPopover"),
    btnCloseTally: document.getElementById("btnCloseTally"),
    btnCloseInquiry: document.getElementById("btnCloseInquiry"),
    gavelOverlay: document.getElementById("gavelOverlay"),
    gavelActionLabel: document.getElementById("gavelActionLabel"),
    gavelLeftImg: document.getElementById("gavelLeftImg"),
    gavelRightImg: document.getElementById("gavelRightImg"),
    gavelBlock: document.getElementById("gavelBlock"),
    gavelNeedle: document.getElementById("gavelNeedle"),
    btnGavelStrike: document.getElementById("btnGavelStrike"),
    compassStep: document.getElementById("compassStep"),
    compassBody: document.getElementById("compassBody"),
    btnCompassGo: document.getElementById("btnCompassGo"),
    centerScrollModal: document.getElementById("centerScrollModal"),
    centerScrollImg: document.getElementById("centerScrollImg"),
    centerScrollKicker: document.getElementById("centerScrollKicker"),
    centerScrollTitle: document.getElementById("centerScrollTitle"),
    centerScrollBody: document.getElementById("centerScrollBody"),
    culpritGrid: document.getElementById("culpritGrid"),
    introModal: document.getElementById("introModal"),
    btnStartCase: document.getElementById("btnStartCase"),
    pickerModal: document.getElementById("pickerModal"),
    pickerTitle: document.getElementById("pickerTitle"),
    pickerDesc: document.getElementById("pickerDesc"),
    pickerList: document.getElementById("pickerList"),
    verdictModal: document.getElementById("verdictModal"),
    verdictForm: document.getElementById("verdictForm"),
    verdictCulprit: document.getElementById("verdictCulprit"),
    verdictMethod: document.getElementById("verdictMethod"),
    verdictMotive: document.getElementById("verdictMotive"),
    resultModal: document.getElementById("resultModal"),
    resultRank: document.getElementById("resultRank"),
    resultScore: document.getElementById("resultScore"),
    resultTitle: document.getElementById("resultTitle"),
    rewardBounty: document.getElementById("rewardBounty"),
    rewardTitleGrant: document.getElementById("rewardTitleGrant"),
    achievementShelf: document.getElementById("achievementShelf"),
    resultMemorial: document.getElementById("resultMemorial"),
    resultTruth: document.getElementById("resultTruth"),
    btnPlayAgain: document.getElementById("btnPlayAgain"),
    aiModal: document.getElementById("aiModal"),
    aiConfigForm: document.getElementById("aiConfigForm"),
    aiEnabled: document.getElementById("aiEnabled"),
    aiBaseUrl: document.getElementById("aiBaseUrl"),
    aiApiKey: document.getElementById("aiApiKey"),
    aiModel: document.getElementById("aiModel"),
    toast: document.getElementById("toast")
  };
  function mountStaticIcons() {
    document.getElementById("iconHourglass").innerHTML = ICONS.hourglass;
    document.getElementById("iconAuthority").innerHTML = ICONS.authority;
    document.getElementById("iconSeal").innerHTML = ICONS.seal;
    document.getElementById("iconCourtesy").innerHTML = ICONS.courtesy;
    document.getElementById("iconPresent").innerHTML = ICONS.present;
    document.getElementById("iconConfront").innerHTML = ICONS.confront;
    document.getElementById("iconPressure").innerHTML = ICONS.pressure;
  }
  function openModal(m) {
    m?.classList.add("open");
  }
  function closeModal(m) {
    m?.classList.remove("open");
  }
  var toastTimer = null;
  function showToast(msg) {
    el.toast.textContent = msg;
    el.toast.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.add("hidden"), 2800);
  }
  function escapeHtml(str = "") {
    return String(str).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
  }
  async function api(path, options = {}) {
    const body = options.body ? JSON.parse(options.body) : {};
    if (path === "/api/session") {
      const session = createSession(body.caseId || "dingling");
      return { ok: true, session };
    }
    const mAction = path.match(/^\/api\/session\/([^/]+)\/action$/);
    if (mAction) {
      return await handleAction(mAction[1], body);
    }
    const mVerdict = path.match(/^\/api\/session\/([^/]+)\/verdict$/);
    if (mVerdict) {
      return evaluateVerdict(mVerdict[1], body);
    }
    throw new Error("\u672A\u77E5\u63A5\u53E3: " + path);
  }
  function getCurrentSuspect() {
    if (!state.session) return null;
    return state.session.suspects.find((s) => s.id === state.currentSuspectId) || state.session.suspects[0];
  }
  function playSceneCurtain(actTitle) {
    if (!el.sceneCurtain) return;
    const c = getActiveCase();
    el.curtainKicker.textContent = c.title;
    el.curtainTitle.textContent = actTitle;
    el.sceneCurtain.classList.remove("hidden");
    el.sceneCurtain.style.animation = "none";
    void el.sceneCurtain.offsetWidth;
    el.sceneCurtain.style.animation = "";
    setTimeout(() => el.sceneCurtain.classList.add("hidden"), 620);
  }
  var CASE_ORDER = ["dingling", "yongling", "xuande"];
  var centerScrollOnConfirm = null;
  function updateMenuStatuses() {
    CASE_ORDER.forEach((cid) => {
      const badge = document.getElementById(`menuStatus_${cid}`);
      if (!badge) return;
      const done = state.clearedChaseCases.has(cid);
      badge.textContent = done ? "\u5DF2\u7834\u6848 \u2713" : "\u5F85\u542F\u5C01";
      badge.classList.toggle("done", done);
    });
  }
  function showMainMenu() {
    if (state.chaseController) {
      state.chaseController.destroy();
      state.chaseController = null;
    }
    updateMenuStatuses();
    el.mainMenu?.classList.remove("hidden");
    sound.startMusic("menu");
    sound.setMode("menu");
  }
  function initMenuParticlesAndAudio() {
    const canvas = document.getElementById("menuParticles");
    if (canvas) {
      const ctx = canvas.getContext("2d");
      const resize = () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
      };
      resize();
      window.addEventListener("resize", resize);
      const embers = Array.from({ length: 68 }, () => ({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        r: 1.1 + Math.random() * 2.8,
        vy: 12 + Math.random() * 28,
        vx: (Math.random() - 0.5) * 14,
        phase: Math.random() * Math.PI * 2,
        warm: Math.random() < 0.72
      }));
      let last = performance.now();
      const tick = (ts) => {
        const dt = Math.min(0.05, (ts - last) / 1e3);
        last = ts;
        if (el.mainMenu && !el.mainMenu.classList.contains("hidden")) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          for (const p of embers) {
            p.phase += dt * 1.4;
            p.y -= p.vy * dt;
            p.x += (p.vx + Math.sin(p.phase) * 16) * dt;
            if (p.y < -12) {
              p.y = canvas.height + 12;
              p.x = Math.random() * canvas.width;
            }
            if (p.x < -12) p.x = canvas.width + 12;
            if (p.x > canvas.width + 12) p.x = -12;
            const alpha = 0.25 + 0.5 * (0.5 + 0.5 * Math.sin(p.phase * 1.6));
            const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3.2);
            grad.addColorStop(0, p.warm ? `rgba(255,224,148,${alpha})` : `rgba(255,112,86,${alpha})`);
            grad.addColorStop(1, "rgba(255,190,90,0)");
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r * 3.2, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
    const unlockMenuBgm = () => {
      if (el.mainMenu && !el.mainMenu.classList.contains("hidden")) {
        sound.startMusic("menu");
        sound.setMode("menu");
      }
      window.removeEventListener("pointerdown", unlockMenuBgm);
      window.removeEventListener("keydown", unlockMenuBgm);
    };
    window.addEventListener("pointerdown", unlockMenuBgm);
    window.addEventListener("keydown", unlockMenuBgm);
  }
  async function startEndlessFlow() {
    if (state.chaseController) {
      state.chaseController.destroy();
      state.chaseController = null;
    }
    el.mainMenu?.classList.add("hidden");
    sound.startMusic("chase");
    sound.setMode("chase");
    state.scene = "chase";
    el.sceneExplore.classList.add("hidden");
    el.sceneTrial.classList.add("hidden");
    el.sceneChase.classList.remove("hidden");
    el.sceneSwitcher?.classList.add("hidden");
    el.statusCluster?.classList.add("hidden");
    el.chaseCaseSubtitle?.classList.add("hidden");
    if (el.activeCasePill) el.activeCasePill.textContent = "\u65E0\u5C3D\u6A21\u5F0F \xB7 \u9526\u8863\u65E0\u53CC";
    if (el.brandMeta) el.brandMeta.textContent = "\u6BBF\u5185\u65E0\u53CC \xB7 \u6BCF\u6CE2\u4E09\u9009\u4E00\u6B66\u5B66\u5F3A\u5316 \xB7 \u62FE\u8FDE\u65A9\u88C2\u5B57\u56DE\u8840";
    if (el.chaseCaseHeading) el.chaseCaseHeading.textContent = "\u65E0\u5C3D\u6A21\u5F0F \xB7 \u6BBF\u5185\u65E0\u53CC";
    if (el.btnChaseBackTrial) el.btnChaseBackTrial.classList.add("hidden");
    if (el.btnChaseSkip) el.btnChaseSkip.classList.add("hidden");
    playSceneCurtain("\u65E0\u5C3D\u6A21\u5F0F \xB7 \u6BBF\u5185\u65E0\u53CC");
    el.chaseMount.innerHTML = '<div class="chase-loading">\u6B63\u5728\u5E03\u9635\u65E0\u5C3D\u65E0\u53CC\u4EAB\u6BBF\u2026\u2026</div>';
    try {
      const mod = await Promise.resolve().then(() => (init_endless(), endless_exports));
      state.chaseController = mod.startEndlessMinigame(el.chaseMount, {
        sound,
        onBackMenu: () => showMainMenu()
      });
    } catch (err) {
      el.chaseMount.innerHTML = '<div class="chase-loading">\u65E0\u5C3D\u6A21\u5F0F\u52A0\u8F7D\u5931\u8D25\uFF0C\u8BF7\u5237\u65B0\u91CD\u8BD5\u3002</div>';
    }
  }
  async function startCaseFlow(caseId = "dingling") {
    el.sceneSwitcher?.classList.remove("hidden");
    el.statusCluster?.classList.remove("hidden");
    el.chaseCaseSubtitle?.classList.remove("hidden");
    if (el.btnChaseBackTrial) el.btnChaseBackTrial.classList.remove("hidden");
    if (el.btnChaseSkip) el.btnChaseSkip.classList.remove("hidden");
    state.activeChaseCase = caseId;
    state.chaseTriggered = false;
    state.inspectedSpots.clear();
    state.uncoveredSpots.clear();
    el.mainMenu?.classList.add("hidden");
    sound.startMusic("explore");
    applyCaseMetadata();
    updateExploreProgress();
    await createNewSession();
    await switchScene("explore", true);
    playSceneCurtain("\u7B2C\u4E00\u5E55 \xB7 \u63D0\u706F\u9A8C\u7269");
    showToast(`\u5DF2\u542F\u5C01\u5377\u5B97\uFF1A${getActiveCase().title}`);
  }
  var cutsceneOnContinue = null;
  function playStoryCutscene({ kicker, img, title, body, btnText, onContinue }) {
    sound.playGavel(true);
    el.cutsceneKicker.textContent = kicker || "\u7D27 \u6025 \u53D8 \u6545";
    el.cutsceneImg.src = img || "./assets/portrait_lu.png";
    el.cutsceneTitle.textContent = title || "\u5267\u60C5\u63A8\u8FDB";
    el.cutsceneBody.innerHTML = highlightKeyTerms(body || "");
    el.btnCutsceneContinue.textContent = btnText || "\u7EE7\u7EED";
    cutsceneOnContinue = onContinue || null;
    el.cutsceneOverlay.classList.remove("hidden");
  }
  function updateLinearStepper(scene) {
    const order = { explore: 0, trial: 1, chase: 2 };
    const cur = order[scene] ?? 0;
    [
      { el: el.tabSceneExplore, idx: 0 },
      { el: el.tabSceneTrial, idx: 1 },
      { el: el.tabSceneChase, idx: 2 }
    ].forEach(({ el: tab, idx }) => {
      if (!tab) return;
      tab.classList.toggle("active", idx === cur);
      tab.classList.toggle("done", idx < cur);
      tab.classList.toggle("locked", idx > cur);
    });
  }
  function applyCaseMetadata() {
    const c = getActiveCase();
    if (el.activeCasePill) el.activeCasePill.textContent = c.title;
    if (el.brandMeta) el.brandMeta.textContent = c.meta;
    if (el.chaseCaseHeading) el.chaseCaseHeading.textContent = c.chaseHeading;
    if (el.exploreCanvas && c.exploreBg) {
      el.exploreCanvas.style.backgroundImage = `url('${c.exploreBg}')`;
    }
    if (el.exploreStatusText && state.inspectedSpots.size === 0) {
      el.exploreStatusText.textContent = c.exploreIntro;
    }
    el.exploreCanvas?.querySelectorAll(".hotspot").forEach((btn) => {
      const sp = c.spots[btn.dataset.spot];
      const lbl = btn.querySelector(".hotspot-label");
      if (sp && lbl) lbl.textContent = sp.label;
    });
  }
  async function switchScene(scene, skipCurtain = false) {
    if (state.scene === "chase" && scene !== "chase" && state.chaseController) {
      state.chaseController.destroy();
      state.chaseController = null;
    }
    const actNames = {
      explore: "\u7B2C\u4E00\u5E55 \xB7 \u63D0\u706F\u9A8C\u7269",
      trial: "\u7B2C\u4E8C\u5E55 \xB7 \u5317\u9547\u629A\u53F8\u5802\u5BA1",
      chase: "\u7B2C\u4E09\u5E55 \xB7 \u6BBF\u5185\u64D2\u51F6"
    };
    if (!skipCurtain && state.scene !== scene) {
      playSceneCurtain(actNames[scene] || "\u9526\u8863\u542C\u8F9E");
    }
    state.scene = scene;
    el.sceneExplore.classList.toggle("hidden", scene !== "explore");
    el.sceneTrial.classList.toggle("hidden", scene !== "trial");
    el.sceneChase.classList.toggle("hidden", scene !== "chase");
    updateLinearStepper(scene);
    if (scene === "explore") {
      sound.setMode("explore");
    } else if (scene === "trial") {
      const sp = getCurrentSuspect();
      sound.setMode(sp && sp.defense <= 50 ? "climax" : "trial");
      renderCurrentStatement();
    } else if (scene === "chase") {
      sound.setMode("chase");
      await mountChaseMinigame(state.activeChaseCase);
    }
  }
  function renderChaseCaseTabs() {
    el.chaseCaseTabs?.querySelectorAll(".chase-case-btn").forEach((btn) => {
      const cid = btn.dataset.chaseCase;
      btn.classList.toggle("active", cid === state.activeChaseCase);
      btn.classList.toggle("cleared", state.clearedChaseCases.has(cid));
    });
  }
  async function mountChaseMinigame(caseId = state.activeChaseCase) {
    state.activeChaseCase = caseId;
    renderChaseCaseTabs();
    if (state.chaseController) {
      state.chaseController.destroy();
      state.chaseController = null;
    }
    el.chaseMount.innerHTML = '<div class="chase-loading">\u6B63\u5728\u5E03\u9635\u660E\u4EE3\u4EAB\u6BBF\u8FFD\u6355\u573A\u2026\u2026</div>';
    try {
      const mod = await Promise.resolve().then(() => (init_chase(), chase_exports));
      state.chaseController = mod.startChaseMinigame(el.chaseMount, {
        caseId: state.activeChaseCase,
        sound,
        onWin: () => {
          state.clearedChaseCases.add(state.activeChaseCase);
          updateMenuStatuses();
          sound.playDiscover();
          showToast(`${getActiveCase().title} \u5143\u51F6\u5DF2\u5F53\u573A\u64D2\u83B7\uFF01\u8BF7\u5373\u523B\u5448\u9012\u5B9A\u6848\u594F\u758F\u9886\u8D4F\uFF01`);
          switchScene("trial", true);
          renderVerdictEvidenceStrip();
          setTimeout(() => openModal(el.verdictModal), 360);
        },
        onSkip: () => {
          switchScene("trial");
          renderVerdictEvidenceStrip();
          openModal(el.verdictModal);
        }
      });
    } catch (err) {
      el.chaseMount.innerHTML = '<div class="chase-loading">\u6BBF\u5185\u64D2\u51F6\u6A21\u5757\u6B63\u5728\u90E8\u7F72\u4E2D\uFF0C\u8BF7\u7A0D\u5019\u7247\u523B\u518D\u5207\u6362\u6848\u4EF6\u3002</div>';
    }
  }
  function setupLanternExplore() {
    el.exploreCanvas.addEventListener("pointermove", (e) => {
      const rect = el.exploreCanvas.getBoundingClientRect();
      el.exploreCanvas.style.setProperty("--lx", `${e.clientX - rect.left}px`);
      el.exploreCanvas.style.setProperty("--ly", `${e.clientY - rect.top}px`);
    });
    el.exploreCanvas.querySelectorAll(".hotspot").forEach((btn) => {
      btn.addEventListener("pointerenter", () => sound.playHover());
      btn.addEventListener("click", () => {
        sound.playPaper();
        openInspectModal(btn.dataset.spot);
      });
    });
    const startHold = () => {
      const id = state.currentInspectSpotId;
      if (!id || state.uncoveredSpots.has(id) || state.inspectProgress >= 100) return;
      state.inspectHolding = true;
      el.inspectIconWrap.classList.add("holding");
      tickInspectHold();
    };
    const stopHold = () => {
      state.inspectHolding = false;
      el.inspectIconWrap.classList.remove("holding");
      if (state.inspectRaf) cancelAnimationFrame(state.inspectRaf);
    };
    el.btnInspectHold?.addEventListener("pointerdown", startHold);
    window.addEventListener("pointerup", stopHold);
    window.addEventListener("keydown", (e) => {
      if (e.code === "Space" && el.inspectModal.classList.contains("open") && !state.inspectHolding) {
        const id = state.currentInspectSpotId;
        if (id && !state.uncoveredSpots.has(id)) {
          e.preventDefault();
          startHold();
        }
      }
    });
    window.addEventListener("keyup", (e) => {
      if (e.code === "Space" && el.inspectModal.classList.contains("open")) stopHold();
    });
    el.inspectIconWrap.addEventListener("pointermove", (e) => {
      const id = state.currentInspectSpotId;
      if (id && !state.uncoveredSpots.has(id)) {
        el.inspectLens.classList.add("hidden");
        return;
      }
      const spot = getExploreSpot(id);
      const rect = el.inspectIconWrap.getBoundingClientRect();
      const rx = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
      const ry = Math.max(0, Math.min(rect.height, e.clientY - rect.top));
      const px = rx / rect.width * 100;
      const py = ry / rect.height * 100;
      el.inspectLens.classList.remove("hidden");
      el.inspectLens.style.left = `${rx}px`;
      el.inspectLens.style.top = `${ry}px`;
      const zoom = 1.85;
      el.inspectLens.style.backgroundImage = `url('${el.inspectArtImg.src}')`;
      el.inspectLens.style.backgroundSize = `${rect.width * zoom}px ${rect.height * zoom}px`;
      el.inspectLens.style.backgroundPosition = `${56 - rx * zoom}px ${56 - ry * zoom}px`;
      if (spot && !state.inspectedSpots.has(id)) {
        const dist2 = Math.hypot(px - spot.targetX, py - spot.targetY);
        el.inspectLens.classList.toggle("lens-hot", dist2 <= spot.radius);
        el.inspectLens.classList.toggle("lens-warm", dist2 > spot.radius && dist2 <= spot.radius * 1.8);
      } else {
        el.inspectLens.classList.remove("lens-hot", "lens-warm");
      }
    });
    el.inspectIconWrap.addEventListener("pointerleave", () => {
      el.inspectLens.classList.add("hidden");
    });
    el.inspectIconWrap.addEventListener("click", (e) => {
      const id = state.currentInspectSpotId;
      const spot = getExploreSpot(id);
      if (!spot || !state.uncoveredSpots.has(id) || state.inspectedSpots.has(id)) return;
      const rect = el.inspectIconWrap.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width * 100;
      const py = (e.clientY - rect.top) / rect.height * 100;
      const dist2 = Math.hypot(px - spot.targetX, py - spot.targetY);
      if (dist2 <= spot.radius) {
        state.inspectedSpots.add(id);
        el.inspectStampMark.style.left = `${spot.targetX}%`;
        el.inspectStampMark.style.top = `${spot.targetY}%`;
        el.inspectStampMark.classList.remove("hidden");
        el.inspectClueText.innerHTML = highlightKeyTerms(spot.clue);
        el.inspectClueText.classList.add("revealed");
        el.inspectDoneFooter.classList.remove("hidden");
        el.inspectDesc.textContent = "\u7834\u7EFD\u5DF2\u67E5\u660E\uFF01\u70B9\u51FB\u300C\u6536\u5165\u6848\u5377\u300D\u7EE7\u7EED\u52D8\u9A8C\u3002";
        sound.playDiscover();
        fx.spawnBurstAtElement(el.inspectStampMark, "crimson");
        updateExploreProgress();
      } else {
        sound.playClick();
        el.inspectDesc.textContent = dist2 <= spot.radius * 1.8 ? "\u5F88\u63A5\u8FD1\u4E86\uFF01\u7559\u610F\u653E\u5927\u955C\u6CDB\u7EA2\u53D1\u5149\u5904\uFF0C\u518D\u70B9\u51FB\u7EC6\u67E5\uFF01" : "\u6B64\u5904\u5E76\u65E0\u660E\u663E\u5F02\u6837\uFF0C\u8BF7\u79FB\u52A8\u653E\u5927\u955C\u67E5\u770B\u6587\u7269\u5176\u4ED6\u90E8\u4F4D\u3002";
      }
    });
    el.btnInspectCollect.addEventListener("click", () => {
      sound.playClick();
      closeModal(el.inspectModal);
      updateExploreProgress();
    });
  }
  function tickInspectHold() {
    if (!state.inspectHolding) return;
    const prevBucket = Math.floor(state.inspectProgress / 25);
    state.inspectProgress = Math.min(100, state.inspectProgress + 3.2);
    const nextBucket = Math.floor(state.inspectProgress / 25);
    el.inspectProgressFill.style.width = `${state.inspectProgress}%`;
    el.inspectVeil.style.opacity = `${Math.max(0, 1 - state.inspectProgress / 100)}`;
    if (nextBucket > prevBucket && state.inspectProgress < 100) {
      sound.playInspectProgress(state.inspectProgress);
    }
    if (state.inspectProgress >= 100) {
      state.inspectHolding = false;
      el.inspectIconWrap.classList.remove("holding");
      el.inspectVeil.style.opacity = "0";
      el.inspectVeil.classList.add("hidden");
      el.inspectSearchControls.classList.add("hidden");
      state.uncoveredSpots.add(state.currentInspectSpotId);
      const spot = getExploreSpot(state.currentInspectSpotId);
      el.inspectDesc.textContent = `\u7B2C\u4E8C\u6B65\uFF1A${spot?.desc || "\u79FB\u52A8\u653E\u5927\u955C\u5BFB\u627E\u6587\u7269\u7834\u7EFD\u5904\u5E76\u70B9\u51FB\uFF01"}`;
      sound.playSwitch();
      fx.spawnBurstAtElement(el.inspectIconWrap, "gold");
      return;
    }
    state.inspectRaf = requestAnimationFrame(tickInspectHold);
  }
  function openInspectModal(spotId) {
    const spot = getExploreSpot(spotId);
    if (!spot) return;
    state.currentInspectSpotId = spotId;
    const done = state.inspectedSpots.has(spotId);
    const uncovered = done || state.uncoveredSpots.has(spotId);
    state.inspectProgress = uncovered ? 100 : 0;
    el.inspectTitle.textContent = spot.title;
    el.inspectArtImg.src = spot.art;
    el.inspectVeil.classList.toggle("hidden", uncovered);
    el.inspectVeil.style.opacity = uncovered ? "0" : "1";
    el.inspectSearchControls.classList.toggle("hidden", uncovered);
    el.inspectProgressFill.style.width = `${state.inspectProgress}%`;
    el.inspectLens.classList.add("hidden");
    el.inspectStampMark.style.left = `${spot.targetX}%`;
    el.inspectStampMark.style.top = `${spot.targetY}%`;
    el.inspectStampMark.classList.toggle("hidden", !done);
    el.inspectClueText.innerHTML = highlightKeyTerms(spot.clue);
    el.inspectClueText.classList.toggle("revealed", done);
    el.inspectDoneFooter.classList.toggle("hidden", !done);
    el.inspectDesc.textContent = done ? "\u6B64\u5904\u7834\u7EFD\u5DF2\u67E5\u660E\uFF0C\u53EF\u79FB\u52A8\u653E\u5927\u955C\u91CD\u6E29\u7EC6\u8282\u3002" : uncovered ? `\u7B2C\u4E8C\u6B65\uFF1A${spot.desc}` : "\u7B2C\u4E00\u6B65\uFF1A\u6309\u4F4F\u6309\u94AE\uFF08\u6216\u957F\u6309 Space\uFF09\u62E8\u5F00\u8868\u5C42\u641C\u51FA\u7269\u8BC1\uFF01";
    openModal(el.inspectModal);
  }
  function openEvidenceViewer(ev) {
    state.currentInspectSpotId = null;
    el.inspectTitle.textContent = ev.name;
    el.inspectDesc.textContent = `${ev.category} \xB7 \u79FB\u52A8\u9F20\u6807\u53EF\u7528\u653E\u5927\u955C\u7EC6\u770B\u6587\u7269\u7EB9\u7406`;
    el.inspectArtImg.src = getEvidenceArt(ev.id);
    el.inspectVeil.classList.add("hidden");
    el.inspectSearchControls.classList.add("hidden");
    el.inspectLens.classList.add("hidden");
    el.inspectStampMark.classList.add("hidden");
    el.inspectClueText.innerHTML = highlightKeyTerms(ev.detail || ev.summary);
    el.inspectClueText.classList.add("revealed");
    el.inspectDoneFooter.classList.remove("hidden");
    openModal(el.inspectModal);
  }
  function renderCurrentStatement() {
    const sp = getCurrentSuspect();
    if (!sp) return;
    if (sp.defense <= 0) {
      el.stmtIndexLabel.textContent = "\u5DF2\u753B\u62BC\u8BA4\u7F6A";
      playDialogue(sp.name, `\uFF08\u5782\u9996\u4E27\u6C14\u3001\u9762\u5982\u6B7B\u7070\uFF09\u5927\u4EBA\u4E0D\u5FC5\u518D\u5BA1\uFF0C\u7F6A\u81E3\u6240\u77E5\u6240\u4E3A\u7686\u5DF2\u5F53\u5802\u753B\u62BC\u62DB\u4F9B\uFF0C\u518D\u65E0\u534A\u5206\u9690\u7792\u2026\u2026`, "\u8BE5\u5ACC\u7591\u4EBA\u9632\u7EBF\u5DF2\u5F7B\u5E95\u51FB\u6E83");
      return;
    }
    const list = getSuspectStatements(sp.id);
    if (!list.length) return;
    const idx = (state.statementIndex % list.length + list.length) % list.length;
    state.statementIndex = idx;
    el.stmtIndexLabel.textContent = `\u8BC1\u8BCD ${idx + 1} / ${list.length}`;
    playDialogue(sp.name, `\u300C${list[idx].text}\u300D`, "\u7FFB\u9605\u8BC1\u8BCD\u63EA\u51FA\u8C0E\u8A00\uFF0C\u70B9\u51FB\u300C\u6233\u7A7F\u6B64\u53E5\u300D\u6216\u62D6\u5165\u7269\u8BC1\uFF01");
  }
  var CASE_VERDICT_OPTIONS = {
    dingling: {
      method: {
        hidden_passage_clock: "\u8C03\u5FEB\u89C2\u661F\u53F0\u66F4\u6F0F\u4F2A\u9020\u65F6\u8FB0\uFF0C\u501F\u897F\u58C1\u68C0\u4FEE\u6697\u683C\u7ED5\u8FC7\u5C01\u6761\u6F5C\u5165",
        bribe_guard: "\u8D3F\u8D42\u5B88\u9675\u5343\u6237\u80E1\u632F\u6D77\uFF0C\u591C\u534A\u5F00\u542F\u4EAB\u6BBF\u6B63\u95E8\u76D7\u53D6\u7389\u572D",
        roof_breakin: "\u591C\u6F5C\u4EAB\u6BBF\u5C4B\u810A\uFF0C\u63ED\u74E6\u7834\u7A97\u5760\u7EF3\u5165\u5BA4\u884C\u7A83"
      },
      motive: {
        cover_fake_jade: "\u4E09\u5E74\u524D\u79C1\u4EE5\u5CAB\u7389\u5077\u6362\u82CD\u74A7\uFF0C\u754F\u60E7\u660E\u65E5\u5185\u5E9C\u590D\u9A8C\u8D25\u9732\u800C\u6BC1\u8BC1",
        sell_treasure: "\u52FE\u7ED3\u4EAC\u5916\u9ED1\u5E02\u5DE8\u8D3E\uFF0C\u76D7\u5356\u82CD\u74A7\u7389\u572D\u725F\u53D6\u66B4\u5229",
        frame_rival: "\u4E0E\u5DE5\u90E8\u753B\u5E08\u6C88\u9752\u68A7\u7D20\u6709\u79C1\u6028\uFF0C\u84C4\u610F\u6784\u9677\u540C\u50DA"
      }
    },
    yongling: {
      method: {
        hidden_passage_clock: "\u8C03\u5FEB\u66F4\u6F0F\u4F2A\u9020\u65F6\u8FB0\uFF0C\u501F\u8FF7\u9B42\u6C89\u9999\u7089\u4E0E\u5730\u5E93\u6697\u9053\u8FD0\u8D70\u5341\u4E07\u4E24\u5B98\u94F6",
        bribe_guard: "\u8D3F\u8D42\u53DB\u9003\u756A\u5B50\u5934\u76EE\u8D75\u94C1\u8863\uFF0C\u591C\u534A\u5F00\u542F\u94F6\u5E93\u94C1\u95E8\u8FD0\u8D70\u5B98\u94F6",
        roof_breakin: "\u591C\u6F5C\u6C38\u9675\u94F6\u5E93\u5C4B\u810A\uFF0C\u64AC\u5F00\u6C14\u7A97\u540A\u8FD0\u5341\u4E07\u4E24\u5B98\u94F6"
      },
      motive: {
        cover_fake_jade: "\u65E9\u5E74\u8D2A\u58A8\u5B98\u94F6\u4EE5\u6697\u7070\u94C5\u952D\u5145\u6570\uFF0C\u754F\u60E7\u660E\u65E5\u94A6\u5DEE\u76D8\u5E93\u8D25\u9732\u706D\u8FF9",
        sell_treasure: "\u52FE\u7ED3\u9675\u5916\u9A6C\u5E2E\uFF0C\u76D7\u5356\u6C38\u9675\u4FEE\u7F2E\u5B98\u94F6\u4E2D\u9971\u79C1\u56CA",
        frame_rival: "\u4E0E\u6237\u90E8\u94F6\u5E93\u4E3B\u4E8B\u5468\u660E\u8FDC\u7D20\u6709\u79C1\u6028\uFF0C\u84C4\u610F\u6784\u9677\u593A\u6743"
      }
    },
    xuande: {
      method: {
        hidden_passage_clock: "\u8C03\u5FEB\u6CD5\u575B\u6F0F\u523B\u4F2A\u9020\u65F6\u8FB0\uFF0C\u501F\u9752\u70DF\u5E7B\u7C89\u4E0E\u5B9D\u6BBF\u516B\u5366\u6697\u683C\u6F5C\u5165\u7A83\u5370",
        bribe_guard: "\u8D3F\u8D42\u5B88\u5370\u6821\u5C09\u79E6\u767E\u5DDD\uFF0C\u591C\u534A\u5F00\u6BBF\u95E8\u76D7\u8D70\u5BA3\u5FB7\u91D1\u5370",
        roof_breakin: "\u591C\u65BD\u8F7B\u529F\u8DC3\u4E0A\u5B9D\u6BBF\u5C4B\u810A\uFF0C\u7834\u7A97\u76D7\u53D6\u5FA1\u8D50\u5BA3\u5FB7\u91D1\u5370"
      },
      motive: {
        cover_fake_jade: "\u4E09\u5E74\u524D\u4EE5\u938F\u91D1\u94DC\u5370\u5077\u6362\u771F\u5370\uFF0C\u754F\u60E7\u660E\u65E5\u94A6\u5DEE\u9A8C\u5370\u8D25\u9732\u706D\u8FF9",
        sell_treasure: "\u76D7\u53D6\u5FA1\u8D50\u5BA3\u5FB7\u91D1\u5370\u53D8\u5356\u7B79\u96C6\u767D\u83B2\u6559\u519B\u8D44",
        frame_rival: "\u4E0E\u5C1A\u5B9D\u53F8\u5973\u53F8\u5370\u6797\u6E05\u664F\u7D20\u6709\u79EF\u6028\uFF0C\u84C4\u610F\u6784\u9677\u593A\u6743"
      }
    }
  };
  function renderVerdictEvidenceStrip() {
    if (!state.session || !el.verdictEvidenceStrip) return;
    const evs = state.session.evidences.filter((e) => e.unlocked);
    el.verdictEvidenceStrip.innerHTML = evs.map((ev) => `
      <div class="verdict-ev-chip" title="${escapeHtml(ev.summary)}">
        <img src="${escapeHtml(getEvidenceArt(ev.id))}" alt="${escapeHtml(ev.name)}" />
        <span>${escapeHtml(ev.name.slice(0, 6))}</span>
      </div>
    `).join("");
    const opts = CASE_VERDICT_OPTIONS[state.activeChaseCase] || CASE_VERDICT_OPTIONS.dingling;
    if (el.verdictMethod) {
      Array.from(el.verdictMethod.options).forEach((o) => {
        if (opts.method[o.value]) o.textContent = opts.method[o.value];
      });
    }
    if (el.verdictMotive) {
      Array.from(el.verdictMotive.options).forEach((o) => {
        if (opts.motive[o.value]) o.textContent = opts.motive[o.value];
      });
    }
  }
  function updateExploreProgress() {
    const count = state.inspectedSpots.size;
    const remain = Math.max(0, 4 - count);
    el.exploreBadge.textContent = `${count}/4`;
    el.exploreProgressText.textContent = `\u5DF2\u9A8C\u660E ${count} / 4`;
    el.exploreCanvas.querySelectorAll(".hotspot").forEach((btn) => {
      btn.classList.toggle("done", state.inspectedSpots.has(btn.dataset.spot));
    });
    if (count >= 4) {
      el.exploreStatusText.textContent = "4 \u5904\u73B0\u573A\u7834\u7EFD\u5DF2\u6089\u6570\u67E5\u660E\uFF01\u8BF7\u5373\u523B\u79FB\u6B65\u300C\u5317\u9547\u629A\u53F8\u5802\u5BA1\u300D\u63D0\u5BA1\u6D89\u6848\u4EBA\u7B49\uFF01";
      el.btnGoTrial.disabled = false;
      el.btnGoTrial.textContent = "\u9A8C\u7269\u5DF2\u6BD5 \xB7 \u5347\u5802\u63D0\u5BA1 \u2192";
      el.btnGoTrial.classList.add("ready-pulse");
    } else {
      el.btnGoTrial.disabled = true;
      el.btnGoTrial.textContent = `\u5C1A\u4F59 ${remain} \u5904\u5F85\u9A8C`;
      el.btnGoTrial.classList.remove("ready-pulse");
      if (count > 0) {
        el.exploreStatusText.textContent = `\u5DF2\u67E5\u660E ${count} / 4 \u5904\u7834\u7EFD\uFF0C\u8BF7\u7EE7\u7EED\u63D0\u706F\u67E5\u5B8C\u5269\u4F59 ${remain} \u5904\u540E\u5373\u53EF\u5347\u5802\uFF01`;
      }
    }
  }
  function computeCompass() {
    const s = state.session;
    if (!s) return null;
    const hasEv = (id) => s.evidences.some((e) => e.id === id && e.unlocked);
    const hasTest = (id) => s.testimonies.some((t) => t.id === id);
    const evName = (id) => s.evidences.find((e) => e.id === id)?.name || id;
    const getSp = (id) => s.suspects.find((x) => x.id === id);
    const hu = getSp("hu_zhenhai");
    const shen = getSp("shen_qingwu");
    const lu = getSp("lu_chengen");
    if (!hasEv("ev_wine_bill")) {
      return {
        step: "\u7EBF\u7D22 1 / 5",
        body: `\u5148\u63D0\u5BA1${hu?.name || "\u5B88\u536B"}\uFF0C\u5411\u5176\u51FA\u793A\u300C${evName("ev_wood_token")}\u300D\uFF0C\u67E5\u6E05\u95E8\u7F1D\u6B8B\u8BC1\u7684\u6765\u5386\uFF01`,
        targetSuspectId: "hu_zhenhai",
        recommendEvidenceId: "ev_wood_token",
        btnLabel: `\u53BB\u5BA1${hu?.name || "\u5B88\u536B"}`
      };
    }
    if (!hasEv("ev_secret_letter")) {
      return {
        step: "\u7EBF\u7D22 2 / 5",
        body: hu && hu.defense <= 50 ? `${hu.name}\u5FC3\u9632\u5DF2\u52A8\u6447\uFF01\u8D81\u70ED\u51FA\u793A\u300C${evName("ev_wine_bill")}\u300D\u6216\u53D1\u52A8\u300C\u7EE3\u6625\u5A01\u538B\u300D\uFF0C\u903C\u51FA\u5173\u952E\u5BC6\u4EF6\uFF01` : `\u7EE7\u7EED\u63D0\u5BA1${hu?.name || "\u5B88\u536B"}\uFF0C\u51FA\u793A\u300C${evName("ev_wine_bill")}\u300D\u8FFD\u95EE\u5176\u591C\u91CC\u62FE\u5F97\u4F55\u7269\uFF01`,
        targetSuspectId: "hu_zhenhai",
        recommendEvidenceId: "ev_wine_bill",
        btnLabel: `\u7EE7\u7EED\u5BA1${hu?.name || "\u5B88\u536B"}`
      };
    }
    if (!hasEv("ev_blueprint")) {
      return {
        step: "\u7EBF\u7D22 3 / 5",
        body: shen && !hasTest("t_shen_2") ? `\u8F6C\u5BA1${shen.name}\uFF0C\u5148\u70B9\u300C\u4EE5\u793C\u76F8\u5F85\u300D\u6216\u51FA\u793A\u300C${evName("ev_jade_record")}\u300D\u5378\u4E0B\u6212\u5FC3\uFF0C\u518D\u4EE5\u300C${evName("ev_incense_ash")}\u300D\u7834\u9632\uFF01` : `${shen?.name || "\u77E5\u60C5\u4EBA"}\u5DF2\u677E\u53E3\uFF01\u5411\u5176\u51FA\u793A\u300C${evName("ev_incense_ash")}\u300D\uFF0C\u5957\u51FA\u300C${evName("ev_blueprint")}\u300D\uFF01`,
        targetSuspectId: "shen_qingwu",
        recommendEvidenceId: shen && hasTest("t_shen_2") ? "ev_incense_ash" : "ev_jade_record",
        btnLabel: `\u53BB\u5BA1${shen?.name || "\u77E5\u60C5\u4EBA"}`
      };
    }
    if (lu && lu.defense > 0) {
      let nextEv = "ev_secret_letter";
      if (!hasTest("t_lu_2")) {
        nextEv = "ev_incense_ash";
      } else if (!hasTest("t_lu_3")) {
        nextEv = "ev_blueprint";
      } else {
        nextEv = "ev_secret_letter";
      }
      return {
        step: "\u7EBF\u7D22 4 / 5",
        body: `\u6240\u6709\u7EBF\u7D22\u76F4\u6307\u771F\u51F6${lu.name}\uFF01\u63D0\u5BA1\u4ED6\u5E76\u51FA\u793A\u300C${evName(nextEv)}\u300D\u51FB\u7834\u5176\u5FC3\u7406\u9632\u7EBF\uFF01`,
        targetSuspectId: "lu_chengen",
        recommendEvidenceId: nextEv,
        btnLabel: `\u63D0\u5BA1${lu.name}`
      };
    }
    if (!state.clearedChaseCases.has(state.activeChaseCase)) {
      return {
        step: "\u7EC8\u5C40 \xB7 \u64D2\u51F6",
        body: `\u771F\u51F6${lu?.name || ""}\u5FC3\u9632\u5F7B\u5E95\u5D29\u6E83\uFF0C\u6380\u7FFB\u6848\u51E0\u4F01\u56FE\u593A\u8DEF\u800C\u9003\uFF01\u7ACB\u523B\u62D4\u5200\u8FDB\u5165\u300C\u4E09 \xB7 \u6BBF\u5185\u64D2\u51F6\u300D\u5C06\u5176\u751F\u64D2\uFF01`,
        targetSuspectId: null,
        recommendEvidenceId: null,
        goChase: true,
        btnLabel: "\u2694\uFE0F \u62D4\u5200\u64D2\u51F6"
      };
    }
    return {
      step: "\u7EC8\u5C40 5 / 5",
      body: "\u771F\u51F6\u5DF2\u5F53\u573A\u64D2\u83B7\uFF01\u771F\u76F8\u5927\u767D\uFF0C\u7ACB\u523B\u70B9\u51FB\u53F3\u4E0A\u89D2\u300C\u5448\u9012\u594F\u758F\u300D\u6307\u8BA4\u771F\u51F6\u5C01\u8D4F\u7ED3\u6848\uFF01",
      targetSuspectId: null,
      recommendEvidenceId: null,
      openVerdict: true,
      btnLabel: "\u7ACB\u523B\u5448\u9012\u594F\u758F"
    };
  }
  function showCenterScroll({ img, kicker, title, body, confirmText = "\u660E\u767D\uFF0C\u7EE7\u7EED\u5BA1\u8BAF", onConfirm = null }) {
    sound.playPaper();
    const src = img || "./assets/bg_hall.png";
    el.centerScrollImg.src = src;
    const mediaBox = el.centerScrollImg.closest(".center-scroll-media");
    if (mediaBox) {
      mediaBox.classList.toggle("is-portrait", src.includes("portrait_"));
    }
    el.centerScrollKicker.textContent = kicker || "\u7834\u7EFD\u51FB\u7834 \xB7 \u5173\u952E\u62DB\u4F9B";
    el.centerScrollTitle.textContent = title || "\u5173\u952E\u7EBF\u7D22";
    el.centerScrollBody.innerHTML = highlightKeyTerms(body || "");
    if (el.btnCenterScrollConfirm) el.btnCenterScrollConfirm.textContent = confirmText;
    centerScrollOnConfirm = onConfirm;
    openModal(el.centerScrollModal);
  }
  function runGavelQte(actionLabel, leftImgUrl) {
    return new Promise((resolve) => {
      state.gavelActive = true;
      state.gavelPos = 10;
      state.gavelDir = 1;
      state.gavelResolve = resolve;
      el.gavelActionLabel.textContent = actionLabel;
      const sp = getCurrentSuspect();
      el.gavelLeftImg.src = leftImgUrl || "./assets/ev_wood_token.png";
      el.gavelRightImg.src = sp ? sp.portrait : "./assets/portrait_lu.png";
      el.gavelBlock.classList.remove("slam");
      el.gavelOverlay.classList.remove("hidden");
      const sweet = el.gavelOverlay.querySelector(".gavel-sweetspot");
      sound.setMode("climax");
      const loop = () => {
        if (!state.gavelActive) return;
        state.gavelPos += state.gavelDir * 1.22;
        if (state.gavelPos >= 94) {
          state.gavelPos = 94;
          state.gavelDir = -1;
        }
        if (state.gavelPos <= 6) {
          state.gavelPos = 6;
          state.gavelDir = 1;
        }
        el.gavelNeedle.style.left = `${state.gavelPos}%`;
        const inZone = state.gavelPos >= 30 && state.gavelPos <= 70;
        sweet?.classList.toggle("in-zone", inZone);
        el.btnGavelStrike.classList.toggle("ready-pulse", inZone);
        state.gavelRaf = requestAnimationFrame(loop);
      };
      state.gavelRaf = requestAnimationFrame(loop);
    });
  }
  function triggerGavelStrike() {
    if (!state.gavelActive) return;
    state.gavelActive = false;
    if (state.gavelRaf) cancelAnimationFrame(state.gavelRaf);
    const perfect = state.gavelPos >= 30 && state.gavelPos <= 70;
    el.gavelBlock.classList.add("slam");
    sound.playGavel(perfect);
    fx.spawnBurstAtElement(el.gavelBlock, perfect ? "crimson" : "gold");
    const resolve = state.gavelResolve;
    state.gavelResolve = null;
    setTimeout(() => {
      el.gavelOverlay.classList.add("hidden");
      resolve?.(perfect);
    }, 240);
  }
  function playDialogue(speaker, text, meta = "\u70B9\u51FB\u5BF9\u8BDD\u533A\u53EF\u5FEB\u8FDB") {
    if (state.typewriterTimer) clearInterval(state.typewriterTimer);
    el.vnSpeaker.textContent = speaker;
    el.vnDialogueMeta.textContent = meta;
    state.fullDialogueText = text;
    el.vnDialogueText.textContent = "";
    let idx = 0;
    state.typewriterTimer = setInterval(() => {
      idx += 3;
      if (idx >= text.length) {
        el.vnDialogueText.innerHTML = highlightKeyTerms(text);
        clearInterval(state.typewriterTimer);
        state.typewriterTimer = null;
      } else {
        el.vnDialogueText.textContent = text.slice(0, idx);
      }
    }, 20);
  }
  function finishDialogueImmediately() {
    if (state.typewriterTimer) {
      clearInterval(state.typewriterTimer);
      state.typewriterTimer = null;
      el.vnDialogueText.innerHTML = highlightKeyTerms(state.fullDialogueText);
    }
  }
  function triggerActorPose(poseClass) {
    el.portraitFrame.classList.remove("act-speak", "act-flinch", "act-defend");
    void el.portraitFrame.offsetWidth;
    el.portraitFrame.classList.add(poseClass);
  }
  function spawnCustomBubble(text) {
    const rect = el.portraitFrame.getBoundingClientRect();
    const node = document.createElement("div");
    node.className = "emotion-bubble";
    node.textContent = text;
    node.style.left = `${rect.right - 24}px`;
    node.style.top = `${rect.top + 38}px`;
    document.body.appendChild(node);
    setTimeout(() => node.remove(), 1400);
  }
  function triggerCameraZoom() {
    el.vnArena.classList.add("cam-zoom");
    setTimeout(() => el.vnArena.classList.remove("cam-zoom"), 520);
  }
  async function createNewSession() {
    state.busy = true;
    try {
      const data = await api("/api/session", {
        method: "POST",
        body: JSON.stringify({ caseId: state.activeChaseCase || "dingling" })
      });
      state.session = data.session;
      state.currentSuspectId = state.session.suspects[0].id;
      state.newEvidenceIds.clear();
      state.newTestimonyIds.clear();
      state.unreadEvidences = false;
      state.unreadTestimonies = false;
      state.inspectedSpots.clear();
      state.uncoveredSpots.clear();
      updateExploreProgress();
      renderAll();
      const lastLog = state.session.logs[state.session.logs.length - 1];
      if (lastLog) playDialogue(lastLog.speaker, lastLog.text);
    } catch (err) {
      showToast(err.message);
    } finally {
      state.busy = false;
    }
  }
  function renderHeader() {
    const s = state.session;
    if (!s) return;
    el.timeLeftValue.textContent = `${s.timeLeft} / ${s.maxTime} \u523B`;
    el.timeBarFill.style.width = `${Math.max(0, s.timeLeft / s.maxTime * 100)}%`;
    el.timeStatPill.classList.toggle("alert-danger", s.timeLeft <= 3);
    el.authorityValue.textContent = `${s.authority} / ${s.maxAuthority}`;
    el.authorityStatPill.classList.toggle("alert-danger", s.authority <= 1);
    el.authorityTokens.innerHTML = Array.from({ length: s.maxAuthority }, (_, i) => {
      return `<span class="auth-token ${i >= s.authority ? "spent" : ""}"></span>`;
    }).join("");
    const llmOn = state.aiConfig.enabled && Boolean(state.aiConfig.apiKey.trim());
    el.aiStatusDot.classList.toggle("llm-on", llmOn);
    el.aiModeLabel.textContent = llmOn ? "LLM \u589E\u5F3A" : "\u672C\u5730\u5F15\u64CE";
  }
  function renderSuspects() {
    const s = state.session;
    if (!s) return;
    const compass = computeCompass();
    el.suspectList.innerHTML = s.suspects.map((sp) => {
      const em = EMOTION_META[sp.emotion] || EMOTION_META.calm;
      const pct = Math.max(0, Math.min(100, Math.round(sp.defense / sp.maxDefense * 100)));
      const active = sp.id === state.currentSuspectId ? "active" : "";
      const isRec = compass && compass.targetSuspectId === sp.id && sp.id !== state.currentSuspectId;
      return `
        <button class="suspect-card ${active} ${isRec ? "guide-recommend" : ""}" data-suspect-id="${sp.id}">
          <img class="suspect-thumb" src="${escapeHtml(sp.portrait)}" alt="${escapeHtml(sp.name)}" />
          <div class="suspect-card-info">
            <div class="suspect-card-top">
              <span class="suspect-card-name">${escapeHtml(sp.name)}</span>
              ${isRec ? '<span class="recommend-tag">\u8350</span>' : `<span class="emotion-pill ${em.cls}">${em.label}</span>`}
            </div>
            <div class="suspect-card-role">${escapeHtml(sp.title)} \xB7 \u9632\u7EBF ${sp.defense}</div>
            <div class="mini-bar"><div class="mini-bar-fill ${pct <= 40 ? "low" : ""}" style="width:${pct}%"></div></div>
          </div>
        </button>
      `;
    }).join("");
    el.suspectList.querySelectorAll(".suspect-card").forEach((btn) => {
      btn.addEventListener("click", () => {
        sound.playSwitch();
        state.currentSuspectId = btn.dataset.suspectId;
        state.statementIndex = 0;
        renderAll();
        const sp = getCurrentSuspect();
        if (sp) {
          triggerActorPose("act-speak");
          renderCurrentStatement();
          if (state.scene === "trial") sound.setMode(sp.defense <= 50 ? "climax" : "trial");
        }
      });
    });
  }
  function getRecommendedEvidenceForCurrentSuspect() {
    const s = state.session;
    const sp = getCurrentSuspect();
    if (!s || !sp || sp.defense <= 0) return null;
    const hasEv = (id) => s.evidences.some((e) => e.id === id && e.unlocked);
    const hasTest = (id) => s.testimonies.some((t) => t.id === id);
    if (sp.id === "hu_zhenhai") {
      if (!hasEv("ev_wine_bill")) return "ev_wood_token";
      if (!hasEv("ev_secret_letter")) return "ev_wine_bill";
      return null;
    }
    if (sp.id === "shen_qingwu") {
      if (!hasEv("ev_blueprint")) {
        return !hasTest("t_shen_2") ? "ev_jade_record" : "ev_incense_ash";
      }
      return null;
    }
    if (sp.id === "lu_chengen") {
      if (!hasTest("t_lu_2")) return "ev_incense_ash";
      if (!hasTest("t_lu_3") && hasEv("ev_blueprint")) return "ev_blueprint";
      if (hasEv("ev_secret_letter")) return "ev_secret_letter";
      if (hasEv("ev_blueprint") && !hasTest("t_lu_3")) return "ev_blueprint";
      return null;
    }
    return null;
  }
  function renderDossier() {
    const s = state.session;
    if (!s) return;
    const unlockedEvs = s.evidences.filter((e) => e.unlocked);
    el.evidenceCount.textContent = `${unlockedEvs.length}/${s.evidences.length}`;
    el.testimonyCount.textContent = `${s.testimonies.length}`;
    el.tabEvidences.classList.toggle("active", state.dossierTab === "evidences");
    el.tabTestimonies.classList.toggle("active", state.dossierTab === "testimonies");
    el.unreadEvDot.classList.toggle("hidden", !state.unreadEvidences);
    el.unreadTestDot.classList.toggle("hidden", !state.unreadTestimonies);
    const recEvId = getRecommendedEvidenceForCurrentSuspect();
    if (state.dossierTab === "evidences") {
      el.dossierList.innerHTML = unlockedEvs.map((ev) => {
        const isNew = state.newEvidenceIds.has(ev.id);
        const isRec = recEvId === ev.id;
        return `
        <div class="dossier-item ${isNew ? "is-new" : ""} ${isRec ? "guide-recommend" : ""}" draggable="true" data-drag-type="evidence" data-drag-id="${ev.id}">
          <div class="evidence-art-banner" data-view-ev="${ev.id}" title="\u70B9\u51FB\u653E\u5927\u68C0\u89C6\u6587\u7269\u7EC6\u8282">
            <img src="${escapeHtml(getEvidenceArt(ev.id))}" alt="${escapeHtml(ev.name)}" />
            ${isRec ? '<span class="new-badge" style="background:#dfa958;color:#1d1109;">\u63A8\u8350\u51FA\u793A</span>' : isNew ? '<span class="new-badge">NEW</span>' : ""}
          </div>
          <div class="evidence-card-foot">
            <div class="evidence-card-meta">
              <div class="dossier-title">${escapeHtml(ev.name)}</div>
              <div class="evidence-card-sub">${escapeHtml(ev.summary)}</div>
            </div>
            <button class="mini-action-btn" data-quick-present="${ev.id}">\u62CD\u6848\u51FA\u793A</button>
          </div>
        </div>
      `;
      }).join("");
      el.dossierList.querySelectorAll("[data-view-ev]").forEach((box2) => {
        box2.addEventListener("click", () => {
          const ev = unlockedEvs.find((x) => x.id === box2.dataset.viewEv);
          if (ev) {
            sound.playClick();
            openEvidenceViewer(ev);
          }
        });
      });
      el.dossierList.querySelectorAll("[data-quick-present]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          state.newEvidenceIds.delete(btn.dataset.quickPresent);
          performActionWithQte({ actionType: "present", evidenceId: btn.dataset.quickPresent }, "\u62CD\u6848\u4EAE\u8BC1 \xB7 \u60CA\u5802\u5BF9\u51B3");
        });
      });
    } else {
      el.dossierList.innerHTML = s.testimonies.map((t) => {
        const isNew = state.newTestimonyIds.has(t.id);
        const avatar = getSuspectTheme(t.suspectId)?.portrait || SUSPECT_PORTRAIT_MAP[t.suspectId] || "./assets/portrait_lu.png";
        return `
        <div class="dossier-item ${isNew ? "is-new" : ""}" draggable="true" data-drag-type="testimony" data-drag-id="${t.id}">
          <div class="dossier-item-row">
            <img class="suspect-thumb" src="${avatar}" alt="${escapeHtml(t.suspectName)}" />
            <div class="dossier-main">
              <div class="dossier-item-head">
                <span class="dossier-title">${escapeHtml(t.title)}</span>
                ${isNew ? '<span class="new-badge">NEW</span>' : `<span class="dossier-cat">${escapeHtml(t.suspectName)}</span>`}
              </div>
              <p class="dossier-body">\u300C${highlightKeyTerms(t.content)}\u300D</p>
              <div class="dossier-action-row">
                <button class="mini-action-btn" data-quick-confront="${t.id}">\u4EE5\u6B64\u5BF9\u8D28</button>
              </div>
            </div>
          </div>
        </div>
      `;
      }).join("");
      el.dossierList.querySelectorAll("[data-quick-confront]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.newTestimonyIds.delete(btn.dataset.quickConfront);
          performActionWithQte({ actionType: "confront", testimonyId: btn.dataset.quickConfront }, "\u53E3\u4F9B\u5BF9\u8D28 \xB7 \u63ED\u7A7F\u8C0E\u8A00");
        });
      });
    }
    el.dossierList.querySelectorAll('[draggable="true"]').forEach((card) => {
      card.addEventListener("dragstart", (e) => {
        sound.playDragStart();
        e.dataTransfer.setData("text/plain", JSON.stringify({
          type: card.dataset.dragType,
          id: card.dataset.dragId
        }));
      });
    });
  }
  function renderStage() {
    const sp = getCurrentSuspect();
    if (!sp) return;
    const em = EMOTION_META[sp.emotion] || EMOTION_META.calm;
    const pct = Math.max(0, Math.min(100, Math.round(sp.defense / sp.maxDefense * 100)));
    el.vnArena.className = `vn-arena mood-${sp.emotion || "calm"}`;
    el.portraitFrame.classList.toggle("act-collapse", sp.defense === 0);
    el.suspectPortrait.src = sp.portrait;
    el.suspectPortrait.alt = sp.name;
    el.emotionBadge.className = `emotion-pill ${em.cls}`;
    el.emotionBadge.textContent = em.label;
    el.suspectName.textContent = sp.name;
    el.suspectTitle.textContent = sp.title;
    el.defenseValue.textContent = `${sp.defense} / ${sp.maxDefense}`;
    el.defenseFill.style.width = `${pct}%`;
    el.defenseFill.className = `defense-fill ${pct <= 35 ? "critical" : pct <= 70 ? "shaken" : ""}`;
    const canPressure = sp.defense > 0 && sp.defense <= 50;
    el.btnPressure.classList.toggle("ready-pulse", canPressure);
    el.btnToggleTally?.classList.toggle("ready-pulse", canPressure);
    el.pressureDesc.textContent = sp.defense === 0 ? "\u76EE\u6807\u5DF2\u5F7B\u5E95\u7834\u9632" : canPressure ? "\u65F6\u673A\u6210\u719F\uFF01\u53EF\u5F3A\u884C\u7A81\u7834" : "\u9632\u7EBF \u2264 50 \u53EF\u5F3A\u884C\u7A81\u7834";
    el.quickQuestions.innerHTML = (sp.suggestedQuestions || []).map((q) => `<button type="button" class="quick-chip" data-q="${escapeHtml(q)}">${escapeHtml(q)}</button>`).join("");
    el.quickQuestions.querySelectorAll(".quick-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        closeAllPopovers();
        runAction({ actionType: "ask", message: chip.dataset.q }, false);
      });
    });
  }
  function renderHistoryModal() {
    if (!state.session) return;
    el.historyList.innerHTML = state.session.logs.map((entry) => `
      <div class="history-entry ${entry.type === "breakthrough" ? "breakthrough" : ""}">
        <div class="history-speaker">${escapeHtml(entry.speaker)}</div>
        <div>${escapeHtml(entry.text)}</div>
      </div>
    `).join("");
  }
  function renderCompass() {
    const c = computeCompass();
    if (!c) return;
    el.compassStep.textContent = c.step;
    el.compassBody.innerHTML = highlightKeyTerms(c.body);
    el.btnCompassGo.textContent = c.btnLabel;
  }
  function renderAll() {
    applyCaseSuspectThemesToSession();
    renderHeader();
    renderSuspects();
    renderDossier();
    renderStage();
    renderCompass();
  }
  function triggerBreakthroughFx(title, defenseDelta, perfectGavel = false) {
    triggerCameraZoom();
    triggerActorPose("act-flinch");
    el.stagePanel.classList.remove("shake");
    void el.stagePanel.offsetWidth;
    el.stagePanel.classList.add("shake");
    fx.spawnBurstAtElement(el.portraitFrame, "crimson");
    fx.spawnBurstAtElement(el.defenseBox, "gold");
  }
  async function performActionWithQte(payload, label) {
    if (!state.session || state.busy) return;
    if (state.session.status === "concluded") {
      showToast("\u672C\u6848\u5DF2\u7ED3\u6848\uFF0C\u8BF7\u70B9\u51FB\u300C\u91CD\u5BA1\u300D\u5F00\u542F\u65B0\u5C40");
      return;
    }
    const leftImg = payload.evidenceId ? getEvidenceArt(payload.evidenceId) : "./assets/bg_hall.png";
    const perfect = await runGavelQte(label, leftImg);
    await runAction(payload, perfect);
  }
  var cutinTimer = null;
  function showCenterMeterCutin({ kicker, deltaText, title, fromPct, toPct, transitionText, warnMode = false }) {
    if (!el.centerMeterCutin) return;
    clearTimeout(cutinTimer);
    el.centerMeterCutin.classList.toggle("warn-mode", warnMode);
    el.cutinKicker.textContent = kicker;
    el.cutinDelta.textContent = deltaText;
    el.cutinTitle.textContent = title;
    el.cutinTransition.textContent = transitionText;
    el.cutinBarGhost.style.transition = "none";
    el.cutinBarFill.style.transition = "none";
    el.cutinBarGhost.style.width = `${Math.max(0, Math.min(100, fromPct))}%`;
    el.cutinBarFill.style.width = `${Math.max(0, Math.min(100, fromPct))}%`;
    el.centerMeterCutin.classList.remove("hidden");
    requestAnimationFrame(() => {
      void el.centerMeterCutin.offsetWidth;
      el.cutinBarFill.style.transition = "width 0.32s cubic-bezier(0.22, 1, 0.36, 1)";
      el.cutinBarGhost.style.transition = "width 0.85s cubic-bezier(0.22, 1, 0.36, 1) 0.25s";
      el.cutinBarFill.style.width = `${Math.max(0, Math.min(100, toPct))}%`;
      el.cutinBarGhost.style.width = `${Math.max(0, Math.min(100, toPct))}%`;
    });
    cutinTimer = setTimeout(() => {
      el.centerMeterCutin.classList.add("hidden");
    }, 1550);
  }
  async function runAction(payload, perfectGavel = false) {
    if (!state.session || state.busy) return;
    if (state.session.status === "concluded") {
      showToast("\u672C\u6848\u5DF2\u7ED3\u6848\uFF0C\u8BF7\u70B9\u51FB\u300C\u91CD\u5BA1\u300D\u5F00\u542F\u65B0\u5C40");
      return;
    }
    const prevSp = getCurrentSuspect();
    const prevDefense = prevSp ? prevSp.defense : 100;
    const prevMaxDefense = prevSp ? prevSp.maxDefense : 100;
    const prevEmotion = prevSp ? prevSp.emotion : "calm";
    const prevAuthority = state.session.authority;
    const maxAuthority = state.session.maxAuthority;
    state.busy = true;
    try {
      const res = await api(`/api/session/${state.session.id}/action`, {
        method: "POST",
        body: JSON.stringify({
          suspectId: state.currentSuspectId,
          ...payload,
          aiConfig: state.aiConfig
        })
      });
      const fb = res.feedback;
      if (fb.unlockedEvidences?.length) {
        fb.unlockedEvidences.forEach((ev) => state.newEvidenceIds.add(ev.id));
        if (state.dossierTab !== "evidences") state.unreadEvidences = true;
      }
      if (fb.unlockedTestimonies?.length) {
        fb.unlockedTestimonies.forEach((t) => state.newTestimonyIds.add(t.id));
        if (state.dossierTab !== "testimonies") state.unreadTestimonies = true;
      }
      state.session = res.session;
      renderAll();
      const spAfter = getCurrentSuspect();
      const afterDefense = spAfter ? spAfter.defense : prevDefense;
      const afterEmotion = spAfter ? spAfter.emotion : prevEmotion;
      const prevEmLabel = (EMOTION_META[prevEmotion] || EMOTION_META.calm).label;
      const afterEmLabel = (EMOTION_META[afterEmotion] || EMOTION_META.calm).label;
      if (fb.isBreakthrough) {
        triggerBreakthroughFx(fb.breakthroughTitle, fb.defenseDelta, perfectGavel);
        spawnEmotionBubble(afterEmotion);
        el.vnDialogueText.classList.remove("lie-shatter");
        void el.vnDialogueText.offsetWidth;
        el.vnDialogueText.classList.add("lie-shatter");
        if (fb.defenseDelta < 0) {
          showCenterMeterCutin({
            kicker: perfectGavel ? "\u60CA\u5802\u7EDD\u6740 \xB7 \u8C0E\u8A00\u788E\u88C2\uFF01" : "\u7834\u7EFD\u51FB\u7834 \xB7 \u5FC3\u7406\u9632\u7EBF\u9AA4\u964D",
            deltaText: `${fb.defenseDelta}`,
            title: `${spAfter?.name || fb.speaker} \xB7 \u9632\u7EBF ${prevDefense} \u2192 ${afterDefense}`,
            fromPct: prevDefense / prevMaxDefense * 100,
            toPct: afterDefense / prevMaxDefense * 100,
            transitionText: prevEmotion !== afterEmotion ? `${prevEmLabel}  \u2192  ${afterEmLabel}` : `${afterEmLabel} \xB7 \u8C0E\u8A00\u5DF2\u88AB\u6233\u7A7F`
          });
        }
        const allZero = state.session.suspects.every((x) => x.defense <= 0);
        const luBroken = (spAfter && spAfter.id === "lu_chengen" && afterDefense === 0 || allZero) && !state.chaseTriggered;
        const unlockedEv = fb.unlockedEvidences?.[0];
        setTimeout(() => {
          if (luBroken) {
            state.chaseTriggered = true;
            playStoryCutscene({
              kicker: "\u7D27 \u6025 \u53D8 \u6545 \xB7 \u5143 \u51F6 \u6B32 \u9003",
              img: getSuspectTheme("lu_chengen")?.portrait || "./assets/portrait_lu.png",
              title: `${getSuspectTheme("lu_chengen")?.name || "\u4E3B\u72AF"}\u9632\u7EBF\u5C3D\u6E83 \xB7 \u6380\u6848\u593A\u8DEF\u800C\u9003\uFF01`,
              body: `${fb.reply}

\u773C\u89C1\u94C1\u8BC1\u5982\u5C71\u3001\u4E3B\u72AF\u5DF2\u65E0\u4ECE\u62B5\u8D56\uFF0C\u7ADF\u8D81\u4E71\u6380\u7FFB\u6848\u51E0\u5E76\u53EC\u51FA\u4F0F\u5175\u4F01\u56FE\u593A\u8DEF\u6BC1\u8BC1\uFF01\u5C82\u80FD\u5BB9\u5176\u8D70\u8131\u2014\u2014\u5373\u523B\u62D4\u5200\u8FDB\u5165\u7B2C\u4E09\u5E55\u300C\u6BBF\u5185\u64D2\u51F6\u300D\uFF01`,
              btnText: "\u2694\uFE0F \u62D4\u5200\u8FFD\u6355 \xB7 \u8FDB\u5165\u6BBF\u5185\u64D2\u51F6\uFF01",
              onContinue: () => switchScene("chase")
            });
          } else {
            showCenterScroll({
              img: unlockedEv ? getEvidenceArt(unlockedEv.id) : spAfter?.portrait || "./assets/bg_hall.png",
              kicker: perfectGavel ? "\u60CA\u5802\u7EDD\u6740 \xB7 \u7834\u7EFD\u51FB\u7834" : "\u7834\u7EFD\u51FB\u7834 \xB7 \u5173\u952E\u62DB\u4F9B",
              title: fb.breakthroughTitle || "\u9632\u7EBF\u53D7\u632B",
              body: unlockedEv ? `${fb.reply}

\u3010\u65B0\u83B7\u94C1\u8BC1\u3011\u5DF2\u89E3\u9501\u300C${unlockedEv.name}\u300D\uFF1A${unlockedEv.summary}` : fb.reply
            });
          }
        }, 1550);
      } else {
        const isDefended = fb.defenseDelta === 0 && (payload.actionType === "present" || payload.actionType === "confront" || payload.actionType === "pressure");
        if (isDefended) {
          sound.playDefend();
          triggerActorPose("act-defend");
          spawnCustomBubble("\u{1F6E1}\uFE0F \u5FC3\u9632\u7A33\u56FA");
          showToast("\u6B64\u8BC1\u672A\u80FD\u6233\u4E2D\u7834\u7EFD\uFF0C\u5ACC\u7591\u4EBA\u4ECE\u5BB9\u6321\u56DE\uFF01\uFF08\u5FC3\u7406\u9632\u7EBF\u672A\u51CF\uFF09");
        } else {
          if (perfectGavel) triggerCameraZoom();
          triggerActorPose(fb.defenseDelta < 0 ? "act-flinch" : "act-speak");
          if (fb.defenseDelta < 0) {
            sound.playShaken();
            spawnEmotionBubble(afterEmotion);
            showCenterMeterCutin({
              kicker: "\u5FC3\u9632\u52A8\u6447",
              deltaText: `${fb.defenseDelta}`,
              title: `${spAfter?.name || fb.speaker} \xB7 \u9632\u7EBF ${prevDefense} \u2192 ${afterDefense}`,
              fromPct: prevDefense / prevMaxDefense * 100,
              toPct: afterDefense / prevMaxDefense * 100,
              transitionText: prevEmotion !== afterEmotion ? `${prevEmLabel}  \u2192  ${afterEmLabel}` : `${afterEmLabel} \xB7 \u8A00\u8F9E\u9732\u51FA\u7834\u7EFD`
            });
          }
        }
      }
      if (fb.authorityDelta < 0) {
        fx.spawnFloatText(el.authorityStatPill, `${fb.authorityDelta} \u516C\u4FE1`, "authority");
      }
      const meta = perfectGavel ? "\u60CA\u5802\u7EDD\u6740\uFF01\u70B9\u51FB\u53EF\u5FEB\u8FDB" : "\u70B9\u51FB\u5BF9\u8BDD\u533A\u53EF\u5FEB\u8FDB";
      playDialogue(fb.speaker, fb.reply, meta);
      const sp = getCurrentSuspect();
      if (sp && state.scene === "trial") {
        sound.setMode(sp.defense <= 50 ? "climax" : "trial");
      }
      if (fb.hint) el.hintText.innerHTML = highlightKeyTerms(fb.hint);
      if (fb.unlockedEvidences?.length) {
        sound.playDiscover();
        showToast(`\u83B7\u5F97\u65B0\u7269\u8BC1\uFF1A${fb.unlockedEvidences.map((e) => e.name).join("\u3001")}`);
      } else if (fb.unlockedTestimonies?.length) {
        showToast(`\u5F55\u5F97\u5173\u952E\u53E3\u4F9B\uFF1A${fb.unlockedTestimonies.map((t) => t.title).join("\u3001")}`);
      }
      if (state.session.timeLeft <= 0 && state.session.status === "investigating") {
        showToast("\u523B\u6F0F\u5DF2\u5C3D\uFF0C\u5BC5\u65F6\u5C06\u81F3\uFF01\u8BF7\u5373\u523B\u5448\u9012\u594F\u758F\u5B9A\u6848\u3002");
        setTimeout(() => openModal(el.verdictModal), 450);
      }
    } catch (err) {
      showToast(err.message);
    } finally {
      state.busy = false;
    }
  }
  function openPicker(mode) {
    if (!state.session) return;
    const sp = getCurrentSuspect();
    if (mode === "present") {
      const items = state.session.evidences.filter((e) => e.unlocked);
      el.pickerTitle.textContent = `\u5411\u300C${sp.name}\u300D\u51FA\u793A\u7269\u8BC1`;
      el.pickerDesc.textContent = "\u9009\u62E9\u4E00\u4EF6\u7269\u8BC1\u8FDB\u5165\u60CA\u5802\u62CD\u6848\u5BF9\u51B3\uFF08\u6D88\u8017 1 \u523B\uFF09\u3002";
      el.pickerList.innerHTML = items.map((ev) => `
        <button class="picker-item" data-pick-id="${ev.id}">
          <img class="picker-thumb" src="${escapeHtml(getEvidenceArt(ev.id))}" alt="${escapeHtml(ev.name)}" />
          <div class="dossier-main">
            <div class="dossier-title">${escapeHtml(ev.name)}</div>
            <div class="dossier-body">${escapeHtml(ev.summary)}</div>
          </div>
        </button>
      `).join("");
      el.pickerList.querySelectorAll(".picker-item").forEach((btn) => {
        btn.addEventListener("click", () => {
          closeModal(el.pickerModal);
          state.newEvidenceIds.delete(btn.dataset.pickId);
          performActionWithQte({ actionType: "present", evidenceId: btn.dataset.pickId }, "\u62CD\u6848\u4EAE\u8BC1 \xB7 \u60CA\u5802\u5BF9\u51B3");
        });
      });
    } else {
      const EFFECTIVE_CONFRONT = {
        shen_qingwu: /* @__PURE__ */ new Set(["t_hu_2", "t_lu_1", "t_lu_2"]),
        lu_chengen: /* @__PURE__ */ new Set(["t_shen_3", "t_hu_3", "t_hu_2", "t_shen_2"]),
        hu_zhenhai: /* @__PURE__ */ new Set(["t_lu_1", "t_shen_2", "t_shen_3"])
      };
      const effectiveSet = EFFECTIVE_CONFRONT[sp.id] || /* @__PURE__ */ new Set();
      const otherTestimonies = state.session.testimonies.filter((t) => t.suspectId !== sp.id);
      const effectiveItems = otherTestimonies.filter((t) => effectiveSet.has(t.id));
      const items = effectiveItems.length > 0 ? effectiveItems : otherTestimonies.slice(0, 2);
      el.pickerTitle.textContent = `\u5411\u300C${sp.name}\u300D\u53D1\u8D77\u53E3\u4F9B\u5BF9\u8D28`;
      el.pickerDesc.textContent = effectiveItems.length > 0 ? `\u5DF2\u4E3A\u4F60\u7B5B\u9009\u51FA ${effectiveItems.length} \u6761\u53EF\u4E0E\u300C${sp.name}\u300D\u4EA4\u53C9\u8D28\u8BC1\u7684\u6709\u6548\u53E3\u4F9B\uFF08\u6D88\u8017 1 \u523B\uFF09\u3002` : `\u5C1A\u672A\u5F55\u5F97\u53EF\u76F4\u63A5\u51FB\u7834\u300C${sp.name}\u300D\u7684\u77DB\u76FE\u53E3\u4F9B\uFF0C\u5EFA\u8BAE\u5148\u5BA1\u8BAF\u5176\u4ED6\u6D89\u6848\u4EBA\u6216\u51FA\u793A\u7269\u8BC1\uFF01`;
      if (items.length === 0) {
        el.pickerList.innerHTML = `<div class="modal-desc" style="text-align:center;padding:18px 0;">\u6682\u65E0\u53EF\u4E0E\u300C${escapeHtml(sp.name)}\u300D\u5BF9\u8D28\u7684\u4ED6\u4EBA\u53E3\u4F9B\uFF0C\u8BF7\u5148\u63D0\u5BA1\u4ED6\u4EBA\u5957\u53D6\u65B0\u4F9B\u8BCD\u3002</div>`;
      } else {
        el.pickerList.innerHTML = items.map((t) => {
          const isEffective = effectiveSet.has(t.id);
          const avatar = getSuspectTheme(t.suspectId)?.portrait || SUSPECT_PORTRAIT_MAP[t.suspectId] || "./assets/portrait_lu.png";
          return `
          <button class="picker-item confront-item sp-${escapeHtml(t.suspectId)} ${isEffective ? "is-cross" : ""}" data-pick-id="${t.id}">
            <img class="confront-avatar" src="${avatar}" alt="${escapeHtml(t.suspectName)}" />
            <div class="dossier-main">
              <div class="confront-head">
                <div class="dossier-title">${escapeHtml(t.title)} \xB7 ${escapeHtml(t.suspectName)}</div>
                <div class="confront-badges">
                  ${isEffective ? '<span class="confront-badge cross">\u26A1 \u6709\u6548\u77DB\u76FE\xB7\u53EF\u51FB\u7834</span>' : '<span class="confront-badge self">\u4ED6\u4EBA\u53E3\u4F9B</span>'}
                </div>
              </div>
              <div class="dossier-body">\u300C${highlightKeyTerms(t.content)}\u300D</div>
            </div>
          </button>
        `;
        }).join("");
      }
      el.pickerList.querySelectorAll(".picker-item").forEach((btn) => {
        btn.addEventListener("click", () => {
          closeModal(el.pickerModal);
          state.newTestimonyIds.delete(btn.dataset.pickId);
          performActionWithQte({ actionType: "confront", testimonyId: btn.dataset.pickId }, "\u53E3\u4F9B\u5BF9\u8D28 \xB7 \u63ED\u7A7F\u8C0E\u8A00");
        });
      });
    }
    openModal(el.pickerModal);
  }
  el.vnArena.addEventListener("dragover", (e) => {
    e.preventDefault();
    el.vnArena.classList.add("drop-active");
    el.vnDropHalo.classList.remove("hidden");
  });
  el.vnArena.addEventListener("dragleave", () => {
    el.vnArena.classList.remove("drop-active");
    el.vnDropHalo.classList.add("hidden");
  });
  el.vnArena.addEventListener("drop", (e) => {
    e.preventDefault();
    el.vnArena.classList.remove("drop-active");
    el.vnDropHalo.classList.add("hidden");
    sound.playDrop();
    try {
      const payload = JSON.parse(e.dataTransfer.getData("text/plain"));
      if (payload.type === "evidence") {
        state.newEvidenceIds.delete(payload.id);
        performActionWithQte({ actionType: "present", evidenceId: payload.id }, "\u98DE\u63B7\u7269\u8BC1 \xB7 \u62CD\u6848\u60CA\u5802");
      } else if (payload.type === "testimony") {
        state.newTestimonyIds.delete(payload.id);
        performActionWithQte({ actionType: "confront", testimonyId: payload.id }, "\u53E3\u4F9B\u5BF9\u8D28 \xB7 \u63ED\u7A7F\u8C0E\u8A00");
      }
    } catch {
    }
  });
  el.btnMenuStartStory?.addEventListener("click", () => {
    sound.playDiscover();
    startCaseFlow("dingling");
  });
  el.btnMenuEndless?.addEventListener("click", () => {
    sound.playDiscover();
    startEndlessFlow();
  });
  el.menuCaseGrid?.querySelectorAll(".menu-scroll-card").forEach((card) => {
    card.addEventListener("pointerenter", () => sound.playHover());
    card.addEventListener("click", () => {
      sound.playDiscover();
      startCaseFlow(card.dataset.startCase);
    });
  });
  document.getElementById("btnMenuAudio")?.addEventListener("click", (e) => {
    const on = sound.toggle();
    e.currentTarget.textContent = `\u{1F3B5} \u4E50\u97F3\uFF1A${on ? "\u5F00" : "\u5173"}`;
    el.btnAudio.textContent = `\u4E50\u97F3\uFF1A${on ? "\u5F00" : "\u5173"}`;
  });
  document.getElementById("btnMenuAi")?.addEventListener("click", () => {
    sound.playClick();
    el.btnAiConfig.click();
  });
  el.btnBackMenu?.addEventListener("click", () => {
    sound.playSwitch();
    showMainMenu();
  });
  el.btnCenterScrollConfirm?.addEventListener("click", () => {
    sound.playClick();
    closeModal(el.centerScrollModal);
    const cb = centerScrollOnConfirm;
    centerScrollOnConfirm = null;
    if (typeof cb === "function") cb();
  });
  el.btnResultMenu?.addEventListener("click", () => {
    sound.playSwitch();
    closeModal(el.resultModal);
    showMainMenu();
  });
  el.btnResultShare?.addEventListener("click", async () => {
    sound.playDiscover();
    const c = getActiveCase();
    const rank = el.resultRank?.textContent || "\u7532\u4E0A";
    const score = (el.resultScore?.textContent || "96 \u5206").replace("\u65AD\u6848\u8BC4\u5206\uFF1A", "");
    const bounty = el.rewardBounty?.textContent || "\u94A6\u8D50\u8D4F\u94F6";
    const tags = Array.from(el.achievementShelf?.querySelectorAll(".ach-pill:not(.locked)") || []).map((n) => n.textContent.trim());
    await generateAndDownloadSharePoster({
      mode: "story",
      title: `${c.title} \xB7 \u594F\u758F\u7ED3\u6848\u5F55`,
      subtitle: "\u5317 \u9547 \u629A \u53F8 \xB7 \u94A6 \u8D50 \u5C01 \u8D4F \u6218 \u62A5",
      sealText: "\u5723\u65E8\n\u5FA1\u6279",
      rankBadge: rank,
      stats: [
        { label: "\u672C\u6848\u5377\u5B97", value: c.title.replace(/^卷. · /, ""), accent: "#f8d896" },
        { label: "\u65AD\u6848\u8BC4\u5206", value: score, accent: "#ffe28a" },
        { label: "\u5723\u65E8\u5C01\u8D4F", value: bounty.split("\xB7")[0].trim(), accent: "#ff9688" },
        { label: "\u67E5\u83B7\u7269\u8BC1", value: `${state.session?.evidences?.filter((e) => e.unlocked).length || 6} / 6`, accent: "#8ee5c2" }
      ],
      tags: tags.length ? tags : ["\u{1F3EE} \u660E\u5BDF\u79CB\u6BEB", "\u{1F4DC} \u94C1\u8BC1\u5982\u5C71", "\u2694\uFE0F \u98DE\u9C7C\u64D2\u51F6"],
      quote: "\u7EE3\u6625\u5200\u4E0B\u65E0\u51A4\u6848\uFF0C\u9526\u8863\u542C\u8F9E\u9547\u7687\u9675\u3002",
      bgUrl: c.exploreBg || "./assets/menu_hero_bg.png",
      filename: `\u9526\u8863\u542C\u8F9E-${c.id}-\u7ED3\u6848\u5206\u4EAB\u56FE.png`
    });
    showToast("\u5DF2\u751F\u6210\u534E\u4E3D\u6218\u62A5\u9884\u89C8\uFF0C\u53EF\u70B9\u51FB\u300C\u4FDD\u5B58\u9AD8\u6E05\u6D77\u62A5\u5230\u672C\u5730\u300D\u4E0B\u8F7D PNG\uFF01");
  });
  el.btnNextCase?.addEventListener("click", () => {
    sound.playDiscover();
    closeModal(el.resultModal);
    const idx = CASE_ORDER.indexOf(state.activeChaseCase);
    const nextId = idx >= 0 && idx < CASE_ORDER.length - 1 ? CASE_ORDER[idx + 1] : null;
    if (nextId) {
      startCaseFlow(nextId);
    } else {
      showMainMenu();
    }
  });
  el.btnCutsceneContinue?.addEventListener("click", () => {
    sound.playDiscover();
    el.cutsceneOverlay.classList.add("hidden");
    const cb = cutsceneOnContinue;
    cutsceneOnContinue = null;
    if (typeof cb === "function") cb();
  });
  el.btnGoTrial.addEventListener("click", () => {
    if (state.inspectedSpots.size < 4) {
      showToast(`\u5C1A\u4F59 ${4 - state.inspectedSpots.size} \u5904\u73B0\u573A\u7834\u7EFD\u672A\u9A8C\u660E\uFF0C\u8BF7\u5148\u63D0\u706F\u67E5\u5B8C\uFF01`);
      return;
    }
    playStoryCutscene({
      kicker: "\u7B2C \u4E00 \u5E55 \u5B8C \u6BD5 \xB7 \u79FB \u6B65 \u516C \u5802",
      img: getActiveCase().exploreBg || "./assets/bg_hall.png",
      title: "\u56DB\u5904\u7834\u7EFD\u5C3D\u73B0 \xB7 \u5347\u5802\u63D0\u5BA1\u6D89\u6848\u4EBA\u7B49\uFF01",
      body: "\u73B0\u573A\u94C1\u8BC1\u5DF2\u6089\u6570\u6536\u5165\u6848\u5377\uFF01\u5317\u9547\u629A\u53F8\u516C\u5802\u4E1A\u5DF2\u5907\u59A5\uFF0C\u4E09\u540D\u6D89\u6848\u5B98\u5458\u5747\u5DF2\u5E26\u81F3\u5802\u4E0B\uFF0C\u8BF7\u5927\u4EBA\u5347\u5802\u5BA1\u95EE\u3001\u9010\u53E5\u6233\u7A7F\u8C0E\u8A00\uFF01",
      btnText: "\u{1F3EE} \u5347\u5802\u5F00\u5BA1 \xB7 \u8FDB\u5165\u7B2C\u4E8C\u5E55",
      onContinue: () => switchScene("trial")
    });
  });
  el.btnChaseBackTrial?.addEventListener("click", () => {
    sound.playSwitch();
    switchScene("trial");
  });
  el.chaseCaseTabs?.querySelectorAll(".chase-case-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      sound.playSwitch();
      mountChaseMinigame(btn.dataset.chaseCase);
    });
  });
  el.btnChaseSkip?.addEventListener("click", () => {
    sound.playClick();
    switchScene("trial");
    renderVerdictEvidenceStrip();
    openModal(el.verdictModal);
  });
  el.btnToggleCompass?.addEventListener("click", () => {
    sound.playPaper();
    const isHidden = el.compassCard.classList.toggle("hidden");
    el.btnToggleCompass.textContent = isHidden ? "\u{1F4A1} \u6C42\u9526\u56CA\u63D0\u793A" : "\u6536\u8D77\u9526\u56CA";
  });
  el.btnStmtPrev?.addEventListener("click", () => {
    sound.playPaper();
    state.statementIndex -= 1;
    renderCurrentStatement();
  });
  el.btnStmtNext?.addEventListener("click", () => {
    sound.playPaper();
    state.statementIndex += 1;
    renderCurrentStatement();
  });
  el.btnCallOutLie?.addEventListener("click", () => {
    sound.playClick();
    const sp = getCurrentSuspect();
    if (sp && sp.defense <= 0) {
      showToast(`${sp.name}\u9632\u7EBF\u5DF2\u5F7B\u5E95\u6E83\u8D25\uFF0C\u8BF7\u8F6C\u5411\u5176\u4ED6\u6D89\u6848\u4EBA\u6216\u8FDB\u5165\u7EC8\u5C40\uFF01`);
      return;
    }
    const list = getSuspectStatements(sp?.id);
    const stmt = list[state.statementIndex];
    if (stmt && !stmt.isLie) {
      sound.playShaken();
      showToast("\u8FD9\u4E00\u53E5\u542C\u6765\u5E76\u65E0\u660E\u663E\u7834\u7EFD\uFF0C\u518D\u7FFB\u7FFB\u4E0A\u4E00\u53E5\u6216\u4E0B\u4E00\u53E5\u8BC1\u8BCD\u8BD5\u8BD5\uFF01");
      return;
    }
    openPicker("present");
  });
  el.tabEvidences.addEventListener("click", () => {
    sound.playPaper();
    state.dossierTab = "evidences";
    state.unreadEvidences = false;
    renderDossier();
  });
  el.tabTestimonies.addEventListener("click", () => {
    sound.playPaper();
    state.dossierTab = "testimonies";
    state.unreadTestimonies = false;
    renderDossier();
  });
  el.vnDialogueBox.addEventListener("click", finishDialogueImmediately);
  el.btnOpenHistory.addEventListener("click", () => {
    sound.playPaper();
    renderHistoryModal();
    openModal(el.historyModal);
  });
  function closeAllPopovers() {
    el.tallyPopover?.classList.add("hidden");
    el.inquiryPopover?.classList.add("hidden");
  }
  el.btnToggleTally?.addEventListener("click", () => {
    const wasHidden = el.tallyPopover.classList.contains("hidden");
    closeAllPopovers();
    if (wasHidden) {
      sound.playPaper();
      el.tallyPopover.classList.remove("hidden");
    } else {
      sound.playClick();
    }
  });
  el.btnToggleInquiry?.addEventListener("click", () => {
    const wasHidden = el.inquiryPopover.classList.contains("hidden");
    closeAllPopovers();
    if (wasHidden) {
      sound.playPaper();
      el.inquiryPopover.classList.remove("hidden");
      el.askInput.focus();
    } else {
      sound.playClick();
    }
  });
  el.btnCloseTally?.addEventListener("click", () => {
    sound.playClick();
    el.tallyPopover.classList.add("hidden");
  });
  el.btnCloseInquiry?.addEventListener("click", () => {
    sound.playClick();
    el.inquiryPopover.classList.add("hidden");
  });
  el.askForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = el.askInput.value.trim();
    if (!text) return;
    el.askInput.value = "";
    closeAllPopovers();
    runAction({ actionType: "ask", message: text }, false);
  });
  el.askInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      el.askForm.requestSubmit();
    }
  });
  el.btnCourtesy.addEventListener("click", () => {
    closeAllPopovers();
    sound.playClick();
    runAction({ actionType: "courtesy" }, false);
  });
  el.btnPresent.addEventListener("click", () => {
    closeAllPopovers();
    sound.playClick();
    openPicker("present");
  });
  el.btnConfront.addEventListener("click", () => {
    closeAllPopovers();
    sound.playClick();
    openPicker("confront");
  });
  el.btnPressure.addEventListener("click", () => {
    closeAllPopovers();
    performActionWithQte({ actionType: "pressure" }, "\u7EE3\u6625\u5A01\u538B \xB7 \u5F3A\u7834\u5FC3\u9632");
  });
  el.btnGavelStrike.addEventListener("click", triggerGavelStrike);
  window.addEventListener("keydown", (e) => {
    if (e.code === "Space" && state.gavelActive) {
      e.preventDefault();
      triggerGavelStrike();
    }
  });
  el.btnStartCase.addEventListener("click", () => {
    sound.playClick();
    sound.startMusic("explore");
    closeModal(el.introModal);
  });
  el.btnCompassGo.addEventListener("click", () => {
    sound.playClick();
    const c = computeCompass();
    if (!c) return;
    if (c.goChase) {
      switchScene("chase");
      return;
    }
    if (c.openVerdict) {
      renderVerdictEvidenceStrip();
      openModal(el.verdictModal);
      return;
    }
    if (c.targetSuspectId) {
      state.currentSuspectId = c.targetSuspectId;
      if (c.recommendEvidenceId) state.dossierTab = "evidences";
      renderAll();
      const sp = getCurrentSuspect();
      if (sp) {
        triggerActorPose("act-speak");
        playDialogue(sp.name, sp.bio, "\u5DF2\u6309\u63A8\u7406\u7F57\u76D8\u63D0\u5BA1\u76EE\u6807");
      }
    }
  });
  el.portraitFrame.style.cursor = "pointer";
  el.portraitFrame.title = "\u70B9\u51FB\u89C2\u5BDF\u5ACC\u7591\u4EBA\u53CD\u5E94";
  el.portraitFrame.addEventListener("click", () => {
    const sp = getCurrentSuspect();
    if (!sp) return;
    if (sp.defense <= 0) {
      sound.playPaper();
      spawnEmotionBubble("broken");
      const brokenLine = sp.id === "lu_chengen" ? `\uFF08${sp.name}\u762B\u8F6F\u5728\u5730\u3001\u9762\u5982\u6B7B\u7070\uFF09\u7F6A\u81E3\u4E1A\u5DF2\u753B\u62BC\u8BA4\u7F6A\uFF0C\u613F\u542C\u671D\u5EF7\u53D1\u843D\u2026\u2026\u5927\u4EBA\u83AB\u518D\u903C\u89C6\u7F6A\u81E3\u4E86\u2026\u2026` : `\uFF08${sp.name}\u5782\u9996\u62F1\u624B\u3001\u795E\u8272\u60F6\u7136\uFF09\u5927\u4EBA\u660E\u5BDF\u79CB\u6BEB\uFF0C\u4E0B\u5B98\u6240\u77E5\u4E00\u5207\u7686\u5DF2\u548C\u76D8\u6258\u51FA\uFF0C\u7EDD\u65E0\u534A\u53E5\u9690\u7792\uFF01`;
      playDialogue(sp.name, brokenLine, "\u5FC3\u9632\u5DF2\u7834 \xB7 \u8BA4\u7F6A\u4F0F\u6CD5");
      return;
    }
    sound.playShaken();
    triggerActorPose("act-speak");
    spawnEmotionBubble(sp.emotion || "calm");
    const activeReaction = sp.id === "lu_chengen" ? `\uFF08${sp.name}\u62C2\u8896\u51B7\u54FC\uFF09\u5927\u4EBA\u76EE\u4E0D\u8F6C\u775B\u76EF\u7740\u4F5C\u751A\uFF1F\u65E0\u51ED\u65E0\u636E\uFF0C\u4F11\u60F3\u6C61\u8511\u6E05\u8A89\uFF01` : sp.id === "shen_qingwu" ? `\uFF08${sp.name}\u795E\u8272\u5FAE\u7D27\u3001\u4F4E\u7709\u907F\u89C6\uFF09\u5927\u4EBA\u82E5\u6709\u5B9E\u8BC1\u95EE\u8BE2\uFF0C\u81EA\u5F53\u636E\u5B9E\u4EE5\u544A\u2026\u2026` : `\uFF08${sp.name}\u795E\u8272\u614C\u5F20\u5730\u6320\u5934\uFF09\u5927\u4EBA\u522B\u8FD9\u4E48\u76EF\u7740\u770B\uFF01\u73B0\u573A\u90A3\u4EF6\u6B8B\u8BC1\u771F\u4E0D\u662F\u81EA\u5DF1\u7559\u4E0B\u7684\uFF01`;
    playDialogue(sp.name, activeReaction, "\u5802\u4E0A\u5BF9\u89C6 \xB7 \u5BDF\u8A00\u89C2\u8272");
  });
  el.culpritGrid?.querySelectorAll(".culprit-pick").forEach((btn) => {
    btn.addEventListener("click", () => {
      sound.playClick();
      el.verdictCulprit.value = btn.dataset.culprit;
      el.culpritGrid.querySelectorAll(".culprit-pick").forEach((b) => b.classList.remove("selected"));
      btn.classList.add("selected");
    });
  });
  el.btnAudio.addEventListener("click", () => {
    const on = sound.toggle();
    el.btnAudio.textContent = `\u4E50\u97F3\uFF1A${on ? "\u5F00" : "\u5173"}`;
  });
  el.btnRestart.addEventListener("click", () => {
    state.chaseTriggered = false;
    createNewSession();
    switchScene("explore");
  });
  el.btnPlayAgain.addEventListener("click", () => {
    state.chaseTriggered = false;
    closeModal(el.resultModal);
    createNewSession();
    switchScene("explore");
  });
  el.btnVerdict.addEventListener("click", () => {
    sound.playClick();
    renderVerdictEvidenceStrip();
    openModal(el.verdictModal);
  });
  el.verdictForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!state.session || state.busy) return;
    state.busy = true;
    try {
      const res = await api(`/api/session/${state.session.id}/verdict`, {
        method: "POST",
        body: JSON.stringify({
          culpritId: el.verdictCulprit.value,
          methodKey: el.verdictMethod.value,
          motiveKey: el.verdictMotive.value
        })
      });
      state.session = res.session;
      const r = res.result;
      closeModal(el.verdictModal);
      el.resultRank.textContent = r.rank;
      el.resultScore.textContent = `\u65AD\u6848\u8BC4\u5206\uFF1A${r.score} \u5206`;
      el.resultTitle.textContent = r.endingTitle;
      el.resultMemorial.innerHTML = highlightKeyTerms(r.memorialText);
      el.resultTruth.innerHTML = highlightKeyTerms(r.truthReveal);
      const rewardMap = {
        perfect: { bounty: "\u94A6\u8D50\u8D4F\u94F6 \u4E94\u5343\u4E24 \xB7 \u8D50\u87D2\u888D\u7389\u5E26", title: "\u664B\u5347\uFF1A\u9526\u8863\u536B\u5317\u9547\u629A\u53F8\u6307\u6325\u4F65\u4E8B" },
        good: { bounty: "\u94A6\u8D50\u8D4F\u94F6 \u4E24\u5343\u4E24 \xB7 \u8D50\u98DE\u9C7C\u670D\u4E00\u88AD", title: "\u664B\u5347\uFF1A\u9526\u8863\u536B\u5317\u9547\u629A\u53F8\u6B63\u5343\u6237" },
        wrong_culprit: { bounty: "\u7F5A\u4FF8\u534A\u5E74 \xB7 \u6234\u7F6A\u7ACB\u529F", title: "\u5723\u65E8\u6279\u793A\uFF1A\u7740\u4EE4\u91CD\u5BA1\u6B64\u6848\uFF0C\u6BCB\u6789\u6BCB\u7EB5" },
        timeout: { bounty: "\u7F5A\u4FF8\u4E09\u6708 \xB7 \u8BB0\u8FC7\u5BDF\u770B", title: "\u5723\u65E8\u6279\u793A\uFF1A\u867D\u903E\u65F6\u8FB0\uFF0C\u4ECD\u987B\u4E25\u67E5\u4F59\u515A" }
      };
      const rw = rewardMap[r.endingId] || rewardMap.good;
      if (el.rewardBounty) el.rewardBounty.textContent = rw.bounty;
      if (el.rewardTitleGrant) el.rewardTitleGrant.textContent = rw.title;
      const unlockedCount = state.session.evidences.filter((ev) => ev.unlocked).length;
      const achievements = [
        { icon: "\u{1F3EE}", name: "\u660E\u5BDF\u79CB\u6BEB", unlocked: state.inspectedSpots.size >= 4, tip: "\u63D0\u706F\u9A8C\u660E\u5168\u90E8 4 \u5904\u7834\u7EFD" },
        { icon: "\u{1F4DC}", name: "\u94C1\u8BC1\u5982\u5C71", unlocked: unlockedCount >= 6, tip: "\u96C6\u9F50\u5168\u90E8 6 \u4EF6\u660E\u4EE3\u7269\u8BC1" },
        { icon: "\u{1F6E1}\uFE0F", name: "\u793C\u6CD5\u517C\u5907", unlocked: state.session.authority >= 4, tip: "\u4FDD\u6301\u9526\u8863\u516C\u4FE1 \u2265 4" },
        { icon: "\u2694\uFE0F", name: "\u98DE\u9C7C\u64D2\u51F6", unlocked: state.clearedChaseCases.size >= 1, tip: "\u6BBF\u5185\u64D2\u51F6\u4EB2\u624B\u64D2\u83B7\u5143\u51F6" },
        { icon: "\u{1F451}", name: "\u5723\u7737\u6B63\u9686", unlocked: r.endingId === "perfect", tip: "\u8FBE\u6210\u7532\u4E0A\u5B8C\u7F8E\u7ED3\u6848" }
      ];
      if (el.achievementShelf) {
        el.achievementShelf.innerHTML = achievements.map((a) => `<span class="ach-pill ${a.unlocked ? "" : "locked"}" title="${a.tip}">${a.icon} ${a.name}${a.unlocked ? " \u2713" : ""}</span>`).join("");
      }
      state.clearedChaseCases.add(state.activeChaseCase);
      updateMenuStatuses();
      if (el.btnNextCase) {
        const curIdx = CASE_ORDER.indexOf(state.activeChaseCase);
        const nextId = curIdx >= 0 && curIdx < CASE_ORDER.length - 1 ? CASE_ORDER[curIdx + 1] : null;
        el.btnNextCase.textContent = nextId ? `\u{1F4DC} \u542F\u5C01\u4E0B\u4E00\u6848\uFF1A${CASE_CATALOG[nextId].title} \u2192` : "\u{1F451} \u4E09\u6848\u5168\u7834 \xB7 \u8FD4\u56DE\u4E3B\u754C\u9762";
      }
      setTimeout(() => {
        openModal(el.resultModal);
        sound.playVerdict();
        fx.spawnBurstAtElement(el.resultRank, "gold");
        fx.spawnBurstAtElement(el.rewardBounty, "crimson");
      }, 200);
      renderAll();
    } catch (err) {
      showToast(err.message);
    } finally {
      state.busy = false;
    }
  });
  el.btnAiConfig.addEventListener("click", () => {
    el.aiEnabled.checked = state.aiConfig.enabled;
    el.aiBaseUrl.value = state.aiConfig.baseUrl;
    el.aiApiKey.value = state.aiConfig.apiKey;
    el.aiModel.value = state.aiConfig.model;
    openModal(el.aiModal);
  });
  el.aiConfigForm.addEventListener("submit", (e) => {
    e.preventDefault();
    state.aiConfig = {
      enabled: el.aiEnabled.checked,
      baseUrl: el.aiBaseUrl.value.trim(),
      apiKey: el.aiApiKey.value.trim(),
      model: el.aiModel.value.trim()
    };
    closeModal(el.aiModal);
    renderHeader();
    showToast(
      state.aiConfig.enabled && state.aiConfig.apiKey ? `\u5DF2\u5207\u6362\u81F3\u5916\u90E8 LLM \u589E\u5F3A\u6A21\u5F0F\uFF08${state.aiConfig.model || "\u9ED8\u8BA4 gpt-4o-mini"}\uFF09` : "\u5DF2\u542F\u7528\u672C\u5730\u5185\u7F6E\u8BED\u4E49\u63A8\u7406\u5F15\u64CE\uFF08\u79BB\u7EBF\u53EF\u7528\uFF09"
    );
  });
  document.querySelectorAll("[data-close]").forEach((btn) => {
    btn.addEventListener("click", () => closeModal(document.getElementById(btn.dataset.close)));
  });
  mountStaticIcons();
  fx.init();
  setupLanternExplore();
  initMenuParticlesAndAudio();
  applyCaseMetadata();
  createNewSession();
})();
