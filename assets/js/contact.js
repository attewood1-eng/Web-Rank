(function () {
  "use strict";
  var form = document.querySelector("[data-form]");
  var result = form.querySelector(".form__result");
  var button = form.querySelector('button[type="submit"]');
  form.noValidate = true;
  var wanted = new URLSearchParams(location.search).get("service");
  var select = form.elements.service;
  if (wanted && select.querySelector('option[value="' + wanted.replace(/[^a-z-]/g, "") + '"]')) select.value = wanted;

  var rules = {
    name: function (v) { return v ? "" : "Enter your name."; },
    email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? "" : "Enter an email address we can reply to, such as name@example.com."; },
    message: function (v) { return v.length >= 10 ? "" : "Tell us a little more (at least 10 characters)."; }
  };
  function check(name) {
    var el = form.elements[name], msg = rules[name](el.value.trim());
    form.querySelector("#e-" + name).textContent = msg;
    el.setAttribute("aria-invalid", msg ? "true" : "false");
    if (msg) el.setAttribute("aria-describedby", "e-" + name); else el.removeAttribute("aria-describedby");
    return !msg;
  }
  Object.keys(rules).forEach(function (n) {
    form.elements[n].addEventListener("input", function () { if (this.getAttribute("aria-invalid") === "true") check(n); });
  });

  function show(html) { result.innerHTML = html; result.hidden = false; result.focus(); }

  form.addEventListener("submit", function (e) {
    e.preventDefault(); e.stopImmediatePropagation();
    show('<p><strong>This form is not connected yet.</strong></p><p>Please <a href="' + form.dataset.wa + '" target="_blank" rel="noopener">message us on WhatsApp</a> or call the numbers on this page.</p>');
  }, true);
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var bad = Object.keys(rules).filter(function (n) { return !check(n); });
    if (bad.length) { form.elements[bad[0]].focus(); return; }
    result.hidden = true;
    button.disabled = true; button.textContent = "Sending";
    var data = new URLSearchParams(new FormData(form)).toString();
    fetch("/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: data })
      .then(function (r) {
        if (!r.ok) throw new Error(r.status);
        form.reset();
        show("<p><strong>Enquiry sent.</strong></p><p>Thank you. We will reply to the email address you gave.</p>");
      })
      .catch(function () {
        var mail = form.dataset.email;
        var wa = form.dataset.wa;
        show("<p><strong>Your enquiry was not sent.</strong></p><p>Your text is still in the form. Check your connection and try again" +
          (mail ? ', or email us at <a href="mailto:' + mail + '">' + mail + "</a>." : ".") +
          (wa ? ' You can also <a href="' + wa + '" target="_blank" rel="noopener">message us on WhatsApp</a>.' : "") +
          '</p><p><button type="button" class="peek" data-copy>Copy my message</button></p>');
      })
      .then(function () { button.disabled = false; button.textContent = "Send enquiry"; });
  });
  result.addEventListener("click", function (e) {
    var b = e.target.closest("[data-copy]");
    if (!b || !navigator.clipboard) return;
    navigator.clipboard.writeText(form.elements.message.value).then(function () { b.textContent = "Message copied"; });
  });
})();
