# Enjoyable Pinterest

*Get off my board.*

A Chrome extension that removes promoted pins, shopping ads, and suggested content from Pinterest. Fully customizable.

## Features

- Block promoted pins
- Block shopping pins
- Block suggested/related feed modules
- Block by keyword — type anything to hide pins containing that text
- Tracks how many pins have been blocked this session
- All settings toggleable from the popup

## Install (unpacked)

1. Clone this repo
2. Open Chrome and go to `chrome://extensions`
3. Enable **Developer mode** (top right toggle)
4. Click **Load unpacked** and select this folder
5. Visit Pinterest — the extension activates automatically

## How it works

A content script runs on `pinterest.com` and uses a `MutationObserver` to watch for dynamically loaded pins (Pinterest is a React SPA — content loads as you scroll). When new pins appear, they're scanned against Pinterest's `data-test-id` attributes and a `TreeWalker` text search. Matching pins are hidden immediately.

Settings are stored in `chrome.storage.sync` so they persist across sessions and devices.

## Notes

Pinterest occasionally updates their DOM structure and `data-test-id` attributes. If something stops working, open an issue with a screenshot of the pin's HTML and it'll get fixed.

## License

MIT
