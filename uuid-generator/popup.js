const HISTORY_KEY = "uuidGeneratorHistory";
const MAX_HISTORY = 30;
const UUID_EPOCH_OFFSET_MS = 12219292800000;

const el = {
  versionSelect: document.getElementById("versionSelect"),
  batchCount: document.getElementById("batchCount"),
  generateBtn: document.getElementById("generateBtn"),
  copyLatestBtn: document.getElementById("copyLatestBtn"),
  copyAllBtn: document.getElementById("copyAllBtn"),
  clearHistoryBtn: document.getElementById("clearHistoryBtn"),
  output: document.getElementById("output"),
  status: document.getElementById("status"),
  historyList: document.getElementById("historyList")
};

let historyItems = [];
let lastBatch = [];

const v1State = {
  lastMSecs: 0,
  lastNSecs: 0,
  clockseq: randomInt(0, 0x3fff),
  node: crypto.getRandomValues(new Uint8Array(6))
};

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function hex(value, length) {
  return value.toString(16).padStart(length, "0");
}

function showStatus(message, isError = false) {
  el.status.textContent = message;
  el.status.className = `status${isError ? " error" : ""}`;
}

function normalizeBatchCount(raw) {
  const count = Number.parseInt(raw, 10);
  if (Number.isNaN(count)) {
    return 1;
  }
  return Math.max(1, Math.min(500, count));
}

function generateUuidV4() {
  return crypto.randomUUID();
}

function generateUuidV1() {
  let msecs = Date.now();
  let nsecs = v1State.lastNSecs + 1;

  const dt = msecs - v1State.lastMSecs + (nsecs - v1State.lastNSecs) / 10000;
  if (dt < 0) {
    v1State.clockseq = (v1State.clockseq + 1) & 0x3fff;
  }
  if (dt < 0 || msecs > v1State.lastMSecs) {
    nsecs = 0;
  }
  if (nsecs >= 10000) {
    msecs += 1;
    nsecs = 0;
  }

  v1State.lastMSecs = msecs;
  v1State.lastNSecs = nsecs;

  const timestamp = BigInt(msecs + UUID_EPOCH_OFFSET_MS) * 10000n + BigInt(nsecs);
  const timeLow = Number(timestamp & 0xffffffffn);
  const timeMid = Number((timestamp >> 32n) & 0xffffn);
  const timeHi = Number((timestamp >> 48n) & 0x0fffn) | 0x1000;

  const clockSeqHi = ((v1State.clockseq >> 8) & 0x3f) | 0x80;
  const clockSeqLow = v1State.clockseq & 0xff;

  let nodeHex = "";
  for (const value of v1State.node) {
    nodeHex += hex(value, 2);
  }

  return `${hex(timeLow, 8)}-${hex(timeMid, 4)}-${hex(timeHi, 4)}-${hex(clockSeqHi, 2)}${hex(clockSeqLow, 2)}-${nodeHex}`;
}

function generateBatch(version, count) {
  const output = [];
  for (let i = 0; i < count; i += 1) {
    output.push(version === "v1" ? generateUuidV1() : generateUuidV4());
  }
  return output;
}

async function copyText(text) {
  if (!text) {
    throw new Error("Nothing to copy");
  }

  try {
    await navigator.clipboard.writeText(text);
    return;
  } catch (_error) {
    const node = document.createElement("textarea");
    node.value = text;
    node.style.position = "fixed";
    node.style.opacity = "0";
    document.body.appendChild(node);
    node.select();
    const ok = document.execCommand("copy");
    node.remove();
    if (!ok) {
      throw new Error("Clipboard API unavailable");
    }
  }
}

function formatDate(ts) {
  const dt = new Date(ts);
  return `${dt.toLocaleDateString()} ${dt.toLocaleTimeString()}`;
}

function renderHistory() {
  if (!historyItems.length) {
    el.historyList.innerHTML = "<li class='meta'>No history yet</li>";
    return;
  }

  const html = historyItems
    .map((item) => {
      const preview = item.values[0] || "";
      return `
        <li class="history-item" data-id="${item.id}">
          <div class="meta">${item.version.toUpperCase()} | count=${item.count} | ${formatDate(item.createdAt)}</div>
          <div class="preview">${preview}</div>
          <div class="history-actions">
            <button data-action="load">Load</button>
            <button data-action="copy">Copy Batch</button>
          </div>
        </li>
      `;
    })
    .join("");

  el.historyList.innerHTML = html;
}

async function saveHistory() {
  await chrome.storage.local.set({ [HISTORY_KEY]: historyItems });
}

async function loadHistory() {
  const result = await chrome.storage.local.get([HISTORY_KEY]);
  const stored = Array.isArray(result[HISTORY_KEY]) ? result[HISTORY_KEY] : [];
  historyItems = stored.slice(0, MAX_HISTORY);
  renderHistory();
}

async function onGenerate() {
  const version = el.versionSelect.value;
  const count = normalizeBatchCount(el.batchCount.value);
  el.batchCount.value = String(count);

  lastBatch = generateBatch(version, count);
  el.output.value = lastBatch.join("\n");

  const item = {
    id: crypto.randomUUID(),
    version,
    count,
    createdAt: Date.now(),
    values: lastBatch
  };

  historyItems.unshift(item);
  historyItems = historyItems.slice(0, MAX_HISTORY);
  await saveHistory();
  renderHistory();
  showStatus(`Generated ${count} UUID (${version.toUpperCase()}).`);
}

async function onCopyLatest() {
  const latest = lastBatch[0] || el.output.value.split("\n").find(Boolean);
  await copyText(latest || "");
  showStatus("Latest UUID copied.");
}

async function onCopyAll() {
  const text = el.output.value.trim();
  await copyText(text);
  showStatus("All UUIDs in output copied.");
}

async function onHistoryClick(event) {
  const target = event.target;
  if (!(target instanceof HTMLElement)) {
    return;
  }

  const action = target.getAttribute("data-action");
  if (!action) {
    return;
  }

  const itemNode = target.closest(".history-item");
  const id = itemNode?.getAttribute("data-id");
  if (!id) {
    return;
  }

  const item = historyItems.find((entry) => entry.id === id);
  if (!item) {
    return;
  }

  if (action === "load") {
    lastBatch = item.values.slice();
    el.versionSelect.value = item.version;
    el.batchCount.value = String(item.count);
    el.output.value = item.values.join("\n");
    showStatus("History batch loaded.");
    return;
  }

  if (action === "copy") {
    await copyText(item.values.join("\n"));
    showStatus("History batch copied.");
  }
}

async function onClearHistory() {
  historyItems = [];
  await saveHistory();
  renderHistory();
  showStatus("History cleared.");
}

async function withErrorHandling(fn) {
  try {
    await fn();
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected error";
    showStatus(message, true);
  }
}

el.generateBtn.addEventListener("click", () => withErrorHandling(onGenerate));
el.copyLatestBtn.addEventListener("click", () => withErrorHandling(onCopyLatest));
el.copyAllBtn.addEventListener("click", () => withErrorHandling(onCopyAll));
el.clearHistoryBtn.addEventListener("click", () => withErrorHandling(onClearHistory));
el.historyList.addEventListener("click", (event) => withErrorHandling(() => onHistoryClick(event)));

loadHistory().catch((error) => {
  const message = error instanceof Error ? error.message : "Unable to load history";
  showStatus(message, true);
});
