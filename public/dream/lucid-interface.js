(function() {
  "use strict";
  const setText = (node, value) => {
    value = String(value);
    if (node.textContent !== value) node.textContent = value;
  };
  const order = ["shield", "terrain", "mirror", "pulse", "volley"];
  const metadata = { shield: { name: "环盾", tag: "庇护 · AEGIS", copy: "让镜光环抱自身，弹开逼近的噩梦。", color: "#bbdef4", face: "M40 3 68 17 65 51 40 76 15 51 12 17Z", path: "M32 7 51 16 48 39 32 55 16 39 13 16Z M32 7V55 M13 16 32 29 51 16 M16 39 32 29 48 39", fill: "M17 18 32 11 47 18 44 37 32 49 20 37Z" }, terrain: { name: "星陨柱", tag: "冲击 · MONOLITH", copy: "呼唤梦外的石屑，凝成冲破迷雾的巨柱。", color: "#dec9eb", face: "M22 5 58 5 75 28 67 62 40 75 13 62 5 28Z", path: "M15 45 24 13 37 9 50 18 41 50 28 56Z M24 13 35 21 50 18 M35 21 28 56 M16 39 30 47 43 42 M9 25 5 35 M52 30 57 19", fill: "M24 13 37 9 50 18 41 50 28 56 15 45Z" }, mirror: { name: "降维镜", tag: "折维 · COLLAPSE", copy: "合拢梦的两面，将喧嚣压成一束细光。", color: "#d9b5ee", face: "M40 2 68 25 72 53 40 78 8 53 12 25Z", path: "M12 16 24 9V52L12 46Z M52 16 40 9V52L52 46Z M32 7V56 M25 29 29 32 25 35 M39 29 35 32 39 35", fill: "M12 16 24 9V52L12 46Z M52 16 40 9V52L52 46Z" }, pulse: { name: "回梦", tag: "苏醒 · REVERIE", copy: "以一朵光的涟漪，唤回清醒与呼吸。", color: "#e6bbd9", face: "M40 3 58 10 71 27 72 48 57 68 40 76 23 68 8 48 9 27 22 10Z", path: "M32 11C18 25 19 38 32 49 45 38 46 25 32 11Z M32 49C9 47 7 33 10 24 28 26 31 37 32 49Z M32 49C55 47 57 33 54 24 36 26 33 37 32 49Z M8 49Q32 62 56 49 M32 18V46", fill: "M32 11C18 25 19 38 32 49 45 38 46 25 32 11Z M10 24Q29 26 32 49 8 45 10 24 M54 24Q35 26 32 49 56 45 54 24" }, volley: { name: "镜雨", tag: "晶射 · PRISM RAIN", copy: "碎片聚成镜扉，向梦影倾落一场晶雨。", color: "#b6d9e9", face: "M40 2 61 12 76 35 68 61 40 76 12 61 4 35 19 12Z", path: "M12 45V20L27 7 42 20V42L27 55Z M17 23 27 14 37 23 35 42 27 48 18 41Z M40 26 56 12 51 30Z M44 37 61 30 51 44Z M42 48 56 48 48 58Z", fill: "M12 45V20L27 7 42 20V42L27 55Z M40 26 56 12 51 30Z M44 37 61 30 51 44Z" } };
  const svg = (body, cls = "") => '<svg class="' + cls + '" viewBox="0 0 80 80" aria-hidden="true">' + body + "</svg>";
  function symbol(k) {
    return '<use href="#sigil-' + k + '" x="10" y="9" width="60" height="60"/>';
  }
  function core(k) {
    const m = metadata[k];
    return '<span class="skill-core">' + svg('<path class="seal-under" d="' + m.face + '"/><path class="seal-face" d="' + m.face + '"/><path class="seal-edge" d="' + m.face + '"/><circle class="cooldown-track" cx="40" cy="39" r="34"/><circle class="spell-progress" cx="40" cy="39" r="34"/>' + symbol(k)) + "</span>";
  }
  window.createLucidInterface = function(app, state, onPreview, onCommit, onCast) {
    const el = (id) => app.querySelector("#" + id);
    app.querySelectorAll(".skill-symbol-library").forEach((node) => node.remove());
    const defs = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    defs.setAttribute("class", "skill-symbol-library");
    defs.setAttribute("aria-hidden", "true");
    defs.innerHTML = '<defs><radialGradient id="seal-light" cx="35%" cy="20%" r="85%"><stop stop-color="#bcdcf08c"/><stop offset=".38" stop-color="#58658bc9"/><stop offset="1" stop-color="#1b2a46"/></radialGradient><linearGradient id="sigil-fill" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#cfebfb"/><stop offset=".46" stop-color="#c0b4e8"/><stop offset=".75" stop-color="#e7badc"/><stop offset="1" stop-color="#b3d4e9"/></linearGradient>' + order.map((k) => '<symbol id="sigil-' + k + '" viewBox="0 0 64 64"><path d="' + metadata[k].fill + '" fill="url(#sigil-fill)" opacity=".46"/><path d="' + metadata[k].path + '" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"/></symbol>').join("") + "</defs>";
    app.prepend(defs);
    el("spell-bar").innerHTML = order.map((k, i) => '<button id="spell-' + k + '" class="skill-key skill-' + k + '" style="--skill-color:' + metadata[k].color + '" aria-label="' + (i + 1) + " " + metadata[k].name + '">' + core(k) + '<i class="skill-rank"></i><strong>' + metadata[k].name + "</strong><small>" + (i + 1) + " · 就绪</small></button>").join("");
    el("lucid-upgrades").innerHTML = '<div class="attune-heading"><div class="attune-topline"><span>THE LUCID ATELIER</span><span id="attune-wave"></span></div><h3 id="upgrade-title">梦境赋能</h3><p id="upgrade-detail"></p><div class="attune-steps">' + Array.from({ length: 6 }, (_, i) => '<i data-wave="' + (i + 1) + '"></i>').join("") + '</div></div><div class="attune-hero"><div class="attune-rays"></div><svg class="rose-window" viewBox="0 0 300 300" aria-hidden="true"><g transform="translate(150 150)">' + Array.from({ length: 10 }, (_, i) => '<path transform="rotate(' + i * 36 + ')" d="M0-137 28-78 14-34 0-15-14-34-28-78Z" fill="' + ["#aacde32a", "#d3b1df35", "#dbb5c52a", "#c1b9e733", "#9fcfda2e"][i % 5] + '" stroke="#d2c4e74d"/><path transform="rotate(' + i * 36 + ')" d="M0-126 15-77 0-40-15-77Z" fill="none" stroke="#dfc9e133"/>').join("") + '<circle r="98" fill="none" stroke="#bdc6e34d"/><circle r="64" fill="#141d3c" stroke="#dfc9e16b"/></g></svg><div class="attune-emblem" id="attune-emblem"></div><span class="attune-orbit-mark">✧</span></div><nav class="attune-selector" aria-label="预览要强化的技能">' + order.map((k, i) => '<button id="upgrade-' + k + '" class="upgrade-seal skill-' + k + '" style="--skill-color:' + metadata[k].color + '" aria-pressed="false">' + core(k) + "<strong>" + metadata[k].name + "</strong><small>" + (i + 1) + "</small></button>").join("") + '</nav><div class="attune-description"><p id="preview-category"></p><div class="attune-title-row"><h4 id="preview-title"></h4><span id="preview-level"></span></div><p id="preview-copy"></p><div id="preview-stats"></div></div><button id="confirm-upgrade" class="attune-confirm"><span id="confirm-copy"></span><small>ENTER · 赋予梦境</small><i>↗</i></button>';
    for (const k of order) {
      el("upgrade-" + k).onclick = () => onPreview(k);
      el("spell-" + k).onclick = () => onCast(k);
    }
    el("confirm-upgrade").onclick = onCommit;
    let lastIcon = "";
    return { render(d, tuning, upgradeText) {
      const panel = el("lucid-upgrades"), shown = state.chapter === 3 && ["upgrade", "preparing"].includes(d.phase);
      panel.hidden = !shown;
      panel.classList.toggle("leaving", d.phase === "preparing");
      app.classList.toggle("attuning", state.mode === "game" && shown);
      const px = 50 + state.pointer.x * 85, py = 45 + state.pointer.y * 70;
      el("game").style.setProperty("--skill-light-x", px + "%");
      el("game").style.setProperty("--skill-light-y", py + "%");
      el("seal-light").setAttribute("cx", px + Math.sin((state.reduced ? 0 : state.time) * 0.25) * 12 + "%");
      el("seal-light").setAttribute("cy", py + "%");
      for (const [i, k2] of order.entries()) {
        const b = el("spell-" + k2), spec = tuning(k2), ready = 1 - d.cooldowns[k2] / spec.cd;
        b.querySelector(".spell-progress").style.strokeDashoffset = String(213.63 * (1 - ready));
        setText(b.querySelector(".skill-rank"), ["", "Ⅰ", "Ⅱ", "Ⅲ"][d.upgrades[k2]]);
        setText(b.querySelector("strong"), metadata[k2].name);
      }
      if (!shown) return;
      const k = d.upgradeSelection || "shield", m = metadata[k], level = d.upgrades[k];
      panel.style.setProperty("--attune-color", m.color);
      panel.style.setProperty("--tilt-x", -state.pointer.y * 5 + "deg");
      panel.style.setProperty("--tilt-y", state.pointer.x * 7 + "deg");
      setText(el("attune-wave"), String(d.upgradeFor).padStart(2, "0") + " / 06");
      setText(el("upgrade-title"), d.upgradeFor === 6 ? "五梦共鸣 · 选择强化" : "梦境赋能");
      setText(el("upgrade-detail"), "第" + d.upgradeFor + "波 · " + (d.upgradeFor + 3) + "个梦影 · 选择一种力量");
      for (const b of panel.querySelectorAll("[data-wave]")) b.classList.toggle("lit", Number(b.dataset.wave) <= d.upgradeFor);
      for (const name of order) {
        const b = el("upgrade-" + name);
        b.disabled = d.phase !== "upgrade";
        b.classList.toggle("maxed", d.upgrades[name] >= 3);
        b.classList.toggle("selected", name === k);
        b.setAttribute("aria-pressed", String(name === k));
        b.querySelector("small").textContent = d.upgrades[name] >= 3 ? "MAX" : order.indexOf(name) + 1 + " · " + ["○", "Ⅰ", "Ⅱ", "Ⅲ"][d.upgrades[name]];
      }
      if (lastIcon !== k) {
        el("attune-emblem").innerHTML = svg(symbol(k), "preview-sigil");
        lastIcon = k;
      }
      setText(el("preview-category"), m.tag);
      setText(el("preview-title"), m.name);
      setText(el("preview-level"), level >= 3 ? "Ⅲ · 已满阶" : level + " → " + (level + 1));
      setText(el("preview-copy"), m.copy);
      setText(el("preview-stats"), level >= 3 ? "这份梦力已达极致，请选择另一种力量。" : upgradeText(k));
      setText(el("confirm-copy"), level >= 3 ? "已达满阶" : "赋能 · " + m.name);
      el("confirm-upgrade").disabled = level >= 3 || d.phase !== "upgrade";
    }, metadata, order };
  };
})();
