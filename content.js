// Pinterest Declutter - content.js
// Watches the DOM for promoted/ad content and removes it based on user settings.

const DEFAULT_SETTINGS = {
  blockPromoted: true,
  blockShopping: true,
  blockSuggested: true,
  blockKeywords: [],
};

let settings = { ...DEFAULT_SETTINGS };

// Load settings from storage, then do initial scan
chrome.storage.sync.get(DEFAULT_SETTINGS, (stored) => {
  settings = stored;
  scan(document.body);
});

// FIX 4: Only react to sync storage changes (not local blocked counter writes)
chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== 'sync') return;
  for (const key in changes) {
    settings[key] = changes[key].newValue;
  }
  scan(document.body);
});

// Selectors for things Pinterest marks as promoted/ads
const PROMOTED_SELECTORS = [
  '[data-test-id="promotedPinBadge"]',
  '[data-test-id="shopping-pin-product-card"]',
  '[data-test-id="visual-content-container"] [data-test-id="ad-badge"]',
];

const SUGGESTED_SELECTORS = [
  '[data-test-id="more-ideas-module"]',
  '[data-test-id="related-feed-module"]',
];

let blocked = 0;

// FIX 3: Debounce storage writes so we batch rapid hides into one write
let saveTimeout = null;
function updateBadge() {
  clearTimeout(saveTimeout);
  saveTimeout = setTimeout(() => chrome.storage.local.set({ blocked }), 500);
}

function getPin(el) {
  // Walk up the DOM to find the containing pin card
  let node = el;
  for (let i = 0; i < 8; i++) {
    if (!node || !node.parentElement) break;
    node = node.parentElement;
    const role = node.getAttribute('role');
    const tag = node.tagName?.toLowerCase();
    if (role === 'listitem' || tag === 'li') return node;
  }
  return el.closest('div[data-grid-item]') || el.parentElement;
}

function hidePin(pin) {
  if (!pin || pin.dataset.pinterestDecluttered) return;
  pin.dataset.pinterestDecluttered = 'true';
  pin.style.display = 'none';
  blocked++;
  updateBadge();
}

function containsBlockedKeyword(el) {
  if (!settings.blockKeywords || settings.blockKeywords.length === 0) return false;
  // FIX 2: Use textContent instead of innerText to avoid layout reflow
  const text = el.textContent?.toLowerCase() || '';
  return settings.blockKeywords.some(kw => text.includes(kw.toLowerCase()));
}

// FIX 2: scan() now accepts a root element so MutationObserver
// can pass only newly added subtrees instead of re-scanning the whole DOM.
function scan(root) {
  if (!root) return;

  // Block promoted pins via data-test-id selectors
  if (settings.blockPromoted) {
    PROMOTED_SELECTORS.forEach(selector => {
      root.querySelectorAll?.(selector).forEach(el => {
        if (!el.dataset.pinterestDecluttered) hidePin(getPin(el));
      });
    });

    // Catch "Promoted" text badges - scoped to root, uses TreeWalker
    // to avoid querying all divs/spans on the full document
    const walker = document.createTreeWalker(
      root,
      NodeFilter.SHOW_TEXT,
      {
        acceptNode(node) {
          return node.textContent?.trim() === 'Promoted'
            ? NodeFilter.FILTER_ACCEPT
            : NodeFilter.FILTER_SKIP;
        }
      }
    );
    let textNode;
    while ((textNode = walker.nextNode())) {
      const el = textNode.parentElement;
      if (el && !el.dataset.pinterestDecluttered) {
        el.dataset.pinterestDecluttered = 'true';
        hidePin(getPin(el));
      }
    }
  }

  // Block suggested/related feeds
  if (settings.blockSuggested) {
    SUGGESTED_SELECTORS.forEach(selector => {
      root.querySelectorAll?.(selector).forEach(el => {
        if (!el.dataset.pinterestDecluttered) {
          el.dataset.pinterestDecluttered = 'true';
          el.style.display = 'none';
        }
      });
    });
  }

  // Block by keyword
  if (settings.blockKeywords?.length > 0) {
    root.querySelectorAll?.('[role="listitem"]').forEach(el => {
      if (!el.dataset.pinterestDecluttered && containsBlockedKeyword(el)) {
        hidePin(el);
      }
    });
  }
}

// FIX 1: Debounce MutationObserver so rapid DOM mutations batch into one scan.
// FIX 2: Pass only the added subtrees to scan() instead of the full document.
let scanTimeout = null;
const pendingRoots = new Set();

const observer = new MutationObserver((mutations) => {
  for (const mutation of mutations) {
    for (const node of mutation.addedNodes) {
      if (node.nodeType === Node.ELEMENT_NODE) {
        pendingRoots.add(node);
      }
    }
  }
  clearTimeout(scanTimeout);
  scanTimeout = setTimeout(() => {
    pendingRoots.forEach(root => scan(root));
    pendingRoots.clear();
  }, 150);
});

observer.observe(document.body, {
  childList: true,
  subtree: true,
});
