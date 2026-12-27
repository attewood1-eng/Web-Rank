(function () {
  "use strict";
  var root = document.querySelector("[data-planner]");
  var f = function (n) { return root.querySelector('[name="' + n + '"]'); };
  var o = function (n) { return root.querySelector('[data-o="' + n + '"]'); };
  var fmt = function (n) { return Math.round(n).toLocaleString("en-IN"); };
  function update() {
    var budget = Math.max(0, parseFloat(f("budget").value) || 0);
    var cpc = parseFloat(f("cpc").value) || 0;
    var rate = Math.min(100, Math.max(0, parseFloat(f("rate").value) || 0)) / 100;
    var clicks = cpc > 0 ? budget / cpc : 0;
    var leads = clicks * rate;
    o("clicks").textContent = fmt(clicks);
    o("leads").textContent = fmt(leads);
    o("cpl").textContent = leads >= 1 ? "₹" + fmt(budget / leads) : "Not enough data";
  }
  root.addEventListener("input", update);
  update();
})();
