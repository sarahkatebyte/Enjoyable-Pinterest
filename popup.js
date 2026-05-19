const TOGGLES = ['blockPromoted', 'blockShopping', 'blockSuggested'];

const defaults = {
  blockPromoted: true,
  blockShopping: true,
  blockSuggested: true,
  blockKeywords: [],
};

function renderKeywords(keywords) {
  const list = document.getElementById('keywords-list');
  list.innerHTML = '';
  keywords.forEach((kw, i) => {
    const tag = document.createElement('div');
    tag.className = 'keyword-tag';
    tag.innerHTML = `${kw} <span class="remove" data-index="${i}">×</span>`;
    list.appendChild(tag);
  });

  list.querySelectorAll('.remove').forEach(btn => {
    btn.addEventListener('click', () => {
      chrome.storage.sync.get({ blockKeywords: [] }, ({ blockKeywords }) => {
        blockKeywords.splice(parseInt(btn.dataset.index), 1);
        chrome.storage.sync.set({ blockKeywords });
        renderKeywords(blockKeywords);
      });
    });
  });
}

// Load current settings
chrome.storage.sync.get(defaults, (settings) => {
  TOGGLES.forEach(id => {
    document.getElementById(id).checked = settings[id];
  });
  renderKeywords(settings.blockKeywords || []);
});

// Load blocked count
chrome.storage.local.get({ blocked: 0 }, ({ blocked }) => {
  document.getElementById('blocked-count').textContent = blocked;
});

// Save toggle changes
TOGGLES.forEach(id => {
  document.getElementById(id).addEventListener('change', (e) => {
    chrome.storage.sync.set({ [id]: e.target.checked });
  });
});

// Add keyword
document.getElementById('add-keyword').addEventListener('click', () => {
  const input = document.getElementById('keyword-input');
  const kw = input.value.trim();
  if (!kw) return;
  chrome.storage.sync.get({ blockKeywords: [] }, ({ blockKeywords }) => {
    if (!blockKeywords.includes(kw)) {
      blockKeywords.push(kw);
      chrome.storage.sync.set({ blockKeywords });
      renderKeywords(blockKeywords);
    }
    input.value = '';
  });
});

document.getElementById('keyword-input').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') document.getElementById('add-keyword').click();
});
