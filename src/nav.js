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
    openFold(target);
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
    var rail = document.querySelector(".section-rail");
    if (rail && bestId) {
      var active = null;
      var links = rail.querySelectorAll("a");
      for (var i = 0; i < links.length; i++) {
        if ((links[i].getAttribute("href") || "").replace(/^.*#/, "") === bestId) active = links[i];
      }
      if (active) {
        var left = active.offsetLeft - 48;
        if (left < rail.scrollLeft || left + active.offsetWidth > rail.scrollLeft + rail.clientWidth) {
          rail.scrollLeft = Math.max(0, left);
        }
      }
    }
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
    var width = card ? card.getBoundingClientRect().width : Math.round(scroller.clientWidth * 0.86);
    scroller.scrollBy({ left: direction * width, behavior: reduce ? "auto" : "smooth" });
  }
  var prev = document.getElementById("thirteen-prev");
  var next = document.getElementById("thirteen-next");
  if (prev) prev.addEventListener("click", function () { step(-1); });
  if (next) next.addEventListener("click", function () { step(1); });

  function openFold(target) {
    if (!target) return;
    var body = target.classList && target.classList.contains("fold-body") ? target : null;
    if (!body && target.querySelector) body = target.querySelector(".fold-body");
    if (!body && target.closest) body = target.closest(".fold-body");
    if (!body) return;
    body.classList.add("is-open");
    var btn = document.querySelector('[aria-controls="' + body.id + '"]');
    if (btn) {
      btn.setAttribute("aria-expanded", "true");
      btn.textContent = "Hide";
    }
  }
  var foldButtons = document.querySelectorAll(".fold-btn");
  for (var f = 0; f < foldButtons.length; f++) {
    foldButtons[f].addEventListener("click", function (event) {
      var btn = event.currentTarget;
      var body = document.getElementById(btn.getAttribute("aria-controls"));
      var open = btn.getAttribute("aria-expanded") !== "true";
      if (body) body.classList.toggle("is-open", open);
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      btn.textContent = open ? "Hide" : "Show";
    });
  }
  if (location.hash) openFold(document.getElementById(location.hash.slice(1)));
  window.addEventListener("load", function () {
    var hero = document.querySelector(".hero");
    if (hero && !reduce) hero.classList.add("is-live");
  });
})();
