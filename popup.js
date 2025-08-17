const $ = s => document.querySelector(s);
const state = { mode: "auto", data: [], selectors: {} };

function toast(msg, type = "ok") {
  const t = $("#toast");
  t.textContent = msg;
  t.className = "";
  t.classList.add(type);
  setTimeout(() => t.classList.add("hidden"), 2000);
}

function formatJson(d, pretty = true) { return pretty ? JSON.stringify(d, null, 2) : JSON.stringify(d); }

function toCSV(rows) {
  if (!rows.length) return "";
  const headers = Array.from(rows.reduce((s, o) => { Object.keys(o).forEach(k => s.add(k)); return s; }, new Set()));
  const esc = v => `"${(v || "").toString().replace(/"/g, '""')}"`;
  return [headers.join(","), ...rows.map(r => headers.map(h => esc(r[h])).join(","))].join("\n");
}

function dedupe(arr) {
  const seen = new Set();
  return arr.filter(o => {
    const k = (o.href || o.link || o.url || "").trim();
    if (!k || seen.has(k)) return false;
    seen.add(k); return true;
  });
}

async function runInPage(args = {}) {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  return await chrome.tabs.sendMessage(tab.id, { type: "SCRAPE", ...args });
}
document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll('input[name="mode"]').forEach(r => {
    r.addEventListener("change", () => {
      state.mode = r.value;
      $("#selectorsBlock").classList.toggle("hidden", state.mode !== "selectors");
    });
  });

  $("#scrapeBtn").addEventListener("click", async () => {
    try {
      const selectors = {
        container: $("#selContainer").value,
        title: $("#selTitle").value,
        link: $("#selLink").value,
        image: $("#selImage").value,
        price: $("#selPrice").value,
        extra: $("#selExtra").value
      };
      let res = await runInPage({ mode: state.mode, selectors });
      let rows = $("#dedupe").checked ? dedupe(res.rows) : res.rows;
      state.data = rows;
      $("#metaCount").textContent = `${rows.length} éléments`;
      $("#result").textContent = formatJson(rows, $("#prettyJson").checked);
      toast(`Scraping ok (${rows.length})`);
    } catch (e) {
      toast(e.message, "err");
    }
  });

  $("#downloadJsonBtn").addEventListener("click", () => {
    const blob = new Blob([formatJson(state.data, $("#prettyJson").checked)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    Object.assign(document.createElement("a"), { href: url, download: "scrape.json" }).click();
    URL.revokeObjectURL(url);
  });

  $("#downloadCsvBtn").addEventListener("click", () => {
    const blob = new Blob([toCSV(state.data)], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    Object.assign(document.createElement("a"), { href: url, download: "scrape.csv" }).click();
    URL.revokeObjectURL(url);
  });

  $("#copyJsonBtn").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(formatJson(state.data, $("#prettyJson").checked));
      toast("Copié !");
    } catch { toast("Erreur copie", "err"); }
  });
});

console.log("Found", document.querySelectorAll("a, img, h1, h2, h3, [class*='price']").length);
