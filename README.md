# Auto Next — Shorts & Reels

A small extension for Brave, Chrome and other Chromium browsers that moves on to the next YouTube Short or Instagram Reel as soon as the current one ends.

## Install

1. Download this repository (**Code → Download ZIP**, then unzip it) or clone it.
2. Open `brave://extensions` (or `chrome://extensions`).
3. Turn on **Developer mode** (top right).
4. Click **Load unpacked** and select the folder that contains `manifest.json`.
5. Optional: pin the icon (puzzle piece → pin) to keep the settings within reach.

Reload any YouTube or Instagram tab that was already open.

## Settings

Click the extension icon to turn it off entirely, or only for YouTube or Instagram.

## How it works

Shorts and Reels loop, so they normally never fire an "ended" event. The content script watches the visible video instead: when it reaches the end, or jumps back to the start right after the end, the script moves to the next one. It clicks the "Next video" button on YouTube and scrolls the feed on Instagram.

It runs on `youtube.com/shorts/…`, `instagram.com/reels/…` and `instagram.com/reel/…`.

## Privacy

The only permission is `storage`, used to save the settings. The extension collects no data and makes no network requests.
