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
  window.DREAM_MEDIA = /* @__PURE__ */ new Map();
  window.createDreamLoading = function({ app, renderer, cues, music, reveal }) {
    const root = document.getElementById("dream-loading"), title = root.querySelector("h2"), detail = root.querySelector("p"), bar = root.querySelector("i"), retry = root.querySelector("button"), resources = /* @__PURE__ */ new Map(), ready = /* @__PURE__ */ new Set(), groups = /* @__PURE__ */ new Map();
    let active = false, current = null, queue = [], running = 0, preloadTimer;
    const imageGroups = [["landscape", "terrain", "foreground"], ["echo"], ["moon"], ["lucid", "charger", "shooter", "parrier", "chargerFrames", "shooterFrames", "parrierFrames", "spellFrames"], ["finale", "boss", "bossTachi", "bossBlades", "bossAerial", "bossRitual"]], songs = ["sky", "pursuit", "flight", "lucid", "finale"];
    const bootCues = ["menu_shatter", "menu_hover", "menu_start", "menu_archive", "menu_codex", "menu_settings", "collection_page", "collection_unlock", "intro_fold", "intro_thread", "intro_form", "share_ready"];
    const specialized = /^(menu_|intro_|chase_|flight_|lucid_|enemy_|boss_|blade_|finale_|dream_sever_|dream_regather|dream_blade_settle|rhythm_)/;
    function list(key) {
      const boot = key === "boot", n = Number(key.split(":")[1]), names = boot ? ["landscape", "terrain", "menu", "foreground", "menuFire"] : imageGroups[n];
      const items = names.map((k) => ({ type: "image", url: renderer.resourceSources[k], image: renderer.levelKit.images[k] }));
      const sounds = boot ? bootCues : Object.keys(cues).filter((k) => {
        var _a;
        return !specialized.test(k) || ((_a = [null, /^chase_/, /^(flight_|rhythm_wind_)/, /^(lucid_|enemy_|rhythm_lucid_)/, /^(boss_|blade_|finale_|dream_sever_|dream_regather|dream_blade_settle|rhythm_boss_)/][n]) == null ? void 0 : _a.test(k));
      });
      for (const k of sounds) if (cues[k]) items.push({ type: "audio", url: cues[k].src });
      const tracks = boot ? ["opening"] : [["sky", "gather", "pursuit"], ["pursuit", "flight"], ["flight", "lucid"], ["lucid", "finale"], ["finale", "pursuit", "gather"]][n];
      for (const k of tracks) if (music[k]) items.push({ type: "music", url: music[k] });
      return items.filter((item, i) => items.findIndex((x) => x.url === item.url) === i);
    }
    function pump() {
      queue.sort((a, b) => Number(b.foreground) - Number(a.foreground));
      while (running < 3 && queue.length) {
        const job = queue.shift();
        if (job.cancelled) continue;
        running++;
        load(job.item, job).then(() => {
          job.ok = true;
          job.resolve();
        }, (e) => {
          job.failed = true;
          job.reject(e);
        }).finally(() => {
          running--;
          pump();
        });
      }
    }
    function load(item, job) {
      return new Promise((resolve, reject) => {
        let cleanup = () => {
        }, finished = false, blobURL = null;
        const end = (e) => {
          if (finished) return;
          finished = true;
          clearTimeout(timer);
          cleanup();
          if (blobURL) URL.revokeObjectURL(blobURL);
          e ? reject(e) : resolve();
        }, timer = setTimeout(() => end(Error("画面或声音尚未准备好，请重试")), 3e4);
        job.cancel = () => {
          end(Error("重新连接"));
          if (item.type === "image" && !item.image.naturalWidth) item.image.removeAttribute("src");
        };
        if (item.type === "image") {
          const im = item.image, onload = () => {
            if (!im.naturalWidth) return end(Error("图片加载失败"));
            (im.decode ? im.decode() : Promise.resolve()).then(() => end(), () => end(Error("图片解码失败")));
          }, onerror = () => end(Error("图片加载失败"));
          im.addEventListener("load", onload, { once: true });
          im.addEventListener("error", onerror, { once: true });
          cleanup = () => {
            im.removeEventListener("load", onload);
            im.removeEventListener("error", onerror);
          };
          if (im.complete && im.naturalWidth) onload();
          else if (!im.getAttribute("src") || im.complete) im.src = item.url;
        } else {
          const a = new Audio();
          a.preload = "auto";
          let abort = null;
          cleanup = () => {
            if (abort) abort.abort();
            a.oncanplay = a.oncanplaythrough = a.onerror = null;
            a.pause();
            a.removeAttribute("src");
            a.load();
          };
          const decode = (src, ready2, failed) => {
            if (finished) return;
            a.oncanplay = a.oncanplaythrough = ready2;
            a.onerror = failed;
            a.src = src;
            a.load();
          };
          const decodeLocal = () => decode(item.url, () => end(), () => {
            var _a, _b;
            const error = Error("声音解码失败");
            if (((_a = a.error) == null ? void 0 : _a.code) === 3 || ((_b = a.error) == null ? void 0 : _b.code) === 4) error.name = "UnsupportedDreamAudio";
            end(error);
          });
          if (location.protocol === "file:" || !(window.AudioContext || window.webkitAudioContext) || typeof fetch !== "function" || typeof URL.createObjectURL !== "function") {
            decodeLocal();
            return;
          }
          if (typeof AbortController === "function") abort = new AbortController();
          fetch(item.url, abort ? { signal: abort.signal } : {}).then((r) => {
            if (!r.ok) throw Error("声音加载失败 " + r.status);
            return r.blob();
          }).then((blob) => {
            if (finished) return;
            if (!blob.size) {
              decodeLocal();
              return;
            }
            blobURL = URL.createObjectURL(blob);
            decode(blobURL, () => {
              window.DREAM_MEDIA.set(item.url, blobURL);
              blobURL = null;
              end();
            }, () => {
              URL.revokeObjectURL(blobURL);
              blobURL = null;
              decodeLocal();
            });
          }).catch(decodeLocal);
        }
      });
    }
    function request(item, foreground) {
      let job = resources.get(item.url);
      if (job == null ? void 0 : job.failed) {
        resources.delete(item.url);
        job = null;
      }
      if (job) {
        if (foreground) job.foreground = true;
        return job.promise;
      }
      job = { item, foreground };
      job.promise = new Promise((resolve, reject) => Object.assign(job, { resolve, reject }));
      resources.set(item.url, job);
      queue.push(job);
      pump();
      return job.promise;
    }
    function prepare(key, foreground = false, progress) {
      const items = list(key), states = items.map(() => "pending");
      let completed = 0, deferred = 0;
      const labels = { menuFire: "梦火材质", menu: "主界面风景", landscape: "浮岛风景", terrain: "梦境地形", foreground: "晶体前景", echo: "回声梦境", moon: "飞翔梦境", lucid: "清醒梦境", finale: "最终梦境" };
      const label = (item) => item.type === "music" ? "本关配乐" : item.type === "audio" ? "本关音效" : labels[Object.keys(renderer.resourceSources).find((k) => renderer.resourceSources[k] === item.url)] || "梦境图像";
      const report = () => progress == null ? void 0 : progress(completed, items.length, deferred, [...new Set(items.filter((_, i) => states[i] === "pending").map(label))]);
      report();
      return Promise.all(items.map((item, i) => {
        const promise = request(item, foreground);
        const waiting = promise.then(() => true, (error) => {
          if (item.type !== "image" && error.name === "UnsupportedDreamAudio") return false;
          throw error;
        });
        return waiting.then((ok) => {
          states[i] = ok ? "ready" : "deferred";
          if (ok) completed++;
          else deferred++;
          report();
        });
      })).then(() => ready.add(key));
    }
    const snapshot = document.createElement("canvas");
    snapshot.className = "load-snapshot";
    root.prepend(snapshot);
    const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
    let slowTimer;
    function close() {
      clearTimeout(slowTimer);
      root.classList.remove("departing");
      active = false;
      root.hidden = true;
      root.classList.remove("failed");
      app.classList.remove("resource-loading");
    }
    function enter(key, callback) {
      if ((current == null ? void 0 : current.key) === key && active) return;
      clearTimeout(preloadTimer);
      clearTimeout(slowTimer);
      active = true;
      current = { key, loaded: 0, total: 0, deferred: 0, pending: [], error: null };
      const ticket = current, began = performance.now();
      root.classList.remove("departing");
      root.classList.toggle("through-dream", key !== "boot");
      if (key !== "boot") {
        const world = document.getElementById("world");
        snapshot.width = world.width;
        snapshot.height = world.height;
        const pen = snapshot.getContext("2d");
        pen.drawImage(world, 0, 0);
        const glass = document.getElementById("shatter");
        if (glass && !glass.hidden) pen.drawImage(glass, 0, 0, snapshot.width, snapshot.height);
      }
      root.hidden = false;
      app.classList.add("resource-loading");
      title.textContent = key === "boot" ? "拾起第一束梦光" : "下一场梦，正在成形";
      retry.hidden = true;
      root.classList.remove("failed");
      function message() {
        if (current !== ticket || ticket.error) return;
        const progress = ticket.loaded + ticket.deferred + " / " + ticket.total;
        detail.textContent = ticket.slow ? "正在准备" + (ticket.pending[0] || "梦片") + " · " + progress : ticket.deferred ? "部分声音将在进入后重试 · " + progress : "准备画面与声音 " + progress;
      }
      slowTimer = setTimeout(() => {
        if (current !== ticket || root.classList.contains("departing")) return;
        ticket.slow = true;
        message();
        retry.hidden = false;
        retry.textContent = "重新连接梦境";
        retry.onclick = enterRetry;
      }, 6e3);
      prepare(key, true, (n, total, deferred, pending) => {
        if (current !== ticket) return;
        ticket.loaded = n;
        ticket.total = total;
        ticket.deferred = deferred;
        ticket.pending = pending;
        message();
        bar.style.transform = "scaleX(" + (n + deferred) / total + ")";
      }).then(async () => {
        clearTimeout(slowTimer);
        await pause(Math.max(0, (key === "boot" ? 0 : 420) - (performance.now() - began)));
        if (current !== ticket) return;
        active = false;
        callback();
        if (current !== ticket) return;
        reveal == null ? void 0 : reveal();
        active = true;
        root.classList.add("departing");
        await pause(matchMedia("(prefers-reduced-motion:reduce)").matches ? 120 : 560);
        if (current === ticket) close();
      }).catch((e) => {
        if (current !== ticket) return;
        clearTimeout(slowTimer);
        ticket.error = e.message;
        root.classList.add("failed");
        detail.textContent = "有一片梦尚未抵达。重试即可保留已准备好的部分。";
        retry.hidden = false;
        retry.textContent = "继续拼合 · 重试";
        retry.onclick = enterRetry;
      });
      function enterRetry() {
        clearTimeout(slowTimer);
        for (const [url, job] of resources) if (!job.ok) {
          job.cancelled = true;
          if (job.cancel) job.cancel();
          else job.reject(Error("重新准备"));
          resources.delete(url);
        }
        queue = queue.filter((job) => !job.cancelled);
        current = null;
        enter(key, callback);
      }
    }
    return { enter, prefetchNext(n) {
      clearTimeout(preloadTimer);
      if (n < 4) preloadTimer = setTimeout(() => prepare("chapter:" + (n + 1)).catch(() => {
      }), 1800);
    }, ready: (key) => ready.has(key), get active() {
      return active;
    }, describe: () => __spreadProps(__spreadValues({ active }, current), { ready: [...ready], pending: queue.length, running, audioPolicy: "complete-file-and-canplay", preparedAudio: [...resources.values()].filter((j) => j.ok && j.item.type !== "image").length }) };
  };
})();
