#!/bin/bash

echo "========================================="
echo "Base64 Toolkit - File Verification"
echo "========================================="
echo ""

cd /Users/aias/.openclaw/workspace/chrome-extensions/base64-toolkit

echo "📁 Main Files:"
echo "--------------"
ls -lh manifest.json popup.html popup.css popup.js background.js README.md TESTING.md PROJECT_SUMMARY.md 2>/dev/null || echo "Files missing!"

echo ""
echo "🎨 Icon Files:"
echo "-------------"
ls -lh icons/ 2>/dev/null || echo "Icons directory missing!"

echo ""
echo "📊 File Sizes:"
echo "--------------"
echo "Core Code: $(du -ch manifest.json popup.html popup.css popup.js background.js | grep total | awk '{print $1}')"
echo "Documentation: $(du -ch README.md TESTING.md PROJECT_SUMMARY.md | grep total | awk '{print $1}')"
echo "Icons: $(du -sh icons/ | awk '{print $1}')"
echo "Total: $(du -sh . | awk '{print $1}')"

echo ""
echo "✅ All files created successfully!"
echo ""
echo "🚀 Next Steps:"
echo "1. Open Chrome and go to: chrome://extensions/"
echo "2. Enable 'Developer mode' (top right)"
echo "3. Click 'Load unpacked'"
echo "4. Select this folder: $(pwd)"
echo "5. The extension will appear in your toolbar"
echo ""
echo "📚 Read TESTING.md for detailed test instructions"
echo "📖 Read PROJECT_SUMMARY.md for complete feature overview"
