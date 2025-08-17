// universal-dom-scraper/background.js
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "uds-scrape",
    title: "Scraper cette page (UDS)",
    contexts: ["page"]
  });
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId === "uds-scrape" && tab?.id) {
    chrome.action.openPopup(); // Ouvre le popup pour garder UX cohérent
  }
});
