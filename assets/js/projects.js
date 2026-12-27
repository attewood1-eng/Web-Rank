(function () {
  "use strict";
  var buttons = document.querySelectorAll("[data-filter]");
  var items = Array.prototype.slice.call(document.querySelectorAll(".pj"));
  var status = document.querySelector("[data-status]");
  function apply(group) {
    var n = 0;
    items.forEach(function (el) {
      var show = group === "all" || el.dataset.group === group;
      el.hidden = !show;
      if (show) { el.classList.toggle("is-flipped", n % 2 === 1); n++; }
    });
    Array.prototype.forEach.call(buttons, function (b) { b.setAttribute("aria-pressed", String(b.dataset.filter === group)); });
    return n;
  }
  Array.prototype.forEach.call(buttons, function (b) {
    b.addEventListener("click", function () { status.textContent = apply(b.dataset.filter) + " projects shown"; });
  });
  apply("all");
})();
