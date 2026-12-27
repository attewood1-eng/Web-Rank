/* Navigation, reveal motion, FAQ animation and preview dialog. */
(function () {
  "use strict";
  var doc = document, body = doc.body;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var mobile = window.matchMedia("(max-width: 1080px)");
  var hover = window.matchMedia("(hover: hover) and (pointer: fine)");

  /* Header border on scroll */
  var header = doc.querySelector("[data-header]");
  function onScroll() { header.classList.toggle("is-scrolled", window.scrollY > 8); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* Services menu */
  var item = doc.querySelector("[data-menu]");
  var toggle = item.querySelector(".nav__toggle");
  var menu = item.querySelector(".menu");
  var openTimer, closeTimer, openedByHover = false;

  function setMenu(open) {
    clearTimeout(openTimer); clearTimeout(closeTimer);
    menu.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    header.classList.toggle("has-menu", open);
    if (!open) openedByHover = false;
  }
  function isOpen() { return toggle.getAttribute("aria-expanded") === "true"; }

  toggle.addEventListener("click", function () {
    if (isOpen() && openedByHover) { openedByHover = false; return; } /* a click pins a hover-opened menu */
    setMenu(!isOpen());
  });
  item.addEventListener("pointerenter", function (e) {
    if (mobile.matches || !hover.matches || e.pointerType === "touch") return;
    clearTimeout(closeTimer);
    openTimer = setTimeout(function () { if (!isOpen()) { setMenu(true); openedByHover = true; } }, 90);
  });
  item.addEventListener("pointerleave", function (e) {
    if (mobile.matches || !hover.matches || e.pointerType === "touch") return;
    clearTimeout(openTimer);
    closeTimer = setTimeout(function () { if (openedByHover) setMenu(false); }, 220);
  });
  item.addEventListener("keydown", function (e) {
    var links = Array.prototype.slice.call(menu.querySelectorAll("a"));
    var i = links.indexOf(doc.activeElement);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!isOpen()) setMenu(true);
      var next = e.key === "ArrowDown" ? (i + 1) % links.length : (i <= 0 ? links.length - 1 : i - 1);
      setTimeout(function () { links[next].focus(); }, 20);
    }
  });
  item.addEventListener("focusout", function (e) {
    if (!mobile.matches && e.relatedTarget && !item.contains(e.relatedTarget)) setMenu(false);
  });
  doc.addEventListener("click", function (e) {
    if (!mobile.matches && !item.contains(e.target) && !e.target.closest("[data-open-services]")) setMenu(false);
  });
  Array.prototype.forEach.call(doc.querySelectorAll("[data-open-services]"), function (b) {
    b.addEventListener("click", function () {
      if (mobile.matches) setNav(true);
      setMenu(true);
      setTimeout(function () { menu.querySelector("a").focus({ preventScroll: true }); }, 60);
    });
  });

  /* Mobile drawer */
  var burger = doc.querySelector(".burger");
  var nav = doc.getElementById("site-nav");
  function setNav(open) {
    nav.classList.toggle("is-open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.querySelector(".burger__label").textContent = open ? "Close" : "Menu";
    body.classList.toggle("nav-open", open);
    Array.prototype.forEach.call(doc.querySelectorAll("main, footer"), function (el) { el.inert = open; });
    if (!open) setMenu(false);
  }
  burger.addEventListener("click", function () { setNav(burger.getAttribute("aria-expanded") !== "true"); });
  doc.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (isOpen()) { var had = item.contains(doc.activeElement); setMenu(false); if (had) toggle.focus(); }
    else if (nav.classList.contains("is-open")) { setNav(false); burger.focus(); }
  });
  mobile.addEventListener("change", function () { setNav(false); });
  window.addEventListener("pageshow", function (e) { if (e.persisted) setNav(false); });

  /* Clip reveals */
  var reveals = doc.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    Array.prototype.forEach.call(reveals, function (el) { io.observe(el); });
  } else {
    Array.prototype.forEach.call(reveals, function (el) { el.classList.add("is-in"); });
  }

  /* FAQ: animate height on open and close */
  Array.prototype.forEach.call(doc.querySelectorAll(".faq__item"), function (d) {
    var summary = d.querySelector("summary"), panel = d.querySelector(".faq__body"), anim;
    summary.addEventListener("click", function (e) {
      if (reduce.matches || !panel.animate) return;
      e.preventDefault();
      var closing = d.open && d.dataset.state !== "closing";
      var from = d.open ? panel.offsetHeight : 0;
      if (anim) anim.cancel();
      d.open = true;
      d.dataset.state = closing ? "closing" : "opening";
      anim = panel.animate({ height: [from + "px", (closing ? 0 : panel.scrollHeight) + "px"] }, { duration: 320, easing: "cubic-bezier(.2,.7,.1,1)" });
      anim.onfinish = function () { if (closing) d.open = false; delete d.dataset.state; };
    });
  });

  /* Preview dialog: live site in a frame, or an image at full size */
  var dialog;
  function makeDialog() {
    dialog = doc.createElement("dialog");
    dialog.className = "dialog";
    dialog.setAttribute("aria-labelledby", "dialog-title");
    dialog.innerHTML = '<div class="dialog__bar"><p id="dialog-title"></p><div class="actions"><a class="peek" target="_blank" rel="noopener"></a><button type="button" class="btn btn--line btn--small">Close</button></div></div><div class="dialog__body"></div>';
    body.appendChild(dialog);
    dialog.querySelector("button").addEventListener("click", function () { dialog.close(); });
    dialog.addEventListener("click", function (e) { if (e.target === dialog) dialog.close(); });
    dialog.addEventListener("close", function () { dialog.querySelector(".dialog__body").innerHTML = ""; });
  }
  doc.addEventListener("click", function (e) {
    var t = e.target.closest("[data-preview],[data-zoom]");
    if (!t) return;
    e.preventDefault();
    if (!dialog) makeDialog();
    var box = dialog.querySelector(".dialog__body"), link = dialog.querySelector(".dialog__bar a");
    dialog.querySelector("#dialog-title").textContent = t.dataset.title;
    if (t.dataset.preview) {
      link.href = t.dataset.preview; link.textContent = "Open in a new tab";
      box.innerHTML = '<p class="dialog__fallback">Loading the live website. If this area stays blank, the site does not allow previews inside other pages. Use “Open in a new tab”.</p>';
      var f = doc.createElement("iframe");
      f.title = "Live preview of " + t.dataset.title;
      f.setAttribute("sandbox", "allow-scripts allow-same-origin allow-popups allow-forms");
      f.referrerPolicy = "no-referrer-when-downgrade";
      f.addEventListener("load", function () { f.style.background = "#fff"; });
      f.src = t.dataset.preview;
      box.appendChild(f);
    } else {
      link.href = t.dataset.zoom; link.textContent = "Open the image";
      box.innerHTML = "";
      var img = new Image(); img.src = t.dataset.zoom; img.alt = t.dataset.alt || t.dataset.title;
      box.appendChild(img);
    }
    dialog.showModal();
  });

  var year = doc.querySelector("[data-year]");
  if (year) year.textContent = new Date().getFullYear();
})();
