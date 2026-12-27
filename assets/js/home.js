(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var stage = document.querySelector("[data-stage]");
  var tabs = Array.prototype.slice.call(stage.querySelectorAll('[role="tab"]'));
  var pause = stage.querySelector("[data-pause]");
  var current = 0, timer = null, steps = 0;

  function show(i, focus) {
    current = (i + tabs.length) % tabs.length;
    tabs.forEach(function (t, n) {
      var on = n === current;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).classList.toggle("is-active", on);
      if (on && focus) t.focus();
    });
  }
  function stop() { clearInterval(timer); timer = null; pause.textContent = "Play"; }
  function play() {
    pause.textContent = "Pause"; steps = 0;
    timer = setInterval(function () {
      show(current + 1); steps++;
      if (steps >= tabs.length) stop(); /* one full cycle, then rest */
    }, 4800);
  }
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { stop(); show(i); });
    t.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); stop(); show(i + 1, true); }
      if (e.key === "ArrowLeft") { e.preventDefault(); stop(); show(i - 1, true); }
    });
  });
  pause.addEventListener("click", function () { timer ? stop() : play(); });
  if (!reduce) { pause.hidden = false; play(); }

  /* Process line fills as each stage scrolls into view */
  var items = Array.prototype.slice.call(document.querySelectorAll("[data-process] li"));
  function progress() {
    var list = items[0].parentNode.getBoundingClientRect();
    var mark = window.innerHeight * 0.78;
    var horizontal = window.matchMedia("(min-width: 900px)").matches;
    var ratio = Math.max(0, Math.min(1, (mark - list.top) / (window.innerHeight * 0.38)));
    items.forEach(function (li, i) {
      var done = reduce || (horizontal ? ratio > i / items.length : li.getBoundingClientRect().top < mark);
      li.classList.toggle("is-done", done);
    });
  }
  window.addEventListener("scroll", progress, { passive: true });
  window.addEventListener("resize", progress);
  progress();
})();
