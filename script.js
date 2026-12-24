(function () {
  "use strict";
  var root = document.documentElement;
  var $ = function (id) { return document.getElementById(id); };
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

  root.classList.add("js");
  $("year").textContent = new Date().getFullYear();

  /* Menu */
  var nav = $("nav"), toggle = $("navToggle");
  var links = Array.prototype.slice.call(document.querySelectorAll("#navLinks a"));
  function setMenu(open) {
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
  }
  toggle.addEventListener("click", function () { setMenu(!nav.classList.contains("is-open")); });
  links.forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && nav.classList.contains("is-open")) { setMenu(false); toggle.focus(); }
  });
  document.addEventListener("click", function (e) { if (!nav.contains(e.target)) setMenu(false); });
  window.matchMedia("(min-width: 961px)").addEventListener("change", function () { setMenu(false); });

  /* Scroll: header, progress bar, active link */
  var ticking = false;
  function onScroll() {
    ticking = false;
    var y = window.scrollY, max = root.scrollHeight - window.innerHeight;
    nav.classList.toggle("is-scrolled", y > 12);
    root.style.setProperty("--progress", max > 0 ? Math.min(y / max, 1) : 0);
    var current = null;
    links.forEach(function (a) {
      var s = document.querySelector(a.getAttribute("href"));
      if (s.getBoundingClientRect().top <= window.innerHeight * 0.4) current = a;
    });
    if (max > 0 && y >= max - 2) current = links[links.length - 1];
    links.forEach(function (a) {
      a.classList.toggle("is-active", a === current);
      if (a === current) a.setAttribute("aria-current", "location");
      else a.removeAttribute("aria-current");
    });
  }
  function request() { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }
  window.addEventListener("scroll", request, { passive: true });
  window.addEventListener("resize", request);
  onScroll();

  /* Reveal on scroll. Content is only hidden once this is running. */
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add("is-visible"); io.unobserve(entry.target); }
      });
    }, { rootMargin: "0px 0px -6% 0px" });
    document.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("will-reveal"); io.observe(el); });
  }

  /* Rotating phrases and the pause control */
  var phrases = ["Exploring Technology", "Building Digital Experiences", "Learning Something New",
                 "Turning Ideas Into Reality", "Open to New Opportunities"];
  var rotator = $("rotator"), btn = $("rotatorBtn"), index = 0, timer = null, paused = false;
  function next() {
    index = (index + 1) % phrases.length;
    rotator.textContent = phrases[index];
    rotator.classList.remove("is-in");
    void rotator.offsetWidth;
    rotator.classList.add("is-in");
  }
  function sync() {
    clearInterval(timer);
    timer = null;
    root.classList.toggle("motion-off", paused);
    btn.hidden = reduce.matches;
    if (!paused && !reduce.matches && !document.hidden) timer = setInterval(next, 2800);
  }
  btn.addEventListener("click", function () {
    paused = !paused;
    btn.setAttribute("aria-pressed", String(paused));
    btn.textContent = paused ? "Play motion" : "Pause motion";
    sync();
  });
  reduce.addEventListener("change", sync);
  document.addEventListener("visibilitychange", sync);
  sync();

  /* Contact form */
  var form = $("contactForm"), message = $("message"), counter = $("counter");
  var status = $("formStatus"), submit = $("submitBtn"), MAX = 250;
  function words() { var t = message.value.trim(); return t ? t.split(/\s+/).length : 0; }
  function count() {
    var n = words();
    counter.textContent = n + " / " + MAX + " words";
    counter.classList.toggle("is-over", n > MAX);
  }
  function show(text, type) { status.textContent = text; status.className = "form__status " + type; }
  message.addEventListener("input", count);
  count();

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (submit.disabled) return;
    show("", "");
    var blank = ["name", "message"].filter(function (id) { return !$(id).value.trim(); })[0];
    if (blank) { show("Please fill in your name and message.", "is-error"); $(blank).focus(); return; }
    if (words() > MAX) { show("Please keep your message under " + MAX + " words.", "is-error"); message.focus(); return; }

    submit.disabled = true;
    submit.textContent = "Sending…";
    fetch(form.action, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } })
      .then(function (res) {
        if (!res.ok) throw new Error("send failed");
        form.reset();
        count();
        show("Thanks! Your message has been sent.", "is-success");
      })
      .catch(function () {
        show("Your message couldn't be sent. Please try again, or email reach@swastikgyawali.com.np.", "is-error");
      })
      .then(function () { submit.disabled = false; submit.textContent = "Send message"; });
  });
})();
