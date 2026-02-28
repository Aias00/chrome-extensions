# Base64 Toolkit - Testing Guide

## Installation Steps

1. **Open Chrome Extensions Page**
   - Open Chrome browser
   - Navigate to: `chrome://extensions/`
   - Or: Menu → More tools → Extensions

2. **Enable Developer Mode**
   - Toggle the "Developer mode" switch in the top right corner

3. **Load the Extension**
   - Click "Load unpacked" button
   - Navigate to: `/Users/aias/.openclaw/workspace/chrome-extensions/base64-toolkit/`
   - Select the folder
   - The extension should appear in your toolbar

## Testing Checklist

### Text Encoding/Decoding
- [ ] Test encoding simple text to Base64
- [ ] Test decoding Base64 back to text
- [ ] Test UTF-8 encoding
- [ ] Test ASCII encoding
- [ ] Test copy to clipboard functionality

### Image Encoding/Decoding
- [ ] Test drag-and-drop image upload
- [ ] Test click-to-select image upload
- [ ] Test encoding image to Base64 Data URL
- [ ] Test decoding Base64 image data
- [ ] Test downloading decoded image
- [ ] Test clearing selected image

### URL Encoding/Decoding
- [ ] Test URL encoding
- [ ] Test URL decoding
- [ ] Test special characters
- [ ] Test copy to clipboard

### UI/UX
- [ ] Tab switching works correctly
- [ ] Responsive layout
- [ ] Modern, clean appearance
- [ ] Clear visual feedback
- [ ] Error messages display properly

## Sample Test Data

### Text Encoding Tests
```
Input: Hello, World!
Expected Output: SGVsbG8sIFdvcmxkIQ==

Input: 测试中文
Expected Output: 5rWL6K+V5Lit5paH
```

### URL Encoding Tests
```
Input: Hello World
Expected Output: Hello%20World

Input: https://example.com?name=John Doe
Expected Output: https%3A%2F%2Fexample.com%3Fname%3DJohn%20Doe
```

### Image Encoding Tests
- Use any small PNG or JPEG image (< 100KB recommended)
- Drag and drop should work
- Data URL should start with: `data:image/`

## Known Limitations

1. **Icon Format**: Currently using SVG icons (Chrome 91+)
   - If icons don't display, you can generate PNG versions using:
     - Open `icon-generator.html` in a browser (if created)
     - Or use any SVG-to-PNG converter tool
     - Update manifest.json to reference PNG files

2. **Image Size**: Large images may slow down encoding
   - Recommended: images < 500KB

3. **Browser Compatibility**: Designed for Chrome 88+
   - Manifest V3 requires modern Chrome version

## Troubleshooting

### Extension Not Loading
- Ensure manifest.json has valid JSON syntax
- Check Chrome version (must be 88+)
- Look for errors in chrome://extensions/ page

### Icons Not Showing
- SVG icons require Chrome 91+
- Try reloading the extension
- Check console for errors

### Copy Not Working
- Ensure you're on HTTPS or localhost
- Check clipboard permissions
- Try clicking the copy button again

## File Structure Verification

All required files should be present:
```
base64-toolkit/
├── manifest.json       ✓
├── popup.html          ✓
├── popup.css           ✓
├── popup.js            ✓
├── background.js       ✓
├── README.md           ✓
├── TESTING.md          ✓ (this file)
└── icons/
    ├── icon16.svg      ✓
    ├── icon48.svg      ✓
    └── icon128.svg     ✓
```

Total code size: ~15KB (excluding icons)

## Next Steps

After successful testing:
1. Consider publishing to Chrome Web Store
2. Add more features if needed:
   - Keyboard shortcuts
   - Context menu integration
   - File save/export options
   - History of recent encodings

## Performance Notes

- All processing is local (no network calls)
- No external dependencies
- Fast and responsive
- Privacy-protected (data never leaves browser)
