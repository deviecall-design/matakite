(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var header = document.querySelector(".site-nav");
  if (!header) return;
  var button = header.querySelector(".menu-btn");
  var menu = document.getElementById("site-menu");
  var bar = header.querySelector(".nav-progress i");

  function setOpen(open) {
    if (!button || !menu) return;
    button.setAttribute("aria-expanded", open ? "true" : "false");
    button.textContent = open ? "Close" : "Menu";
    menu.hidden = !open;
    document.body.classList.toggle("menu-open", open);
    if (open) {
      var first = menu.querySelector("a");
      if (first) first.focus();
    }
  }
  if (button && menu) {
    button.addEventListener("click", function () { setOpen(menu.hidden); });
    menu.addEventListener("click", function (event) {
      if (event.target.closest("a")) setOpen(false);
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !menu.hidden) {
        setOpen(false);
        button.focus();
      }
    });
  }

  document.addEventListener("click", function (event) {
    var link = event.target.closest("a[href*='#']");
    if (!link) return;
    var href = link.getAttribute("href") || "";
    var hash = href.slice(href.indexOf("#") + 1);
    if (!hash || href.indexOf("#") < 0) return;
    if (link.host && link.host !== location.host) return;
    if (link.pathname && link.pathname !== location.pathname) return;
    var target = document.getElementById(hash);
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    if (history.replaceState) history.replaceState(null, "", "#" + hash);
  });

  var page = document.body.getAttribute("data-page");
  document.querySelectorAll("[data-page-link]").forEach(function (link) {
    if (link.getAttribute("data-page-link") === page) link.setAttribute("aria-current", "page");
  });

  var sections = [].slice.call(document.querySelectorAll("[data-spy]"));
  var seen = {};
  function paintCurrent() {
    var bestId = "";
    var best = -1;
    var bestIndex = -1;
    sections.forEach(function (section, index) {
      var score = seen[section.id] || 0;
      if (score > best || (score === best && score > 0 && index > bestIndex)) {
        best = score;
        bestIndex = index;
        bestId = score > 0 ? section.id : bestId;
      }
    });
    document.querySelectorAll("[data-spy-link]").forEach(function (link) {
      var on = bestId && (link.getAttribute("href") || "").replace(/^.*#/, "") === bestId;
      if (on) link.setAttribute("aria-current", "true");
      else if (link.getAttribute("aria-current") === "true") link.removeAttribute("aria-current");
    });
  }
  function progress() {
    if (!bar) return;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = (max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0) + "%";
  }
  if (sections.length && "IntersectionObserver" in window) {
    var steps = [];
    for (var step = 0; step <= 20; step++) steps.push(step / 20);
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        seen[entry.target.id] = entry.isIntersecting ? Math.round(entry.intersectionRect.height) : 0;
      });
      paintCurrent();
    }, { root: null, rootMargin: "-64px 0px -56px 0px", threshold: steps });
    sections.forEach(function (section) { observer.observe(section); });
  }
  window.addEventListener("scroll", progress, { passive: true });
  progress();

  function markScrollers() {
    var regions = document.querySelectorAll(".table-scroll, #thirteen-row");
    for (var i = 0; i < regions.length; i++) {
      var el = regions[i];
      if (!el.hasAttribute("tabindex")) el.tabIndex = 0;
      if (!el.getAttribute("aria-label")) el.setAttribute("aria-label", "Scrollable table");
    }
  }
  markScrollers();
  if (window.MutationObserver && document.body) {
    new MutationObserver(markScrollers).observe(document.body, { childList: true, subtree: true });
  }

  var scroller = document.getElementById("thirteen-row");
  function step(direction) {
    if (!scroller) return;
    var card = scroller.querySelector(".intro, .pan");
    var width = card ? card.getBoundingClientRect().width + 8 : Math.round(scroller.clientWidth * 0.8);
    scroller.scrollBy({ left: direction * width, behavior: reduce ? "auto" : "smooth" });
  }
  var prev = document.getElementById("thirteen-prev");
  var next = document.getElementById("thirteen-next");
  if (prev) prev.addEventListener("click", function () { step(-1); });
  if (next) next.addEventListener("click", function () { step(1); });

  var topBtn = document.createElement("button");
  topBtn.type = "button";
  topBtn.className = "to-top-float";
  topBtn.textContent = "Top";
  topBtn.setAttribute("aria-label", "Back to top");
  topBtn.hidden = true;
  document.body.appendChild(topBtn);
  topBtn.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  });
  function onScroll() {
    progress();
    var mobile = window.matchMedia("(max-width: 1099px)").matches;
    topBtn.hidden = !(mobile && window.scrollY > window.innerHeight);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
})();
