// background.js — service worker: receives text and returns a summary

// ─── AI API Configuration (future integration) ───────────────────────────────
// To enable AI summarization, set USE_AI_API = true and add your key + provider.
//
// Supported providers (structure already set up for easy swap):
//   • "openai"  → uses https://api.openai.com/v1/chat/completions
//   • "gemini"  → uses https://generativelanguage.googleapis.com/v1beta/models/...
//
const AI_CONFIG = {
  USE_AI_API: false,       // ← flip to true to enable AI summarization
  provider: 'openai',      // 'openai' | 'gemini'
  apiKey: '',              // ← paste your API key here
  model: 'gpt-4o-mini',   // OpenAI model (or 'gemini-1.5-flash' for Gemini)
  maxTokens: 300,
};
// ─────────────────────────────────────────────────────────────────────────────


/**
 * Main summarization dispatcher.
 * Chooses AI or built-in algorithm based on AI_CONFIG.USE_AI_API.
 */
async function summarize(text, title) {
  if (AI_CONFIG.USE_AI_API && AI_CONFIG.apiKey) {
    return await summarizeWithAI(text, title);
  }
  return summarizeBuiltIn(text, title);
}


// ── Built-in Summarizer ───────────────────────────────────────────────────────

/**
 * Lightweight extractive summarizer.
 * Scores sentences by keyword frequency and returns the top 5–7.
 */
function summarizeBuiltIn(text, title) {
  if (!text || text.trim().length < 100) {
    return 'This page does not have enough text content to summarize.';
  }

  // 1. Split into sentences (handles ., !, ?)
  const sentenceRegex = /[^.!?]*[.!?]+/g;
  const rawSentences = text.match(sentenceRegex) || [];

  // Filter: keep sentences between 40–300 chars (skip headers/noise)
  const sentences = rawSentences
    .map(s => s.trim())
    .filter(s => s.length >= 40 && s.length <= 300);

  if (sentences.length === 0) {
    return 'Unable to extract meaningful sentences from this page.';
  }

  // 2. Build word-frequency map (ignore stop words)
  const STOP_WORDS = new Set([
    'the','a','an','and','or','but','in','on','at','to','for','of','with',
    'is','are','was','were','be','been','being','have','has','had','do',
    'does','did','will','would','could','should','may','might','shall',
    'this','that','these','those','i','you','he','she','it','we','they',
    'what','which','who','when','where','how','all','each','every','both',
    'from','by','as','if','so','not','no','can','us','more','also','into'
  ]);

  const wordFreq = {};
  const words = text.toLowerCase().match(/\b[a-z]{3,}\b/g) || [];
  words.forEach(w => {
    if (!STOP_WORDS.has(w)) {
      wordFreq[w] = (wordFreq[w] || 0) + 1;
    }
  });

  // 3. Score each sentence
  const scored = sentences.map((sentence, index) => {
    const sWords = sentence.toLowerCase().match(/\b[a-z]{3,}\b/g) || [];
    const score = sWords.reduce((sum, w) => {
      if (!STOP_WORDS.has(w)) sum += (wordFreq[w] || 0);
      return sum;
    }, 0) / (sWords.length || 1);

    // Slight boost for early sentences (tend to be topic sentences)
    const positionBoost = index < 5 ? 1.2 : 1.0;

    return { sentence, score: score * positionBoost, index };
  });

  // 4. Pick top 5–7 sentences, re-sorted by original order
  const targetCount = Math.min(7, Math.max(5, Math.floor(sentences.length * 0.15)));
  const top = scored
    .sort((a, b) => b.score - a.score)
    .slice(0, targetCount)
    .sort((a, b) => a.index - b.index);

  // 5. Assemble summary
  const summaryText = top.map(t => t.sentence).join(' ');

  return summaryText || 'Could not generate a meaningful summary for this page.';
}


// ── AI Summarizer (OpenAI / Gemini) ──────────────────────────────────────────

async function summarizeWithAI(text, title) {
  const truncated = text.slice(0, 8000); // stay within context limits

  if (AI_CONFIG.provider === 'openai') {
    return await callOpenAI(truncated, title);
  } else if (AI_CONFIG.provider === 'gemini') {
    return await callGemini(truncated, title);
  }
  throw new Error(`Unknown AI provider: ${AI_CONFIG.provider}`);
}

async function callOpenAI(text, title) {
  const prompt = buildPrompt(text, title);
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${AI_CONFIG.apiKey}`,
    },
    body: JSON.stringify({
      model: AI_CONFIG.model,
      max_tokens: AI_CONFIG.maxTokens,
      messages: [{ role: 'user', content: prompt }],
    }),
  });
  if (!res.ok) throw new Error(`OpenAI API error: ${res.status}`);
  const data = await res.json();
  return data.choices?.[0]?.message?.content?.trim() || 'No summary returned.';
}

async function callGemini(text, title) {
  const prompt = buildPrompt(text, title);
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${AI_CONFIG.model}:generateContent?key=${AI_CONFIG.apiKey}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { maxOutputTokens: AI_CONFIG.maxTokens },
    }),
  });
  if (!res.ok) throw new Error(`Gemini API error: ${res.status}`);
  const data = await res.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || 'No summary returned.';
}

function buildPrompt(text, title) {
  return `Summarize the following webpage content in 4–6 clear, informative sentences. Focus on the main topic, key points, and any important conclusions. Be concise and objective.\n\nPage title: ${title}\n\nContent:\n${text}`;
}


// ── Message Listener ──────────────────────────────────────────────────────────

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'summarize') {
    const { text, title } = request;

    summarize(text, title)
      .then(summary => sendResponse({ success: true, summary }))
      .catch(err => sendResponse({ success: false, error: err.message }));

    return true; // keep message channel open for async response
  }
});
