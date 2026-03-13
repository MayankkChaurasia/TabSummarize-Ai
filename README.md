<div align="center">
  <img src="tab-summ-ai/icons/icon128.png" alt="TabSumm AI Logo" width="128" />
  <h1>✨ TabSumm AI ✨</h1>
  <p><strong>A Next-Generation Webpage Summarizer for Chrome</strong></p>
  
  <p>
    <a href="#-features">Features</a> •
    <a href="#-installation">Installation</a> •
    <a href="#-how-to-use">How To Use</a> •
    <a href="#-architecture">Architecture</a>
  </p>
  
  <p>
    <img src="https://img.shields.io/badge/Chrome-Extension-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Chrome Extension">
    <img src="https://img.shields.io/badge/Manifest_V3-Ready-00E676?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Manifest V3">
    <img src="https://img.shields.io/badge/License-MIT-blue?style=for-the-badge" alt="License">
  </p>
</div>

---

## 🚀 Overview

**TabSumm AI** is a sleek, lightning-fast Chrome extension designed to transform the way you consume web content. Utilizing advanced extractive NLP and a stunning glassmorphic interface, TabSumm AI accurately boils down lengthy articles, documentation, or blog posts into digestible summaries directly from your current tab.

---

## 💎 Tier 1 Features & UI 

Experience a premium interface meticulously crafted with beautiful micro-animations, accessible modern typography, and responsive state management. 

| Feature | Description | UI Excellence |
| :--- | :--- | :--- |
| **⚡ One-Click Summaries** | Instantly generate concise summaries with a single click from the extension popup. | **Fluid Shimmer Effects** on buttons to signify readiness. |
| **🎨 Premium Glassmorphism** | A beautiful, accessible UI featuring modern typography, frosted glass effects, and depth. | **Custom SVGs & Icons** styled precisely to look native & sleek. |
| **📋 Smart Copy** | Copy generated summaries to your clipboard instantly with clear, satisfying visual affirmations. | **Animated Checkmarks** providing instant haptic-like visual feedback. |
| **🛡️ Privacy First** | Operates securely within your browser. Safe, localized payload generation avoiding unnecessary data harvesting. | **Error & State Handling** with fallback visuals for unsupported pages. |

---

## 🛠️ Installation

Get **TabSumm AI** running on your local machine in under a minute:

1. **Clone this repository:**
   ```bash
   git clone https://github.com/yourusername/TabSumm-AI.git
   ```
2. **Open Extensions in Chrome:**
   Launch Chrome and navigate directly to `chrome://extensions/`.
3. **Enable Developer Mode:**
   Toggle the **Developer mode** switch in the top right corner.
4. **Load Unpacked:**
   Click **Load unpacked** and select the `tab-summ-ai` directory from the cloned repository.
5. **Pin the Extension:**
   Click the puzzle piece icon 🧩 in your Chrome toolbar and pin **TabSumm AI** for immediate access.

---

## 💡 How To Use

1. Navigate to any article, blog post, or text-heavy webpage.
2. Click the **TabSumm AI** icon in your browser toolbar.
3. Observe the elegant loading animation state as it expertly extracts the page text.
4. Read your generated summary right in the popup, or click the **Copy** button to utilize it elsewhere.

---

## 🏗️ Architecture Under the Hood

Designed with a modular and robust Manifest V3 structure:

- `manifest.json` — Configuration using the newest secure MV3 standards.
- `popup.html` & `popup.css` — The visual interface featuring custom SVG icons, flexbox layouts, and dynamic visual states.
- `popup.js` — The orchestrator syncing UI states (loading, error, success) and DOM operations.
- `content.js` — Securely injected into the active tab to accurately parse DOM structure and scrape readable textual content.
- `background.js` — Service Worker operating gracefully in the background, executing text extraction scripts, and processing content queries.

---

<br>

<div align="center">
  <img src="https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Smilies/Sparkling%20Heart.png" alt="Sparkling Heart" width="45" />
  <h3>Built with ❤️ for rapid, productive browsing.</h3>
  <p><i>"Time saved is time earned."</i></p>
  <a href="#top">Back to top ⬆️</a>
</div>
