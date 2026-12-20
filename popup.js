const DEFAULTS = { enabled: true, youtube: true, instagram: true };
const keys = Object.keys(DEFAULTS);

chrome.storage.sync.get(DEFAULTS, (s) => {
  for (const k of keys) {
    const el = document.getElementById(k);
    el.checked = s[k];
    el.addEventListener("change", () => {
      chrome.storage.sync.set({ [k]: el.checked });
      if (k === "enabled") document.body.classList.toggle("off", !el.checked);
    });
  }
  document.body.classList.toggle("off", !s.enabled);
});
