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
  function spy() {
    if (bar) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = (max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0) + "%";
    }
    if (!sections.length) return;
    var mark = window.scrollY + 120;
    var current = sections[0];
    sections.forEach(function (section) {
      if (section.offsetTop <= mark) current = section;
    });
    var id = current ? current.id : "";
    document.querySelectorAll("[data-spy-link]").forEach(function (link) {
      var on = (link.getAttribute("href") || "").replace(/^.*#/, "") === id;
      if (on) link.setAttribute("aria-current", "true");
      else if (link.getAttribute("aria-current") === "true") link.removeAttribute("aria-current");
    });
  }
  window.addEventListener("scroll", spy, { passive: true });
  spy();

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
})();
