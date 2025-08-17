function clean(s) {
  return (s || "").replace(/\s+/g, " ").trim();
}

function scrape(mode, selectors = {}) {
  const scrapeAuto = () => {
    const items = [];
    document.querySelectorAll("a, img, h1, h2, h3, [class*='price']").forEach(el => {
      items.push({
        text: clean(el.textContent),
        href: el.href || "",
        src: el.src || ""
      });
    });
    return { rows: items, containerSelector: "auto" };
  };

  const scrapeWithSelectors = sel => {
    const c = (sel.container || "").trim();
    const nodes = c ? document.querySelectorAll(c) : [document];
    const rows = [];
    nodes.forEach(el => {
      rows.push({
        title: sel.title ? clean(el.querySelector(sel.title)?.textContent) : "",
        link: sel.link ? (el.querySelector(sel.link)?.href || "") : "",
        image: sel.image ? (el.querySelector(sel.image)?.src || "") : "",
        price: sel.price ? clean(el.querySelector(sel.price)?.textContent) : "",
        extra: sel.extra ? clean(el.querySelector(sel.extra)?.textContent) : ""
      });
    });
    return { rows, containerSelector: c || "document" };
  };

  const scrapeLinks = () => {
    const links = Array.from(document.querySelectorAll("a[href]"))
      .map(a => ({ text: clean(a.textContent), href: a.href }));
    return { rows: links, containerSelector: "a[href]" };
  };

  if (mode === "selectors") return scrapeWithSelectors(selectors);
  if (mode === "links") return scrapeLinks();
  return scrapeAuto();
}

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg?.type === "SCRAPE") {
    try {
      // Attendre un peu si nécessaire (pages dynamiques)
      setTimeout(() => {
        const res = scrape(msg.mode, msg.selectors);
        sendResponse({ ok: true, ...res });
      }, 500); // 0,5 s d’attente pour laisser le DOM charger
    } catch (e) {
      sendResponse({ ok: false, error: String(e) });
    }
    return true; // Keep the channel open pour async
  }
});
