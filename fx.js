/* Ponimo — движение на сайте: живое демо, появление блоков, счётчик, свечение за курсором.
   Без анимаций (prefers-reduced-motion) всё остаётся статичным. */
(function () {
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var root = document.documentElement;

  // ---------------------------------------------------------------- живое демо
  var demo = document.querySelector(".demo");
  var S = window.PONIMO_DEMO || [];
  if (demo && S.length && !reduce) {
    var top = demo.querySelector(".demo-src"), past = demo.querySelector(".past"),
        now = demo.querySelector(".now"), ans = demo.querySelector(".ans"),
        ansP = ans.querySelector("p"), chip = demo.querySelector(".chip"),
        clock = demo.querySelector(".demo-clock");
    demo.classList.add("live");
    var i = 0, timers = [];
    function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
    function words(el, text, step, done) {
      var w = text.split(" "), k = 0;
      (function next() {
        k++;
        el.textContent = w.slice(0, k).join(" ");
        if (k < w.length) later(next, step); else if (done) later(done, 0);
      })();
    }
    function play() {
      var s = S[i % S.length]; i++;
      demo.classList.remove("hl-on", "ans-on", "out");
      top.textContent = s.src; chip.textContent = s.chip; past.textContent = s.past;
      if (clock) clock.textContent = s.time;
      now.innerHTML = '<span class="pre"></span><span class="hl"></span><span class="caret"></span>';
      var pre = now.querySelector(".pre"), hl = now.querySelector(".hl");
      ansP.textContent = "";
      later(function () {
        words(pre, s.pre, 120, function () {
          words(hl, s.q, 120, function () {
            now.querySelector(".caret").remove();
            later(function () { demo.classList.add("hl-on"); }, 250);
            later(function () { demo.classList.add("ans-on"); words(ansP, s.a, 45); }, 900);
            later(function () { demo.classList.add("out"); }, 900 + s.a.split(" ").length * 45 + 3600);
            later(play, 900 + s.a.split(" ").length * 45 + 4200);
          });
        });
      }, 350);
    }
    play();
  }

  // ---------------------------------------------------------------- появление при прокрутке
  if (!reduce && "IntersectionObserver" in window) {
    root.classList.add("fx");
    var sel = "section h2, .sub, .vs > div, .steps .card, .use, .bx, .trust, .plan, .launch, .faq details, .final .btn";
    var els = document.querySelectorAll(sel);
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    els.forEach(function (el) {
      var sib = el.parentElement ? [].indexOf.call(el.parentElement.children, el) : 0;
      el.classList.add("rv");
      el.style.transitionDelay = Math.min(sib, 5) * 70 + "ms";
      io.observe(el);
    });
  }

  // ---------------------------------------------------------------- счётчик «0,9 с»
  var big = document.querySelector(".bx.lime .big");
  if (big && !reduce && "IntersectionObserver" in window) {
    var sep = big.textContent.indexOf(",") >= 0 || /с\s*$/.test(big.textContent) ? "," : ".";
    var unit = big.getAttribute("data-unit") || (/s\s*$/.test(big.textContent) ? " s" : " с");
    var io2 = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return;
      io2.disconnect();
      var t0 = performance.now(), from = 5, to = 0.9, dur = 1400;
      (function tick(t) {
        var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
        big.textContent = (from + (to - from) * e).toFixed(1).replace(".", sep) + unit;
        if (p < 1) requestAnimationFrame(tick);
      })(t0);
    }, { threshold: 0.6 });
    io2.observe(big);
  }

  // ---------------------------------------------------------------- свечение за курсором (только мышь)
  if (!reduce && matchMedia("(hover: hover) and (pointer: fine)").matches) {
    var g = document.createElement("div");
    g.className = "glow";
    g.setAttribute("aria-hidden", "true");
    document.body.appendChild(g);
    var x = innerWidth / 2, y = innerHeight / 3, tx = x, ty = y, raf = 0;
    addEventListener("mousemove", function (e) {
      tx = e.clientX; ty = e.clientY;
      if (!raf) raf = requestAnimationFrame(step);
    }, { passive: true });
    function step() {
      x += (tx - x) * 0.18; y += (ty - y) * 0.18;
      g.style.transform = "translate(" + (x - 300) + "px," + (y - 300) + "px)";
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.5 ? requestAnimationFrame(step) : 0;
    }
    step();
  }
})();
