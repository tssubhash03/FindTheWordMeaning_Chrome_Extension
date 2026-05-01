// Content script that runs on all websites
let popupElement = null;
let currentWord = "";
let hoverDelayTimer = null;
let pendingHover = null;
let pronunciationAudio = null;
let popupAnchorX = 0;
let popupAnchorY = 0;
const HOVER_DELAY_MS = 800;

function getPronunciationAudioUrl(word) {
  return `https://www.google.com/speech-api/v1/synthesize?text=${encodeURIComponent(word)}&enc=mpeg&lang=en-in&speed=0.4&client=lr-language-tts&use_google_only_voices=1`;
}

// Create popup element structure
function createPopup() {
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
        <button class="popup-pronunciation" role="button" aria-label="Listen" title="Play pronunciation">
          <audio preload="auto">
            <source type="audio/mpeg">
          </audio>
          <svg class="play-icon" viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
            <path d="M8 5v14l11-7z"/>
          </svg>
        </button>
        <button class="popup-close-btn">×</button>
      </div>
    </div>
    <div class="popup-content">
      <div class="popup-loading">Loading...</div>
      <div class="popup-meanings"></div>
      <div class="popup-error"></div>
    </div>
  `;
  
  document.body.appendChild(popup);
  
  // Close button handler
  popup.querySelector(".popup-close-btn").addEventListener("click", () => {
    hidePopup();
  });

  const pronunciationElement = popup.querySelector(".popup-pronunciation");
  pronunciationElement.addEventListener("click", () => {
    playPronunciation();
  });
  pronunciationElement.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      playPronunciation();
    }
  });
  
  return popup;
}

// Initialize popup on page load
if (!popupElement) {
  popupElement = createPopup();
}

// Detect word on hover
document.addEventListener("mouseover", (e) => {
  // Skip if hovering over the popup itself
  if (e.target.closest("#word-meaning-popup")) {
    return;
  }
  
  // Get the word at cursor position
  const word = getWordAtCursor(e);
  
  if (word && word.length > 2 && word.length < 50) { // Only show for reasonable word lengths
    clearTimeout(hoverDelayTimer);
    pendingHover = {
      word,
      x: e.clientX,
      y: e.clientY
    };

    hoverDelayTimer = setTimeout(() => {
      if (pendingHover && pendingHover.word === word) {
        currentWord = word;
        showPopup(pendingHover.x, pendingHover.y, word);
      }
    }, HOVER_DELAY_MS);
  }
});

// Mouse out - hide popup with delay
let hideTimeout;
document.addEventListener("mouseout", (e) => {
  // Don't hide if moving to popup
  if (e.relatedTarget && e.relatedTarget.closest("#word-meaning-popup")) {
    return;
  }
  
  // Hide with small delay to avoid flickering
  clearTimeout(hideTimeout);
  clearTimeout(hoverDelayTimer);
  pendingHover = null;
  hideTimeout = setTimeout(() => {
    hidePopup();
  }, 100);
});

// Keep popup visible on hover
document.addEventListener("mouseover", (e) => {
  if (e.target.closest("#word-meaning-popup")) {
    clearTimeout(hideTimeout);
  }
});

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
  popupAnchorX = x;
  popupAnchorY = y;
  // Prepare containers but do not show popup until content arrives
  popupElement.querySelector(".popup-loading").style.display = "none";
  popupElement.querySelector(".popup-meanings").innerHTML = "";
  popupElement.querySelector(".popup-error").innerHTML = "";
  
  // Update word display
  popupElement.querySelector(".popup-word").textContent = word;
  updatePronunciationElement(word);
  
  // Request word meaning from background script
  if (!chrome?.runtime?.id) {
    displayError("Extension is reloading. Refresh the page and try again.");
    return;
  }

  try {
    let responseReceived = false;
    const responseTimeout = setTimeout(() => {
      if (!responseReceived) {
        displayError("Request timed out. Please try again.");
      }
    }, 5000);

    chrome.runtime.sendMessage(
      { action: "getWordMeaning", word: word },
      (response) => {
        responseReceived = true;
        clearTimeout(responseTimeout);

        const runtimeError = chrome.runtime.lastError;
        if (runtimeError) {
          if (runtimeError.message && runtimeError.message !== "Extension context invalidated.") {
            displayError(runtimeError.message);
          }
          return;
        }

        if (response && response.success) {
          displayMeaning(response.meaning);
        } else {
          displayError(response?.error || "Word not found");
        }
      }
    );
  } catch (error) {
    if (String(error?.message || error).includes("Extension context invalidated")) {
      displayError("Extension is reloading. Refresh the page and try again.");
      return;
    }

    displayError(error?.message || "Failed to fetch word meaning");
  }
}

function updatePronunciationElement(word) {
  if (!popupElement) return;

  const pronunciationElement = popupElement.querySelector(".popup-pronunciation");
  const audioElement = pronunciationElement.querySelector("audio");
  const sourceElement = audioElement.querySelector("source");
  const audioUrl = getPronunciationAudioUrl(word);

  pronunciationAudio = audioUrl;
  pronunciationElement.dataset.ttsString = word;
  audioElement.dataset.ttsString = word;
  sourceElement.src = audioUrl;
  audioElement.load();
  pronunciationElement.classList.remove("is-playing");
}

function positionPopupWithinViewport(x, y) {
  if (!popupElement) return;

  const marginPercent = 0.1;
  const viewportMarginX = Math.round(window.innerWidth * marginPercent);
  const viewportMarginY = Math.round(window.innerHeight * marginPercent);
  
  const offset = 12;
  
  // First, let popup size naturally to its content
  popupElement.style.maxWidth = 'none';
  popupElement.style.maxHeight = 'none';
  const popupRect = popupElement.getBoundingClientRect();
  
  // Calculate available spaces in each direction
  const spaceAbove = y - viewportMarginY;
  const spaceBelow = window.innerHeight - y - viewportMarginY;
  const spaceLeft = x - viewportMarginX;
  const spaceRight = window.innerWidth - x - viewportMarginX;
  
  let left, top;
  let finalWidth = popupRect.width;
  let finalHeight = popupRect.height;
  
  // Determine best vertical position
  if (spaceBelow >= finalHeight) {
    // Enough space below
    top = y + offset;
  } else if (spaceAbove >= finalHeight) {
    // Enough space above
    top = y - finalHeight - offset;
  } else if (spaceBelow >= spaceAbove) {
    // More space below, show below with available space
    top = y + offset;
    finalHeight = Math.max(150, spaceBelow - offset - viewportMarginY);
  } else {
    // More space above, show above with available space
    top = Math.max(viewportMarginY, y - spaceAbove - offset);
    finalHeight = Math.max(150, spaceAbove - offset - viewportMarginY);
  }
  
  // Determine best horizontal position
  if (spaceRight >= finalWidth) {
    // Enough space to the right
    left = x + offset;
  } else if (spaceLeft >= finalWidth) {
    // Enough space to the left
    left = x - finalWidth - offset;
  } else if (spaceRight >= spaceLeft) {
    // More space to the right, use available space
    left = x + offset;
    finalWidth = Math.max(300, spaceRight - offset - viewportMarginX);
  } else {
    // More space to the left, use available space
    left = Math.max(viewportMarginX, x - spaceLeft - offset);
    finalWidth = Math.max(300, spaceLeft - offset - viewportMarginX);
  }
  
  // Ensure position stays within margins
  left = Math.max(viewportMarginX, Math.min(left, window.innerWidth - viewportMarginX - finalWidth));
  top = Math.max(viewportMarginY, Math.min(top, window.innerHeight - viewportMarginY - finalHeight));
  
  popupElement.style.left = `${left}px`;
  popupElement.style.top = `${top}px`;
  popupElement.style.maxWidth = `${finalWidth}px`;
}

// Display meaning in popup
function displayMeaning(meaningData) {
  const popup = popupElement;
  // Unhide popup now that we have content
  popup.classList.remove("hidden");
  popup.style.left = "-9999px";
  popup.style.top = "-9999px";
  popup.querySelector(".popup-loading").style.display = "none";
  popup.querySelector(".popup-error").style.display = "none";
  
  const meaningsContainer = popup.querySelector(".popup-meanings");
  meaningsContainer.innerHTML = "";
  meaningsContainer.style.display = "block";
  
  // Add phonetic if available
  if (meaningData.phonetic) {
    popup.querySelector(".popup-phonetic").textContent = meaningData.phonetic;
  }
  
  // Add each meaning
  meaningData.meanings.forEach((meaning) => {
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
      html += `<div class="synonyms"><strong>Synonyms:</strong> ${meaning.synonyms.slice(0, 3).join(", ")}</div>`;
    }
    
    meaningDiv.innerHTML = html;
    meaningsContainer.appendChild(meaningDiv);
  });

  positionPopupWithinViewport(popupAnchorX, popupAnchorY);
}

function playPronunciation() {
  if (!pronunciationAudio) {
    return;
  }

  const pronunciationElement = popupElement?.querySelector(".popup-pronunciation");
  const audioElement = pronunciationElement?.querySelector("audio");

  if (!audioElement) {
    return;
  }

  audioElement.currentTime = 0;
  pronunciationElement?.classList.add("is-playing");

  audioElement.play().catch(() => {
    pronunciationElement?.classList.remove("is-playing");
    displayError("Pronunciation audio is not available for this word");
  });

  audioElement.onended = () => {
    pronunciationElement?.classList.remove("is-playing");
  };
}

// Display error message
function displayError(error) {
  const popup = popupElement;
  // Unhide popup to show the error
  popup.classList.remove("hidden");
  popup.style.left = "-9999px";
  popup.style.top = "-9999px";
  popup.querySelector(".popup-loading").style.display = "none";
  popup.querySelector(".popup-meanings").style.display = "none";
  popup.querySelector(".popup-error").style.display = "block";
  popup.querySelector(".popup-error").innerHTML = `<div class="error-message">${error}</div>`;
  positionPopupWithinViewport(popupAnchorX, popupAnchorY);
}

// Hide popup
function hidePopup() {
  if (popupElement) {
    popupElement.classList.add("hidden");
  }
}
