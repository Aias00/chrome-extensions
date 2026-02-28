// Background script for Base64 Toolkit
// Currently minimal - can be extended for future features

chrome.runtime.onInstalled.addListener(() => {
  console.log('Base64 Toolkit extension installed');
});

// Can be used for context menu integration or keyboard shortcuts in the future
