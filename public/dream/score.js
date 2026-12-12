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
  window.createDreamScore = function(state, output) {
    const sources = {
      opening: "./assets/score-opening-v31.mp3?v=102",
      sky: "./assets/score-sky-v31.mp3?v=102",
      pursuit: "./assets/score-pursuit-v31.mp3?v=102",
      flight: "./assets/score-flight-v32.mp3?v=102",
      lucid: "./assets/score-lucid-v30.mp3?v=102",
      finale: "./assets/score-finale-v38.mp3?v=102",
      gather: "./assets/score-gather-v30.mp3?v=102"
    };
    const playbackGain = 1.7;
    const started = {};
    const failures = {};
    const positions = {};
    const audio = new Audio();
    audio.loop = true;
    audio.preload = "auto";
    const sharedGain = output.connectMusic(audio);
    let volume = 0;
    audio.volume = sharedGain ? 1 : 0;
    function setVolume(value) {
      volume = value;
      if (sharedGain) sharedGain.value = value;
      else audio.volume = value;
    }
    let selected = "opening";
    let current = null;
    let pending = null;
    let blocked = false;
    let failed = false;
    let interrupted = 0;
    let mix = 0;
    let duckGain = 1;
    let waitingTrack = null;
    let waitingSince = 0;
    function pick() {
      const level = state.level;
      if (state.mode === "intro" || state.mode === "menu") return "opening";
      if (state.storyKind === "ambush") return "gather";
      if (state.storyKind === "mirror") return "flight";
      if (state.storyKind === "fracture") return "finale";
      if (state.mode === "ending" && state.chapter === 4) return "gather";
      if (state.mode !== "game") return "sky";
      if (state.chapter === 1) return "pursuit";
      if (state.chapter === 2) return "flight";
      if (state.chapter === 3) return "lucid";
      if (state.chapter === 4) {
        if ((level == null ? void 0 : level.solved) || ["defeated", "choice", "arming"].includes(level == null ? void 0 : level.phase)) return "gather";
        return ["chase-ready", "chase", "collide"].includes(level == null ? void 0 : level.phase) ? "pursuit" : "finale";
      }
      return "sky";
    }
    function position() {
      return {
        time: audio.currentTime,
        duration: Number.isFinite(audio.duration) ? audio.duration : null,
        paused: audio.paused
      };
    }
    function select(name) {
      var _a;
      if (current === name) return;
      if (current) positions[current] = __spreadProps(__spreadValues({}, position()), { paused: true });
      audio.pause();
      setVolume(0);
      current = name;
      pending = null;
      failed = false;
      mix = 0;
      audio.src = ((_a = window.DREAM_MEDIA) == null ? void 0 : _a.get(sources[name])) || sources[name];
    }
    function play() {
      if (!audio.paused || pending || blocked || failed) return;
      const name = current;
      const request = audio.play();
      pending = request;
      request.then(() => {
        if (pending !== request) return;
        started[name] = (started[name] || 0) + 1;
      }).catch((error) => {
        if (pending !== request) return;
        if (error.name === "AbortError") {
          interrupted++;
          return;
        }
        failures[error.name] = (failures[error.name] || 0) + 1;
        blocked = error.name === "NotAllowedError";
        failed = !blocked;
      }).finally(() => {
        if (pending === request) pending = null;
      });
    }
    function master() {
      var _a;
      return (_a = state.musicVolume) != null ? _a : 0.5;
    }
    function playbackVolume() {
      const slider = master();
      const defaultLevel = 0.5 * playbackGain;
      return slider <= 0.5 ? slider * playbackGain : defaultLevel + (slider - 0.5) * 2 * (1 - defaultLevel);
    }
    function resume() {
      var _a;
      if (!state.sound || document.hidden || master() <= 0) return;
      selected = pick();
      if (!current || audio.paused) select(selected);
      if (blocked && ((_a = navigator.userActivation) == null ? void 0 : _a.isActive)) pending = null;
      blocked = false;
      failed = false;
      play();
    }
    function stop() {
      audio.pause();
      setVolume(0);
      pending = null;
      mix = 0;
      duckGain = 1;
    }
    function update(dt) {
      if (!Number.isFinite(dt) || dt <= 0) return;
      state.audioDuckFor = Math.max(0, (state.audioDuckFor || 0) - dt);
      if (state.audioDuckFor <= 0) state.audioDuck = 1;
      selected = pick();
      const duck = state.audioDuckFor > 0 ? state.audioDuck : 1;
      duckGain += (duck - duckGain) * (1 - Math.exp(-dt * (duck < duckGain ? 35 : 7)));
      if (!state.sound || document.hidden || master() <= 0) {
        if (!audio.paused) stop();
        return;
      }
      if (!current || current !== selected && (audio.paused || mix < 0.045)) select(selected);
      const changing = current !== selected;
      const goal = changing ? 0 : 1;
      mix += (goal - mix) * (1 - Math.exp(-dt * (changing ? 15 : 6)));
      const quiet = state.storyKind === "ambush" && state.storyTime > 3.4 && state.storyTime < 9.6;
      const goalVolume = Math.min(1, playbackVolume() * mix * duckGain * (quiet ? 0.2 : 1));
      if (Math.abs(volume - goalVolume) > 2e-3) setVolume(goalVolume);
      if (!changing) play();
    }
    const needsGesture = () => state.sound && blocked;
    function ready() {
      if (waitingTrack !== selected) {
        waitingTrack = selected;
        waitingSince = state.time;
      }
      return !state.sound || master() <= 0 || blocked || failed || current === selected && !audio.paused || state.time - waitingSince >= 3;
    }
    function describe() {
      return {
        track: selected,
        needsGesture: needsGesture(),
        volumes: current ? { [current]: volume } : {},
        started: __spreadValues({}, started),
        failures: __spreadValues({}, failures),
        interrupted,
        duck: state.audioDuckFor > 0 ? state.audioDuck : 1,
        master: master(),
        effectiveDuck: duckGain,
        source: "Bundled ACE-Step Studio lossless-source remasters",
        sources: __spreadValues({}, sources),
        positions: current ? __spreadProps(__spreadValues({}, positions), { [current]: position() }) : {}
      };
    }
    return { update, resume, stop, needsGesture, ready, sources: __spreadValues({}, sources), describe };
  };
})();
