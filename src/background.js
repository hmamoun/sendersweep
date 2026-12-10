// SenderSweep service worker: relays icon clicks to the Gmail page and keeps
// the tooltip informative. The icon is always clickable; the page script
// decides whether an email is open/selected and guides the user if not.

const DEFAULT_TITLE = "Sweep this sender";
const IDLE_TITLE = "SenderSweep — open or select a Gmail email, then click";

chrome.runtime.onInstalled.addListener(async ({ reason }) => {
  await chrome.action.setTitle({ title: IDLE_TITLE });
  if (reason === "install") {
    const { mode } = await chrome.storage.sync.get("mode");
    if (!mode) await chrome.storage.sync.set({ mode: "archive" }); // safest default
    chrome.runtime.openOptionsPage();
  }
});

chrome.runtime.onMessage.addListener((msg, sender) => {
  if (msg?.type !== "gmail-state" || !sender.tab?.id) return;
  chrome.action.setTitle({
    tabId: sender.tab.id,
    title: msg.ready ? `${DEFAULT_TITLE} (${msg.sender})` : IDLE_TITLE,
  });
});

async function flashBadge(tabId, text) {
  await chrome.action.setBadgeBackgroundColor({ tabId, color: "#b3261e" });
  await chrome.action.setBadgeText({ tabId, text });
  setTimeout(() => chrome.action.setBadgeText({ tabId, text: "" }), 2000);
}

chrome.action.onClicked.addListener(async (tab) => {
  if (!tab.id) return;
  const onGmail = /^https:\/\/mail\.google\.com\//.test(tab.url || "");
  if (!onGmail) return flashBadge(tab.id, "Gmail");

  try {
    await chrome.tabs.sendMessage(tab.id, { type: "sweep" });
  } catch {
    // Tab was open before install/reload: inject the page script, then retry.
    await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ["src/content.js"] });
    await chrome.tabs.sendMessage(tab.id, { type: "sweep" }).catch(() => flashBadge(tab.id, "!"));
  }
});
