(function () {
  "use strict";
  var links = Array.prototype.slice.call(document.querySelectorAll(".chapters a"));
  var sections = links.map(function (a) { return document.querySelector(a.getAttribute("href")); });
  function update() {
    var active = 0;
    sections.forEach(function (s, i) { if (s.getBoundingClientRect().top < window.innerHeight * 0.4) active = i; });
    links.forEach(function (a, i) { a.setAttribute("aria-current", i === active ? "true" : "false"); });
  }
  window.addEventListener("scroll", update, { passive: true });
  update();
})();
