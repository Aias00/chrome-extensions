# Base64 Toolkit

A comprehensive Chrome extension for Base64 encoding/decoding operations.

## Features

- ✅ Text ↔ Base64 encoding/decoding
- ✅ Image ↔ Base64 encoding/decoding
- ✅ URL encoding/decoding
- ✅ Drag-and-drop file upload
- ✅ One-click copy to clipboard
- ✅ Multiple encoding support (UTF-8, ASCII)
- ✅ 100% local processing (privacy-protected)
- ✅ Modern, clean UI

## Installation

### Method 1: Load as Unpacked Extension (Developer Mode)

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable "Developer mode" in the top right corner
3. Click "Load unpacked"
4. Select the `base64-toolkit` folder
5. The extension icon should appear in your toolbar

### Method 2: Generate PNG Icons (if needed)

The extension comes with SVG icons, but you can generate PNG versions:

1. Open `icon-generator.html` in Chrome
2. Click "Generate & Download All Icons"
3. Move the downloaded PNG files to the `icons/` folder
4. Reload the extension in `chrome://extensions/`

## Usage

### Text Encoding/Decoding

1. Click the extension icon
2. Select the "Text" tab
3. Enter text in the input field
4. Choose encoding format (UTF-8 or ASCII)
5. Click "Encode to Base64" or "Decode to Text"
6. Copy the result using the copy button

### Image Encoding/Decoding

1. Select the "Image" tab
2. Drag and drop an image or click to select
3. Click "Convert to Base64" to get the Data URL
4. For decoding, paste a Base64 image data URL and click "Decode Image"

### URL Encoding/Decoding

1. Select the "URL" tab
2. Enter text or URL-encoded text
3. Click "Encode URL" or "Decode URL" as needed

## Technical Details

- **Manifest Version:** 3
- **Permissions:** None (all processing is local)
- **File Size:** ~15KB (excluding icons)
- **Browser Support:** Chrome 88+

## File Structure

```
base64-toolkit/
├── manifest.json          # Extension manifest (Manifest V3)
├── popup.html            # Main UI
├── popup.css             # Styling
├── popup.js              # Core functionality
├── background.js         # Background script
├── icons/                # Extension icons
│   ├── icon16.svg
│   ├── icon48.svg
│   └── icon128.svg
├── README.md             # This file
├── icon-generator.html   # Tool to generate PNG icons
└── convert-icons.js      # Node.js script for icon generation
```

## Privacy

All encoding/decoding operations are performed locally in your browser. No data is sent to any server. Your privacy is protected.

## Development

The extension is built with vanilla JavaScript using:
- `btoa()` / `atob()` for Base64 operations
- `FileReader API` for file handling
- `Canvas API` for icon generation
- No external dependencies

## License

MIT License - feel free to use and modify as needed.

## Changelog

### v1.0.0 (2026-02-27)
- Initial release
- Text Base64 encoding/decoding
- Image Base64 encoding/decoding
- URL encoding/decoding
- Drag-and-drop support
- Copy to clipboard functionality
