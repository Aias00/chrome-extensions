// Icon Finder - Popup Script
// Handles UI interactions, icon display, and communication with content script

class IconFinder {
  constructor() {
    this.icons = [];
    this.selectedIcons = new Set();
    this.currentIcon = null;
    this.init();
  }

  async init() {
    this.setupEventListeners();
    await this.loadIcons();
  }

  setupEventListeners() {
    // Refresh button
    document.getElementById('refreshBtn').addEventListener('click', () => {
      this.loadIcons();
    });

    // Search and filter
    document.getElementById('searchInput').addEventListener('input', (e) => {
      this.filterIcons(e.target.value);
    });

    document.getElementById('filterType').addEventListener('change', (e) => {
      this.filterIcons(document.getElementById('searchInput').value, e.target.value);
    });

    // Selection buttons
    document.getElementById('selectAllBtn').addEventListener('click', () => {
      this.selectAll();
    });

    document.getElementById('deselectAllBtn').addEventListener('click', () => {
      this.deselectAll();
    });

    // Download selected
    document.getElementById('downloadSelectedBtn').addEventListener('click', () => {
      this.downloadSelected();
    });

    // Modal controls
    document.getElementById('closeModal').addEventListener('click', () => {
      this.closeModal();
    });

    document.querySelector('.modal-backdrop').addEventListener('click', () => {
      this.closeModal();
    });

    // Preview actions
    document.getElementById('copySvgBtn').addEventListener('click', () => {
      this.copySvg();
    });

    document.getElementById('downloadBtn').addEventListener('click', () => {
      this.downloadCurrentIcon();
    });

    document.getElementById('optimizeBtn').addEventListener('click', () => {
      this.optimizeCurrentIcon();
    });

    document.getElementById('copyCodeBtn').addEventListener('click', () => {
      this.copyCode();
    });

    // PNG conversion dropdown
    const convertBtn = document.getElementById('convertBtn');
    const pngSizeMenu = document.getElementById('pngSizeMenu');

    convertBtn.addEventListener('click', () => {
      pngSizeMenu.classList.toggle('hidden');
    });

    pngSizeMenu.querySelectorAll('button').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const size = parseInt(e.target.dataset.size);
        this.convertToPng(size);
        pngSizeMenu.classList.add('hidden');
      });
    });

    // Close dropdown when clicking outside
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.dropdown')) {
        pngSizeMenu.classList.add('hidden');
      }
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        this.closeModal();
      }
    });
  }

  async loadIcons() {
    this.showLoading();

    try {
      // Get current tab
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

      // Inject content script if needed
      try {
        await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          files: ['content.js']
        });
      } catch (e) {
        // Script might already be injected
      }

      // Request icons from content script
      chrome.tabs.sendMessage(tab.id, { action: 'extractIcons' }, (response) => {
        if (chrome.runtime.lastError) {
          console.error('Error extracting icons:', chrome.runtime.lastError);
          this.showError('Failed to extract icons. Please refresh the page and try again.');
          return;
        }

        if (response && response.icons) {
          this.icons = response.icons;
          this.displayIcons();
        } else {
          this.showEmpty();
        }
      });
    } catch (error) {
      console.error('Error loading icons:', error);
      this.showError('Failed to load icons. Please try again.');
    }
  }

  showLoading() {
    document.getElementById('loadingState').classList.remove('hidden');
    document.getElementById('emptyState').classList.add('hidden');
    document.getElementById('iconGrid').classList.add('hidden');
    document.getElementById('actionsBar').classList.add('hidden');
  }

  showEmpty() {
    document.getElementById('loadingState').classList.add('hidden');
    document.getElementById('emptyState').classList.remove('hidden');
    document.getElementById('iconGrid').classList.add('hidden');
    document.getElementById('actionsBar').classList.add('hidden');
    this.updateStats();
  }

  showError(message) {
    this.showToast(message);
    this.showEmpty();
  }

  displayIcons(icons = this.icons) {
    const grid = document.getElementById('iconGrid');
    grid.innerHTML = '';

    if (icons.length === 0) {
      this.showEmpty();
      return;
    }

    document.getElementById('loadingState').classList.add('hidden');
    document.getElementById('emptyState').classList.add('hidden');
    grid.classList.remove('hidden');
    document.getElementById('actionsBar').classList.remove('hidden');

    icons.forEach((icon, index) => {
      const iconIndex = this.icons.indexOf(icon);
      const item = document.createElement('div');
      item.className = 'icon-item';
      item.dataset.index = iconIndex;
      item.tabIndex = 0;
      item.setAttribute('role', 'button');
      item.setAttribute('aria-label', `Select ${icon.name || `Icon ${index + 1}`}`);

      if (this.selectedIcons.has(iconIndex)) {
        item.classList.add('selected');
        item.setAttribute('aria-pressed', 'true');
      } else {
        item.setAttribute('aria-pressed', 'false');
      }

      const preview = document.createElement('div');
      preview.className = 'icon-preview';
      preview.innerHTML = icon.svg;

      const label = document.createElement('div');
      label.className = 'icon-label';
      label.textContent = icon.name || `Icon ${index + 1}`;

      if (icon.type === 'iconfont') {
        const badge = document.createElement('span');
        badge.className = 'icon-badge';
        badge.textContent = 'Font';
        item.appendChild(badge);
      }

      item.appendChild(preview);
      item.appendChild(label);

      // Click to toggle selection. Preview is now explicit via double-click.
      item.addEventListener('click', (e) => {
        if (e.defaultPrevented) return;
        this.toggleSelection(iconIndex);
      });

      // Double-click to preview
      item.addEventListener('dblclick', () => {
        this.showPreview(iconIndex);
      });

      item.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          this.showPreview(iconIndex);
          return;
        }
        if (e.key === ' ' || e.key === 'Spacebar') {
          e.preventDefault();
          this.toggleSelection(iconIndex);
        }
      });

      grid.appendChild(item);
    });

    this.updateStats();
  }

  filterIcons(searchTerm, type = 'all') {
    let filtered = this.icons;

    // Filter by type
    if (type !== 'all') {
      filtered = filtered.filter(icon => icon.type === type);
    }

    // Filter by search term
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(icon => 
        (icon.name && icon.name.toLowerCase().includes(term)) ||
        (icon.svg && icon.svg.toLowerCase().includes(term))
      );
    }

    this.displayIcons(filtered);
  }

  toggleSelection(index) {
    if (this.selectedIcons.has(index)) {
      this.selectedIcons.delete(index);
    } else {
      this.selectedIcons.add(index);
    }

    const item = document.querySelector(`.icon-item[data-index="${index}"]`);
    if (item) {
      item.classList.toggle('selected');
    }

    this.updateStats();
  }

  selectAll() {
    this.icons.forEach((_, index) => {
      this.selectedIcons.add(index);
    });
    this.displayIcons();
  }

  deselectAll() {
    this.selectedIcons.clear();
    this.displayIcons();
  }

  updateStats() {
    const totalCount = this.icons.length;
    const selectedCount = this.selectedIcons.size;

    document.getElementById('iconCount').textContent = `${totalCount} icon${totalCount !== 1 ? 's' : ''} found`;
    document.getElementById('selectedCount').textContent = `${selectedCount} selected`;

    document.getElementById('downloadSelectedBtn').disabled = selectedCount === 0;
  }

  showPreview(index) {
    this.currentIcon = this.icons[index];
    const icon = this.currentIcon;

    // Display icon
    document.getElementById('previewIcon').innerHTML = icon.svg;

    // Display info
    document.getElementById('previewType').textContent = icon.type === 'svg' ? 'SVG' : 'Icon Font';
    document.getElementById('previewSize').textContent = this.formatBytes(icon.size || 0);

    // Calculate dimensions
    const parser = new DOMParser();
    const doc = parser.parseFromString(icon.svg, 'image/svg+xml');
    const svgElement = doc.querySelector('svg');
    if (svgElement) {
      const width = svgElement.getAttribute('width') || 'auto';
      const height = svgElement.getAttribute('height') || 'auto';
      const viewBox = svgElement.getAttribute('viewBox');
      document.getElementById('previewDimensions').textContent = viewBox ? `ViewBox: ${viewBox}` : `${width} × ${height}`;
    } else {
      document.getElementById('previewDimensions').textContent = '-';
    }

    // Display SVG code
    document.getElementById('svgCode').value = icon.svg;

    // Show modal
    document.getElementById('previewModal').classList.remove('hidden');
  }

  closeModal() {
    document.getElementById('previewModal').classList.add('hidden');
    this.currentIcon = null;
  }

  copySvg() {
    if (!this.currentIcon) return;
    
    const svgText = this.currentIcon.svg;
    navigator.clipboard.writeText(svgText).then(() => {
      this.showToast('SVG copied to clipboard!');
    }).catch(err => {
      console.error('Failed to copy:', err);
      this.showToast('Failed to copy SVG');
    });
  }

  copyCode() {
    const code = document.getElementById('svgCode').value;
    navigator.clipboard.writeText(code).then(() => {
      this.showToast('Code copied to clipboard!');
    }).catch(err => {
      console.error('Failed to copy:', err);
      this.showToast('Failed to copy code');
    });
  }

  async downloadCurrentIcon() {
    if (!this.currentIcon) return;
    
    const blob = new Blob([this.currentIcon.svg], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const filename = this.sanitizeFilename(this.currentIcon.name || 'icon') + '.svg';

    try {
      await chrome.downloads.download({
        url: url,
        filename: filename,
        saveAs: true
      });
      this.showToast('Download started!');
    } catch (error) {
      console.error('Download error:', error);
      this.showToast('Failed to download icon');
    }
  }

  async downloadSelected() {
    if (this.selectedIcons.size === 0) return;

    const selectedIconsArray = Array.from(this.selectedIcons).map(index => this.icons[index]);

    for (let i = 0; i < selectedIconsArray.length; i++) {
      const icon = selectedIconsArray[i];
      const blob = new Blob([icon.svg], { type: 'image/svg+xml' });
      const url = URL.createObjectURL(blob);
      const filename = `icons/${this.sanitizeFilename(icon.name || `icon-${i + 1}`)}.svg`;

      try {
        await chrome.downloads.download({
          url: url,
          filename: filename,
          saveAs: false
        });
      } catch (error) {
        console.error('Download error:', error);
      }
    }

    this.showToast(`Downloading ${selectedIconsArray.length} icons...`);
  }

  async convertToPng(size) {
    if (!this.currentIcon) return;

    const svgText = this.currentIcon.svg;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    // Create image from SVG
    const img = new Image();
    const blob = new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);

    img.onload = async () => {
      // Draw white background for transparency
      ctx.fillStyle = 'transparent';
      ctx.fillRect(0, 0, size, size);

      // Calculate scaling to fit in canvas while maintaining aspect ratio
      const scale = Math.min(size / img.width, size / img.height);
      const x = (size - img.width * scale) / 2;
      const y = (size - img.height * scale) / 2;

      ctx.drawImage(img, x, y, img.width * scale, img.height * scale);

      // Convert to PNG
      canvas.toBlob(async (pngBlob) => {
        const pngUrl = URL.createObjectURL(pngBlob);
        const filename = this.sanitizeFilename(this.currentIcon.name || 'icon') + `-${size}px.png`;

        try {
          await chrome.downloads.download({
            url: pngUrl,
            filename: filename,
            saveAs: true
          });
          this.showToast(`PNG (${size}x${size}) downloaded!`);
        } catch (error) {
          console.error('Download error:', error);
          this.showToast('Failed to download PNG');
        }

        URL.revokeObjectURL(pngUrl);
      }, 'image/png');

      URL.revokeObjectURL(url);
    };

    img.onerror = () => {
      this.showToast('Failed to convert SVG to PNG');
      URL.revokeObjectURL(url);
    };

    img.src = url;
  }

  optimizeCurrentIcon() {
    if (!this.currentIcon) return;

    // Simple SVG optimization
    let optimized = this.currentIcon.svg;

    // Remove unnecessary whitespace
    optimized = optimized.replace(/\s+/g, ' ');
    optimized = optimized.replace(/>\s+</g, '><');

    // Remove comments
    optimized = optimized.replace(/<!--[\s\S]*?-->/g, '');

    // Remove unnecessary attributes
    const unnecessaryAttrs = ['xmlns:xlink', 'xml:space', 'enable-background'];
    unnecessaryAttrs.forEach(attr => {
      const regex = new RegExp(`\\s*${attr}="[^"]*"`, 'g');
      optimized = optimized.replace(regex, '');
    });

    // Remove empty elements
    optimized = optimized.replace(/<(path|circle|rect|line|polyline|polygon|ellipse)\s*\/>/g, '');

    // Trim
    optimized = optimized.trim();

    // Update current icon and display
    this.currentIcon.svg = optimized;
    document.getElementById('previewIcon').innerHTML = optimized;
    document.getElementById('svgCode').value = optimized;

    this.showToast('SVG optimized!');
  }

  sanitizeFilename(name) {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9\-_]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '')
      .substring(0, 50);
  }

  formatBytes(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  }

  showToast(message) {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');

    toastMessage.textContent = message;
    toast.classList.remove('hidden');

    setTimeout(() => {
      toast.classList.add('hidden');
    }, 3000);
  }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  new IconFinder();
});
