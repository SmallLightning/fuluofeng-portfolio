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
  const mobile = (matchMedia("(pointer:coarse)").matches || navigator.maxTouchPoints > 0) && Math.min(innerWidth, innerHeight) < 750, smallMemory = navigator.deviceMemory && navigator.deviceMemory <= 2;
  const profile = { mobile, ratio: mobile ? smallMemory ? 1 : 1.25 : 2, uiRatio: mobile ? 1.5 : 2, uiFPS: mobile ? 20 : 30, clothBands: mobile ? 6 : 12 };
  window.DREAM_PERF = __spreadProps(__spreadValues({}, profile), { describe: () => __spreadProps(__spreadValues({}, profile), { mode: mobile ? "mobile-balanced" : "desktop", logical: [480, 854], worldPixels: Math.round(480 * profile.ratio) * Math.round(854 * profile.ratio) }) });
})();
