(function() {
  "use strict";
  const names = ["清醒梦", "飞翔", "镜刃"], keys = ["lucid", "flight", "boss"];
  const rows = [
    ["lantern-release", "逐风灯芯", "light", ["梦术落点留下灼光，持续灼伤梦影。", "风助留下灯光航迹，牵引沿途梦片并照向最近梦片。", "掠步留下光痕，下一刀引爆晨光。"]],
    ["lantern-stay", "守夜星灯", "lamp", ["星灯拦截一次近身弹幕，12秒重聚。", "抵挡一次梦蚀，12秒重新蓄满。", "星灯抵挡一次伤害，12秒重聚。"]],
    ["feather-accept", "噩梦风羽", "wing", ["梦影逼近积蓄逆风，梦翼展开击退围攻。", "擦过梦蚀积蓄逆风，强化下一次风助。", "极限闪避积蓄逆风，强化下一次掠步反击。"]],
    ["mirror-release", "游星棱晶", "prism", ["晶雨命中后折射，攻击另一名梦影。", "解锁拾取圈与主动收梦的引梦灵；穿环再召一只。", "弹反远程招式时，棱镜将光折回无相。"]],
    ["mirror-stay", "归巢镜扉", "home", ["每局一次，濒死时镜门护住你，恢复35梦心。", "每局一次，梦时耗尽时镜门接回你，续上12秒。", "每局一次，濒死时退回安全处，恢复28梦心。"]],
    ["lucid-release", "行梦符", "rune", ["连续使用三种不同梦术，追加一次合奏冲击。", "风助、穿环、收梦交替完成，合奏生成顺风。", "斩、完美格挡、掠步交替，触发合奏剑光。"]],
    ["lucid-stay", "守心印", "seal", ["三次格挡点亮花窗，清弹并恢复6梦心。", "三次穿环点亮花窗，提供短暂梦蚀庇护。", "三次完美格挡点亮花窗，恢复3梦心并护身。"]],
    ["crown-release", "晓光梦刃", "blade", [null, null, "完美弹反蓄起晨光，下一刀范围扩大并强化。"]],
    ["crown-stay", "抱梦之冠", "crown", ["逐渐凝出梦影，自动攻击或拦截弹幕；受击散去。", "凝出小梦影伴飞，帮收附近梦片；撞梦蚀后散去。", "凝出梦影助击；受击散去，随后重新汇聚。"]],
    ["route-dawn", "归航黎明", "dawn", ["20连碎时释放黎明冲击。", "20连收时吹来一段顺风。", "20次连击时追加一道黎明斩。"]],
    ["route-stars", "守梦星海", "stars", ["化解三次危险，星座展开庇护。", "三次穿环或擦险，星座暂时庇护。", "三次格挡或极限闪避，星座展开庇护。"]],
    ["route-shared", "共梦之境", "shared", ["进攻与守护交替，触发两件遗物的共鸣。", "风助与穿环交替，触发两件遗物的共鸣。", "进攻与完美格挡交替，触发遗物共鸣。"]]
  ];
  const catalog = rows.map(([id, name, type, copy], i) => ({ id, name, type, core: i >= 9, copy: Object.fromEntries(keys.map((k, j) => [k, copy[j]])) }));
  window.DREAM_RELICS = catalog;
  const styles = {
    lucid: [{ id: "conduit", name: "折光连锁", icon: "ϟ", items: ["lantern-release", "mirror-release"], core: "route-dawn", copy: "镜雨命中后，折光接力并留下灼光。主动穿透敌群。" }, { id: "bastion", name: "花窗守阵", icon: "⬡", items: ["lantern-stay", "lucid-stay"], core: "route-stars", copy: "三次挡击展开花窗，清弹、震退并回复梦心。守中反击。" }],
    flight: [{ id: "slipstream", name: "逆风竞速", icon: "⋈", items: ["lantern-release", "feather-accept"], core: "route-dawn", copy: "擦险蓄翼后，下一次风助更远；追逐风环路线。" }, { id: "safeharbor", name: "伴梦寻光", icon: "◈", items: ["mirror-release", "crown-stay"], core: "route-shared", copy: "双梦灵收集；穿环短暂净化最近梦蚀，安心寻梦。" }],
    boss: [{ id: "riposte", name: "梦翼追刀", icon: "╱", items: ["crown-release", "feather-accept"], core: "route-dawn", copy: "极限闪避立即蓄起晨光刀锋，贴身追击。" }, { id: "bastion", name: "守心反制", icon: "⬡", items: ["lantern-stay", "lucid-stay"], core: "route-stars", copy: "三次完美格挡展开花窗，使无相失衡。稳住再反击。" }]
  };
  window.DREAM_RUN_STYLES = styles;
  window.dreamRunStyle = (mode, items = []) => {
    var _a;
    return ((_a = styles[mode]) == null ? void 0 : _a.find((s) => s.items.every((id) => items.includes(id)))) || null;
  };
  function relicDemo(type, mode) {
    const art = {
      light: '<path class="demo-force" d="M56 32H218"/><path d="M154 45h72" stroke="#ecd2b2" stroke-width="5"/>',
      lamp: '<path class="demo-barrier" d="M176 8 207 18v21q-4 15-31 20-25-8-26-20V18Z"/><path class="demo-force" d="M91 24h48l-12-9m12 9-12 9"/>',
      wing: '<path class="demo-arc" d="M160 36q-44-50-85-13 26-3 47 18M160 36q47-50 76-17-26 0-39 22"/>',
      prism: mode === "flight" ? '<path class="demo-helper" d="M70 32 86 22 80 32 86 42Z"/><path class="demo-helper" d="M108 40 122 30 116 40 122 50Z"/><path class="demo-force" d="M173 32Q138 10 96 32"/>' : '<path d="M125 8 149 32 125 56 101 32Z"/><path class="demo-force" d="M55 32H125L194 11M125 32 214 49"/>',
      home: '<path class="demo-barrier" d="M101 55V24q25-38 50 0v31M109 55V26q17-26 34 0v29"/><path class="demo-force" d="M210 38H150l9-6m-9 6 9 6"/>',
      rune: '<path d="M82 15 93 28 82 41 71 28Z M117 26 128 39 117 52 106 39Z M145 11 156 24 145 37 134 24Z"/><path class="demo-arc" d="M160 45q20-50 53-2"/>',
      seal: '<path class="demo-barrier" d="M176 7 202 19 207 43 177 58 150 44 148 20Z M176 7V58 M148 20 207 43 M202 19 150 44"/>',
      blade: '<path d="M77 53 91 10 101 6 100 18 83 56Z"/><path class="demo-arc" d="M117 48Q160 2 229 20" stroke-width="5"/>',
      crown: '<path class="demo-helper" d="M94 24q9-15 18 0l-3 20H97Z"/><path class="demo-force" d="M113 30Q153 3 177 32"/>',
      dawn: '<path class="demo-arc" d="M73 48Q147-10 227 48" stroke-width="4"/><path d="M150 3v13m-42-8 9 12m78-13-11 14"/>',
      stars: '<path class="demo-barrier" d="M79 18 132 9 200 22 219 48 162 55 101 44Z M132 9 162 55 M79 18 200 22 101 44"/>',
      shared: '<path class="demo-force" d="M55 17Q115 5 151 32T225 23"/><path class="demo-arc" d="M55 49Q117 60 151 32T225 43" stroke="#ecc3dd"/>'
    };
    return art[type] || art.stars;
  }
  window.dreamRelicDescription = (id, mode = "lucid") => {
    const def = catalog.find((d) => d.id === id);
    if (!def) return "";
    if (!def.copy[mode]) mode = keys.find((k) => def.copy[k]);
    return '<nav class="relic-mode-tabs" aria-label="遗物适用模式">' + keys.filter((k) => def.copy[k]).map((k) => '<button data-relic-mode="' + k + '" aria-pressed="' + (k === mode) + '">' + ["✧", "⋈", "╱"][keys.indexOf(k)] + " " + names[keys.indexOf(k)] + "</button>").join("") + '</nav><div class="relic-effect-stage" data-art="' + def.type + '" data-mode="' + mode + '"><svg viewBox="0 0 240 64" aria-hidden="true"><path class="demo-relic" d="M38 12 53 31 38 51 23 31Z"/>' + relicDemo(def.type, mode) + '<path class="demo-target" d="M173 19 184 9 195 19 191 48H177Z M209 22 219 13 229 22 224 47H212Z"/></svg></div><p class="relic-power-brief">' + def.copy[mode] + "</p>";
  };
  window.createDreamRelicLoadout = function({ app, collection, openModal, closeModal, sfx }) {
    let saved = {};
    try {
      saved = JSON.parse(localStorage.getItem("dream-restorer.loadout.v1") || "{}") || {};
    } catch (e) {
    }
    if (typeof saved !== "object" || Array.isArray(saved)) saved = {};
    const owned = () => new Set(collection.describe().owned), valid = (id, mode, core) => {
      const d = catalog.find((d2) => d2.id === id);
      return !!d && d.core === core && !!d.copy[mode] && owned().has(id);
    };
    function read(mode) {
      var _a;
      const old = saved[mode];
      return { items: Array.isArray(old == null ? void 0 : old.items) ? [...new Set(old.items)].filter((id) => valid(id, mode, false)).slice(0, 2) : catalog.filter((d) => !d.core && valid(d.id, mode, false)).slice(0, 2).map((d) => d.id), core: valid(old == null ? void 0 : old.core, mode, true) ? old.core : (old == null ? void 0 : old.core) === null ? null : ((_a = catalog.find((d) => d.core && valid(d.id, mode, true))) == null ? void 0 : _a.id) || null };
    }
    function write(mode, data) {
      saved[mode] = data;
      try {
        localStorage.setItem("dream-restorer.loadout.v1", JSON.stringify(saved));
      } catch (e) {
      }
    }
    function open(mode, start) {
      let chosen = read(mode), preview = chosen.items[0] || "lantern-release", libraryOpen = false;
      function render() {
        var _a;
        const available = owned(), def = catalog.find((d) => d.id === preview), art = collection.lookup(preview), style = window.dreamRunStyle(mode, chosen.items);
        openModal("携梦入境 · " + names[keys.indexOf(mode)], "TWO RELICS · ONE ECHO", '<section id="relic-loadout"><p class="loadout-lead">选一种打法，即可出发 <small>遗物在普通剧情获得</small></p><div class="run-presets" aria-label="推荐打法">' + styles[mode].map((s) => '<button data-run-style="' + s.id + '" aria-pressed="' + ((style == null ? void 0 : style.id) === s.id) + '" ' + (!s.items.every((id) => available.has(id)) ? "disabled" : "") + '><i class="preset-icons">' + s.items.map((id) => collection.icon(collection.lookup(id))).join("") + "</i><strong>" + s.name + "</strong><small>" + { conduit: "镜雨 → 折射灼光", bastion: mode === "boss" ? "完美守 → 无相失衡" : "三次挡击 → 花窗震退", slipstream: "擦险 → 风助更远", safeharbor: "双梦灵 → 帮你收梦", riposte: "极限闪避 → 晨光追刀" }[s.id] + "</small></button>").join("") + '</div><p class="run-style-label">当前打法 · <b>' + ((style == null ? void 0 : style.name) || "自由织梦") + '</b><button id="relic-customize">自选遗物 ⌄</button></p><div class="relic-slots">' + [0, 1].map((i) => {
          var _a2;
          return "<span>" + (chosen.items[i] ? collection.icon(collection.lookup(chosen.items[i])) : "◇") + "<small>" + (((_a2 = catalog.find((d) => d.id === chosen.items[i])) == null ? void 0 : _a2.name) || "未携带") + "</small></span>";
        }).join("") + "<span>" + (((_a = catalog.find((d) => d.id === chosen.core)) == null ? void 0 : _a.name) || "空回响槽") + '</span></div><details id="relic-library" ' + (libraryOpen ? "open" : "") + "><summary>更换遗物 <span>已解锁 " + available.size + " / " + catalog.length + '　⌄</span></summary><div class="relic-preview" data-art="' + def.type + '"><div class="relic-demo">' + collection.icon(art) + "<i></i><i></i><i></i></div><strong>" + def.name + "</strong><p>" + (def.copy[mode] || "此遗物适用于镜刃决战。") + '</p><small>能力意象演示 · 实际效果随模式变化</small></div><div class="relic-loadout-grid">' + catalog.map((d) => {
          const can = available.has(d.id) && !!d.copy[mode], selected = chosen.items.includes(d.id) || chosen.core === d.id;
          return '<article><button class="relic-equip ' + (selected ? "selected" : "") + '" data-equip="' + d.id + '" ' + (!can ? "disabled" : "") + ' aria-pressed="' + selected + '">' + collection.icon(collection.lookup(d.id), !can) + "<strong>" + d.name + "</strong><small>" + (!available.has(d.id) ? "剧情图鉴未解锁" : !d.copy[mode] ? "仅镜刃决战" : selected ? "已携带" : d.core ? "终局回响" : "梦境遗物") + '</small></button><button class="relic-inspect" data-inspect="' + d.id + '">查看效果</button></article>';
        }).join("") + '</div></details><button id="relic-depart">带着这些梦 · 出发</button></section>', false);
        app.querySelector(".modal-panel").classList.add("collection-panel");
        app.querySelector("#relic-customize").onclick = () => {
          libraryOpen = !libraryOpen;
          render();
          if (libraryOpen) app.querySelector("#relic-library").scrollIntoView({ block: "start" });
        };
        app.querySelector("#relic-library").ontoggle = (e) => {
          libraryOpen = e.currentTarget.open;
        };
        for (const b of app.querySelectorAll("[data-inspect]")) b.onclick = () => {
          const top = app.querySelector(".modal-panel").scrollTop;
          preview = b.dataset.inspect;
          libraryOpen = true;
          render();
          app.querySelector(".modal-panel").scrollTop = top;
        };
        for (const b of app.querySelectorAll("[data-equip]")) b.onclick = () => {
          const id = b.dataset.equip, d = catalog.find((d2) => d2.id === id), top = app.querySelector(".modal-panel").scrollTop;
          if (d.core) chosen.core = chosen.core === id ? null : id;
          else if (chosen.items.includes(id)) chosen.items = chosen.items.filter((x) => x !== id);
          else {
            if (chosen.items.length >= 2) chosen.items.shift();
            chosen.items.push(id);
          }
          preview = id;
          write(mode, chosen);
          sfx("collection_page", 0.22);
          render();
          app.querySelector(".modal-panel").scrollTop = top;
        };
        for (const b of app.querySelectorAll("[data-run-style]")) b.onclick = () => {
          const s = styles[mode].find((s2) => s2.id === b.dataset.runStyle);
          chosen = { items: [...s.items], core: valid(s.core, mode, true) ? s.core : null };
          preview = s.items[0];
          write(mode, chosen);
          sfx("collection_page", 0.28);
          render();
        };
        app.querySelector("#relic-depart").onclick = () => {
          write(mode, chosen);
          closeModal();
          start();
        };
      }
      render();
    }
    return { read, open };
  };
})();
