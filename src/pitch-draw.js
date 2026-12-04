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
      var sx = goal - dir * (200 + R(3) * 260);
      var sy = Math.max(80, Math.min(620, y + (R(4) - 0.5) * 360));
      return {
        kind: "try", x: x, y: y, sx: sx, sy: sy,
        c1: [sx + dir * (70 + R(5) * 60), sy + (R(6) - 0.5) * 220],
        c2: [x - dir * (60 + R(7) * 70), y + (R(8) - 0.5) * 180]
      };
    }
    var y2 = event.type === "conversion" && lastTryY != null ? lastTryY : 120 + R(2) * 460;
    var distance = event.type === "drop_goal" ? 170 + R(3) * 120 : 140 + R(3) * 180;
    return { kind: "kick", x: goal - dir * distance, y: y2, gx: goal, gy: 350 };
  }
  function pathOf(place) {
    if (place.kind === "try") {
      return "M" + place.sx + "," + place.sy + " C" + place.c1[0] + "," + place.c1[1] + " " + place.c2[0] + "," + place.c2[1] + " " + place.x + "," + place.y;
    }
    var mx = (place.x + place.gx) / 2;
    var my = Math.min(place.y, place.gy) - 90 - Math.abs(place.y - place.gy) * 0.2;
    return "M" + place.x + "," + place.y + " Q" + mx + "," + my + " " + place.gx + "," + place.gy;
  }
  function paintOne(layer, event, place, animate) {
    var col = event.side === "nz" ? "#efebe2" : "#8d9298";
    var failed = event.success === false;
    var grp = el("g", {}, layer);
    var d = pathOf(place);
    var path = el("path", { d: d, fill: "none", stroke: col, "stroke-width": "2.4", "stroke-linecap": "round", "vector-effect": "non-scaling-stroke", "stroke-opacity": failed ? "0.4" : "0.9" }, grp);
    var mark = place.kind === "try" ? 14 : 8;
    if (place.kind === "try") {
      el("circle", { cx: place.x, cy: place.y, r: mark, fill: col, opacity: "0.85" }, grp);
    } else {
      el("circle", { cx: place.x, cy: place.y, r: mark * 0.6, fill: failed ? "none" : col, stroke: col, "stroke-width": 2 }, grp);
    }
    if (animate && window.gsap && path.getTotalLength) {
      var length = path.getTotalLength();
      path.style.strokeDasharray = String(length);
      path.style.strokeDashoffset = String(length);
      window.gsap.to(path.style, { strokeDashoffset: 0, duration: 0.9, ease: "power2.inOut" });
    }
    return place.kind === "try" ? place.y : null;
  }
  function drawEvents(layer, events, animateNewest) {
    var list = events || [];
    var have = Number(layer.getAttribute("data-n") || "0");
    if (list.length < have) {
      while (layer.firstChild) layer.removeChild(layer.firstChild);
      have = 0;
    }
    var lastY = layer.getAttribute("data-y");
    lastY = lastY === "" || lastY == null ? null : Number(lastY);
    if (have === 0) lastY = null;
    for (var i = have; i < list.length; i++) {
      var place = geom(list[i], lastY);
      var y = paintOne(layer, list[i], place, animateNewest && i === list.length - 1);
      if (y != null) lastY = y;
    }
    layer.setAttribute("data-n", String(list.length));
    layer.setAttribute("data-y", lastY == null ? "" : String(lastY));
  }
  window.MatakitePitchDraw = { drawPitch: drawPitch, drawEvents: drawEvents };
})();
