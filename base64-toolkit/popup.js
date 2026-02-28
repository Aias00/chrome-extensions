// DOM Elements
const tabs = document.querySelectorAll('.tab');
const tabContents = document.querySelectorAll('.tab-content');

// Text encoding elements
const textInput = document.getElementById('text-input');
const textEncoding = document.getElementById('text-encoding');
const encodeTextBtn = document.getElementById('encode-text');
const textEncodedOutput = document.getElementById('text-encoded-output');
const copyTextEncodedBtn = document.getElementById('copy-text-encoded');

const base64Input = document.getElementById('base64-input');
const decodeBase64Btn = document.getElementById('decode-base64');
const base64DecodedOutput = document.getElementById('base64-decoded-output');
const copyBase64DecodedBtn = document.getElementById('copy-base64-decoded');

// Image encoding elements
const imageDropZone = document.getElementById('image-drop-zone');
const imageInput = document.getElementById('image-input');
const imagePreview = document.getElementById('image-preview');
const previewImg = document.getElementById('preview-img');
const clearImageBtn = document.getElementById('clear-image');
const encodeImageBtn = document.getElementById('encode-image');
const imageEncodedOutput = document.getElementById('image-encoded-output');
const copyImageEncodedBtn = document.getElementById('copy-image-encoded');

const base64ImageInput = document.getElementById('base64-image-input');
const decodeImageBtn = document.getElementById('decode-image');
const decodedImagePreview = document.getElementById('decoded-image-preview');
const downloadDecodedImageBtn = document.getElementById('download-decoded-image');

// URL encoding elements
const urlInput = document.getElementById('url-input');
const encodeUrlBtn = document.getElementById('encode-url');
const urlEncodedOutput = document.getElementById('url-encoded-output');
const copyUrlEncodedBtn = document.getElementById('copy-url-encoded');

const urlEncodedInput = document.getElementById('url-encoded-input');
const decodeUrlBtn = document.getElementById('decode-url');
const urlDecodedOutput = document.getElementById('url-decoded-output');
const copyUrlDecodedBtn = document.getElementById('copy-url-decoded');

// State
let selectedFile = null;
let decodedImageData = null;

// Tab switching
tabs.forEach(tab => {
  tab.addEventListener('click', () => {
    const tabId = tab.dataset.tab;
    
    tabs.forEach(t => t.classList.remove('active'));
    tabContents.forEach(c => c.classList.remove('active'));
    
    tab.classList.add('active');
    document.getElementById(`${tabId}-tab`).classList.add('active');
  });
});

// ==================== Text Encoding Functions ====================

// Text to Base64 encoding
function textToBase64(text, encoding = 'utf-8') {
  try {
    if (encoding === 'ascii') {
      return btoa(unescape(encodeURIComponent(text)));
    }
    // UTF-8 encoding
    return btoa(unescape(encodeURIComponent(text)));
  } catch (error) {
    throw new Error('Failed to encode text: ' + error.message);
  }
}

// Base64 to Text decoding
function base64ToText(base64, encoding = 'utf-8') {
  try {
    if (encoding === 'ascii') {
      return decodeURIComponent(escape(atob(base64)));
    }
    // UTF-8 decoding
    return decodeURIComponent(escape(atob(base64)));
  } catch (error) {
    throw new Error('Failed to decode Base64: ' + error.message);
  }
}

// Event listeners for text encoding
encodeTextBtn.addEventListener('click', () => {
  const text = textInput.value;
  if (!text.trim()) {
    textEncodedOutput.value = '';
    return;
  }
  
  try {
    const encoding = textEncoding.value;
    const encoded = textToBase64(text, encoding);
    textEncodedOutput.value = encoded;
  } catch (error) {
    textEncodedOutput.value = 'Error: ' + error.message;
  }
});

decodeBase64Btn.addEventListener('click', () => {
  const base64 = base64Input.value.trim();
  if (!base64) {
    base64DecodedOutput.value = '';
    return;
  }
  
  try {
    const encoding = textEncoding.value;
    const decoded = base64ToText(base64, encoding);
    base64DecodedOutput.value = decoded;
  } catch (error) {
    base64DecodedOutput.value = 'Error: ' + error.message;
  }
});

// ==================== Image Encoding Functions ====================

// Drag and drop handling
imageDropZone.addEventListener('click', () => {
  imageInput.click();
});

imageDropZone.addEventListener('dragover', (e) => {
  e.preventDefault();
  imageDropZone.classList.add('drag-over');
});

imageDropZone.addEventListener('dragleave', () => {
  imageDropZone.classList.remove('drag-over');
});

imageDropZone.addEventListener('drop', (e) => {
  e.preventDefault();
  imageDropZone.classList.remove('drag-over');
  
  const files = e.dataTransfer.files;
  if (files.length > 0 && files[0].type.startsWith('image/')) {
    handleImageFile(files[0]);
  }
});

imageInput.addEventListener('change', (e) => {
  if (e.target.files.length > 0) {
    handleImageFile(e.target.files[0]);
  }
});

function handleImageFile(file) {
  selectedFile = file;
  
  // Show preview
  const reader = new FileReader();
  reader.onload = (e) => {
    previewImg.src = e.target.result;
    imageDropZone.classList.add('hidden');
    imagePreview.classList.remove('hidden');
    encodeImageBtn.disabled = false;
  };
  reader.readAsDataURL(file);
}

clearImageBtn.addEventListener('click', () => {
  selectedFile = null;
  previewImg.src = '';
  imagePreview.classList.add('hidden');
  imageDropZone.classList.remove('hidden');
  encodeImageBtn.disabled = true;
  imageEncodedOutput.value = '';
  imageInput.value = '';
});

encodeImageBtn.addEventListener('click', () => {
  if (!selectedFile) return;
  
  const reader = new FileReader();
  reader.onload = (e) => {
    imageEncodedOutput.value = e.target.result;
  };
  reader.onerror = () => {
    imageEncodedOutput.value = 'Error: Failed to read image file';
  };
  reader.readAsDataURL(selectedFile);
});

// Base64 to Image decoding
decodeImageBtn.addEventListener('click', () => {
  const base64Data = base64ImageInput.value.trim();
  
  if (!base64Data) {
    decodedImagePreview.innerHTML = '<p class="placeholder-text">Decoded image will appear here...</p>';
    downloadDecodedImageBtn.disabled = true;
    decodedImageData = null;
    return;
  }
  
  // Validate Base64 image data
  if (!base64Data.startsWith('data:image/')) {
    decodedImagePreview.innerHTML = '<p class="placeholder-text" style="color: #e74c3c;">Error: Invalid image data URL. Must start with "data:image/"</p>';
    downloadDecodedImageBtn.disabled = true;
    decodedImageData = null;
    return;
  }
  
  try {
    // Create image element
    const img = document.createElement('img');
    img.src = base64Data;
    
    img.onload = () => {
      decodedImagePreview.innerHTML = '';
      decodedImagePreview.appendChild(img);
      decodedImageData = base64Data;
      downloadDecodedImageBtn.disabled = false;
    };
    
    img.onerror = () => {
      decodedImagePreview.innerHTML = '<p class="placeholder-text" style="color: #e74c3c;">Error: Failed to decode image. Invalid Base64 data.</p>';
      downloadDecodedImageBtn.disabled = true;
      decodedImageData = null;
    };
  } catch (error) {
    decodedImagePreview.innerHTML = `<p class="placeholder-text" style="color: #e74c3c;">Error: ${error.message}</p>`;
    downloadDecodedImageBtn.disabled = true;
    decodedImageData = null;
  }
});

downloadDecodedImageBtn.addEventListener('click', () => {
  if (!decodedImageData) return;
  
  const link = document.createElement('a');
  link.href = decodedImageData;
  link.download = 'decoded-image.png';
  link.click();
});

// ==================== URL Encoding Functions ====================

encodeUrlBtn.addEventListener('click', () => {
  const text = urlInput.value;
  if (!text) {
    urlEncodedOutput.value = '';
    return;
  }
  
  try {
    urlEncodedOutput.value = encodeURIComponent(text);
  } catch (error) {
    urlEncodedOutput.value = 'Error: ' + error.message;
  }
});

decodeUrlBtn.addEventListener('click', () => {
  const encoded = urlEncodedInput.value.trim();
  if (!encoded) {
    urlDecodedOutput.value = '';
    return;
  }
  
  try {
    urlDecodedOutput.value = decodeURIComponent(encoded);
  } catch (error) {
    urlDecodedOutput.value = 'Error: Invalid URL-encoded string';
  }
});

// ==================== Copy to Clipboard ====================

function copyToClipboard(text, button) {
  navigator.clipboard.writeText(text).then(() => {
    // Visual feedback
    const originalText = button.textContent;
    button.textContent = '✓ Copied!';
    button.classList.add('copied');
    
    setTimeout(() => {
      button.textContent = originalText;
      button.classList.remove('copied');
    }, 2000);
  }).catch(err => {
    console.error('Failed to copy:', err);
  });
}

// Copy button event listeners
document.querySelectorAll('.copy-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const targetId = btn.dataset.target;
    const textarea = document.getElementById(targetId);
    if (textarea && textarea.value) {
      copyToClipboard(textarea.value, btn);
    }
  });
});

// ==================== Auto-resize textareas ====================

document.querySelectorAll('textarea').forEach(textarea => {
  textarea.addEventListener('input', () => {
    textarea.style.height = 'auto';
    textarea.style.height = Math.min(textarea.scrollHeight, 200) + 'px';
  });
});

// Initialize
console.log('Base64 Toolkit loaded successfully!');
