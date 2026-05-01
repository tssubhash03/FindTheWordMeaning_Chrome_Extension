// ============================================
// Advanced Content Script Features
// ============================================

// Configuration
const CONFIG = {
  MIN_WORD_LENGTH: 2,
  MAX_WORD_LENGTH: 50,
  HIDE_DELAY: 100,
  POPUP_OFFSET_X: 10,
  POPUP_OFFSET_Y: 10,
  CACHE_DURATION: 3600000 // 1 hour in ms
};

// Cache for word meanings to reduce API calls
const meaningCache = new Map();

// Initialize when DOM is ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initializeExtension);
} else {
  initializeExtension();
}

function initializeExtension() {
  createPopup();
  setupEventListeners();
  console.log("Word Meaning Extension initialized");
}

let popupElement = null;
let currentWord = "";
let hideTimeout = null;

// Create popup element structure
function createPopup() {
  if (document.getElementById("word-meaning-popup")) {
    popupElement = document.getElementById("word-meaning-popup");
    return;
  }

  const popup = document.createElement("div");
  popup.id = "word-meaning-popup";
  popup.className = "word-popup hidden";
  popup.innerHTML = `
    <div class="popup-header">
      <div class="popup-word-container">
        <div class="popup-word-info">
          <span class="popup-word"></span>
          <span class="popup-phonetic"></span>
        </div>
        <button class="popup-close-btn" aria-label="Close" title="Close">×</button>
      </div>
    </div>
    <div class="popup-content">
      <div class="popup-loading">
        <div class="loading-spinner"></div>
        Loading...
      </div>
      <div class="popup-meanings"></div>
      <div class="popup-error"></div>
    </div>
  `;
  
  document.body.appendChild(popup);
  popupElement = popup;
  
  // Close button handler
  popup.querySelector(".popup-close-btn").addEventListener("click", () => {
    hidePopup();
  });

  // Prevent hiding when hovering over popup
  popup.addEventListener("mouseenter", () => {
    clearTimeout(hideTimeout);
  });

  popup.addEventListener("mouseleave", () => {
    hidePopup();
  });
}

// Setup all event listeners
function setupEventListeners() {
  // Mouse over to show popup
  document.addEventListener("mouseover", handleMouseOver, true);
  
  // Mouse out to hide popup
  document.addEventListener("mouseout", handleMouseOut, true);
  
  // Prevent context menu on popup
  document.addEventListener("contextmenu", (e) => {
    if (e.target.closest("#word-meaning-popup")) {
      e.preventDefault();
    }
  });
}

function handleMouseOver(e) {
  // Skip if hovering over the popup itself
  if (e.target.closest("#word-meaning-popup")) {
    clearTimeout(hideTimeout);
    return;
  }

  // Get the word at cursor position
  const word = getWordAtCursor(e);
  
  if (isValidWord(word)) {
    currentWord = word;
    showPopup(e.clientX, e.clientY, word);
  }
}

function handleMouseOut(e) {
  // Don't hide if moving to popup
  if (e.relatedTarget && e.relatedTarget.closest("#word-meaning-popup")) {
    return;
  }

  // Hide with delay to avoid flickering
  clearTimeout(hideTimeout);
  hideTimeout = setTimeout(() => {
    hidePopup();
  }, CONFIG.HIDE_DELAY);
}

// Validate if word should be looked up
function isValidWord(word) {
  if (!word) return false;
  if (word.length < CONFIG.MIN_WORD_LENGTH) return false;
  if (word.length > CONFIG.MAX_WORD_LENGTH) return false;
  
  // Filter out common non-word patterns
  if (/^[\d\W_]+$/.test(word)) return false; // Only numbers or special chars
  
  return true;
}

// Get word at cursor position
function getWordAtCursor(e) {
  const range = document.caretRangeFromPoint(e.clientX, e.clientY);
  
  if (!range) return "";
  
  // Get the text node at cursor
  const textNode = range.startContainer;
  const offset = range.startOffset;
  
  if (textNode.nodeType !== Node.TEXT_NODE) return "";
  
  const text = textNode.textContent;
  const wordRegex = /\b[\w'-]+\b/g;
  let match;
  
  // Find the word that contains the cursor position
  while ((match = wordRegex.exec(text)) !== null) {
    if (match.index <= offset && offset <= match.index + match[0].length) {
      return match[0].toLowerCase();
    }
  }
  
  return "";
}

// Show popup with word meaning
function showPopup(x, y, word) {
  if (!popupElement) return;
  
  // Show loading state
  popupElement.querySelector(".popup-loading").style.display = "flex";
  popupElement.querySelector(".popup-meanings").innerHTML = "";
  popupElement.querySelector(".popup-error").innerHTML = "";
  
  // Position popup with boundary checks
  let posX = x + CONFIG.POPUP_OFFSET_X;
  let posY = y + CONFIG.POPUP_OFFSET_Y;
  
  // Adjust if popup goes off-screen (right side)
  if (posX + 400 > window.innerWidth) {
    posX = window.innerWidth - 420;
  }
  
  // Adjust if popup goes off-screen (bottom)
  if (posY + 400 > window.innerHeight) {
    posY = window.innerHeight - 420;
  }
  
  popupElement.style.left = posX + "px";
  popupElement.style.top = posY + "px";
  popupElement.classList.remove("hidden");
  
  // Update word display
  popupElement.querySelector(".popup-word").textContent = word;
  popupElement.querySelector(".popup-phonetic").textContent = "";
  
  // Check cache first
  if (meaningCache.has(word)) {
    const cached = meaningCache.get(word);
    if (Date.now() - cached.timestamp < CONFIG.CACHE_DURATION) {
      displayMeaning(cached.data);
      return;
    } else {
      meaningCache.delete(word);
    }
  }
  
  // Request word meaning from background script
  chrome.runtime.sendMessage(
    { action: "getWordMeaning", word: word },
    (response) => {
      if (response && response.success) {
        // Cache the result
        meaningCache.set(word, {
          data: response.meaning,
          timestamp: Date.now()
        });
        displayMeaning(response.meaning);
      } else {
        displayError(response?.error || "Word not found");
      }
    }
  );
}

// Display meaning in popup
function displayMeaning(meaningData) {
  const popup = popupElement;
  if (!popup) return;

  popup.querySelector(".popup-loading").style.display = "none";
  
  const meaningsContainer = popup.querySelector(".popup-meanings");
  meaningsContainer.innerHTML = "";
  
  // Add phonetic if available
  if (meaningData.phonetic) {
    popup.querySelector(".popup-phonetic").textContent = `${meaningData.phonetic}`;
  }
  
  // Add each meaning
  meaningData.meanings.forEach((meaning, index) => {
    const meaningDiv = document.createElement("div");
    meaningDiv.className = "meaning-item";
    
    let html = `
      <div class="part-of-speech">${meaning.partOfSpeech}</div>
      <div class="definition">${meaning.definition}</div>
    `;
    
    if (meaning.example) {
      html += `<div class="example">"${meaning.example}"</div>`;
    }
    
    if (meaning.synonyms && meaning.synonyms.length > 0) {
      html += `<div class="synonyms"><strong>Similar:</strong> ${meaning.synonyms.slice(0, 3).join(", ")}</div>`;
    }
    
    meaningDiv.innerHTML = html;
    meaningsContainer.appendChild(meaningDiv);
    
    // Show only first 3 meanings to keep popup compact
    if (index >= 2) return;
  });
  
  // Show message if more meanings available
  if (meaningData.meanings.length > 3) {
    const moreDiv = document.createElement("div");
    moreDiv.className = "more-meanings";
    moreDiv.textContent = `+${meaningData.meanings.length - 3} more meanings`;
    meaningsContainer.appendChild(moreDiv);
  }
}

// Display error message
function displayError(error) {
  const popup = popupElement;
  if (!popup) return;

  popup.querySelector(".popup-loading").style.display = "none";
  popup.querySelector(".popup-error").innerHTML = `<div class="error-message">${error}</div>`;
}

// Hide popup
function hidePopup() {
  if (popupElement) {
    popupElement.classList.add("hidden");
  }
}
