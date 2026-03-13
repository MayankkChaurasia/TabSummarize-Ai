// popup.js — orchestrates the summarization flow from popup UI

// ── DOM References ─────────────────────────────────────────────────────────
const btnSummarize    = document.getElementById('btnSummarize');
const loadingState    = document.getElementById('loadingState');
const loadingText     = document.getElementById('loadingText');
const errorState      = document.getElementById('errorState');
const errorMessage    = document.getElementById('errorMessage');
const summaryContainer = document.getElementById('summaryContainer');
const summaryBox      = document.getElementById('summaryBox');
const btnCopy         = document.getElementById('btnCopy');
const pageTitleText   = document.getElementById('pageTitleText');
const iconCopy        = btnCopy.querySelector('.icon-copy');
const iconCheck       = btnCopy.querySelector('.icon-check');
const copyLabel       = btnCopy.querySelector('.copy-label');


// ── State ──────────────────────────────────────────────────────────────────
let currentSummary = '';


// ── Helpers ────────────────────────────────────────────────────────────────

function showLoading(message = 'Extracting page content…') {
  loadingState.hidden = false;
  loadingText.textContent = message;
  errorState.hidden = true;
  summaryContainer.hidden = true;
  btnSummarize.disabled = true;
}

function showError(message) {
  loadingState.hidden = true;
  errorState.hidden = false;
  errorMessage.textContent = message;
  summaryContainer.hidden = true;
  btnSummarize.disabled = false;
}

function showSummary(text) {
  loadingState.hidden = true;
  errorState.hidden = true;
  summaryContainer.hidden = false;
  summaryBox.textContent = text;
  btnSummarize.disabled = false;
  currentSummary = text;
}

function setLoadingStep(message) {
  loadingText.textContent = message;
}


// ── Main Flow ──────────────────────────────────────────────────────────────

async function summarizePage() {
  showLoading('Extracting page content…');

  let tab;
  try {
    // Get the currently active tab
    const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
    tab = activeTab;

    if (!tab) {
      return showError('No active tab found. Try again.');
    }

    // Guard: can't inject into chrome:// or web store pages
    if (!tab.url || tab.url.startsWith('chrome://') || tab.url.startsWith('chrome-extension://')) {
      return showError('Cannot summarize this page. Try a regular website.');
    }

    // Display page title in the info bar
    pageTitleText.textContent = tab.title || tab.url;

  } catch (err) {
    return showError('Could not access the tab. Try refreshing the page.');
  }

  // ── Step 1: Inject content script and extract text ──
  setLoadingStep('Extracting page content…');

  let pageText = '';
  let pageTitle = '';

  try {
    // Inject content.js into the tab (safe to reinject — Chrome deduplicates)
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: ['content.js'],
    });

    // Send message to the content script
    const response = await sendMessageToTab(tab.id, { action: 'extractText' });

    if (!response || !response.success) {
      return showError(response?.error || 'Failed to extract text from the page.');
    }

    pageText  = response.text  || '';
    pageTitle = response.title || tab.title || 'Untitled Page';

    if (pageText.trim().length < 50) {
      return showError('This page doesn\'t have enough readable text to summarize.');
    }

  } catch (err) {
    console.error('[TabSumm] Extraction error:', err);
    return showError('Could not read this page. It may be protected or empty.');
  }

  // ── Step 2: Send text to background for summarization ──
  setLoadingStep('Generating summary…');

  try {
    const result = await chrome.runtime.sendMessage({
      action: 'summarize',
      text:   pageText,
      title:  pageTitle,
    });

    if (!result || !result.success) {
      return showError(result?.error || 'Summarization failed. Please try again.');
    }

    showSummary(result.summary);

  } catch (err) {
    console.error('[TabSumm] Summarization error:', err);
    return showError('Summarization failed unexpectedly. Please try again.');
  }
}


// ── Utility: send message to content script with timeout ──────────────────

function sendMessageToTab(tabId, message) {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      reject(new Error('Content script timed out.'));
    }, 8000);

    chrome.tabs.sendMessage(tabId, message, (response) => {
      clearTimeout(timeout);
      if (chrome.runtime.lastError) {
        // Content script might not be ready yet — treat as recoverable
        reject(new Error(chrome.runtime.lastError.message));
      } else {
        resolve(response);
      }
    });
  });
}


// ── Copy to Clipboard ─────────────────────────────────────────────────────

btnCopy.addEventListener('click', async () => {
  if (!currentSummary) return;

  try {
    await navigator.clipboard.writeText(currentSummary);

    // Swap to check icon
    iconCopy.style.display  = 'none';
    iconCheck.style.display = 'inline';
    copyLabel.textContent   = 'Copied!';
    btnCopy.classList.add('copied');

    setTimeout(() => {
      iconCopy.style.display  = 'inline';
      iconCheck.style.display = 'none';
      copyLabel.textContent   = 'Copy';
      btnCopy.classList.remove('copied');
    }, 2000);

  } catch (err) {
    console.error('[TabSumm] Clipboard error:', err);
  }
});


// ── Summarize Button ──────────────────────────────────────────────────────

btnSummarize.addEventListener('click', summarizePage);


// ── On Popup Open: show current tab title ─────────────────────────────────

(async () => {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab?.title) {
      pageTitleText.textContent = tab.title;
    }
  } catch (_) {
    // silently ignore — not critical
  }
})();
