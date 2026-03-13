// content.js — injected into the active tab to extract visible page text

/**
 * Extracts visible, meaningful text from the current page.
 * Skips script/style/nav/footer/aside elements for cleaner content.
 */
function extractPageText() {
  // Clone the body so we don't mutate the page
  const bodyClone = document.body.cloneNode(true);

  // Remove noise elements
  const noiseSelectors = [
    'script', 'style', 'noscript', 'iframe',
    'nav', 'footer', 'aside', 'header',
    '[role="navigation"]', '[role="banner"]', '[role="complementary"]',
    '.cookie-banner', '.ad', '.advertisement', '.sidebar'
  ];

  noiseSelectors.forEach(selector => {
    bodyClone.querySelectorAll(selector).forEach(el => el.remove());
  });

  // Extract and clean text
  let text = bodyClone.innerText || bodyClone.textContent || '';

  // Normalize whitespace: collapse multiple blank lines
  text = text
    .split('\n')
    .map(line => line.trim())
    .filter(line => line.length > 0)
    .join(' ');

  // Limit to ~15,000 characters to stay well within message limits
  return text.slice(0, 15000);
}

// Listen for messages from popup.js (via background or direct scripting)
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'extractText') {
    try {
      const pageText = extractPageText();
      const pageTitle = document.title || 'Untitled Page';
      sendResponse({ success: true, text: pageText, title: pageTitle });
    } catch (err) {
      sendResponse({ success: false, error: err.message });
    }
  }
  // Required for async sendResponse support
  return true;
});
