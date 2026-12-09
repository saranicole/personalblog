(function () {
  var root = document.documentElement;

  // Theme toggle
  document.querySelectorAll(".theme-toggle").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("theme", next); } catch (e) {}
    });
  });

  // Mobile nav
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  // Copy buttons on code blocks
  document.querySelectorAll(".prose pre").forEach(function (pre) {
    if (pre.parentElement.classList.contains("code-wrap")) return;
    var wrap = document.createElement("div");
    wrap.className = "code-wrap";
    pre.parentNode.insertBefore(wrap, pre);
    wrap.appendChild(pre);
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "copy-btn";
    btn.textContent = "copy";
    btn.addEventListener("click", function () {
      var code = pre.querySelector("code") || pre;
      navigator.clipboard.writeText(code.innerText).then(function () {
        btn.textContent = "copied";
        setTimeout(function () { btn.textContent = "copy"; }, 1500);
      });
    });
    wrap.appendChild(btn);
  });
})();

// Prompt search: the "sara@…:~$" in the header is a search box.
(function () {
  var form = document.querySelector("form.brand");
  if (!form) return;
  var input = form.querySelector(".prompt-input");
  var field = form.querySelector(".prompt-field");
  var box = form.querySelector(".prompt-results");
  var index = null, loading = null, hits = [], sel = -1;
  var askUrl = form.getAttribute("data-ask");
  var askBtn = form.querySelector(".ask-ai");
  var asking = null;

  function load() {
    if (!loading) {
      loading = fetch(form.getAttribute("data-index"))
        .then(function (r) { return r.json(); })
        .then(function (d) { index = d.filter(function (x) { return x.type !== "profile"; }); });
    }
    return loading;
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function mark(text, terms) {
    var out = esc(text);
    terms.forEach(function (t) {
      if (t.length < 2) return;
      out = out.replace(new RegExp("(" + esc(t).replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "gi"), "<mark>$1</mark>");
    });
    return out;
  }
  // Easter egg: search "dysentery" or "oregon".
  function egg(id) {
    return '<a class="egg" role="option" id="' + id + '" href="https://jsettlem.github.io/oregon-trail-randomizer-rewrite/html/" rel="noopener">' +
      "You have died of dysentery.<small>🐂 Ford the river: roll an Oregon Trail II run →</small></a>";
  }
  // "contact", "email", "mail sara"… open the visitor's mail app.
  // The address is assembled here so it never sits in the page as plain text.
  var MAIL_CMD = /^(contact|e-?mail|mail|mailto|write|message|hello|hi)( (sara|me))?:?$/;
  function mailHref() {
    return "mailto:" + ["sara", "sarajarjoura.com"].join("@") +
      "?subject=" + encodeURIComponent("Hello from sarajarjoura.com");
  }
  function mailCmd(id) {
    return '<a class="cmd" role="option" id="' + id + '" href="' + mailHref() + '">' +
      '<span class="cmd-icon" aria-hidden="true">✉</span> mail sara' +
      "<small>opens your email app · " + ["sara", "sarajarjoura.com"].join("@") + "</small></a>";
  }
  function score(it, terms) {
    var s = 0, title = it.title.toLowerCase(), tags = it.tags.join(" ").toLowerCase(),
        body = (it.summary + " " + it.content).toLowerCase();
    for (var i = 0; i < terms.length; i++) {
      var t = terms[i], hit = false;
      if (title.indexOf(t) > -1) { s += 10; hit = true; }
      if (tags.indexOf(t) > -1) { s += 6; hit = true; }
      if (body.indexOf(t) > -1) { s += 1; hit = true; }
      if (!hit) return 0;
    }
    return s;
  }
  function close() {
    box.hidden = true; sel = -1;
    input.setAttribute("aria-expanded", "false");
    input.removeAttribute("aria-activedescendant");
  }
  function select(i) {
    var links = box.querySelectorAll("a");
    sel = Math.max(-1, Math.min(i, links.length - 1));
    links.forEach(function (a, j) { a.setAttribute("aria-selected", j === sel ? "true" : "false"); });
    if (sel >= 0) input.setAttribute("aria-activedescendant", links[sel].id);
    else input.removeAttribute("aria-activedescendant");
  }
  function render() {
    var q = input.value.trim().toLowerCase();
    field.classList.toggle("has-value", input.value.length > 0);
    if (!q) { close(); return; }
    load().then(function () {
      if (input.value.trim().toLowerCase() !== q) return;
      var terms = q.split(/\s+/);
      hits = index.map(function (it) { return { it: it, s: score(it, terms) }; })
        .filter(function (h) { return h.s > 0; })
        .sort(function (a, b) { return b.s - a.s; });
      var html = hits.slice(0, 6).map(function (h, i) {
        return '<a role="option" id="pr-' + i + '" href="' + esc(h.it.url) + '">' + mark(h.it.title, terms) +
          "<small>" + esc(h.it.date) + "</small></a>";
      }).join("");
      if (!hits.length) html = '<div class="empty">grep: no posts match “' + esc(q) + '”' +
        (askUrl ? ' · press ↵ to ask AI' : "") + "</div>";
      if (/dysentery|oregon/.test(q)) html = egg("pr-egg") + html;
      if (MAIL_CMD.test(q)) html = mailCmd("pr-mail") + html.replace(/<div class="empty">[\s\S]*?<\/div>/, "");
      html += '<div class="hint">↵ ' + (MAIL_CMD.test(q) ? "open email" : !hits.length && askUrl ? "ask AI" : hits.length > 6 ? "see all " + hits.length + " results" : "full search") +
        (askUrl && hits.length ? " · ⌘↵ ask AI" : "") + " · ↑↓ navigate · esc close</div>";
      box.innerHTML = html;
      box.hidden = false;
      input.setAttribute("aria-expanded", "true");
      sel = -1;
    });
  }

  // ---- Ask AI ---------------------------------------------------------
  // Tiny, safe Markdown: escape everything, then allow **bold**, `code`,
  // [links](https://… or /…), "- " lists and paragraphs.
  function md(text) {
    var blocks = esc(text).replace(/\r/g, "").split(/\n{2,}/);
    function inline(t) {
      return t
        .replace(/`([^`]+)`/g, "<code>$1</code>")
        .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
        .replace(/\[([^\]]+)\]\(((?:https?:\/\/|\/)[^\s)]+)\)/g, '<a href="$2">$1</a>');
    }
    return blocks.map(function (b) {
      var lines = b.split("\n");
      if (lines.every(function (l) { return /^\s*([-*]|\d+\.)\s+/.test(l); })) {
        return "<ul>" + lines.map(function (l) { return "<li>" + inline(l.replace(/^\s*([-*]|\d+\.)\s+/, "")) + "</li>"; }).join("") + "</ul>";
      }
      return "<p>" + inline(lines.join("<br>")) + "</p>";
    }).join("");
  }
  function showAsk(inner) {
    box.innerHTML = '<div class="ai-answer" aria-live="polite">' + inner + "</div>";
    box.hidden = false;
    input.setAttribute("aria-expanded", "true");
    sel = -1;
  }
  function ask() {
    var q = input.value.trim();
    if (!askUrl || !q) return;
    var head = '<div class="ai-q"><span class="spark" aria-hidden="true">✦</span> ' + esc(q) + "</div>";
    showAsk(head + '<div class="ai-thinking"><span></span><span></span><span></span> thinking…</div>');
    if (asking) asking.abort();
    asking = typeof AbortController === "function" ? new AbortController() : null;
    fetch(askUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: q }),
      signal: asking ? asking.signal : undefined,
    })
      .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
      .then(function (res) {
        if (input.value.trim() !== q) return;
        if (!res.ok) throw new Error(res.d.error || "Something went wrong.");
        var src = (res.d.sources || []).map(function (s) {
          return '<a href="' + esc(s.url.replace(/^https?:\/\/[^/]+/, "")) + '">' + esc(s.title) + "</a>";
        }).join("");
        showAsk(head + '<div class="ai-body">' + md(res.d.answer || "") + "</div>" +
          (src ? '<div class="ai-sources"><small>Related posts</small>' + src + "</div>" : "") +
          '<div class="hint">AI answers can be wrong; the posts are the source of truth · esc close</div>');
      })
      .catch(function (err) {
        if (err && err.name === "AbortError") return;
        showAsk(head + '<div class="ai-error">' + esc(err && err.message ? err.message : "Couldn't reach the AI.") +
          "</div><div class=\"hint\">↵ search the blog instead · esc close</div>");
      });
  }
  var clearBtn = form.querySelector(".prompt-clear");
  if (clearBtn) {
    clearBtn.addEventListener("mousedown", function (e) { e.preventDefault(); }); // keep focus in the input
    clearBtn.addEventListener("click", function () {
      if (asking) asking.abort();
      input.value = ""; field.classList.remove("has-value"); close(); input.focus();
    });
  }
  if (askBtn) {
    askBtn.addEventListener("mousedown", function (e) { e.preventDefault(); }); // keep focus in the input
    askBtn.addEventListener("click", function () { ask(); input.focus(); });
  }

  input.addEventListener("focus", function () { if (!autoFocused) load(); });

  // On the home page, start with the cursor in the prompt so visitors can just
  // type. Only with a mouse/trackpad (no surprise keyboard on phones), and not
  // on posts, where a focused box would swallow the space and arrow keys used
  // to scroll. The search index still loads only once they actually type.
  var autoFocused = false;
  var home = form.querySelector(".brand-home");
  if (home && location.pathname === home.getAttribute("href") && !location.hash &&
      window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
      (!document.activeElement || document.activeElement === document.body)) {
    autoFocused = true;
    input.focus({ preventScroll: true });
    input.addEventListener("input", function () { autoFocused = false; }, { once: true });
    input.addEventListener("blur", function () { autoFocused = false; }, { once: true });
  }
  input.addEventListener("input", render);
  input.addEventListener("keydown", function (e) {
    if (e.key === "ArrowDown") { e.preventDefault(); select(sel + 1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); select(sel - 1); }
    else if (e.key === "Escape") { input.value = ""; field.classList.remove("has-value"); close(); input.blur(); }
    else if (e.key === "Enter" && askUrl && (e.metaKey || e.ctrlKey)) { e.preventDefault(); ask(); }
    else if (e.key === "Enter" && sel >= 0) {
      e.preventDefault();
      box.querySelectorAll("a")[sel].click();
    }
  });
  function matches(q) {
    var terms = q.toLowerCase().split(/\s+/);
    return index.filter(function (it) { return score(it, terms) > 0; }).length;
  }
  // Enter with no matching posts is probably a question: ask the AI instead.
  form.addEventListener("submit", function (e) {
    var q = input.value.trim();
    if (!q) { e.preventDefault(); return; }
    if (MAIL_CMD.test(q.toLowerCase())) { e.preventDefault(); location.href = mailHref(); return; }
    if (!askUrl) return;
    e.preventDefault();
    load().then(function () {
      if (matches(q)) form.submit(); else ask();
    }, function () { form.submit(); });
  });
  document.addEventListener("click", function (e) { if (!form.contains(e.target)) close(); });
  // Press "/" anywhere to jump to the prompt.
  document.addEventListener("keydown", function (e) {
    var t = e.target;
    if (e.key === "/" && !e.metaKey && !e.ctrlKey && !/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) && !t.isContentEditable) {
      e.preventDefault(); input.focus();
    }
  });
})();

// Easter egg, part 2: open the Oregon Trail II Randomizer (jsettlem's hosted
// copy, CC0) in an in-page window instead of leaving the site.
(function () {
  var REPO = "https://github.com/jsettlem/oregon-trail-randomizer-rewrite";
  var dlg = null;
  function open(src) {
    if (!dlg) {
      dlg = document.createElement("dialog");
      dlg.className = "egg-dialog";
      dlg.innerHTML =
        '<div class="egg-bar"><span>C:\\OREGON&gt; trail2.exe --randomize</span>' +
        '<button type="button" class="egg-close" aria-label="Close">✕</button></div>' +
        '<iframe title="Oregon Trail II Randomizer" loading="lazy" referrerpolicy="no-referrer"></iframe>' +
        '<div class="egg-credit">Oregon Trail II Randomizer by pimanrules, ' +
        '<a href="' + REPO + '" rel="noopener">rewrite by jsettlem</a> (CC0). Game assets © their owners.</div>';
      document.body.appendChild(dlg);
      dlg.querySelector(".egg-close").addEventListener("click", function () { dlg.close(); });
      dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
    }
    var frame = dlg.querySelector("iframe");
    if (frame.getAttribute("src") !== src) frame.setAttribute("src", src);
    dlg.showModal();
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a.egg");
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || typeof HTMLDialogElement !== "function") return;
    e.preventDefault();
    open(a.href);
  });
})();
