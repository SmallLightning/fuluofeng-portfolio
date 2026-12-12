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
  window.captureDreamMenuParts = function(element, rectangle, angle, scale) {
    if (!element.querySelector(".menu-label") && !element.matches(".endless-entry")) return null;
    const local = (node) => {
      const r = node.getBoundingClientRect(), x = (r.x + r.width / 2 - rectangle.x - rectangle.width / 2) * scale, y = (r.y + r.height / 2 - rectangle.y - rectangle.height / 2) * scale;
      return { x: x * Math.cos(angle) + y * Math.sin(angle), y: -x * Math.sin(angle) + y * Math.cos(angle) };
    };
    const parts = [];
    for (const node of element.querySelectorAll(".menu-label strong,.menu-label small,.endless-entry>span,.endless-entry>small")) {
      if (!node.getClientRects().length) continue;
      const s = getComputedStyle(node);
      parts.push(__spreadProps(__spreadValues({}, local(node)), { kind: "text", label: node.textContent, font: s.fontStyle + " " + s.fontWeight + " " + parseFloat(s.fontSize) * scale + "px " + s.fontFamily, color: s.color, spacing: (parseFloat(s.letterSpacing) || 0) * scale }));
    }
    for (const svg of element.querySelectorAll("svg")) {
      const vb = svg.viewBox.baseVal;
      parts.push(__spreadProps(__spreadValues({}, local(svg)), { kind: "vector", width: svg.clientWidth * scale, height: svg.clientHeight * scale, viewBox: [vb.x, vb.y, vb.width, vb.height], shapes: [...svg.querySelectorAll("path,circle")].map((n) => {
        const s = getComputedStyle(n);
        return { kind: n.tagName, d: n.getAttribute("d"), cx: +n.getAttribute("cx"), cy: +n.getAttribute("cy"), r: +n.getAttribute("r"), stroke: s.stroke, fill: s.fill, lineWidth: parseFloat(s.strokeWidth), opacity: parseFloat(s.opacity) };
      }) }));
    }
    return parts;
  };
  window.paintDreamMenuParts = function(c, parts) {
    for (const p of parts) {
      c.save();
      c.translate(p.x, p.y);
      if (p.kind === "text") {
        c.font = p.font;
        c.fillStyle = p.color;
        c.textAlign = "left";
        c.textBaseline = "middle";
        const chars = Array.from(p.label), width = chars.reduce((n, x2) => n + c.measureText(x2).width, 0) + Math.max(0, chars.length - 1) * p.spacing;
        let x = -width / 2;
        for (const ch of chars) {
          c.fillText(ch, x, 0);
          x += c.measureText(ch).width + p.spacing;
        }
      } else {
        c.translate(-p.width / 2, -p.height / 2);
        c.scale(p.width / p.viewBox[2], p.height / p.viewBox[3]);
        c.translate(-p.viewBox[0], -p.viewBox[1]);
        for (const s of p.shapes) {
          c.save();
          c.globalAlpha *= s.opacity;
          c.lineWidth = s.lineWidth;
          c.lineJoin = "round";
          const path = new Path2D(s.d || void 0);
          if (s.kind === "circle") path.arc(s.cx, s.cy, s.r, 0, Math.PI * 2);
          if (s.fill !== "none") {
            c.fillStyle = s.fill;
            c.fill(path);
          }
          if (s.stroke !== "none") {
            c.strokeStyle = s.stroke;
            c.stroke(path);
          }
          c.restore();
        }
      }
      c.restore();
    }
  };
})();
