(function () {
  "use strict";
  var ba = document.querySelector("[data-ba]");
  ba.querySelector("input").addEventListener("input", function () { ba.style.setProperty("--pos", this.value + "%"); });
  var list = document.querySelector("[data-checklist]");
  var out = list.querySelector(".check__result");
  list.addEventListener("change", function () {
    var n = list.querySelectorAll("input:checked").length;
    out.textContent = n === 0 ? "Nothing ticked yet." :
      n <= 2 ? n + " ticked. Targeted fixes may be enough; an audit will confirm it." :
      n <= 4 ? n + " ticked. Worth a full audit before deciding between repair and redesign." :
      n + " ticked. A redesign is likely to be worth discussing.";
  });
})();
