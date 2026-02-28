# UUID Generator (Chrome Extension)

Developer utility extension for generating UUID/GUID values quickly.

## Features

- UUID v4 generation (`crypto.randomUUID()`)
- UUID v1 generation (time-based implementation)
- Batch generation (1-500)
- Copy latest UUID / copy all output
- Persistent local history (`chrome.storage.local`)

## Local test

1. Open `chrome://extensions`
2. Enable Developer Mode
3. Click `Load unpacked`
4. Select this folder
5. Open popup and generate UUID values

## Notes

- History is stored locally in browser extension storage.
- Copy uses Clipboard API with fallback to `document.execCommand('copy')`.
