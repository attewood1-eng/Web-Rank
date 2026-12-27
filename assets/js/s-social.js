(function () {
  "use strict";
  var cal = document.querySelector("[data-cal]");
  var buttons = cal.querySelectorAll("[data-p]");
  var days = cal.querySelectorAll("[data-pillar]");
  Array.prototype.forEach.call(buttons, function (b) {
    b.addEventListener("click", function () {
      var p = b.dataset.p;
      Array.prototype.forEach.call(buttons, function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      Array.prototype.forEach.call(days, function (d) { d.classList.toggle("is-dim", p !== "all" && d.dataset.pillar !== p); });
    });
  });
})();
