/* Running season window. The selected Test is included. */
(function (factory) {
  var api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof window !== "undefined") window.MatakiteWindow = api;
})(function () {
  function isTest(item) {
    return !!item && (item.kind || "test") === "test";
  }

  function fileIndex(tests, item) {
    if (!item) return -1;
    for (var i = 0; i < tests.length; i++) if (tests[i] === item || tests[i].id === item.id) return i;
    return -1;
  }

  function inRunningWindow(tests, item, selected) {
    if (!item || item.status !== "played") return false;
    if (!selected) return true;
    if (selected.status !== "played") return String(item.date || "") < String(selected.date || "");
    var end = fileIndex(tests, selected);
    var at = fileIndex(tests, item);
    if (end < 0 || at < 0) return String(item.date || "") <= String(selected.date || "");
    return at <= end;
  }

  function totalsOf(list) {
    var won = 0, lost = 0, drawn = 0, pointsFor = 0, pointsAgainst = 0;
    (list || []).forEach(function (test) {
      var nz = Number(test.nzScore), opp = Number(test.oppScore);
      if (nz > opp) won += 1;
      else if (nz < opp) lost += 1;
      else drawn += 1;
      pointsFor += nz;
      pointsAgainst += opp;
    });
    return {
      played: won + lost + drawn,
      won: won,
      lost: lost,
      drawn: drawn,
      pointsFor: pointsFor,
      pointsAgainst: pointsAgainst
    };
  }

  return { isTest: isTest, inRunningWindow: inRunningWindow, totalsOf: totalsOf };
});
