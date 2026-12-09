(function () {
  var script = document.currentScript;
  var input = document.getElementById("search-input");
  var list = document.getElementById("search-results");
  var status = document.getElementById("search-status");
  if (!input || !list) return;
  var index = null;

  function esc(s) {
    return s.replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function highlight(text, terms) {
    var out = esc(text);
    terms.forEach(function (t) {
      if (t.length < 2) return;
      out = out.replace(new RegExp("(" + t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "gi"), "<mark>$1</mark>");
    });
    return out;
  }
  function score(item, terms) {
    var s = 0, title = item.title.toLowerCase(), tags = item.tags.join(" ").toLowerCase(),
        body = (item.summary + " " + item.content).toLowerCase();
    for (var i = 0; i < terms.length; i++) {
      var t = terms[i], hit = false;
      if (title.indexOf(t) > -1) { s += 10; hit = true; }
      if (tags.indexOf(t) > -1) { s += 6; hit = true; }
      if (body.indexOf(t) > -1) { s += 1; hit = true; }
      if (!hit) return 0;
    }
    return s;
  }
  function render() {
    var q = input.value.trim().toLowerCase();
    var params = new URLSearchParams(location.search);
    if (q) params.set("q", q); else params.delete("q");
    history.replaceState(null, "", location.pathname + (q ? "?" + params : ""));
    if (!q) { list.innerHTML = ""; status.textContent = ""; return; }
    var terms = q.split(/\s+/);
    var hits = index.map(function (it) { return { it: it, s: score(it, terms) }; })
      .filter(function (h) { return h.s > 0; })
      .sort(function (a, b) { return b.s - a.s; })
      .slice(0, 30);
    status.textContent = hits.length + (hits.length === 1 ? " result" : " results");
    list.innerHTML = hits.map(function (h) {
      var it = h.it;
      return '<li class="post-item"><div class="meta"><time>' + esc(it.date) + '</time></div>' +
        '<h3><a href="' + esc(it.url) + '">' + highlight(it.title, terms) + '</a></h3>' +
        '<p>' + highlight(it.summary, terms) + '</p></li>';
    }).join("");
    if (/dysentery|oregon/.test(q)) {
      list.innerHTML = '<li class="post-item"><a class="egg" href="https://jsettlem.github.io/oregon-trail-randomizer-rewrite/html/" rel="noopener">' +
        "You have died of dysentery.<small>🐂 Ford the river: roll an Oregon Trail II run →</small></a></li>" + list.innerHTML;
    }
  }
  fetch(script.getAttribute("data-index")).then(function (r) { return r.json(); }).then(function (data) {
    index = data.filter(function (x) { return x.type !== "profile"; });
    var q = new URLSearchParams(location.search).get("q");
    if (q) input.value = q;
    render();
    input.addEventListener("input", render);
  });
})();
