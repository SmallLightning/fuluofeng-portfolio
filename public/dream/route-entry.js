(function() {
  "use strict";
  window.createDreamRouteChoice = function({ app, openModal, closeModal, normal, endless, sfx }) {
    const symbols = { normal: "M8 45H56 M17 45V21L32 9 47 21V45 M27 45V28H37V45 M9 15 13 10 17 15 13 20Z", endless: "M8 31C8 9 26 15 32 32S56 54 56 32 38 10 32 32 8 53 8 31 M32 4V11 M32 53V60" };
    function show() {
      openModal("先从哪场梦开始？", "CHOOSE YOUR DREAM", '<div class="route-choices">' + [["normal", "我是新手", "先玩普通模式", "五场梦，逐步学会折维与梦术"], ["endless", "我是老手，强得狠", "直接挑战无尽", "三种挑战，自由搭配与冲分"]].map(([id, title, label, copy]) => '<button id="route-' + id + '" class="route-choice ' + id + '"><svg viewBox="0 0 64 64" aria-hidden="true"><path d="' + symbols[id] + '"/></svg><span><small>' + title + "</small><strong>" + label + "</strong><em>" + copy + '</em></span><b aria-hidden="true">↗</b></button>').join("") + '</div><p class="route-relic-note">◇ 遗物在普通剧情获得，带入无尽会有增益。</p>', false);
      app.querySelector(".modal-panel").classList.add("route-panel");
      app.querySelector("#modal").classList.add("route-modal");
      for (const id of ["normal", "endless"]) app.querySelector("#route-" + id).onclick = () => {
        sfx(id === "normal" ? "menu_start" : "menu_codex", 0.3);
        closeModal();
        (id === "normal" ? normal : endless)();
      };
    }
    return { show };
  };
})();
