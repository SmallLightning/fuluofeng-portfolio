var __defProp = Object.defineProperty;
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
(function() {
  "use strict";
  window.createDreamSoundBank = function(state, output) {
    const cues = window.DREAM_CUES, pools = {}, last = {}, attempted = {}, started = {}, failures = {}, dropped = {}, evicted = {}, activeList = [];
    let seq = 0, interrupted = 0, retiredVoices = 0;
    const limit = 6, groupLast = {}, suppressed = {}, layerOverflow = {};
    let previousPhase = null;
    const context = output == null ? void 0 : output.context;
    let gestureResume;
    const buffers = /* @__PURE__ */ new Map();
    function resume(fromInput = ((_a) => (_a = navigator.userActivation) == null ? void 0 : _a.isActive)()) {
      const shared = context;
      if (!shared || shared.state === "running") return;
      const attempt = shared.resume();
      if (fromInput) gestureResume = attempt;
      attempt.catch(() => {
      });
    }
    function loadBuffer(name, url) {
      if (buffers.has(name)) return buffers.get(name);
      const result = fetch(url).then((response) => {
        if (!response.ok) throw new Error("Sound asset unavailable");
        return response.arrayBuffer();
      }).then((data) => new Promise((resolve, reject) => context.decodeAudioData(data, resolve, reject)));
      buffers.set(name, result);
      result.catch(() => {
        if (buffers.get(name) === result) buffers.delete(name);
      });
      return result;
    }
    function bufferedVoice(name, url, shared) {
      let node = null, channel = null, token = 0, began = 0, level = 0;
      const voice2 = {
        paused: true,
        ended: false,
        get currentTime() {
          return node ? shared.currentTime - began : 0;
        },
        set currentTime(_) {
        },
        get volume() {
          return level;
        },
        set volume(value) {
          level = value;
          if (channel) channel.gain.value = value;
        },
        load() {
          if (url) loadBuffer(name, url).catch(() => {
          });
        },
        removeAttribute() {
          url = null;
        },
        pause() {
          token++;
          voice2.paused = true;
          if (!node) return;
          node.onended = null;
          node.stop();
          disconnect();
        },
        play() {
          voice2.paused = false;
          voice2.ended = false;
          const request = ++token;
          return loadBuffer(name, url).then(async (buffer) => {
            if (shared.state !== "running" && gestureResume) await gestureResume;
            if (request !== token) throw new DOMException("Sound stopped", "AbortError");
            if (shared.state !== "running") throw new DOMException("Sound blocked", "NotAllowedError");
            channel = shared.createGain();
            channel.gain.value = level;
            channel.connect(output.input);
            node = shared.createBufferSource();
            node.buffer = buffer;
            node.connect(channel);
            node.onended = () => {
              voice2.paused = true;
              voice2.ended = true;
              disconnect();
            };
            began = shared.currentTime;
            node.start();
          }).catch((error) => {
            if (request === token) voice2.paused = true;
            throw error;
          });
        }
      };
      function disconnect() {
        node.disconnect();
        channel.disconnect();
        node = channel = null;
      }
      return voice2;
    }
    const skillCue = (name) => /^lucid_(shield|terrain|pillar|mirror|crush|pulse|volley|projectile_reflect)/.test(name), deathCue = (name) => /^enemy_(charger|shooter|parrier)_death$/.test(name), caps = { skill: 24, death: 6 };
    function onsetHeld(voice2, incomingPriority) {
      return incomingPriority < 10 && /^(blade_|rhythm_boss_)/.test(voice2._cue) && voice2.currentTime < 0.18;
    }
    function voice(name) {
      var _a;
      const c = cues[name], url = ((_a = window.DREAM_MEDIA) == null ? void 0 : _a.get(c.src)) || c.src, shared = context, a = shared ? bufferedVoice(name, url, shared) : new Audio(url);
      a.preload = "none";
      a._cue = name;
      a._priority = c.priority;
      a._touched = state.time;
      return a;
    }
    function warm(names) {
      var _a;
      for (const name of names) {
        if (!cues[name] || ((_a = pools[name]) == null ? void 0 : _a.length)) continue;
        const a = voice(name);
        a.preload = "auto";
        a.load();
        pools[name] = [a];
      }
    }
    function alive() {
      return Object.values(pools).flat().filter((a) => !a.paused && !a.ended);
    }
    function stop(keep = []) {
      for (const [name, pool] of Object.entries(pools)) if (!keep.includes(name)) for (const a of pool) {
        a.pause();
        a.currentTime = 0;
      }
    }
    function play(name, volume = 0.5) {
      var _a, _b, _c, _d, _e, _f, _g;
      if (!state.sound || document.hidden || ((_a = state.sfxVolume) != null ? _a : 1) <= 0) return;
      const c = cues[name];
      if (!c) {
        failures["unknown:" + name] = (failures["unknown:" + name] || 0) + 1;
        return;
      }
      const now = state.time * 1e3, lucid = state.chapter === 3, phase = (_b = state.level) == null ? void 0 : _b.phase, lane = deathCue(name) ? "death" : state.skillSoundLayering !== false && skillCue(name) ? "skill" : null;
      const group = /^ritual_|^lucid_unlock_|^dream_(regather|blade_settle)/.test(name) ? "narrative" : deathCue(name) ? "death" : /^enemy_/.test(name) ? "enemy" : name === "lucid_volley_shot" ? "rain" : name === "lucid_volley_hit" ? "rain-hit" : /^lucid_(shield_contact|projectile_reflect)/.test(name) ? "shield" : /^lucid_crush_/.test(name) ? "crush" : name.endsWith("_cast") ? "cast" : name;
      if (lucid && !lane) {
        const gap = { enemy: 250, rain: 75, "rain-hit": 95, shield: 150, crush: 180, cast: 100 }[group] || 0;
        if (!["battle", "recover"].includes(phase) && /^enemy_|^lucid_(volley|crush|shield_contact|projectile_reflect|pillar)/.test(name) || now - ((_c = groupLast[group]) != null ? _c : -9999) < gap) {
          suppressed[name] = (suppressed[name] || 0) + 1;
          return;
        }
        groupLast[group] = now;
      }
      if (now - ((_d = last[name]) != null ? _d : -9999) < c.gap) return;
      const living = alive();
      if (lane && living.filter((v) => v._lane === lane).length >= caps[lane]) {
        layerOverflow[name] = (layerOverflow[name] || 0) + 1;
        return;
      }
      last[name] = now;
      if (/^rhythm_/.test(name)) {
        for (const v of living) if (!v._protected && !onsetHeld(v, c.priority) && (/^rhythm_/.test(v._cue) || name === "rhythm_lucid_clear" && ["enemy", "rain", "rain-hit", "shield", "crush", "cast"].includes(v._group))) {
          v._fadeGain *= 0.2;
          v._retire = true;
        }
      }
      const active = living.filter((v) => !v._protected).sort((a2, b) => a2._priority - b._priority || a2._order - b._order);
      if (!lane && active.length >= (lucid ? 3 : limit)) {
        const victim = active.find((v) => !onsetHeld(v, c.priority));
        if (!victim || victim._priority > c.priority) {
          dropped[name] = (dropped[name] || 0) + 1;
          return;
        }
        evicted[victim._cue] = (evicted[victim._cue] || 0) + 1;
        victim.pause();
        victim.currentTime = 0;
      }
      const pool = pools[name] || (pools[name] = []);
      let a = pool.find((a2) => a2.paused || a2.ended);
      if (!a) {
        const replaceable = pool.filter((v) => !v._protected);
        if (lane || replaceable.length < 3) {
          a = voice(name);
          pool.push(a);
        } else {
          a = replaceable.reduce((x, y) => x._order < y._order ? x : y);
          evicted[a._cue] = (evicted[a._cue] || 0) + 1;
          a.pause();
        }
      }
      a.currentTime = 0;
      a._touched = state.time;
      a._order = ++seq;
      a._group = group;
      a._lane = lane;
      a._protected = !!lane;
      a._retire = false;
      const sceneGain = lucid ? group === "enemy" ? 0.65 : group === "rain" || group === "rain-hit" ? 0.95 : group === "shield" ? 1 : 1.1 : 1;
      a._baseVolume = name === "blade_parry" ? 0.94 : Math.min(1, volume * 2.3 * c.gain * sceneGain);
      a._fadeGain = 1;
      a._targetVolume = a._baseVolume;
      a.volume = a._baseVolume * ((_e = state.sfxVolume) != null ? _e : 1);
      if (lucid && name.endsWith("_cast") && !lane) {
        for (const v of alive()) if (v !== a && !v._protected && ["enemy", "rain", "shield"].includes(v._group)) {
          v._fadeGain *= 0.65;
          v._retire = true;
        }
      }
      attempted[name] = (attempted[name] || 0) + 1;
      if (c.duck < 1) {
        state.audioDuck = Math.min((_f = state.audioDuck) != null ? _f : 1, c.duck);
        state.audioDuckFor = Math.max(state.audioDuckFor || 0, (_g = c.duckFor) != null ? _g : name === "blade_parry" ? 0.32 : name === "lucid_pillar_impact" ? 0.45 : 0.26);
      }
      a.play().then(() => started[name] = (started[name] || 0) + 1).catch((e) => {
        if (e.name === "AbortError") interrupted++;
        else failures[e.name] = (failures[e.name] || 0) + 1;
      });
    }
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stop();
    });
    function tick(dt) {
      var _a, _b, _c, _d;
      if (!Number.isFinite(dt) || dt <= 0) return;
      for (const name of Object.keys(pools)) pools[name] = pools[name].filter((a) => {
        if ((a.paused || a.ended) && state.time - (a._touched || 0) > 8) {
          a.removeAttribute("src");
          a.load();
          retiredVoices++;
          return false;
        }
        return true;
      });
      for (const [name] of buffers) if (!((_a = pools[name]) == null ? void 0 : _a.length)) buffers.delete(name);
      const phase = state.chapter === 3 ? (_b = state.level) == null ? void 0 : _b.phase : null;
      if (phase !== previousPhase && ["upgrade", "awakening", "restored", "preparing"].includes(phase)) {
        for (const a of alive()) if (!a._protected && a._group !== "narrative" && !["lucid_wave_rest", "lucid_arrival", "upgrade_attune", "transition_arrival"].includes(a._cue)) {
          a._fadeGain = 0;
          a._retire = true;
        }
      }
      previousPhase = phase;
      for (const a of alive()) {
        if (Number.isFinite(a._baseVolume)) {
          a._targetVolume = a._baseVolume * ((_c = state.sfxVolume) != null ? _c : 1) * ((_d = a._fadeGain) != null ? _d : 1);
          a.volume += (a._targetVolume - a.volume) * (1 - Math.exp(-dt * 18));
        }
        if (a._retire && a.volume < 8e-3) {
          a.pause();
          a.currentTime = 0;
        }
      }
    }
    return { play, stop, warm, tick, resume, describe: () => {
      var _a;
      return { backend: (context == null ? void 0 : context.state) || "native-media", retiredVoices, pooledVoices: Object.values(pools).reduce((n, p) => n + p.length, 0), retentionSeconds: 8, attempted: __spreadValues({}, attempted), started: __spreadValues({}, started), failures: __spreadValues({}, failures), interrupted, dropped: __spreadValues({}, dropped), evicted: __spreadValues({}, evicted), active: alive().length, limit, skillLayering: state.skillSoundLayering !== false, protectedCaps: __spreadValues({}, caps), layerOverflow: __spreadValues({}, layerOverflow), voices: alive().map((a) => ({ name: a._cue, priority: a._priority, volume: a.volume, time: a.currentTime, protected: a._protected, lane: a._lane, fade: a._fadeGain })), ordinaryVoiceLimit: state.chapter === 3 ? 3 : limit, sceneVoiceLimit: (state.chapter === 3 ? 3 : limit) + (state.skillSoundLayering !== false ? caps.skill : 0) + caps.death, suppressed: __spreadValues({}, suppressed), cueCount: Object.keys(cues).length, masterParry: 0.94, master: (_a = state.sfxVolume) != null ? _a : 1 };
    } };
  };
  window.createDreamFootsteps = function(state, play) {
    let last = null, travel = 0, index = 0, requests = 0, lastEvent = null;
    state.gait = { phase: 0, active: false, contacts: 0 };
    function reset() {
      last = null;
      travel = 0;
      state.gait.phase = 0;
      state.gait.active = false;
    }
    function update(dt, d, allowed) {
      var _a, _b;
      const p = d == null ? void 0 : d.player, dimension = d == null ? void 0 : d.dimension, chapter = state.chapter;
      const eligible = allowed && state.mode === "game" && p && state.moving && ["space", "plane", "boss-space", "boss-plane"].includes(dimension) && p.grounded !== false && (p.h || 0) < 1 && !d.solved && !d.choice && !d.transition && !d.dash && !((_a = d.weapon) == null ? void 0 : _a.dash) && !((_b = d.weapon) == null ? void 0 : _b.stagger) && (!d.phase || ["battle", "enraged"].includes(d.phase));
      const now = p ? { x: p.x, z: p.z || 0, key: chapter + ":" + dimension } : null, old = last;
      last = now;
      state.gait.active = false;
      if (!eligible || !old || old.key !== now.key) {
        travel = 0;
        state.gait.phase = index * Math.PI;
        return;
      }
      const distance = Math.hypot(now.x - old.x, now.z - old.z);
      if (distance < 1e-3 || distance > 260 * dt + 1) {
        travel = 0;
        state.gait.phase = index * Math.PI;
        return;
      }
      travel += distance;
      const stride = chapter === 0 ? 25 : 43;
      state.gait.active = true;
      state.gait.phase = (index + travel / stride) * Math.PI;
      if (travel < stride) return;
      travel %= stride;
      state.gait.contacts++;
      state.gait.side = index % 2;
      const surface = chapter === 4 ? "mirror" : "stone", name = "footstep_" + surface + "_" + (index++ % 2 ? "b" : "a");
      if (state.sound) {
        play(name, 0.24);
        requests++;
        lastEvent = { name, time: state.time };
      }
    }
    return { reset, update, describe: () => ({ requests, lastEvent, travel, gait: __spreadValues({}, state.gait) }) };
  };
})();
