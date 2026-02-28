(() => {
  if (window.__iconFinderInjected) {
    return;
  }
  window.__iconFinderInjected = true;

  function sanitizeName(raw, fallback) {
    const text = (raw || '').trim();
    const cleaned = text.replace(/\s+/g, '-').replace(/[^a-zA-Z0-9_-]/g, '').toLowerCase();
    return cleaned || fallback;
  }

  function collectReferenceIdsFromValue(value, refs) {
    if (!value || typeof value !== 'string') {
      return;
    }
    const urlRefRegex = /url\(\s*['"]?#([^)"'\s]+)['"]?\s*\)/g;
    let match = null;
    while ((match = urlRefRegex.exec(value))) {
      if (match[1]) {
        refs.add(match[1]);
      }
    }

    const directHash = value.match(/^#([A-Za-z_][\w:.-]*)$/);
    if (directHash && directHash[1]) {
      refs.add(directHash[1]);
    }
  }

  function collectReferencedIds(root) {
    const refs = new Set();
    if (!root) {
      return refs;
    }
    const nodes = [root, ...Array.from(root.querySelectorAll('*'))];
    nodes.forEach((node) => {
      if (!node.attributes) {
        return;
      }
      Array.from(node.attributes).forEach((attr) => {
        collectReferenceIdsFromValue(attr.value, refs);
      });
    });
    return refs;
  }

  function ensureDefs(svgRoot) {
    let defs = svgRoot.querySelector('defs');
    if (!defs) {
      defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
      svgRoot.insertBefore(defs, svgRoot.firstChild);
    }
    return defs;
  }

  function inlineReferencedDefinitions(originalSvg, clonedSvg) {
    const defs = ensureDefs(clonedSvg);
    const allowedTags = new Set([
      'defs',
      'symbol',
      'path',
      'g',
      'lineargradient',
      'radialgradient',
      'pattern',
      'clippath',
      'mask',
      'filter',
      'marker',
      'image',
    ]);

    const queue = Array.from(collectReferencedIds(clonedSvg));
    const seen = new Set(queue);

    while (queue.length > 0) {
      const refId = queue.shift();
      if (!refId) {
        continue;
      }
      if (clonedSvg.querySelector(`[id="${refId.replace(/"/g, '\\"')}"]`)) {
        continue;
      }

      const sourceNode =
        originalSvg.querySelector(`[id="${refId.replace(/"/g, '\\"')}"]`) ||
        document.getElementById(refId);
      if (!sourceNode || !sourceNode.tagName) {
        continue;
      }

      const tagName = sourceNode.tagName.toLowerCase();
      if (!allowedTags.has(tagName)) {
        continue;
      }

      const sourceClone = sourceNode.cloneNode(true);
      defs.appendChild(sourceClone);

      const nestedRefs = collectReferencedIds(sourceClone);
      nestedRefs.forEach((nestedId) => {
        if (!seen.has(nestedId)) {
          seen.add(nestedId);
          queue.push(nestedId);
        }
      });
    }
  }

  function normalizeSvg(svgEl) {
    const clone = svgEl.cloneNode(true);
    clone.querySelectorAll('script').forEach((node) => node.remove());
    inlineReferencedDefinitions(svgEl, clone);
    if (!clone.getAttribute('xmlns')) {
      clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    }
    if (!clone.getAttribute('width')) {
      clone.setAttribute('width', '24');
    }
    if (!clone.getAttribute('height')) {
      clone.setAttribute('height', '24');
    }
    const svg = clone.outerHTML;
    return {
      svg,
      size: new Blob([svg]).size,
    };
  }

  function iconfontToSvg(element, char) {
    const style = getComputedStyle(element);
    const color = style.color || '#111827';
    const fontFamily = style.fontFamily || 'sans-serif';
    const fontWeight = style.fontWeight || '400';
    const svg =
      `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">` +
      `<rect width="24" height="24" fill="transparent"/>` +
      `<text x="12" y="17" text-anchor="middle" font-size="16" font-family="${fontFamily}" font-weight="${fontWeight}" fill="${color}">${char}</text>` +
      `</svg>`;
    return {
      svg,
      size: new Blob([svg]).size,
    };
  }

  function extractIcons() {
    const icons = [];
    const seen = new Set();

    const svgs = Array.from(document.querySelectorAll('svg'));
    svgs.forEach((svgEl, index) => {
      const normalized = normalizeSvg(svgEl);
      if (seen.has(normalized.svg)) {
        return;
      }
      seen.add(normalized.svg);
      const id = svgEl.getAttribute('id');
      const label = svgEl.getAttribute('aria-label');
      const cls = svgEl.getAttribute('class');
      icons.push({
        name: sanitizeName(id || label || cls || `svg-icon-${index + 1}`, `svg-icon-${index + 1}`),
        type: 'svg',
        svg: normalized.svg,
        size: normalized.size,
      });
    });

    const iconfontCandidates = Array.from(
      document.querySelectorAll('i, span, em, div, button, a')
    ).filter((el) => {
      const cls = el.className || '';
      if (typeof cls !== 'string') {
        return false;
      }
      return /(icon|fa-|material-icons|iconfont)/i.test(cls);
    });

    iconfontCandidates.slice(0, 120).forEach((el, index) => {
      const text = (el.textContent || '').trim();
      const char = text.length > 0 && text.length <= 2 ? text[0] : '';
      if (!char) {
        return;
      }
      const normalized = iconfontToSvg(el, char);
      if (seen.has(normalized.svg)) {
        return;
      }
      seen.add(normalized.svg);
      icons.push({
        name: sanitizeName(el.className || `font-icon-${index + 1}`, `font-icon-${index + 1}`),
        type: 'iconfont',
        svg: normalized.svg,
        size: normalized.size,
      });
    });

    return icons;
  }

  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (!message || message.action !== 'extractIcons') {
      return;
    }
    try {
      const icons = extractIcons();
      sendResponse({ icons });
    } catch (error) {
      sendResponse({ icons: [], error: String(error) });
    }
  });
})();
