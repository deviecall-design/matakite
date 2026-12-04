/* Small markdown renderer for the sources notes. Headings, lists, tables, links. */
(function (root, factory) {
  var api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof root !== "undefined") root.MatakiteMarkdown = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"]/g, function (ch) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch];
    });
  }
  function inline(value) {
    var text = esc(value);
    text = text.replace(/`([^`]+)`/g, "<code>$1</code>");
    text = text.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2">$1</a>');
    text = text.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    return text;
  }
  function table(rows) {
    var html = "<div class=\"table-scroll\"><table>";
    rows.forEach(function (row, index) {
      if (/^\s*\|?\s*-{3,}/.test(row.replace(/\|/g, "|"))) return;
      var cells = row.replace(/^\|/, "").replace(/\|$/, "").split("|");
      if (cells.every(function (cell) { return /^[\s:-]+$/.test(cell); })) return;
      var tag = index === 0 ? "th" : "td";
      html += "<tr>" + cells.map(function (cell) { return "<" + tag + ">" + inline(cell.trim()) + "</" + tag + ">"; }).join("") + "</tr>";
    });
    return html + "</table></div>";
  }
  function render(markdown) {
    var lines = String(markdown || "").replace(/\r\n/g, "\n").split("\n");
    var html = "";
    var i = 0;
    while (i < lines.length) {
      var line = lines[i];
      if (!line.trim()) { i += 1; continue; }
      var heading = /^(#{1,3})\s+(.+)$/.exec(line);
      if (heading) {
        var level = heading[1].length;
        html += "<h" + (level + 0) + ">" + inline(heading[2]) + "</h" + level + ">";
        i += 1;
        continue;
      }
      if (/^\s*\|/.test(line)) {
        var rows = [];
        while (i < lines.length && /^\s*\|/.test(lines[i])) { rows.push(lines[i]); i += 1; }
        html += table(rows);
        continue;
      }
      if (/^\s*[-*]\s+/.test(line)) {
        html += "<ul>";
        while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
          html += "<li>" + inline(lines[i].replace(/^\s*[-*]\s+/, "")) + "</li>";
          i += 1;
        }
        html += "</ul>";
        continue;
      }
      var para = [];
      while (i < lines.length && lines[i].trim() && !/^(#{1,3})\s+/.test(lines[i]) && !/^\s*\|/.test(lines[i]) && !/^\s*[-*]\s+/.test(lines[i])) {
        para.push(lines[i].trim());
        i += 1;
      }
      html += "<p>" + inline(para.join(" ")) + "</p>";
    }
    return html;
  }
  return { render: render };
});
