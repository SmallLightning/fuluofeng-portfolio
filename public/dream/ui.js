(function() {
  "use strict";
  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
  const normalize = (vector) => {
    const length = Math.hypot(vector[0], vector[1], vector[2]);
    return vector.map((value) => value / length);
  };
  function polygon(context, points, fill, stroke) {
    context.beginPath();
    points.forEach(([x, y], index) => {
      if (index === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    });
    context.closePath();
    if (fill) {
      context.fillStyle = fill;
      context.fill();
    }
    if (stroke) {
      context.strokeStyle = stroke;
      context.stroke();
    }
  }
  function facetLighting(normal, lights, center) {
    let diffuse = 0;
    let specular = 0;
    lights.forEach((light) => {
      const direction = normalize([light.x - center.x, light.y - center.y, light.depth]);
      const half = normalize([direction[0], direction[1], direction[2] + 1]);
      const dot = direction.reduce((sum, value, index) => sum + value * normal[index], 0);
      const halfDot = half.reduce((sum, value, index) => sum + value * normal[index], 0);
      diffuse += Math.max(0, dot) * light.power;
      specular += Math.pow(Math.max(0, halfDot), 28) * light.power;
    });
    return { diffuse: clamp(diffuse, 0, 1), specular: clamp(specular, 0, 1) };
  }
  function paintSurface(canvas, width, height, primary, disabled, lights, center, hover) {
    var _a;
    const context = canvas.getContext("2d");
    const ratio = ((_a = window.DREAM_PERF) == null ? void 0 : _a.uiRatio) || 2;
    if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
    }
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.shadowBlur = 0;
    context.lineWidth = 0.8;
    context.clearRect(0, 0, width, height);
    const compact = width < 80;
    const left = compact ? 4 : 10;
    const right = width - 7;
    const top = 4;
    const bottom = height - 9;
    const cut = compact ? 5 : Math.min(width * 0.075, 21);
    const face = [[left + cut, top], [right, top], [right - cut, bottom], [left, bottom]];
    const keyLight = lights[0];
    const lightX = clamp((keyLight.x - center.x) / 500, -1, 1);
    const shadowX = -lightX * 4;
    context.save();
    context.translate(3 + shadowX, 5);
    context.shadowColor = "#050b2050";
    context.shadowBlur = 5;
    polygon(context, face, "#24203f", "#aab6e44d");
    context.restore();
    context.save();
    context.translate(-4, 2);
    const underlay = context.createLinearGradient(left, 0, width * 0.68, height);
    underlay.addColorStop(0, "#8197d46b");
    underlay.addColorStop(0.4, "#b89ee65c");
    underlay.addColorStop(1, "#efc5cf78");
    polygon(context, [[left + cut + 2, top + 4], [width * 0.64, top + 4], [width * 0.57, height - 5], [left + 2, height - 5]], underlay, "#d0bfe388");
    context.restore();
    const lighting = facetLighting([0, -0.12, 0.993], lights, center);
    const brightness = disabled ? 0.16 : lighting.diffuse;
    const gradient = context.createLinearGradient(0, top, width * 0.7, bottom);
    gradient.addColorStop(0, primary && !disabled ? "#fae6ed" : "#455585");
    gradient.addColorStop(0.34, primary && !disabled ? "#f9eee8" : "#2a375c");
    gradient.addColorStop(0.66, primary && !disabled ? "#dce6ff" : "#343459");
    gradient.addColorStop(1, primary && !disabled ? "#e5c9ed" : "#615175");
    polygon(context, face, gradient, primary && !disabled ? "#edf0faaf" : "#a7b3ce66");
    context.save();
    polygon(context, face);
    context.clip();
    context.fillStyle = "rgba(221,216,255," + brightness * 0.09 + ")";
    context.fillRect(0, 0, width, height);
    const localX = width / 2 + (keyLight.x - center.x) * 0.32;
    const localY = height / 2 + (keyLight.y - center.y) * 0.12;
    const reflection = context.createLinearGradient(localX - width * 0.36, localY - 50, localX + width * 0.3, localY + 60);
    reflection.addColorStop(0, "#c8dcff00");
    reflection.addColorStop(0.3, "rgba(180,208,255," + (0.04 + lighting.specular * 0.16) + ")");
    reflection.addColorStop(0.47, "rgba(255,239,245," + (0.08 + lighting.specular * 0.28) + ")");
    reflection.addColorStop(0.55, "#dcb9ed35");
    reflection.addColorStop(0.64, "#f8d9c526");
    reflection.addColorStop(0.78, "#d9def000");
    context.fillStyle = reflection;
    context.fillRect(0, 0, width, height);
    const facet = facetLighting(normalize([-0.38, -0.12, 0.91]), lights, center);
    polygon(
      context,
      [[left, bottom], [left + cut, top], [left + cut + width * 0.09, top], [left + width * 0.12, bottom]],
      "rgba(180,198,231," + (0.06 + facet.specular * 0.19) + ")"
    );
    if (!compact && !disabled) {
      const end = Math.min(width * 0.2, 62);
      const joinX = left + end * 0.67;
      const joinY = top + (bottom - top) * 0.46;
      const cells = [
        { points: [[left + cut, top], [joinX, joinY], [left, bottom]], color: "#8ab9f8" },
        { points: [[left + cut, top], [left + end, top], [joinX, joinY]], color: "#d5a4ea" },
        { points: [[joinX, joinY], [left + end, top], [left + end * 0.84, bottom]], color: "#f0c2d2" },
        { points: [[left, bottom], [joinX, joinY], [left + end * 0.84, bottom]], color: "#f3d8b4" }
      ];
      context.save();
      context.globalAlpha = 0.18 + facet.specular * 0.26;
      cells.forEach((cell) => polygon(context, cell.points, cell.color, "#f4e9f077"));
      context.strokeStyle = "#f1e4f6";
      context.lineWidth = 0.65;
      [left + end * 0.43, left + end * 0.7].forEach((archX) => {
        const archTop = top + (bottom - top) * 0.18;
        const archBase = bottom - 4;
        const archWidth = end * 0.11;
        context.beginPath();
        context.moveTo(archX - archWidth, archBase);
        context.lineTo(archX - archWidth, archTop + 10);
        context.quadraticCurveTo(archX - archWidth, archTop + 5, archX, archTop);
        context.quadraticCurveTo(archX + archWidth, archTop + 5, archX + archWidth, archTop + 10);
        context.lineTo(archX + archWidth, archBase);
        context.stroke();
      });
      context.restore();
      const endFacet = facetLighting(normalize([0.32, -0.2, 0.926]), lights, center);
      context.globalAlpha = 0.13 + endFacet.specular * 0.2;
      polygon(context, [[right - end * 0.65, top], [right, top], [right - cut, bottom]], "#d9bcf4", "#e6d5ee88");
      context.globalAlpha = 1;
    }
    if (hover && !disabled) {
      const shine = context.createRadialGradient(hover.x, hover.y, 0, hover.x, hover.y, width * 0.48);
      shine.addColorStop(0, "#fff0ee59");
      shine.addColorStop(0.28, "#bdcefc30");
      shine.addColorStop(0.55, "#e9bce61c");
      shine.addColorStop(1, "#d8dcfa00");
      context.fillStyle = shine;
      context.fillRect(0, 0, width, height);
    }
    if (!primary && !disabled && !compact) {
      const quiet = context.createLinearGradient(0, 0, width, 0);
      quiet.addColorStop(0, "#10182b00");
      quiet.addColorStop(0.26, "#10182b38");
      quiet.addColorStop(0.75, "#10182b38");
      quiet.addColorStop(1, "#10182b00");
      context.fillStyle = quiet;
      context.fillRect(0, top, width, bottom - top);
    }
    context.restore();
    const rim = context.createLinearGradient(localX - 80, 0, localX + 100, height);
    rim.addColorStop(0, "#a4bcf080");
    rim.addColorStop(0.36, "#b6d5ffc0");
    rim.addColorStop(0.47, "#fff0ec");
    rim.addColorStop(0.54, "#e3b4efd9");
    rim.addColorStop(0.64, "#ffe1bdbb");
    rim.addColorStop(1, "#a8b2ee77");
    context.lineWidth = 1.1;
    context.shadowColor = primary && !disabled ? "#e8bfea88" : "#b2bffa55";
    context.shadowBlur = disabled ? 0 : 4 + lighting.specular * 5;
    context.strokeStyle = rim;
    context.beginPath();
    context.moveTo(left + cut, top);
    context.lineTo(right, top);
    context.lineTo(right - cut, bottom);
    context.stroke();
  }
  window.createCrystalUI = function(app) {
    let buttons = [];
    let hover = null;
    let nextFrame = 0;
    let nextMeasure = 0, layoutKey = "", measured = [], layoutReads = 0, painted = 0, layoutDirty = true;
    function refresh() {
      layoutDirty = true;
      buttons = Array.from(app.querySelectorAll(".crystal, .move-buttons button, .setting-row button")).filter((button) => !button.dataset.assemblyPiece);
      buttons.forEach((button) => {
        if (button.querySelector(".surface-canvas")) return;
        const canvas = document.createElement("canvas");
        canvas.className = "surface-canvas";
        canvas.setAttribute("aria-hidden", "true");
        button.insertBefore(canvas, button.firstChild);
      });
    }
    app.addEventListener("pointermove", (event) => {
      const button = event.target.closest(".crystal, .move-buttons button, .setting-row button");
      hover = button ? { button, x: event.clientX, y: event.clientY } : null;
    });
    app.addEventListener("pointerdown", (event) => {
      const button = event.target.closest(".crystal, .move-buttons button, .setting-row button");
      if (button) hover = { button, x: event.clientX, y: event.clientY };
    });
    app.addEventListener("pointerleave", () => {
      hover = null;
    });
    window.addEventListener("resize", () => {
      layoutDirty = true;
    });
    app.addEventListener("scroll", () => {
      layoutDirty = true;
    }, true);
    function draw(state, lights, force) {
      var _a;
      if (!force && state.time < nextFrame) return;
      nextFrame = state.time + 1 / (((_a = window.DREAM_PERF) == null ? void 0 : _a.uiFPS) || 30);
      const key = [state.mode, state.chapter, state.guidesOpen, app.querySelector("#modal").hidden].join(":");
      if (force || layoutDirty || key !== layoutKey || state.time >= nextMeasure || state.mode !== "game") {
        const bounds = app.getBoundingClientRect();
        layoutReads++;
        measured = [];
        for (const button of buttons) {
          if (!button.getClientRects().length || button.closest("[hidden]")) continue;
          const rectangle = button.getBoundingClientRect();
          layoutReads++;
          measured.push({ button, rectangle, width: button.clientWidth, height: button.clientHeight, center: { x: (rectangle.x + rectangle.width / 2 - bounds.x) / bounds.width * 480, y: (rectangle.y + rectangle.height / 2 - bounds.y) / bounds.height * 854 } });
        }
        layoutDirty = false;
        layoutKey = key;
        nextMeasure = state.time + 0.2;
      }
      measured.forEach(({ button, rectangle, width, height, center }) => {
        if (!button.isConnected || button.hidden || button.closest("[hidden]")) return;
        let canvas = button.querySelector(".surface-canvas");
        if (!canvas) {
          refresh();
          canvas = button.querySelector(".surface-canvas");
        }
        const contact = hover && hover.button === button ? {
          x: (hover.x - rectangle.x) / rectangle.width * width,
          y: (hover.y - rectangle.y) / rectangle.height * height
        } : null;
        paintSurface(canvas, width, height, button.classList.contains("primary"), button.disabled, lights, center, contact);
        painted++;
        if (button.closest("#menu") && !state.reduced) {
          const c = canvas.getContext("2d"), x = width * ((state.time * 0.12 + buttons.indexOf(button) * 0.19) % 1.8 - 0.4);
          c.save();
          c.beginPath();
          c.moveTo(10, 4);
          c.lineTo(width - 7, 4);
          c.lineTo(width - 27, height - 9);
          c.lineTo(10, height - 9);
          c.closePath();
          c.clip();
          const g = c.createLinearGradient(x - 13, 0, x + 13, height);
          g.addColorStop(0, "#d6c5ef00");
          g.addColorStop(0.5, button.classList.contains("primary") ? "#fff1f43b" : "#e3d0ef26");
          g.addColorStop(1, "#d6c5ef00");
          c.fillStyle = g;
          c.fillRect(0, 0, width, height);
          c.restore();
        }
      });
    }
    refresh();
    return { refresh, draw, describe: () => ({ layoutReads, painted, visibleSurfaces: measured.length, battleLayoutHz: 5 }) };
  };
})();
