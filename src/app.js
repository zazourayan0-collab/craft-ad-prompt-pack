(function () {
  "use strict";
  var PB = window.PackBuilder;
  var form = document.getElementById("form");
  var out = document.getElementById("out");
  var anglesBox = document.getElementById("angles");
  var lastPack = null;
  var STORE = "craft-ad-prompt-pack:v1";

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  // ------------------------------------------------------------ angle list
  PB.ANGLES.forEach(function (a, i) {
    var label = document.createElement("label");
    label.className = "angle";
    label.innerHTML =
      '<input type="checkbox" name="angle" value="' + a.id + '"' + (i < 3 ? " checked" : "") + ">" +
      '<span class="angle-name">' + esc(a.name) + "</span>" +
      '<span class="pill">' + esc(a.emotion) + "</span>";
    anglesBox.appendChild(label);
  });

  // ---------------------------------------------------------- form values
  function readForm() {
    var f = new FormData(form);
    var angleIds = f.getAll("angle");
    return {
      product: f.get("product"),
      item: f.get("item"),
      craft: f.get("craft"),
      isPattern: !!f.get("isPattern"),
      look: f.get("look"),
      realSize: f.get("realSize"),
      scaleRef: f.get("scaleRef"),
      holdPose: f.get("holdPose"),
      audience: f.get("audience"),
      cta: f.get("cta"),
      toolchain: f.get("toolchain"),
      clipsPerVideo: f.get("clipsPerVideo"),
      seconds: f.get("seconds"),
      noPeopleInStills: !!f.get("noPeopleInStills"),
      angleIds: angleIds,
      videos: angleIds.length || 1,
    };
  }

  function writeForm(v) {
    Object.keys(v).forEach(function (k) {
      if (k === "angleIds") {
        form.querySelectorAll('input[name="angle"]').forEach(function (el) {
          el.checked = v.angleIds.indexOf(el.value) !== -1;
        });
        return;
      }
      // namedItem, not elements[k]: a field called "item" would hit elements.item().
      var el = form.elements.namedItem(k);
      // A RadioNodeList means several fields share the name: skip it.
      if (!el || (typeof RadioNodeList !== "undefined" && el instanceof RadioNodeList)) return;
      if (el.type === "checkbox") el.checked = !!v[k];
      else if (v[k] != null) el.value = v[k];
    });
  }

  try {
    var saved = JSON.parse(localStorage.getItem(STORE) || "null");
    if (saved) writeForm(saved);
  } catch (e) { /* storage unavailable: start empty */ }

  document.getElementById("fill-example").addEventListener("click", function () {
    writeForm({
      product: "Winking Snowman Hat crochet pattern",
      item: "snowman beanie",
      craft: "crochet",
      isPattern: true,
      look: "white chunky yarn, orange crocheted carrot nose, one winking black eye, red pom-pom",
      realSize: "about 22 cm wide and 20 cm tall, fits an adult head",
      scaleRef: "as wide as two open hands side by side",
      holdPose: "both hands at the brim, fingers inside the hat",
      audience: "beginner crocheters making Christmas gifts",
      cta: "Get the pattern. Link in bio.",
      toolchain: "chatgpt-runway",
      clipsPerVideo: "4",
      seconds: "15",
      noPeopleInStills: false,
      angleIds: ["unexpected-gift", "grandma", "first-finish"],
    });
  });

  // ------------------------------------------------------------ rendering
  function copyBtn(text) {
    return '<button type="button" class="copy" data-copy="' + esc(text) + '">Copy</button>';
  }

  function render(pack) {
    var h = [];
    h.push('<div class="out-head">');
    h.push("<div><h2>" + esc(pack.product) + "</h2>");
    h.push('<p class="meta">' + esc(pack.videos.length + " video" + (pack.videos.length > 1 ? "s" : "")) +
      " · " + esc(pack.seconds + " s each (" + pack.timing.join(" + ") + ")") +
      " · " + esc(pack.toolchain) + "</p></div>");
    h.push('<div class="out-actions">' +
      '<button type="button" id="dl-md" class="ghost">Download .md</button>' +
      '<button type="button" id="copy-all" class="ghost">Copy all</button>' +
      '<button type="button" id="print" class="ghost">Print / PDF</button></div>');
    h.push("</div>");

    if (pack.warnings.length) {
      h.push('<div class="warn-box"><strong>Before you generate</strong><ul>');
      pack.warnings.forEach(function (w) { h.push("<li>" + esc(w) + "</li>"); });
      h.push("</ul></div>");
    }

    pack.videos.forEach(function (v) {
      h.push('<article class="video">');
      h.push('<header><h3>Video ' + v.number + ": " + esc(v.title) + '</h3><span class="pill">' + esc(v.emotion) + "</span></header>");
      h.push('<p class="hook"><span>Hook</span> ' + esc(v.hook) + "</p>");
      v.clips.forEach(function (c) {
        var flags = PB.checkPrompt(c.imagePrompt).concat(PB.checkPrompt(c.motionPrompt))
          // The generator adds the size itself wherever the item is shown,
          // so "no-size" would only flag clips that don't show the item.
          .filter(function (f) { return f.level === "warn" && f.id !== "no-size"; });
        h.push('<div class="clip">');
        h.push('<div class="clip-head"><span class="code">' + esc(c.code) + '</span><span>' + esc(c.beat) +
          "</span><span>" + c.seconds + " s</span></div>");
        h.push('<p class="ost">“' + esc(c.onScreenText) + "”</p>");
        if (c.attach) h.push('<p class="small"><strong>Attach:</strong> ' + esc(c.attach) + "</p>");
        h.push('<div class="prompt"><div class="prompt-label">' + esc(c.imageTool) + copyBtn(c.imagePrompt) + "</div><p>" + esc(c.imagePrompt) + "</p></div>");
        h.push('<div class="prompt"><div class="prompt-label">' + esc(c.videoTool) + copyBtn(c.motionPrompt) + "</div><p>" + esc(c.motionPrompt) + "</p></div>");
        h.push('<p class="small"><strong>Sound:</strong> ' + esc(c.sfx.join(", ")) + "</p>");
        if (flags.length) {
          h.push('<p class="small flag">Check: ' + esc(flags.map(function (f) { return f.message; }).join(" ")) + "</p>");
        }
        h.push("</div>");
      });
      h.push('<p class="cta"><span>CTA</span> ' + esc(v.cta) + "</p>");
      h.push("</article>");
    });
    out.innerHTML = h.join("");
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var input = readForm();
    if (!input.angleIds.length) {
      alert("Pick at least one story angle.");
      return;
    }
    try { localStorage.setItem(STORE, JSON.stringify(input)); } catch (err) { /* ignore */ }
    lastPack = PB.buildPack(input);
    render(lastPack);
    out.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  // -------------------------------------------------------------- actions
  function flash(btn, text) {
    var old = btn.textContent;
    btn.textContent = text;
    setTimeout(function () { btn.textContent = old; }, 1200);
  }

  function copy(text, btn) {
    var done = function () { flash(btn, "Copied"); };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done, function () { fallback(text); done(); });
    } else { fallback(text); done(); }
  }

  function fallback(text) {
    var t = document.createElement("textarea");
    t.value = text;
    document.body.appendChild(t);
    t.select();
    try { document.execCommand("copy"); } catch (e) { /* ignore */ }
    document.body.removeChild(t);
  }

  function slug(s) {
    return String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "prompt-pack";
  }

  out.addEventListener("click", function (e) {
    var t = e.target;
    if (t.matches(".copy")) copy(t.getAttribute("data-copy"), t);
    if (!lastPack) return;
    if (t.id === "copy-all") copy(PB.toMarkdown(lastPack), t);
    if (t.id === "print") window.print();
    if (t.id === "dl-md") {
      var blob = new Blob([PB.toMarkdown(lastPack)], { type: "text/markdown" });
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = slug(lastPack.product) + "-prompt-pack.md";
      document.body.appendChild(a);
      a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 0);
    }
  });

  // ----------------------------------------------------------------- tabs
  document.querySelectorAll(".tab").forEach(function (tab) {
    tab.addEventListener("click", function () {
      document.querySelectorAll(".tab").forEach(function (t) {
        var on = t === tab;
        t.classList.toggle("is-on", on);
        t.setAttribute("aria-selected", on ? "true" : "false");
        document.getElementById("tab-" + t.getAttribute("data-tab")).hidden = !on;
      });
    });
  });

  // -------------------------------------------------------------- checker
  var checkIn = document.getElementById("check-input");
  var checkOut = document.getElementById("check-out");
  function runCheck() {
    var res = PB.checkPrompt(checkIn.value);
    if (!checkIn.value.trim()) { checkOut.innerHTML = ""; return; }
    if (!res.length) {
      checkOut.innerHTML = '<p class="ok">No problems found.</p>';
      return;
    }
    checkOut.innerHTML = "<ul>" + res.map(function (r) {
      return '<li class="' + r.level + '"><span class="lvl">' + (r.level === "warn" ? "Fix" : "Tip") + "</span>" + esc(r.message) + "</li>";
    }).join("") + "</ul>";
  }
  checkIn.addEventListener("input", runCheck);
})();
