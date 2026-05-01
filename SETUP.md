# Setup & Installation Guide

## Quick Start (5 minutes)

### Step 1: Prepare the Extension
1. You already have all files ready in the extension folder
2. Verify you have these files:
   - `manifest.json`
   - `background.js`
   - `content.js`
   - `popup.css`
   - `icons/icon.svg`
   - `README.md`

### Step 2: Enable Developer Mode in Chrome
1. Open Chrome
2. Navigate to: `chrome://extensions/`
3. Look for the **"Developer mode"** toggle in the top-right corner
4. Click to enable it (toggle will turn blue)

### Step 3: Load the Extension
1. Click the **"Load unpacked"** button that appears after enabling Developer mode
2. Navigate to: `d:\My projects\Chrome extension\FindTheWordMeaning_Chrome_Extension`
3. Select the folder and click "Select Folder"
4. The extension will appear in your extensions list

### Step 4: Test It!
1. Go to any website (e.g., Google News, Wikipedia, Medium)
2. Hover your mouse over any word
3. A popup should appear with the word's definition!
4. Click the × button to close the popup

---

## Detailed Testing Instructions

### Test Case 1: Basic Word Lookup
**Steps:**
1. Open https://www.wikipedia.org
2. Hover over the word "encyclopedia" in the page
3. **Expected:** Popup appears with meaning, part of speech, definition, example

**Result:** ✅ Pass / ❌ Fail

---

### Test Case 2: Close Popup
**Steps:**
1. Hover over any word to show popup
2. Click the × button in the popup
3. **Expected:** Popup closes immediately

**Result:** ✅ Pass / ❌ Fail

---

### Test Case 3: Popup Re-appears on Different Word
**Steps:**
1. Hover over word "example"
2. Wait for popup to show
3. Move mouse to word "different"
4. **Expected:** Popup updates with new word's definition

**Result:** ✅ Pass / ❌ Fail

---

### Test Case 4: Word Not Found
**Steps:**
1. Hover over "xyz123" or any non-dictionary word
2. **Expected:** Popup shows "Word not found" error

**Result:** ✅ Pass / ❌ Fail

---

### Test Case 5: Works on Different Websites
Test on these websites:
- ✅ News sites (BBC.com, CNN.com)
- ✅ Wikipedia (wikipedia.org)
- ✅ Medium (medium.com)
- ✅ GitHub (github.com)
- ✅ Hacker News (news.ycombinator.com)

---

## Troubleshooting

### Issue: Extension not showing in extensions list

**Solution:**
1. Go to `chrome://extensions/`
2. Verify "Developer mode" is enabled (top right)
3. If extension doesn't appear:
   - Refresh the page (Ctrl+R or Cmd+R)
   - Close and re-open Chrome
   - Try loading unpacked again

### Issue: Popup not appearing when hovering over words

**Check:**
1. ✅ Extension is enabled (toggle next to extension name is ON)
2. ✅ You're hovering over actual text (not images or blank space)
3. ✅ The website allows content scripts to run (most do)
4. ✅ Internet connection is working

**Try:**
1. Refresh the webpage (Ctrl+Shift+R)
2. Try a different website
3. Check Chrome's console for errors:
   - Press F12 to open DevTools
   - Go to "Console" tab
   - Look for red error messages

### Issue: Popup appears but shows "Word not found" for common words

**Possible causes:**
1. The word is too obscure for the dictionary API
2. Special characters or formatting preventing detection
3. Temporary API issue

**Try:**
1. Try a more common word (e.g., "beautiful", "example")
2. Hover over a word in plain paragraph text
3. Wait a moment and try again (API might be slow)

### Issue: Popup position is off-screen

**This is normal!** The extension automatically adjusts popup position if it would go off-screen. 

**Expected behavior:**
- Popup moves left if too far right
- Popup moves up if too far down
- This ensures it's always visible

---

## Advanced Usage

### Using the Advanced Content Script

For improved performance and caching:

1. Open `manifest.json`
2. Change this line:
   ```json
   "js": ["content.js"],
   ```
   To:
   ```json
   "js": ["content-advanced.js"],
   ```
3. Save the file
4. In Chrome, go to `chrome://extensions/`
5. Click the refresh button on the extension
6. The extension will now use the advanced version with:
   - Word meaning caching (1 hour)
   - Better popup positioning
   - Improved error handling
   - Loading spinner animation

---

## File Descriptions

### `manifest.json`
- Chrome extension configuration file
- Defines permissions, scripts, and metadata
- **Do not edit** unless you know what you're doing

### `background.js`
- Runs in the background
- Handles API calls to Free Dictionary API
- Receives word lookup requests from content script
- Returns definitions

### `content.js`
- Runs on every webpage
- Detects mouse hover position
- Extracts word at cursor
- Creates and manages popup UI
- Communicates with background.js

### `popup.css`
- Styles the popup to look like Google Dictionary
- Contains animations and responsive design
- Color scheme matching Google's design

### `icons/icon.svg`
- Extension icon shown in Chrome toolbar
- SVG format for perfect scaling

---

## Browser Extensions Menu

After loading the extension, you can:

### See the Extension Icon
- It appears in the top-right toolbar
- Click it to see extension status
- Check "Errors" if something goes wrong

### Temporarily Disable
- Toggle the ON/OFF switch next to the extension name in `chrome://extensions/`

### Uninstall
- Click the "Remove" button on the extension card

### See Detailed Info
- Click on the extension name to see permissions, storage, etc.

---

## Next Steps

### To Customize

1. **Change popup width:**
   - In `popup.css`, find `max-width: 400px;` and change to desired size

2. **Change colors:**
   - Edit color codes in `popup.css`
   - Use hex colors like `#4285f4` (blue)

3. **Change API source:**
   - Edit `background.js` to use a different dictionary API

4. **Add new features:**
   - Edit `content.js` to add new functionality
   - After changes, refresh extension in Chrome

### Sharing the Extension

To share with others:
1. **For personal use:** Share the entire folder
2. **For publication:** Submit to Chrome Web Store (requires account and fee)

---

## Performance Notes

- **Lightweight:** Extension has minimal impact on browser performance
- **Caching:** With advanced version, repeated lookups are instant
- **API Rate Limits:** Free Dictionary API has generous limits (suitable for personal use)
- **Memory Usage:** Typically <5MB

---

## Support

### Common Questions

**Q: Does this work on PDF files?**
A: No, PDFs have special handling. Works on web pages only.

**Q: Can I change which dictionary is used?**
A: Yes! Edit the API URL in `background.js`

**Q: Will this work offline?**
A: No, it requires internet to fetch definitions from the API.

**Q: Can I add this to Firefox?**
A: Not without modification. Firefox uses WebExtensions API with some differences.

---

## Version History

**v1.0.0** - Initial Release
- Hover-based word lookup
- Google Dictionary-style popup
- Free Dictionary API integration
- Cross-website support

---

**Happy Learning! 🚀**
