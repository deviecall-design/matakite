/* Scoring-clock reducer for the end-of-year replay.
   Events are only the ones stored in data/scoring-minutes-2026.json.
   A missed kick (success: false) adds no points. Possession is ignored. */
(function (factory) {
  var api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof window !== "undefined") window.MatakiteReplay = api;
})(function () {
  function pointsOf(event) {
    if (!event || event.success === false) return 0;
    var type = event.type;
    if (type === "try") return 5;
    if (type === "conversion") return 2;
    if (type === "penalty" || type === "penalty_goal") return 3;
    if (type === "drop_goal") return 3;
    if (type === "penalty_try") return 7;
    return 0;
  }

  function stateAt(events, minute) {
    var nz = 0;
    var opp = 0;
    var shown = [];
    var at = Math.floor(Number(minute) || 0);
    var past = Number(minute) > at;
    var list = events || [];
    var split = list.some(function (event) { return event.minute === at && event.beforeHalfTime === false; })
      && list.some(function (event) { return event.minute === at && event.beforeHalfTime !== false; });
    list.forEach(function (event) {
      if (typeof event.minute !== "number" || event.minute > at) return;
      if (event.minute === at && split && event.beforeHalfTime === false && !past) return;
      var pts = pointsOf(event);
      if (event.side === "nz") nz += pts;
      else if (event.side === "opp") opp += pts;
      else return;
      shown.push(event);
    });
    return { nz: nz, opp: opp, shown: shown };
  }

  function ready(match) {
    if (!match || match.available !== true || !match.events || !match.final) return false;
    if (typeof match.final.nz !== "number" || typeof match.final.opp !== "number") return false;
    var end = stateAt(match.events, 200);
    if (end.nz !== match.final.nz || end.opp !== match.final.opp) return false;
    if (match.halfTime && typeof match.halfTime.nz === "number" && typeof match.halfTime.opp === "number") {
      var first = stateAt(match.events.filter(function (event) { return event.beforeHalfTime !== false; }), 200);
      if (first.nz !== match.halfTime.nz || first.opp !== match.halfTime.opp) return false;
    }
    return true;
  }

  return { pointsOf: pointsOf, stateAt: stateAt, ready: ready };
});
