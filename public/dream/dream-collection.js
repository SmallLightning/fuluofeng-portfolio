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
  const KEY = "dream-restorer.collection.v1", esc = (s) => String(s).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;");
  const chapters = ["银蓝灯塔", "逐光之隙", "无重之海", "梦由我生", "万梦归处"];
  const shapes = [
    "M48 18 35 36 31 87H65L61 36Z M34 48H62 M33 65H63 M26 87H70 M48 8V18",
    "M48 16 25 39 30 81 48 92 66 81 71 39Z M25 39H71 M36 27V77L48 85 60 77V27 M48 39V68",
    "M16 79Q27 21 83 17Q72 66 16 79Z M16 79 72 28 M32 65 30 43 M44 54 45 30 M56 44 73 45",
    "M16 74Q34 12 79 20Q81 64 16 74Z M16 74 67 31 M34 57 41 29 M47 47 72 50 M20 82 61 68",
    "M48 9 79 32 69 77 48 94 22 69 16 31Z M48 9V94 M16 31 69 77 M79 32 22 69 M16 31H79 M22 69H69",
    "M21 85V32L33 16H63L75 32V85Z M29 78V35L39 24H57L67 35V78 M29 48H67 M48 24V78 M17 85H79",
    "M48 9 82 33 68 77 48 92 28 77 14 33Z M14 33H82 M48 9 28 77 68 77Z M48 92 48 33",
    "M48 12 77 31V61Q73 80 48 93Q23 80 19 61V31Z M48 12V93 M19 31 48 52 77 31 M31 62 48 75 65 62",
    "M24 91 38 69 44 19 61 9 66 24 48 73 33 93Z M32 65 56 75 M44 19 55 29 M20 91 31 94",
    "M14 33 32 48 48 14 64 48 82 33 75 80H21Z M21 80H75 M32 48 39 80 M48 14V80 M64 48 57 80",
    "M12 67Q48 21 84 67 M12 67H84 M48 9V22 M18 25 27 34 M78 25 69 34 M26 81H70 M48 67V91",
    "M70 18Q23 17 20 54Q21 89 67 88Q40 73 43 52Q43 32 70 18Z M52 34 76 43 65 59 49 54Z M73 68V84 M65 76H81",
    "M48 10 81 34 70 77 48 92 26 77 15 34Z M15 34 48 52 81 34 M26 77 48 52 70 77 M48 10V92 M15 34 70 77 M81 34 26 77"
  ];
  const data = [
    ["lantern-release", 0, "release", "逐风灯芯", "灯没有留住远行的人。它把归途，缝进了风里。", "#b8ddf4", 0],
    ["lantern-stay", 0, "stay", "守夜星灯", "你为今夜留下一盏灯，也为等待留下位置。", "#edbfdc", 1],
    ["feather-accept", 1, "gift", "噩梦风羽", "那次来不及选择的坠落，也被梦接住。曾经追赶你的黑暗，化作托起梦翼的风。不是每一场梦，都来得及选择。噩梦，同样是梦的一种。", "#b9bce7", 2],
    ["mirror-release", 2, "release", "游星棱晶", "九片碎梦仍在远行。每一面都照见不同的天空。", "#a8d8ea", 4],
    ["mirror-stay", 2, "stay", "归巢镜扉", "碎片不再漂流；你让相遇成为一扇可以回来的门。", "#d9bde9", 5],
    ["lucid-release", 3, "release", "行梦符", "你让清醒继续留在梦里，让梦境回应自己的意志。", "#b4c8ef", 6],
    ["lucid-stay", 3, "stay", "守心印", "你温柔地醒来，把完整的梦收在掌心。", "#dfb4d3", 7],
    ["crown-release", 4, "release", "晓光梦刃", "最后一刀斩开长夜，万梦沿着刀光流向黎明。", "#edced7", 8],
    ["crown-stay", 4, "stay", "抱梦之冠", "你为所有留下的梦，留出一片不再破碎的星海。", "#c3b4e8", 9],
    ["route-dawn", 5, "route", "归航黎明", "一路送出的愿望，在终梦汇成新的晨光。", "#e5c5d9", 10],
    ["route-stars", 5, "route", "守梦星海", "一路珍藏的愿望，在镜海找到自己的星座。", "#b6c9ee", 11],
    ["route-shared", 5, "route", "共梦之境", "远行与归来在此相遇，梦拥有选择的自由。", "#bbd8df", 12]
  ].map(([id, chapter, choice, name, copy, color, shape]) => ({ id, chapter, choice, name, copy, color, shape }));
  const dateText = (iso) => {
    const d = new Date(iso);
    return Number.isFinite(d.getTime()) ? d.toLocaleDateString("zh-CN", { timeZone: "Asia/Shanghai", year: "numeric", month: "2-digit", day: "2-digit" }) : "日期未记";
  };
  const routeIds = { "归航黎明": "route-dawn", "守梦星海": "route-stars", "共梦之境": "route-shared" };
  window.createDreamCollection = function({ app, state, openModal, sfx }) {
    var _a;
    let book = { version: 1, items: {}, runs: [], commits: [] }, durable = true, view = "all", selection = null, previewMode = "lucid", seq = 0, serial = 0;
    try {
      const raw = localStorage.getItem(KEY);
      if (raw && raw.length < 1e5) {
        const saved = JSON.parse(raw);
        if (saved.version === 1) {
          for (const def of data) {
            const v = (_a = saved.items) == null ? void 0 : _a[def.id];
            if (v && Number.isFinite(v.count) && v.count > 0) book.items[def.id] = { count: Math.min(9999, Math.floor(v.count)), at: typeof v.at === "string" ? v.at.slice(0, 32) : "" };
          }
          book.runs = Array.isArray(saved.runs) ? saved.runs.slice(-64).filter((r) => r && routeIds[r.route] && ["release", "stay"].includes(r.choice)).map((r) => ({ route: r.route, choice: r.choice, at: String(r.at || "").slice(0, 32), items: Array.isArray(r.items) ? r.items.filter((id) => data.some((d) => d.id === id)).slice(0, 13) : [] })) : [];
          book.commits = Array.isArray(saved.commits) ? saved.commits.filter((x) => typeof x === "string").slice(-80) : [];
        }
      }
    } catch (e) {
      durable = false;
    }
    function persist() {
      try {
        localStorage.setItem(KEY, JSON.stringify(book));
        durable = true;
      } catch (e) {
        durable = false;
      }
    }
    const icon = (def, locked = false) => {
      const i = def.shape, id = "relic-" + def.id + "-" + ++serial;
      return '<svg viewBox="0 0 96 104" class="relic-art" aria-hidden="true" style="--relic-color:' + def.color + '"><defs><linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1"><stop stop-color="' + def.color + '" stop-opacity=".16"/><stop offset=".45" stop-color="#eee4f7" stop-opacity=".3"/><stop offset=".54" stop-color="' + def.color + '" stop-opacity=".7"/><stop offset="1" stop-color="#aaa2dd" stop-opacity=".1"/></linearGradient></defs><path class="relic-shadow" d="' + shapes[i] + '"/><path d="' + shapes[i] + '" fill="' + (locked ? "#a8afcf0d" : "url(#" + id + ")") + '" stroke="' + (locked ? "#b4bfd04d" : def.color) + '" stroke-width="1.5" stroke-linejoin="round" fill-rule="evenodd"/><path d="M13 92H83 M20 98H76" stroke="' + def.color + '" opacity=".25"/><path class="relic-spark" d="M80 11V25 M73 18H87" stroke="' + def.color + '"/></svg>';
    };
    function award(chapter, choice, legacy, token, practice = false) {
      var _a2;
      if (practice || !["release", "stay", "gift"].includes(choice)) return [];
      const key = String(token);
      if (book.commits.includes(key)) return [];
      const def = data.find((d) => d.chapter === chapter && d.choice === choice);
      if (!def) return [];
      const ids = [def.id];
      if (chapter === 4 && routeIds[legacy == null ? void 0 : legacy.route]) ids.push(routeIds[legacy.route]);
      const at = (/* @__PURE__ */ new Date()).toISOString();
      for (const id of ids) {
        const old = book.items[id];
        book.items[id] = { count: Math.min(9999, ((old == null ? void 0 : old.count) || 0) + 1), at };
      }
      book.commits.push(key);
      book.commits = book.commits.slice(-80);
      if (chapter === 4) {
        const journey = (state.dreamTrace || []).filter((x) => x.kind === "wish").map((x) => {
          var _a3;
          return (_a3 = data.find((d) => d.chapter === x.chapter && d.choice === x.choice)) == null ? void 0 : _a3.id;
        }).filter(Boolean);
        if ((_a2 = state.dreamGifts) == null ? void 0 : _a2.wings) journey.push("feather-accept");
        book.runs.push({ route: legacy.route, choice, at, items: [.../* @__PURE__ */ new Set([...journey, ...ids])] });
        book.runs = book.runs.slice(-64);
      }
      persist();
      state.lastRelics = ids;
      return ids;
    }
    function origin(def) {
      if (!def) return "修复梦境后带回遗物";
      if (def.chapter === 5) return { "route-dawn": "完成终梦 · 总体偏向远行", "route-stars": "完成终梦 · 总体偏向留梦", "route-shared": "完成终梦 · 远行与留梦取得平衡" }[def.id];
      if (def.choice === "gift") return "逐光之隙 · 接受噩梦赠予的梦翼";
      return chapters[def.chapter] + " · " + (def.choice === "release" ? "选择让梦远行" : "选择为梦留下");
    }
    function filtered() {
      return data.filter((d) => view === "all" || view === "owned" && book.items[d.id] || view === "finale" && d.chapter >= 4);
    }
    function render() {
      var _a2;
      const list = filtered(), owned = Object.keys(book.items).length;
      if (!selection || !list.some((d) => d.id === selection)) selection = (_a2 = list.find((d) => book.items[d.id]) || list[0]) == null ? void 0 : _a2.id;
      const def = data.find((d) => d.id === selection), item = def && book.items[def.id];
      openModal("梦境图鉴", "THE DREAM RELIQUARY", '<section id="dream-collection"><header class="collection-summary"><span>已珍藏 <b>' + owned + "</b> / " + data.length + "</span><small>" + (durable ? "自动保存在当前浏览器" : "当前仅保存在本次游戏，浏览器存储不可用") + '</small></header><nav class="collection-tabs" aria-label="图鉴分类">' + [["all", "全部遗物"], ["owned", "已获得"], ["finale", "终梦回响"]].map(([id, label]) => '<button data-collection-view="' + id + '" aria-pressed="' + (view === id) + '">' + label + "</button>").join("") + '</nav><section class="relic-detail ' + (item ? "owned" : "locked") + '">' + (def ? icon(def, !item) : "") + "<div><small>" + (def ? def.chapter === 5 ? "终局回响" : chapters[def.chapter] : "尚无珍藏") + "</small><h3>" + (item ? def.name : "等待一场梦") + "</h3><p>" + (item ? def.copy : def ? def.chapter === 5 ? "完成对应的终梦结局，让这片回响成形。" : def.choice === "gift" ? "穿过逐光之隙，让噩梦化为梦翼。" : "完成「" + chapters[def.chapter] + "」，选择" + (def.choice === "release" ? "第一个回答" : "第二个回答") + "，会留下独有的梦境遗物。" : "修复一场梦，作出选择，你带回的遗物会在这里发光。") + '</p><p class="relic-source">◈ <b>获取</b> ' + origin(def) + '</p></div><div class="relic-ability">' + window.dreamRelicDescription(def == null ? void 0 : def.id, previewMode) + (item ? "<span>获得 " + item.count + " 次 · " + esc(dateText(item.at)) + "</span>" : "") + '</div></section><div class="relic-grid">' + (list.length ? list.map((d) => {
        const owned2 = !!book.items[d.id];
        return '<button class="relic-tile ' + (owned2 ? "owned" : "locked") + '" data-relic="' + d.id + '" aria-pressed="' + (selection === d.id) + '" aria-label="' + (owned2 ? d.name : "未获得，" + (d.chapter === 5 ? "终局回响" : chapters[d.chapter])) + '">' + icon(d, !owned2) + "<strong>" + (owned2 ? d.name : "未成形") + "</strong><small>" + (d.chapter === 5 ? "终局" : ("0" + (d.chapter + 1)).slice(-2)) + " · " + (owned2 ? "已珍藏" : "待寻") + "</small></button>";
      }).join("") : '<p class="collection-empty">图鉴还没有点亮。修复梦境后，无论选择远行还是留下，都会带回不同的遗物。</p>') + '</div><details class="collection-history"><summary>终梦旅记 · 最近 ' + book.runs.length + " 次</summary>" + (book.runs.length ? book.runs.slice().reverse().map((r) => "<article><strong>" + esc(r.route) + "</strong><span>" + esc(dateText(r.at)) + " · " + (r.choice === "release" ? "梦流向黎明" : "梦留住星海") + "</span><small>" + r.items.map((id) => data.find((d) => d.id === id).name).join(" / ") + "</small></article>").join("") : "<p>完成终梦后，结局与当次获得的遗物会记在这里。</p>") + '</details><p class="collection-note">图鉴留在这台设备的当前浏览器。章节重玩可收集另一种回答；直接试演不会写入收藏。旅记保留最近64次，遗物持续累计。</p></section>');
      app.querySelector(".modal-panel").classList.add("collection-panel");
      for (const b of app.querySelectorAll("[data-relic-mode]")) b.onclick = () => {
        previewMode = b.dataset.relicMode;
        sfx("collection_page", 0.18);
        render();
        app.querySelector(".relic-ability").scrollIntoView({ block: "nearest", behavior: state.reduced ? "auto" : "smooth" });
      };
      for (const b of app.querySelectorAll("[data-collection-view]")) b.onclick = () => {
        view = b.dataset.collectionView;
        selection = null;
        sfx("collection_page", 0.24);
        render();
        app.querySelector("[data-collection-view=" + view + "]").focus({ preventScroll: true });
      };
      for (const b of app.querySelectorAll("[data-relic]")) b.onclick = () => {
        const top = app.querySelector(".modal-panel").scrollTop;
        selection = b.dataset.relic;
        sfx("collection_page", 0.22);
        render();
        app.querySelector(".modal-panel").scrollTop = top;
        app.querySelector('[data-relic="' + selection + '"]').focus({ preventScroll: true });
      };
    }
    return { open(rewardId) {
      view = rewardId ? "owned" : "all";
      selection = rewardId || null;
      previewMode = "lucid";
      render();
    }, award, icon, origin, lookup: (id) => data.find((d) => d.id === id), token() {
      return Date.now().toString(36) + "-" + ++seq + "-" + Math.random().toString(36).slice(2, 8);
    }, describe: () => ({ version: 1, owned: Object.keys(book.items), items: JSON.parse(JSON.stringify(book.items)), total: data.length, runs: book.runs.map((r) => __spreadValues({}, r)), durable, view, selection }) };
  };
})();
