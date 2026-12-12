(function() {
  "use strict";
  function define(object, key, value) {
    if (!object[key]) Object.defineProperty(object, key, { value, writable: true, configurable: true });
  }
  define(Object, "fromEntries", function(items) {
    var out = {};
    for (var pair of items) Object.defineProperty(out, pair[0], { value: pair[1], writable: true, enumerable: true, configurable: true });
    return out;
  });
  define(Array.prototype, "flat", function(depth) {
    var result = [], limit = depth === void 0 ? 1 : Number(depth);
    function visit(values, n) {
      values.forEach(function(value) {
        if (Array.isArray(value) && n > 0) visit(value, n - 1);
        else result.push(value);
      });
    }
    visit(this, limit);
    return result;
  });
  define(Array.prototype, "flatMap", function(fn, that) {
    return this.map(fn, that).flat(1);
  });
  define(Array.prototype, "at", function(index) {
    var n = Math.trunc(index) || 0;
    return this[n < 0 ? this.length + n : n];
  });
  define(String.prototype, "replaceAll", function(search, replacement) {
    if (search instanceof RegExp) {
      if (!search.global) throw new TypeError("replaceAll requires a global expression");
      return String(this).replace(search, replacement);
    }
    var pattern = String(search).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return String(this).replace(new RegExp(pattern, "g"), replacement);
  });
  define(Element.prototype, "toggleAttribute", function(name, force) {
    var on = arguments.length > 1 ? !!force : !this.hasAttribute(name);
    if (on) this.setAttribute(name, "");
    else this.removeAttribute(name);
    return on;
  });
  define(Promise.prototype, "finally", function(fn) {
    var P = this.constructor;
    return this.then(function(value) {
      return P.resolve(typeof fn === "function" ? fn() : fn).then(function() {
        return value;
      });
    }, function(error) {
      return P.resolve(typeof fn === "function" ? fn() : fn).then(function() {
        throw error;
      });
    });
  });
  if (!window.PointerEvent) {
    let send = function(target, type, x, y, id, buttons, primary) {
      if (!target) return;
      var event = new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0, buttons });
      Object.defineProperties(event, { pointerId: { value: id }, pointerType: { value: primary ? "mouse" : "touch" }, isPrimary: { value: true } });
      target.dispatchEvent(event);
      return event.defaultPrevented;
    };
    define(Element.prototype, "setPointerCapture", function() {
    });
    define(Element.prototype, "releasePointerCapture", function() {
    });
    var touches = {}, mouseTarget = null;
    [["touchstart", "pointerdown"], ["touchmove", "pointermove"], ["touchend", "pointerup"], ["touchcancel", "pointercancel"]].forEach(function(pair) {
      document.addEventListener(pair[0], function(event) {
        var prevent = false;
        for (var i = 0; i < event.changedTouches.length; i++) {
          var touch = event.changedTouches[i], id = touch.identifier + 2;
          if (pair[0] === "touchstart") touches[id] = touch.target;
          prevent = send(touches[id] || touch.target, pair[1], touch.clientX, touch.clientY, id, pair[0] === "touchend" || pair[0] === "touchcancel" ? 0 : 1, false) || prevent;
          if (pair[0] === "touchend" || pair[0] === "touchcancel") delete touches[id];
        }
        if (prevent && event.cancelable) event.preventDefault();
      }, { passive: false });
    });
    document.addEventListener("mousedown", function(e) {
      mouseTarget = e.target;
      send(mouseTarget, "pointerdown", e.clientX, e.clientY, 1, 1, true);
    });
    document.addEventListener("mousemove", function(e) {
      send(mouseTarget || e.target, "pointermove", e.clientX, e.clientY, 1, e.buttons, true);
    });
    document.addEventListener("mouseup", function(e) {
      send(mouseTarget || e.target, "pointerup", e.clientX, e.clientY, 1, 0, true);
      mouseTarget = null;
    });
  }
})();
