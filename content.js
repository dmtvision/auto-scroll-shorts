// Auto Next — Shorts & Reels
// Detects the end of a YouTube Short / Instagram Reel and moves to the next one.
// These videos loop (no "ended" event), so we look for playback either reaching
// the very end, or jumping back to 0 right after the end (= the loop).

(() => {
  if (window.__autoNextShortsLoaded) return;
  window.__autoNextShortsLoaded = true;

  const DEFAULTS = { enabled: true, youtube: true, instagram: true };
  let settings = { ...DEFAULTS };

  const hasStorage = typeof chrome !== "undefined" && chrome.storage && chrome.storage.sync;
  if (hasStorage) {
    chrome.storage.sync.get(DEFAULTS, (s) => (settings = { ...DEFAULTS, ...s }));
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area !== "sync") return;
      for (const k in changes) settings[k] = changes[k].newValue;
    });
  }

  const host = location.hostname;
  const isYouTube = host.endsWith("youtube.com");
  const isInstagram = host.endsWith("instagram.com");

  function activeHere() {
    if (!settings.enabled) return false;
    const p = location.pathname;
    if (isYouTube) return settings.youtube && p.startsWith("/shorts/");
    if (isInstagram) return settings.instagram && (p.startsWith("/reels/") || p.startsWith("/reel/"));
    return false;
  }

  // ---- End detection -------------------------------------------------------

  const state = new WeakMap(); // video -> { last, armed, src }
  let lastAdvance = 0;
  const COOLDOWN_MS = 1500;

  function isMostlyVisible(el) {
    const r = el.getBoundingClientRect();
    if (r.width < 50 || r.height < 50) return false;
    const visH = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0);
    const visW = Math.min(r.right, innerWidth) - Math.max(r.left, 0);
    return visH > 0 && visW > 0 && (visH * visW) / (r.width * r.height) > 0.5;
  }

  function onTime(e) {
    const v = e.target;
    if (!(v instanceof HTMLVideoElement)) return;
    if (!activeHere()) return;

    const d = v.duration;
    const t = v.currentTime;
    if (!isFinite(d) || d < 1.5) return;

    let s = state.get(v);
    if (!s || s.src !== v.currentSrc) {
      s = { last: t, armed: false, src: v.currentSrc };
      state.set(v, s);
    }

    // Only arm once the video has been seen playing "in the middle",
    // so a video that was opened right at its end is not skipped.
    if (t > 0.3 && t < d - 1) s.armed = true;

    const reachedEnd = e.type === "ended" || t >= d - 0.15;
    const looped = s.last > d - 1.2 && t < 1 && t < s.last;
    s.last = t;

    if (!s.armed || !(reachedEnd || looped)) return;
    if (v.paused && e.type !== "ended") return;
    if (!isMostlyVisible(v)) return;
    if (Date.now() - lastAdvance < COOLDOWN_MS) return;

    s.armed = false;
    lastAdvance = Date.now();
    advance(v);
  }

  // Media events do not bubble, but a capturing listener on document still
  // receives them for every video on the page.
  document.addEventListener("timeupdate", onTime, true);
  document.addEventListener("ended", onTime, true);

  // ---- Moving to the next video -------------------------------------------

  function advance(video) {
    if (isYouTube && clickYouTubeNext()) return;
    scrollToNext(video);
  }

  function clickYouTubeNext() {
    const btn = document.querySelector(
      "#navigation-button-down button, #navigation-button-down [role='button']"
    );
    if (btn && !btn.disabled && btn.offsetParent !== null) {
      btn.click();
      return true;
    }
    return false;
  }

  function scrollableAncestor(el) {
    for (let n = el.parentElement; n && n !== document.body; n = n.parentElement) {
      const oy = getComputedStyle(n).overflowY;
      if ((oy === "auto" || oy === "scroll") && n.scrollHeight > n.clientHeight + 10) return n;
    }
    return null;
  }

  function scrollToNext(video) {
    // 1) The next video is already in the DOM: center it.
    const videos = [...document.querySelectorAll("video")];
    const i = videos.indexOf(video);
    const next = videos.slice(i + 1).find((v) => v.getBoundingClientRect().top > video.getBoundingClientRect().top + 10);
    const scroller = scrollableAncestor(video);

    if (next) {
      next.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    // 2) Otherwise scroll the container by one "page" (scroll-snap does the rest).
    if (scroller) {
      scroller.scrollBy({ top: scroller.clientHeight, behavior: "smooth" });
      return;
    }
    window.scrollBy({ top: innerHeight, behavior: "smooth" });
  }
})();
