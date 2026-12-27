/* A small block-stacking demo of a timing mechanic. */
(function () {
  "use strict";
  var root = document.querySelector("[data-game]");
  var cv = root.querySelector("canvas"), ctx = cv.getContext("2d");
  var btn = root.querySelector("[data-drop]"), speed = root.querySelector("input"), score = root.querySelector("[data-score]");
  var W = cv.width, H = cv.height, BH = 34, running = false, raf = 0, stack, block, dir, last, best = 0;
  var colours = ["#F6F3EE", "#E86305", "#A10101"];

  function reset() { stack = [{ x: W / 2 - 110, w: 220 }]; block = { x: 0, w: 220 }; dir = 1; }
  function draw() {
    ctx.clearRect(0, 0, W, H);
    var visible = stack.slice(-9);
    visible.forEach(function (b, i) {
      ctx.fillStyle = colours[(stack.length - visible.length + i) % 3];
      ctx.fillRect(b.x, H - BH * (i + 1), b.w, BH - 3);
    });
    if (running) {
      ctx.fillStyle = colours[stack.length % 3];
      ctx.fillRect(block.x, H - BH * (visible.length + 1) - 10, block.w, BH - 3);
    }
  }
  function tick(t) {
    if (!running) return;
    var dt = Math.min(40, t - (last || t)); last = t;
    block.x += dir * Number(speed.value) * dt * 0.11;
    if (block.x + block.w >= W) { block.x = W - block.w; dir = -1; }
    if (block.x <= 0) { block.x = 0; dir = 1; }
    draw(); raf = requestAnimationFrame(tick);
  }
  function start() { cancelAnimationFrame(raf); reset(); running = true; last = 0; btn.textContent = "Drop block"; score.textContent = "Height 0"; raf = requestAnimationFrame(tick); }
  function drop() {
    if (!running) { start(); return; }
    var top = stack[stack.length - 1];
    var left = Math.max(block.x, top.x), right = Math.min(block.x + block.w, top.x + top.w);
    if (right - left <= 0) {
      running = false; btn.textContent = "Play again";
      score.textContent = "Missed. Height " + (stack.length - 1) + ", best " + best;
      draw(); return;
    }
    stack.push({ x: left, w: right - left });
    block = { x: dir > 0 ? 0 : W - (right - left), w: right - left };
    best = Math.max(best, stack.length - 1);
    score.textContent = "Height " + (stack.length - 1);
  }
  btn.addEventListener("click", drop);
  cv.addEventListener("pointerdown", drop);
  cv.addEventListener("keydown", function (e) { if (e.code === "Space" || e.key === "Enter") { e.preventDefault(); drop(); } });
  document.addEventListener("visibilitychange", function () {
    if (!running) return;
    if (document.hidden) cancelAnimationFrame(raf); else { last = 0; raf = requestAnimationFrame(tick); }
  });
  reset(); draw();
})();
