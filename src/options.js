const saved = document.getElementById("saved");
chrome.storage.sync.get({ mode: "archive" }).then(({ mode }) => {
  document.querySelector(`input[value="${mode}"]`).checked = true;
});
document.querySelectorAll('input[name="mode"]').forEach((r) =>
  r.addEventListener("change", async () => {
    await chrome.storage.sync.set({ mode: r.value });
    saved.textContent = "Saved ✓";
    setTimeout(() => (saved.textContent = ""), 1500);
  })
);
