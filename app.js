// Difflin :: browser glue for the offline LCS line-diff engine (diff.js)
// No network calls. Everything stays in the browser tab.
(function () {
  "use strict";

  function $(id) {
    return document.getElementById(id);
  }

  var engine = (typeof window !== "undefined" && window.DevKitDiff) || null;
  var result = $("result");
  if (!engine || typeof engine.diffLines !== "function") {
    if (result) result.textContent = "diff.js failed to load.";
    return;
  }

  var textA = $("textA");
  var textB = $("textB");
  var statsEl = $("stats");
  var copyBtn = $("copyBtn");
  var wordBtn = $("wordMode");
  var jsonBtn = $("jsonMode");
  var swapBtn = $("swapBtn");
  var sampleBtn = $("sampleBtn");
  var clearBtn = $("clearBtn");

  var MODE_WORD = "word";
  var MODE_JSON = "json";
  var mode = MODE_WORD;
  var lastText = "";

  var SAMPLE_A = "{\n  \"name\": \"difflin\",\n  \"version\": \"1.0.0\",\n  \"tags\": [\"diff\", \"json\"],\n  \"private\": true\n}";
  var SAMPLE_B = "{\n  \"name\": \"difflin\",\n  \"version\": \"1.1.0\",\n  \"tags\": [\"diff\", \"json\", \"offline\"],\n  \"private\": true\n}";

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function prettyJson(raw) {
    var t = String(raw).trim();
    if (!t) return "";
    try {
      return JSON.stringify(JSON.parse(t), null, 2);
    } catch (e) {
      return raw;
    }
  }

  function setMode(next) {
    mode = next === MODE_JSON ? MODE_JSON : MODE_WORD;
    if (wordBtn) wordBtn.classList.toggle("active", mode === MODE_WORD);
    if (jsonBtn) jsonBtn.classList.toggle("active", mode === MODE_JSON);
    render();
  }

  function render() {
    if (!result) return;
    if (typeof document === "undefined") return;

    var a = textA ? textA.value : "";
    var b = textB ? textB.value : "";

    if (mode === MODE_JSON) {
      a = prettyJson(a);
      b = prettyJson(b);
    }

    var out = "";
    var added = 0;
    var removed = 0;
    var same = 0;

    try {
      var rows = engine.diffLines(a, b);
      for (var i = 0; i < rows.length; i++) {
        var r = rows[i];
        var t = r.type || r.op || "same";
        var text = r.text != null ? r.text : r.value != null ? r.value : "";
        if (t === "add" || t === "added" || t === "+") {
          added++;
          out += '<div class="ln add">+ ' + esc(text) + "</div>";
        } else if (t === "del" || t === "delisted" || t === "remove" || t === "removed" || t === "-") {
          removed++;
          out += '<div class="ln del">- ' + esc(text) + "</div>";
        } else {
          same++;
          out += '<div class="ln same">  ' + esc(text) + "</div>";
        }
      }
    } catch (err) {
      result.textContent = "Diff error: " + (err && err.message ? err.message : String(err));
      if (statsEl) statsEl.textContent = "";
      return;
    }

    lastText = out;
    result.innerHTML = out || '<div class="ln same">No differences.</div>';
    if (statsEl) {
      statsEl.textContent = added + " added · " + removed + " removed · " + same + " unchanged";
    }
  }

  function bind(el, fn) {
    if (el) el.addEventListener("click", fn);
  }

  bind(wordBtn, function () { setMode(MODE_WORD); });
  bind(jsonBtn, function () { setMode(MODE_JSON); });

  bind(swapBtn, function () {
    if (!textA || !textB) return;
    var tmp = textA.value;
    textA.value = textB.value;
    textB.value = tmp;
    render();
  });

  bind(sampleBtn, function () {
    if (textA) textA.value = SAMPLE_A;
    if (textB) textB.value = SAMPLE_B;
    setMode(MODE_JSON);
  });

  bind(clearBtn, function () {
    if (textA) textA.value = "";
    if (textB) textB.value = "";
    render();
  });

  bind(copyBtn, function () {
    if (!copyBtn) return;
    var label = copyBtn.textContent;
    function done(ok) {
      copyBtn.textContent = ok ? "Copied!" : "Copy failed";
      setTimeout(function () { copyBtn.textContent = label; }, 1400);
    }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(result ? result.innerText : "").then(function () { done(true); }, function () { done(false); });
      } else {
        done(false);
      }
    } catch (e) {
      done(false);
    }
  });

  if (textA) textA.addEventListener("input", render);
  if (textB) textB.addEventListener("input", render);

  setMode(MODE_WORD);
})();