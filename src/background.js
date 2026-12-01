// SenderSweep service worker: keeps the toolbar icon active only when a Gmail
// email is opened or selected, and relays icon clicks to the page.

const DEFAULT_TITLE = "Sweep this sender";
const IDLE_TITLE = "SenderSweep — open or select a Gmail email to start";

chrome.runtime.onInstalled.addListener(async ({ reason }) => {
  await chrome.action.disable();
  await chrome.action.setTitle({ title: IDLE_TITLE });
  if (reason === "install") {
    const { mode } = await chrome.storage.sync.get("mode");
    if (!mode) await chrome.storage.sync.set({ mode: "archive" }); // safest default
    chrome.runtime.openOptionsPage();
  }
});

chrome.runtime.onStartup.addListener(() => chrome.action.disable());

chrome.runtime.onMessage.addListener((msg, sender) => {
  if (msg?.type !== "gmail-state" || !sender.tab?.id) return;
  const tabId = sender.tab.id;
  if (msg.ready) {
    chrome.action.enable(tabId);
    chrome.action.setTitle({ tabId, title: `${DEFAULT_TITLE} (${msg.sender})` });
  } else {
    chrome.action.disable(tabId);
    chrome.action.setTitle({ tabId, title: IDLE_TITLE });
  }
});

chrome.action.onClicked.addListener((tab) => {
  if (!tab.id) return;
  chrome.tabs.sendMessage(tab.id, { type: "sweep" }).catch(() => {});
});
