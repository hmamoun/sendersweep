// SenderSweep content script — runs only on mail.google.com.
(() => {
  "use strict";
  if (window.__senderSweep) return;
  window.__senderSweep = true;

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  let busy = false;

  async function waitFor(fn, timeout = 10000, step = 150) {
    const end = Date.now() + timeout;
    while (Date.now() < end) {
      const v = fn();
      if (v) return v;
      await sleep(step);
    }
    return null;
  }

  // Gmail ignores bare .click() on many toolbar controls; emulate a real press.
  function press(el) {
    for (const type of ["mousedown", "mouseup", "click"]) {
      el.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, view: window }));
    }
  }

  const visible = (el) => !!el && el.offsetParent !== null;

  // ---- Sender detection ----------------------------------------------------

  function ownEmail() {
    const label = document.querySelector('a[aria-label*="Google Account"]')?.getAttribute("aria-label") || "";
    const m = label.match(/\(([^)\s]+@[^)\s]+)\)/);
    return m ? m[1].toLowerCase() : null;
  }

  function openedEmailSender() {
    if (!document.querySelector("h2.hP")) return null;
    const me = ownEmail();
    const emails = [...document.querySelectorAll("span.gD[email], h3.iw span[email]")]
      .map((e) => e.getAttribute("email").toLowerCase());
    return emails.find((e) => e !== me) || null;
  }

  function selectedRowSender() {
    const row = [...document.querySelectorAll("tr.zA")].find(
      (r) => r.classList.contains("x7") || r.querySelector('[role="checkbox"][aria-checked="true"]')
    );
    return row?.querySelector("span[email]")?.getAttribute("email")?.toLowerCase() || null;
  }

  const currentSender = () => openedEmailSender() || selectedRowSender();

  // ---- State reporting (drives the toolbar icon) -----------------------------

  let lastReported;
  function report() {
    const sender = currentSender();
    const key = sender || "";
    if (key === lastReported) return;
    lastReported = key;
    chrome.runtime.sendMessage({ type: "gmail-state", ready: !!sender, sender }).catch(() => {});
  }
  let timer;
  const schedule = () => { clearTimeout(timer); timer = setTimeout(report, 250); };
  new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "aria-checked"] });
  window.addEventListener("hashchange", schedule);
  schedule();

  // ---- Toast -----------------------------------------------------------------

  function toast(text, kind = "info") {
    let el = document.getElementById("sendersweep-toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "sendersweep-toast";
      el.setAttribute("role", "status");
      el.style.cssText = "position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:2147483647;padding:12px 20px;border-radius:10px;font:500 14px/1.3 system-ui,sans-serif;color:#fff;box-shadow:0 6px 24px rgba(0,0,0,.25);transition:opacity .25s";
      document.body.appendChild(el);
    }
    el.style.background = kind === "error" ? "#b3261e" : kind === "ok" ? "#1b7f4b" : "#4f46e5";
    el.style.opacity = "1";
    el.textContent = text;
    clearTimeout(el._t);
    if (kind !== "info") el._t = setTimeout(() => (el.style.opacity = "0"), 4000);
  }

  // ---- Gmail controls --------------------------------------------------------

  const toolbarButton = (act, labelRe) =>
    [...document.querySelectorAll(`div[act="${act}"]`)].find(visible) ||
    [...document.querySelectorAll('div[role="button"][aria-label], div[role="button"][data-tooltip]')]
      .find((b) => visible(b) && labelRe.test(b.getAttribute("aria-label") || b.getAttribute("data-tooltip") || ""));

  const selectAllBox = () =>
    [...document.querySelectorAll('div[gh="mtb"] [role="checkbox"], div[gh="tm"] [role="checkbox"]')].find(visible);

  const hasResults = () => document.querySelectorAll("tr.zA").length > 0;
  const noResults = () => /no messages matched|did not match any/i.test(document.querySelector("div.TC, td.TC, div[role='main']")?.textContent || "") && !hasResults();

  // ---- Main flow -------------------------------------------------------------

  async function sweep() {
    if (busy) return;
    const sender = currentSender();
    if (!sender) return toast("Open or select an email in Gmail first, then click SenderSweep.", "error");

    busy = true;
    try {
      const { mode = "archive" } = await chrome.storage.sync.get("mode");
      const verb = mode === "delete" ? "Deleting" : "Archiving";
      toast(`${verb} everything from ${sender}…`);

      const q = encodeURIComponent(`from:${sender}`);
      location.hash = `#search/${q}`;

      const ready = await waitFor(() => (location.hash.includes(q) || location.hash.includes(encodeURIComponent(q))) && (hasResults() || noResults()), 12000);
      if (!ready || !hasResults()) throw new Error("No matching emails found.");
      await sleep(600); // let Gmail finish rendering the toolbar

      const box = await waitFor(selectAllBox, 5000);
      if (!box) throw new Error("Couldn't find Gmail's select-all control.");
      if (box.getAttribute("aria-checked") !== "true") press(box);

      // Extend selection beyond the visible page ("Select all N conversations…").
      const extend = await waitFor(
        () => [...document.querySelectorAll('span[role="link"], span.bqY, td.ag span')].find((s) => visible(s) && /select all\s+[\d,]+\s+conversations/i.test(s.textContent)),
        1500
      );
      if (extend) { press(extend); await sleep(400); }

      const action = mode === "delete" ? toolbarButton("10", /^delete$/i) : toolbarButton("7", /^archive$/i);
      if (!action) throw new Error(`Couldn't find Gmail's ${mode} button.`);
      press(action);

      // Gmail asks for confirmation on bulk operations.
      const ok = await waitFor(
        () => [...document.querySelectorAll('div[role="alertdialog"] button, div[role="dialog"] button')].find((b) => visible(b) && /^(ok|confirm)$/i.test(b.textContent.trim())),
        1500
      );
      if (ok) press(ok);

      await sleep(800);
      toast(`Done — ${mode === "delete" ? "moved to Trash" : "archived"}: ${sender}`, "ok");
      location.hash = "#inbox";
    } catch (e) {
      toast(e.message || "Something went wrong.", "error");
    } finally {
      busy = false;
      lastReported = undefined;
      schedule();
    }
  }

  chrome.runtime.onMessage.addListener((msg) => { if (msg?.type === "sweep") sweep(); });
})();
