// Service worker for the extension
// Listen for messages from content script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "getWordMeaning") {
    const word = request.word;
    // Fetch meaning from API
    fetchWordMeaning(word)
      .then(meaning => {
        sendResponse({ success: true, meaning: meaning });
      })
      .catch(error => {
        sendResponse({ success: false, error: error.message });
      });
    return true; // Keep the message channel open for async response
  }
});

// Function to fetch word meaning from Free Dictionary API
async function fetchWordMeaning(word) {
  try {
    const response = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${word}`);
    
    if (!response.ok) {
      throw new Error("Word not found");
    }
    
    const data = await response.json();
    
    if (data.length === 0) {
      throw new Error("No definition found");
    }
    
    const entry = data[0];
    const meanings = [];
    
    // Extract meanings from different parts of speech
    entry.meanings.forEach(meaning => {
      meanings.push({
        partOfSpeech: meaning.partOfSpeech,
        definition: meaning.definitions[0].definition,
        example: meaning.definitions[0].example || null,
        synonyms: meaning.synonyms || []
      });
    });
    
    return {
      word: entry.word,
      phonetic: entry.phonetic || "",
      meanings: meanings,
      pronunciation: entry.phonetics[0]?.audio || null
    };
  } catch (error) {
    throw new Error(error.message || "Failed to fetch word meaning");
  }
}
