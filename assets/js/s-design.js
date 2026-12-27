(function () {
  "use strict";
  var hier = document.querySelector("[data-hier]");
  var buttons = hier.querySelectorAll("[data-h]");
  Array.prototype.forEach.call(buttons, function (b) {
    b.addEventListener("click", function () {
      hier.classList.toggle("is-flat", b.dataset.h === "flat");
      Array.prototype.forEach.call(buttons, function (x) { x.setAttribute("aria-pressed", String(x === b)); });
    });
  });
  var rs = document.querySelector("[data-resize]");
  var input = rs.querySelector("input"), page = rs.querySelector(".resize__page"), out = rs.querySelector("output");
  input.addEventListener("input", function () { page.style.width = input.value + "%"; out.textContent = input.value + "%"; });

  var box = document.querySelector("[data-contrast]");
  var picks = box.querySelectorAll("input"), sample = box.querySelector(".contrast__sample"), res = box.querySelector(".contrast__result");
  function lum(hex) {
    var v = [1, 3, 5].map(function (i) { var n = parseInt(hex.substr(i, 2), 16) / 255; return n <= 0.04045 ? n / 12.92 : Math.pow((n + 0.055) / 1.055, 2.4); });
    return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
  }
  function update() {
    var a = lum(picks[0].value), b = lum(picks[1].value);
    var ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    sample.style.color = picks[0].value; sample.style.background = picks[1].value;
    var shown = Math.floor(ratio * 100) / 100;
    res.textContent = "Contrast " + shown.toFixed(2) + " to 1. " + (ratio >= 4.5 ? "Passes for normal text." : ratio >= 3 ? "Passes only for large text." : "Too faint to use for text.");
  }
  Array.prototype.forEach.call(picks, function (p) { p.addEventListener("input", update); });
  update();
})();
