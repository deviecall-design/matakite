/* Illustrative pitch marks. Minutes are real. Positions are not. */
(function () {
  var NS = "http://www.w3.org/2000/svg";
  function el(tag, attrs, parent) {
    var node = document.createElementNS(NS, tag);
    Object.keys(attrs || {}).forEach(function (key) { node.setAttribute(key, attrs[key]); });
    if (parent) parent.appendChild(node);
    return node;
  }
  function rnd(seed) {
    var x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  }
  function seedOf(event) {
    var seed = event.minute * 13;
    var name = event.player || "";
    for (var i = 0; i < name.length; i++) seed += name.charCodeAt(i);
    return seed + (event.side === "nz" ? 7 : 3);
  }
  function drawPitch(svg) {
    svg.setAttribute("viewBox", "0 0 1200 700");
    svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", "Illustrative pitch. Scoring plays are placed by a redraw, not by measured field coordinates.");
    var g = el("g", { fill: "none", stroke: "#efebe2", "stroke-opacity": "0.5", "stroke-width": "1.6" }, svg);
    el("rect", { x: 0, y: 0, width: 1200, height: 700, fill: "#0d0d0d", stroke: "none" }, g);
    el("rect", { x: 2, y: 2, width: 1196, height: 696 }, g);
    [100, 1100, 600].forEach(function (x) { el("line", { x1: x, y1: 0, x2: x, y2: 700 }, g); });
    [320, 880, 500, 700].forEach(function (x) { el("line", { x1: x, y1: 0, x2: x, y2: 700, "stroke-dasharray": "6 8", "stroke-opacity": "0.3" }, g); });
    el("circle", { cx: 600, cy: 350, r: 6 }, g);
    return el("g", {}, svg);
  }
  function geom(event, lastTryY) {
    var seed = seedOf(event);
    function R(k) { return rnd(seed + k); }
    var nz = event.side === "nz";
    var goal = nz ? 1100 : 100;
    var dir = nz ? 1 : -1;
    if (event.type === "try" || event.type === "penalty_try") {
      var x = goal + dir * (18 + R(1) * 70);
      var y = 110 + R(2) * 480;
      return { kind: "try", x: x, y: y };
    }
    var y2 = event.type === "conversion" && lastTryY != null ? lastTryY : 120 + R(2) * 460;
    var distance = event.type === "drop_goal" ? 170 + R(3) * 120 : 140 + R(3) * 180;
    return { kind: "kick", x: goal - dir * distance, y: y2 };
  }
  function drawEvents(layer, events) {
    while (layer.firstChild) layer.removeChild(layer.firstChild);
    var lastY = null;
    (events || []).forEach(function (event, index) {
      var place = geom(event, lastY);
      if (event.type === "try" || event.type === "penalty_try") lastY = place.y;
      var col = event.side === "nz" ? "#efebe2" : "#8d9298";
      var latest = index === events.length - 1;
      var radius = place.kind === "try" ? 14 : 8;
      el("circle", {
        cx: place.x.toFixed(1),
        cy: place.y.toFixed(1),
        r: radius,
        fill: event.success === false ? "none" : col,
        stroke: col,
        "stroke-width": 2,
        opacity: latest ? "1" : "0.55",
        class: latest ? "hit" : ""
      }, layer);
    });
  }
  window.MatakitePitchDraw = { drawPitch: drawPitch, drawEvents: drawEvents };
})();
