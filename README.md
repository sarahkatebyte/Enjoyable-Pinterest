# Enjoyable Pinterest

> *Get off my board.*

Pinterest used to be a place for ideas. Now it's a place for ads about ideas. This extension fixes that.

---

## What it blocks

- **Promoted pins** — gone
- **Shopping pins** — gone
- **"More ideas" / related feed modules** — gone
- **Anything containing a keyword you choose** — also gone

## Install

1. [Download or clone this repo](https://github.com/sarahkatebyte/Enjoyable-Pinterest)
2. Open Chrome and go to `chrome://extensions`
3. Enable **Developer mode** (toggle in the top right)
4. Click **Load unpacked** → select the `Enjoyable-Pinterest` folder
5. Open Pinterest. Breathe.

## Customize

Click the extension icon to open the settings popup. You can toggle each block type on or off, and add your own keywords to hide pins by topic — enter anything and pins containing that text disappear.

The blocked count in the popup shows how many pins have been removed since the page loaded.

## How it works

Pinterest is a React single-page app that loads content dynamically as you scroll. A `MutationObserver` watches for newly added pins and scans them against Pinterest's `data-test-id` attributes and a `TreeWalker` text search. Matching pins are hidden immediately. Mutations are debounced so it doesn't tank performance while you're scrolling.

Settings are stored in `chrome.storage.sync` — they persist across sessions.

## Pinterest keeps changing things

Pinterest occasionally updates their DOM structure. If something stops working, [open an issue](https://github.com/sarahkatebyte/Enjoyable-Pinterest/issues) with a screenshot of the pin's HTML and it'll get fixed.

## License

MIT — do whatever you want with it.
