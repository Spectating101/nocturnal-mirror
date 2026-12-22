"use strict";
(() => {
  const D = window.TFDA_HISTORY;
  const PAGE = 50;
  const $ = (id) => document.getElementById(id);
  const F = Object.fromEntries(D.fields.map((name, i) => [name, i]));
  const collator = new Intl.Collator("en");

  const TEXT = {
    en: {
      nav_records: "Records", nav_removed: "What was removed", nav_method: "Method and limits",
      title: "Goods that failed Taiwan's border inspection",
      f_search: "Product, substance or country", f_origin: "Country", f_problem: "Problem", f_group: "Type of goods",
      f_status: "On TFDA's list", all_f: "All", st_listed: "Still listed", st_gone: "No longer listed",
      k_listed: "still on TFDA's list", k_gone: "no longer listed", k_gap: "no copy found",
      clear: "Clear filters", csv: "Download these rows (CSV)",
      h_date: "Date", h_product: "Product", h_origin: "Country", h_found: "What was found", h_status: "On TFDA's list",
      empty: "No notices match these filters.", removed_h: "What was removed", method_h: "Method and limits",
      listed: "Still listed", gone: (d) => `Not listed, last seen ${d}`, tries: "Try", years: "Notices by year", year_btn: (y, n) => `${y}: ${n} notices`,
      gap_btn: (y) => `${y}: no copy found`, count: (n, t) => (n === t ? `${n} notices` : `${n} of ${t} notices`),
      more: (n) => `Show ${n} more`,
      d_finding: "TFDA's finding", d_outcome: "Outcome", d_weight: "Weight", d_group: "Type of goods", d_source: "Source",
      d_changes: "Edited by TFDA", d_problem: "Problem",
      src_notice: "TFDA's own notice", src_copy: (d) => `Copy of TFDA's data file saved ${d}`, src_live: "TFDA's open-data file",
      withheld: "Not shown: the text names a company.", chg: (f, a, b) => `${f} changed between ${a} and ${b}`,
      fields: { origin: "Country", reason: "Reason", tariff_code: "Tariff code", test_method: "Test method", finding: "Finding", legal_basis: "Legal basis", outcome: "Outcome" },
    },
    zh: {
      nav_records: "紀錄", nav_removed: "已移除的紀錄", nav_method: "方法與限制",
      title: "臺灣邊境查驗不合格商品",
      f_search: "產品、物質或產地", f_origin: "產地", f_problem: "不合格原因", f_group: "商品類別",
      f_status: "是否仍在食藥署清單", all_f: "全部", st_listed: "仍在清單", st_gone: "已不在清單",
      k_listed: "仍在食藥署清單", k_gone: "已不在清單", k_gap: "查無存檔",
      clear: "清除篩選", csv: "下載這些資料（CSV）",
      h_date: "發布日期", h_product: "產品", h_origin: "產地", h_found: "檢出內容", h_status: "是否仍在清單",
      empty: "沒有符合條件的紀錄。", removed_h: "已移除的紀錄", method_h: "方法與限制",
      listed: "仍在清單", gone: (d) => `已不在清單，最後見於 ${d}`, tries: "例如", years: "各年筆數", year_btn: (y, n) => `${y} 年：${n} 筆`,
      gap_btn: (y) => `${y} 年：查無存檔`, count: (n, t) => (n === t ? `共 ${n} 筆` : `${t} 筆中的 ${n} 筆`),
      more: (n) => `再顯示 ${n} 筆`,
      d_finding: "食藥署公布之檢出說明", d_outcome: "處置", d_weight: "重量", d_group: "商品類別", d_source: "來源",
      d_changes: "食藥署曾修改", d_problem: "不合格原因",
      src_notice: "食藥署原始公告", src_copy: (d) => `${d} 存檔的食藥署資料檔`, src_live: "食藥署開放資料檔",
      withheld: "未顯示：原文含公司名稱。", chg: (f, a, b) => `${f}於 ${a} 至 ${b} 間修改`,
      fields: { origin: "產地", reason: "原因", tariff_code: "貨品分類號列", test_method: "檢驗方法", finding: "檢出說明", legal_basis: "法規依據", outcome: "處置" },
    },
  };

  const state = { lang: "en", q: "", origin: "", problem: "", group: "", status: "", year: "", shown: PAGE };
  const KEYS = ["q", "origin", "problem", "group", "status", "year"];
  const t = () => TEXT[state.lang];
  const num = (n) => Number(n).toLocaleString("en-US");
  const el = (tag, attrs = {}, ...kids) => {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === "class") node.className = v;
      else if (k.startsWith("on")) node.addEventListener(k.slice(2), v);
      else if (v !== false && v != null) node.setAttribute(k, v === true ? "" : v);
    }
    node.append(...kids.filter((x) => x !== "" && x != null));
    return node;
  };
  const TRIES = { en: ["durian", "Sudan", "ethylene oxide", "cadmium"], zh: ["榴槤", "蘇丹色素", "環氧乙烷", "鎘"] };
  const MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
  const NB = "\u00a0";
  function day(iso) {
    const [y, m, d] = iso.split("-").map(Number);
    return state.lang === "zh" ? `${y}年${m}月${d}日` : `${d}${NB}${MONTHS[m - 1]}${NB}${y}`;
  }
  const link = (url, text) => el("a", { href: url, rel: "noopener", target: "_blank" }, text);
  const pick = (pair) => pair[state.lang === "zh" ? 1 : 0];
  const label = (kind, code) => pick(D[kind][code]);
  const originName = (r) => (state.lang === "zh" ? r[F.origin_zh] : D.origins[r[F.origin]]);
  const foundText = (r) => r[F.substances].map(([n, a]) => (a ? `${D.substances[n]} ${a}` : D.substances[n])).join(", ");
  const fold = (s) => s.normalize("NFKC").toLowerCase();

  const hay = D.records.map((r) => fold([
    r[F.product_en], r[F.product_zh], D.origins[r[F.origin]], r[F.origin_zh], r[F.finding_zh],
    ...r[F.substances].map(([n]) => D.substances[n]),
    ...r[F.problems].flatMap((p) => D.problems[p]), r[F.date], r[F.id],
  ].join(" ")));

  function matches(ignoreYear) {
    const words = fold(state.q).split(/\s+/).filter(Boolean);
    const out = [];
    D.records.forEach((r, i) => {
      if (state.origin && D.origins[r[F.origin]] !== state.origin) return;
      if (state.problem && !r[F.problems].includes(state.problem)) return;
      if (state.group && r[F.group] !== state.group) return;
      if (state.status && (state.status === "listed") !== Boolean(r[F.listed])) return;
      if (!ignoreYear && state.year && !r[F.date].startsWith(state.year)) return;
      if (!words.every((w) => hay[i].includes(w))) return;
      out.push(r);
    });
    return out;
  }

  function fillSelect(id, options) {
    const node = $(id);
    node.replaceChildren(el("option", { value: "" }, t().all_f), ...options.map(([v, text]) => el("option", { value: v }, text)));
    node.value = state[id];
    if (node.value !== state[id]) { state[id] = ""; node.value = ""; }
  }

  function drawFilters() {
    const names = D.origins.map((en, i) => [en, state.lang === "zh" ? D.origins_zh[i] : en]);
    names.sort((a, b) => collator.compare(a[0], b[0]));
    fillSelect("origin", names);
    fillSelect("problem", Object.keys(D.problems).map((k) => [k, label("problems", k)]));
    fillSelect("group", Object.keys(D.groups).map((k) => [k, label("groups", k)]));
    fillSelect("status", [["listed", t().st_listed], ["gone", t().st_gone]]);
    $("q").value = state.q;
    $("tries").replaceChildren(`${t().tries}: `, ...TRIES[state.lang].map((w) => el("button", { type: "button", class: "plain", onclick: () => { state.q = w; $("q").value = w; update(); } }, w)));
  }

  function drawYears() {
    const tally = {};
    for (const r of matches(true)) {
      const y = (tally[r[F.date].slice(0, 4)] ??= [0, 0]);
      y[r[F.listed] ? 0 : 1] += 1;
    }
    const top = Math.max(1, ...Object.values(tally).map(([a, b]) => a + b));
    $("years-title").textContent = t().years;
    $("years").replaceChildren(...D.years.map(([year, covered], i) => {
      const [on, off] = tally[year] || [0, 0];
      const n = on + off;
      if (!covered) {
        // A phone shows each run of missing years as one row, so the first year carries the whole range.
        const first = i === 0 || D.years[i - 1][1];
        let end = i;
        while (end + 1 < D.years.length && !D.years[end + 1][1]) end += 1;
        const range = end > i ? `${year}\u2013${D.years[end][0]}` : year;
        return el("div", { class: first ? "year gap" : "year gap rest", role: "img", "aria-label": t().gap_btn(first ? range : year), title: t().gap_btn(first ? range : year) },
          el("span", { class: "n" }), el("span", { class: "track" }),
          el("span", { class: "y" }, year, first && end > i ? el("span", { class: "to" }, `\u2013${D.years[end][0]}`) : ""));
      }
      const bar = (count, cls) => {
        const node = el("i", { class: cls });
        const pct = `${(100 * count) / top}%`;
        node.style.height = pct;
        node.style.setProperty("--w", pct);
        return node;
      };
      return el("button", {
        type: "button", class: "year", "aria-pressed": String(state.year === year), "aria-label": t().year_btn(year, num(n)),
        onclick: () => { state.year = state.year === year ? "" : year; update(); },
      }, el("span", { class: "n" }, n ? num(n) : "0"),
      el("span", { class: "track" }, on ? bar(on, "b-listed") : "", off ? bar(off, "b-gone") : ""),
      el("span", { class: "y" }, year));
    }));
  }

  function detail(r) {
    const dl = el("dl");
    const add = (term, ...value) => dl.append(el("dt", {}, term), el("dd", {}, ...value));
    add(t().d_problem, r[F.problems].map((p) => label("problems", p)).join(", "));
    add(t().d_finding, r[F.finding_zh] ? el("span", { lang: "zh-Hant" }, r[F.finding_zh]) : t().withheld);
    add(t().d_outcome, label("outcomes", r[F.outcome]));
    add(t().d_group, label("groups", r[F.group]));
    if (Number(r[F.weight_kg]) > 0) add(t().d_weight, `${num(r[F.weight_kg])} kg`);
    const copy = D.copies[r[F.last_seen]];
    add(t().d_source, r[F.url] && r[F.listed] ? link(r[F.url], t().src_notice)
      : link(copy, r[F.listed] ? t().src_live : t().src_copy(r[F.last_seen])));
    if (r[F.changes].length) {
      add(t().d_changes, ...r[F.changes].map((c) => el("div", {}, t().chg(t().fields[c.field], c.between[0], c.between[1]),
        c.before == null ? "" : el("span", { class: "sub", lang: "zh-Hant" }, `${c.before} → ${c.after}`))));
    }
    return el("tr", { class: "detail", id: `d-${r[F.id]}` }, el("td", { colspan: "5" }, dl));
  }

  function rowFor(r) {
    const main = state.lang === "zh" ? r[F.product_zh] || r[F.product_en] : r[F.product_en] || r[F.product_zh];
    const other = state.lang === "zh" ? r[F.product_en] : r[F.product_zh];
    const btn = el("button", { type: "button", class: "open-btn", "aria-expanded": "false" }, main || label("groups", r[F.group]));
    const tr = el("tr", { class: "row" },
      el("td", { class: "c-date" }, r[F.date]),
      el("td", { class: "c-product" }, btn, other && other !== main ? el("span", { class: "sub", lang: state.lang === "zh" ? "en" : "zh-Hant" }, other) : ""),
      el("td", { class: "c-origin" }, originName(r)),
      el("td", { class: "c-found" }, (state.lang === "zh" && r[F.finding_zh]) || foundText(r) || r[F.problems].map((p) => label("problems", p)).join(", ")),
      el("td", { class: "c-status" }, r[F.listed] ? t().listed : el("span", { class: "gone-text" }, t().gone(r[F.last_seen]))));
    tr.addEventListener("click", (e) => {
      if (e.target !== btn && String(window.getSelection())) return; // selecting text is not a click
      const open = tr.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(open));
      if (open) { tr.after(detail(r)); btn.setAttribute("aria-controls", `d-${r[F.id]}`); }
      else { tr.nextElementSibling.remove(); btn.removeAttribute("aria-controls"); }
    });
    return tr;
  }

  let current = [];
  function drawRows() {
    $("rows").replaceChildren(...current.slice(0, state.shown).map(rowFor));
    const left = current.length - state.shown;
    $("more").hidden = left <= 0;
    $("more").textContent = t().more(num(Math.min(PAGE, left)));
  }

  function update(keepRows) {
    if (!keepRows) state.shown = PAGE;
    current = matches(false);
    current.sort((a, b) => (a[F.date] < b[F.date] ? 1 : a[F.date] > b[F.date] ? -1 : 0));
    $("count").textContent = t().count(num(current.length), num(D.records.length));
    $("table").hidden = !current.length;
    $("empty").hidden = Boolean(current.length);
    $("csv").disabled = !current.length;
    $("clear").hidden = !KEYS.some((k) => state[k]);
    drawYears();
    drawRows();
    const p = new URLSearchParams();
    for (const k of KEYS) if (state[k]) p.set(k, state[k]);
    if (state.lang === "zh") p.set("lang", "zh");
    const query = p.toString();
    try { history.replaceState(null, "", `${location.pathname}${query ? `?${query}` : ""}${location.hash}`); } catch { /* opened from disk */ }
  }

  function clearAll() {
    for (const k of KEYS) state[k] = "";
    drawFilters();
    update();
    $("q").focus();
  }

  function saveCsv() {
    const cell = (v) => {
      let s = String(v ?? "");
      if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
      return /[",\n\r]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s;
    };
    const head = ["id", "date", "country", "country_zh", "product", "product_zh", "problem", "substances", "finding_zh", "outcome", "weight_kg", "on_tfda_list", "last_seen", "tfda_notice"];
    const lines = current.map((r) => [
      r[F.id], r[F.date], D.origins[r[F.origin]], r[F.origin_zh], r[F.product_en], r[F.product_zh],
      r[F.problems].map((p) => D.problems[p][0]).join("; "), foundText(r).replaceAll(", ", "; "), r[F.finding_zh],
      D.outcomes[r[F.outcome]][0], r[F.weight_kg], r[F.listed] ? "yes" : "no", r[F.last_seen], r[F.url],
    ].map(cell).join(","));
    const url = URL.createObjectURL(new Blob(["\ufeff", [head.join(","), ...lines].join("\r\n")], { type: "text/csv" }));
    const a = el("a", { href: url, download: "taiwan-border-rejections.csv" });
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }

  function countsTable() {
    const zh = state.lang === "zh";
    const head = zh ? ["新年", "之前最後總筆數", "之後最早總筆數"] : ["New Year", "Last total before", "First total after"];
    const cellFor = (c) => el("td", {}, link(c.url, num(c.count)), ` (${day(c.date)})`);
    return el("table", {}, el("thead", {}, el("tr", {}, ...head.map((h) => el("th", { scope: "col" }, h)))),
      el("tbody", {}, ...D.new_years.map((y) => el("tr", {}, el("td", {}, String(y.year)), cellFor(y.before), cellFor(y.after)))));
  }

  function drawProse() {
    const zh = state.lang === "zh";
    const T = D.totals;
    const p = (...k) => el("p", {}, ...k);
    const spans = D.coverage.map((c) => (zh ? `${day(c.from)}至${day(c.to)}` : `${day(c.from)} to ${day(c.to)}`)).join(zh ? "，以及" : ", and ");
    $("lede").textContent = zh
      ? `衛福部食藥署的 ${num(T.notices)} 筆邊境查驗不合格公告，中英對照。其中 ${num(T.not_listed)} 筆已不在食藥署目前的清單上。資料期間：${spans}。`
      : `${num(T.notices)} inspection notices from Taiwan's Food and Drug Administration (TFDA), in English and Chinese. ${num(T.not_listed)} of them are no longer on TFDA's own list. Covers ${spans}.`;
    const falls = D.new_years.filter((y) => y.after.count < y.before.count).length;
    const removed = [];
    removed.push(p(zh
      ? "食藥署的清單只保留近幾年的公告。本頁比對了現行檔案與網際網路檔案館保存的舊檔，逐筆標示是否仍在清單上。"
      : "TFDA's list keeps only recent years. This page compares the current file with older copies held by the Internet Archive and marks, notice by notice, what is still there."));
    if (D.new_years.length) {
      removed.push(p(zh
        ? `食藥署清單頁會顯示總筆數。在有存檔可比對的 ${D.new_years.length} 次新年中，有 ${falls} 次總數下降：`
        : `TFDA's list page prints its total. Across the ${D.new_years.length} New Years with archived pages on both sides, the total fell at ${falls}:`), countsTable());
    }
    removed.push(p(D.partial_removals
      ? (zh ? `另有 ${num(D.partial_removals)} 筆公告從仍在清單上的年份中消失。原因不明，也可能是更正。` : `${num(D.partial_removals)} notices also disappeared from years that are still listed. The reason is not known; a correction is one possibility.`)
      : (zh ? "整年移除看來是例行清理。在我們比對的檔案中，沒有任何公告是從仍在清單上的年份中被單獨撤下。我們沒有找到食藥署公布的保存期限規定。" : "Whole years go at once, which looks like routine housekeeping. In the copies compared here, no single notice was withdrawn from a year that is still listed. We found no published TFDA rule on how long notices stay up.")));
    removed.push(p(zh ? `食藥署修改過內容的公告有 ${num(T.changed)} 筆，展開該筆紀錄即可看到前後文字。` : `TFDA edited ${num(T.changed)} notices between copies. Open one to see the text before and after.`));
    $("removed-body").replaceChildren(...removed);

    const items = zh ? [
      "筆數多不代表風險高。筆數取決於進口量與抽驗率，而這兩項不在資料中。",
      `資料期間為 ${spans}。其間的空白是因為找不到完整存檔，不代表沒有不合格案件。`,
      "中文檢出說明為食藥署原文，僅修正少數無法顯示的字元，請以此為準。英文物質名稱與含量由程式自原文擷取，可能有遺漏；名稱主要取自食藥署的農藥與食品添加物資料。英文產品名稱為機器翻譯，可能有誤。",
      "本頁不列進口商、出口商或品牌名稱。中文品名含品牌時，只顯示英文通稱。食藥署的原始公告仍載有公司名稱。",
      "2007 至 2014 年的少數公告涉及已放行後再回收的商品。",
    ] : [
      "More notices does not mean more risk. The count depends on how much was imported and how much of it was inspected, and neither is in this data.",
      `The records cover ${spans}. The gap is there because no full copy was found, not because nothing failed.`,
      "The Chinese finding is TFDA's own text, with a few unreadable characters repaired, and it is the record to rely on. The English substances and amounts are picked out of it by a program and can miss one. Their names come mainly from TFDA's own pesticide and additive tables. English product names are machine translated and can be wrong.",
      "Importers, exporters and brands are left out of this page and its files. Where the Chinese title contains a brand, only a general English name is shown. TFDA's own notices do name the companies.",
      "A few notices from 2007 to 2014 concern goods that had already been released and were then recalled.",
    ];
    const files = el("p", {}, zh ? "下載：" : "Downloads: ", el("a", { href: "data/records.csv" }, zh ? "全部紀錄（CSV）" : "all records (CSV)"), zh ? "、" : ", ",
      el("a", { href: "data/history.json" }, zh ? "含來源與雜湊值的完整資料（JSON）" : "full data with sources and file hashes (JSON)"), zh ? "。" : ".");
    const more = D.links.length ? el("p", {}, zh ? "本站其他內容：" : "Also on this site: ",
      ...D.links.flatMap((l, i) => [i ? (zh ? "、" : ", ") : "", el("a", { href: l.url }, zh ? l.zh : l.en)]), zh ? "。" : ".") : "";
    $("method-body").replaceChildren(el("ul", {}, ...items.map((x) => el("li", {}, x))), files, more);
    $("foot").replaceChildren(zh ? "資料來源：衛生福利部食品藥物管理署，依" : "Source: Taiwan Food and Drug Administration, Ministry of Health and Welfare, under the ",
      link("https://data.gov.tw/license", zh ? "政府資料開放授權條款第1版" : "Open Government Data License, version 1.0"),
      zh ? `釋出。本站為獨立製作，與食藥署無隸屬關係，亦未經其背書。最新比對檔案：${day(D.newest_copy)}。` : `. This is an independent page, not affiliated with or endorsed by TFDA. Newest file compared: ${day(D.newest_copy)}.`,
      D.corrections_url ? " " : "", D.corrections_url ? link(D.corrections_url, zh ? "回報錯誤或要求更正" : "Report an error or ask for a correction") : "");
  }

  function applyLang() {
    document.documentElement.lang = state.lang === "zh" ? "zh-Hant" : "en";
    for (const node of document.querySelectorAll("[data-t]")) node.textContent = t()[node.dataset.t];
    $("lang").textContent = state.lang === "zh" ? "English" : "中文";
    $("lang").lang = state.lang === "zh" ? "en" : "zh-Hant";
    document.title = state.lang === "zh" ? "臺灣邊境查驗不合格商品查詢" : "Taiwan border food rejections, searchable";
    drawFilters();
    drawProse();
    update(true);
  }

  const params = new URLSearchParams(location.search);
  for (const k of KEYS) state[k] = params.get(k) || "";
  if (!D.years.some(([y, c]) => y === state.year && c)) state.year = "";
  if (params.get("lang") === "zh") state.lang = "zh";
  let timer;
  $("filters").addEventListener("submit", (e) => e.preventDefault());
  $("q").addEventListener("input", (e) => { state.q = e.target.value; clearTimeout(timer); timer = setTimeout(update, 120); });
  for (const id of ["origin", "problem", "group", "status"]) $(id).addEventListener("change", (e) => { state[id] = e.target.value; update(); });
  $("clear").addEventListener("click", clearAll);
  $("empty-clear").addEventListener("click", clearAll);
  $("csv").addEventListener("click", saveCsv);
  $("more").addEventListener("click", () => {
    const first = state.shown;
    state.shown += PAGE;
    $("rows").append(...current.slice(first, state.shown).map(rowFor));
    const left = current.length - state.shown;
    $("more").hidden = left <= 0;
    $("more").textContent = t().more(num(Math.min(PAGE, left)));
  });
  $("lang").addEventListener("click", () => { state.lang = state.lang === "zh" ? "en" : "zh"; applyLang(); });
  applyLang();
})();
