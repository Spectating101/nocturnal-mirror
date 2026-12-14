(function () {
  "use strict";

  // 1. Archive index live search & filter pills
  var searchInput = document.getElementById("dossier-search");
  var filterBtns = document.querySelectorAll("[data-filter]");
  var cards = document.querySelectorAll("[data-dossier-card]");
  var countEl = document.getElementById("visible-count");
  var activeFilter = "all";

  function applyFilter() {
    if (!cards.length) return;
    var q = (searchInput ? searchInput.value : "").trim().toLowerCase();
    var shown = 0;
    cards.forEach(function (card) {
      var hay = (card.getAttribute("data-search") || "").toLowerCase();
      var tags = (card.getAttribute("data-tags") || "").split(",");
      var matchQ = !q || hay.indexOf(q) !== -1;
      var matchF = activeFilter === "all" || tags.indexOf(activeFilter) !== -1;
      var ok = matchQ && matchF;
      card.classList.toggle("hidden", !ok);
      if (ok) shown += 1;
    });
    if (countEl) {
      countEl.textContent = shown + " of " + cards.length + " shown";
    }
  }

  if (searchInput) {
    searchInput.addEventListener("input", applyFilter);
  }
  filterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      activeFilter = btn.getAttribute("data-filter") || "all";
      filterBtns.forEach(function (b) { b.classList.toggle("active", b === btn); });
      applyFilter();
    });
  });

  // 2. Copy-to-clipboard helper for verification commands & digests
  document.querySelectorAll("[data-copy-target]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var sel = btn.getAttribute("data-copy-target");
      var el = sel ? document.getElementById(sel) : null;
      if (!el || !navigator.clipboard) return;
      var orig = btn.textContent;
      navigator.clipboard.writeText(el.textContent.trim()).then(function () {
        btn.textContent = "Copied";
        setTimeout(function () { btn.textContent = orig; }, 1600);
      });
    });
  });

  // 3. In-browser Web Crypto SHA-256 self-audit on verify.html
  var runBtn = document.getElementById("run-browser-verify");
  var statusBox = document.getElementById("browser-verify-status");

  async function sha256Hex(buffer) {
    var digest = await crypto.subtle.digest("SHA-256", buffer);
    return Array.from(new Uint8Array(digest))
      .map(function (b) { return b.toString(16).padStart(2, "0"); })
      .join("");
  }

  if (runBtn && statusBox) {
    runBtn.addEventListener("click", async function () {
      if (!window.crypto || !window.crypto.subtle) {
        statusBox.textContent = "Web Crypto API requires HTTPS or localhost. Use offline sha256sum -c SHA256SUMS below.";
        return;
      }
      runBtn.disabled = true;
      statusBox.textContent = "Fetching manifest.json and hashing all canonical files...";
      try {
        var mResp = await fetch("manifest.json", { cache: "no-store" });
        if (!mResp.ok) throw new Error("manifest.json HTTP " + mResp.status);
        var manifest = await mResp.json();
        var files = manifest.files || {};
        var names = Object.keys(files).sort();
        var okCount = 0;
        var badCount = 0;
        var rootLines = [];

        for (var i = 0; i < names.length; i += 1) {
          var rel = names[i];
          var expected = files[rel];
          var cell = document.querySelector('[data-verify-file="' + rel + '"]');
          try {
            var resp = await fetch(rel, { cache: "no-store" });
            if (!resp.ok) throw new Error("HTTP " + resp.status);
            var buf = await resp.arrayBuffer();
            var actual = await sha256Hex(buf);
            rootLines.push(rel + ":" + actual);
            if (actual === expected) {
              okCount += 1;
              if (cell) {
                cell.textContent = "OK";
                cell.className = "badge badge-ok";
              }
            } else {
              badCount += 1;
              if (cell) {
                cell.textContent = "MISMATCH";
                cell.className = "badge badge-danger";
              }
            }
          } catch (err) {
            badCount += 1;
            if (cell) {
              cell.textContent = "ERROR";
              cell.className = "badge badge-danger";
            }
          }
        }

        var enc = new TextEncoder();
        var computedRoot = await sha256Hex(enc.encode(rootLines.join("\n") + "\n"));
        var rootOk = computedRoot === manifest.bundle_root_sha256;
        if (badCount === 0 && rootOk) {
          statusBox.innerHTML =
            '<span class="badge badge-ok">VERIFIED</span> ' +
            okCount + "/" + names.length +
            " files matched SHA-256 and recomputed bundle_root_sha256 matched manifest.json.";
        } else {
          statusBox.innerHTML =
            '<span class="badge badge-danger">CHECK FAILED</span> ' +
            okCount + " OK, " + badCount + " failed; root match=" + String(rootOk) + ".";
        }
      } catch (e) {
        statusBox.textContent =
          "In-browser fetch blocked (if opened via file://, serve over HTTP/HTTPS or run sha256sum -c SHA256SUMS): " +
          String(e.message || e);
      } finally {
        runBtn.disabled = false;
      }
    });
  }
})();
