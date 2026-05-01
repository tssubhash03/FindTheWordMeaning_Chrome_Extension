# Find The Word Meaning - Chrome Extension

A lightweight Chrome extension that shows word meanings instantly by hovering over any word on the web. The popup displays definitions in a Google Dictionary-style interface.

## Features

✨ **Instant Hover Definitions** - Simply hover over any word to see its meaning
🎨 **Google-Style UI** - Clean, minimal design matching Google Dictionary
📱 **Lightweight** - Fast performance with no noticeable impact on page loading
🌐 **Works Everywhere** - Functions on all websites
🔊 **Optional Pronunciation** - See phonetic representation of words
📚 **Multiple Meanings** - Shows all available definitions and parts of speech
💡 **Examples & Synonyms** - Get contextual usage examples and synonyms

## How to Use

1. **Install the Extension** (see Installation section below)
2. **Navigate to any website** with text content
3. **Hover over any word** you want to understand
4. **A popup appears** instantly with the word's meaning
5. **Click the × button** to close the popup

## Installation

### Method 1: Load from Folder (Development)

1. **Open Chrome Extensions Page**
   - Go to: `chrome://extensions/`
   - OR use menu: ≡ → More Tools → Extensions

2. **Enable Developer Mode**
   - Toggle the "Developer mode" switch in the top-right corner

3. **Load Unpacked Extension**
   - Click "Load unpacked"
   - Navigate to the extension folder
   - Select the folder containing `manifest.json`

4. **Start Using**
   - Go to any website and hover over words!

### Method 2: Package as .crx (Distribution)

```bash
# This is for advanced users wanting to distribute the extension
# Contact the developer for pre-packaged .crx files
```

## File Structure

```
FindTheWordMeaning_Chrome_Extension/
├── manifest.json          # Extension configuration
├── background.js          # Service worker for API calls
├── content.js            # Content script for hover detection
├── popup.css             # Styling for the popup
├── icons/                # Extension icons (optional)
│   ├── icon-16.png
│   ├── icon-48.png
│   └── icon-128.png
└── README.md             # This file
```

## How It Works

1. **Content Script (`content.js`)**
   - Runs on all web pages
   - Detects mouse hover position
   - Extracts the word at cursor location
   - Creates and manages the popup UI

2. **Background Service Worker (`background.js`)**
   - Receives word lookup requests
   - Fetches meaning from Free Dictionary API
   - Sends data back to content script
   - Handles error cases

3. **Styling (`popup.css`)**
   - Google Dictionary-inspired design
   - Responsive for different screen sizes
   - Smooth animations and transitions

## API Used

**Free Dictionary API** - https://dictionaryapi.dev/
- No authentication required
- Free to use
- Fast and reliable
- English definitions included

## Popup Information Displayed

- **Word** - The selected word in large, clear text
- **Phonetic** - How to pronounce the word (when available)
- **Part of Speech** - Noun, Verb, Adjective, etc.
- **Definition** - Primary meaning of the word
- **Example** - Sentence showing how the word is used
- **Synonyms** - Up to 3 similar words

## Keyboard Shortcuts

Currently, the extension works with mouse hover only. No keyboard shortcuts configured.

## Troubleshooting

### Popup Not Appearing?

- Make sure you're hovering over actual text (not images or empty space)
- Check that the extension is enabled in `chrome://extensions/`
- Refresh the webpage and try again
- Some websites may have restrictions - try a different site

### No Definition Found?

- The word might be too obscure for the dictionary database
- Try a simpler, more common word
- Check your internet connection
- The API might be temporarily unavailable

### Slow Performance?

- The extension is lightweight and shouldn't affect browsing
- If slow, try disabling other extensions
- Check your internet connection speed

## Privacy & Data

- **No Data Collection** - The extension doesn't store your browsing history
- **No User Tracking** - Your searches are not tracked or saved
- **Local Processing** - Word detection happens locally on your device
- **API Requests Only** - Only word definitions are requested from the API

## Browser Compatibility

- ✅ Chrome 88+
- ✅ Edge 88+ (Chromium-based)
- ✅ Brave
- ✅ Opera
- ❌ Firefox (requires different implementation)
- ❌ Safari (requires different implementation)

## Known Limitations

1. Words longer than 50 characters are ignored (likely not dictionary words)
2. Very short words (1-2 characters) are skipped to reduce noise
3. Some special characters or hyphenated words may not work perfectly
4. The API has rate limits (generous for personal use)

## Future Enhancements

- [ ] Add support for multiple languages
- [ ] Add pronunciation audio playback
- [ ] Add word history/bookmarks
- [ ] Add custom dictionary support
- [ ] Add dark mode
- [ ] Add keyboard shortcut configuration
- [ ] Add double-click to define (alternative to hover)
- [ ] Add right-click context menu option

## Development

### Requirements
- Chrome 88 or higher
- No build tools needed - vanilla JavaScript

### Running Locally
1. Clone this repository
2. Go to `chrome://extensions/`
3. Enable "Developer mode"
4. Click "Load unpacked" and select this folder
5. Open any website and test hovering over words

### Making Changes
- Edit files directly and refresh the extension in `chrome://extensions/`
- Use `Ctrl+Shift+R` to hard refresh web pages

## License

This project is open source. Feel free to modify and use it.

## Support

For issues or feature requests, please open an issue on the GitHub repository.

---

**Made with ❤️ for word lovers and curious minds**