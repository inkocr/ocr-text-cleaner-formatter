"use strict";

const SAMPLE_OCR_TEXT = `Page 1

Week 4 Lecture Notes -   Cognitive  Psychology
Handwritten   scan   recog-
nition often introduces broken
line wraps and   extra   spaces.

•   Working memory   holds roughly 4 to 7
chunks of active information
*   Spaced repetition improves   long-
term recall across weekly reviews
-   Dual coding combines verbal notes
with simple visual diagrams

Experiment Summary:
Condition | Recall Score | Notes
Baseline | 68% | Plain text review
Spaced   | 89% | Reviewed on Day 1, 3, 7

- 1 -`;

const inputEl = document.getElementById("ocr-input");
const countsEl = document.getElementById("stat-counts");
const statusEl = document.getElementById("stat-status");
const undoBtn = document.getElementById("btn-undo");
const historyStack = [];
const MAX_HISTORY = 25;

function updateStats() {
  const text = inputEl.value;
  const trimmed = text.trim();
  const words = trimmed ? trimmed.split(/\s+/).length : 0;
  const lines = text ? text.split(/\r?\n/).length : 0;
  countsEl.textContent = `${words} words · ${lines} lines · ${text.length} chars`;
}

function setStatus(message) {
  statusEl.textContent = message;
}

function pushHistory(prevValue) {
  if (historyStack.length === 0 || historyStack[historyStack.length - 1] !== prevValue) {
    historyStack.push(prevValue);
    if (historyStack.length > MAX_HISTORY) historyStack.shift();
  }
  undoBtn.disabled = historyStack.length === 0;
}

function applyTransform(fn, label) {
  const before = inputEl.value;
  if (!before.trim()) { setStatus("Paste text first"); return; }
  const after = fn(before);
  if (after === before) { setStatus("No changes needed"); return; }
  pushHistory(before);
  inputEl.value = after;
  updateStats();
  setStatus(label);
}

function stripPageMarkers(text) {
  return text.replace(/\r\n/g, "\n").split("\n").filter((line) => {
    const t = line.trim();
    if (/^(?:page|pg\.?|p\.)\s*\d+(?:\s*(?:of|\/)\s*\d+)?$/i.test(t)) return false;
    if (/^[-–—]\s*\d+\s*[-–—]$/.test(t)) return false;
    return true;
  }).join("\n").replace(/^\n+|\n+$/g, "");
}

function cleanSpaces(text) {
  return text
    .replace(/\r\n/g, "\n")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u00A0/g, " ")
    .split("\n")
    .map((line) => line.replace(/[ \t]{2,}/g, " ").trim())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function fixBrokenLines(text) {
  const dehyphenated = text.replace(/\r\n/g, "\n").replace(/([A-Za-z])-\n([a-z])/g, "$1$2");
  return dehyphenated.split(/\n{2,}/).map((block) => {
    const lines = block.split("\n").map((l) => l.trim()).filter(Boolean);
    if (lines.length <= 1) return lines.join("");
    if (lines.every((l) => l.includes("|") || l.includes("\t"))) return lines.join("\n");
    const out = [];
    for (const line of lines) {
      const isListStart = /^([-*•◦▪]|\d+[.)])\s+/.test(line);
      const isHeadingLike = /^#{1,6}\s+/.test(line) || line.endsWith(":");
      if (out.length === 0 || isListStart || isHeadingLike) {
        out.push(line);
      } else {
        const prev = out[out.length - 1];
        if (/[:!?]$/.test(prev) || /^#{1,6}\s+/.test(prev)) out.push(line);
        else out[out.length - 1] = `${prev} ${line}`;
      }
    }
    return out.join("\n");
  }).join("\n\n").trim();
}

function formatMarkdownBullets(text) {
  return cleanSpaces(fixBrokenLines(text)).split("\n").map((line, idx) => {
    const t = line.trim();
    if (!t) return "";
    if (/^[•◦▪*]\s+/.test(t)) return `- ${t.replace(/^[•◦▪*]\s+/, "")}`;
    if (/^-\s+/.test(t)) return t;
    if (idx === 0 && !t.includes("|") && t.length <= 80 && !/[.!?]$/.test(t)) return t.startsWith("#") ? t : `## ${t}`;
    if (t.endsWith(":") && t.length <= 60) return `### ${t.slice(0, -1)}`;
    return t;
  }).join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

function escapeCsvCell(cell) {
  const value = cell.trim();
  return /["\n,]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
}

function formatAsCsv(text) {
  return text.replace(/\r\n/g, "\n").split("\n").map((l) => l.trim()).filter(Boolean).map((line) => {
    let cells;
    if (line.includes("|")) {
      cells = line.split("|").map((c) => c.trim()).filter((_, i, arr) => !(i === 0 && arr[0] === "") && !(i === arr.length - 1 && arr[arr.length - 1] === ""));
    } else if (line.includes("\t")) {
      cells = line.split("\t");
    } else if (/\s{2,}/.test(line)) {
      cells = line.split(/\s{2,}/);
    } else if (line.includes(":") && !line.endsWith(":")) {
      const idx = line.indexOf(":");
      cells = [line.slice(0, idx), line.slice(idx + 1)];
    } else {
      cells = [line];
    }
    return cells.map(escapeCsvCell).join(",");
  }).join("\n");
}

function quickCleanAll(text) {
  return cleanSpaces(fixBrokenLines(stripPageMarkers(text)));
}

function downloadFile(content, filename, mimeType) {
  if (!content.trim()) { setStatus("Nothing to download"); return; }
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  setStatus(`Saved ${filename}`);
}

document.getElementById("btn-full-clean").addEventListener("click", () => applyTransform(quickCleanAll, "Quick clean complete"));
document.getElementById("btn-fix-lines").addEventListener("click", () => applyTransform(fixBrokenLines, "Broken lines fixed"));
document.getElementById("btn-clean-spaces").addEventListener("click", () => applyTransform(cleanSpaces, "Extra spaces cleaned"));
document.getElementById("btn-markdown").addEventListener("click", () => applyTransform(formatMarkdownBullets, "Formatted as Markdown"));
document.getElementById("btn-csv").addEventListener("click", () => applyTransform(formatAsCsv, "Converted to CSV"));
document.getElementById("btn-strip-pages").addEventListener("click", () => applyTransform(stripPageMarkers, "Page numbers stripped"));

undoBtn.addEventListener("click", () => {
  if (historyStack.length === 0) return;
  inputEl.value = historyStack.pop();
  undoBtn.disabled = historyStack.length === 0;
  updateStats();
  setStatus("Undid last change");
});

document.getElementById("btn-sample").addEventListener("click", () => {
  if (inputEl.value.trim()) pushHistory(inputEl.value);
  inputEl.value = SAMPLE_OCR_TEXT;
  updateStats();
  setStatus("Sample OCR loaded");
});

document.getElementById("btn-clear").addEventListener("click", () => {
  if (!inputEl.value) return;
  pushHistory(inputEl.value);
  inputEl.value = "";
  updateStats();
  setStatus("Cleared");
});

document.getElementById("btn-copy").addEventListener("click", async () => {
  if (!inputEl.value.trim()) { setStatus("Nothing to copy"); return; }
  try {
    await navigator.clipboard.writeText(inputEl.value);
    setStatus("Copied to clipboard");
  } catch (_err) {
    inputEl.select();
    document.execCommand("copy");
    setStatus("Copied to clipboard");
  }
});

document.getElementById("btn-dl-txt").addEventListener("click", () => downloadFile(inputEl.value, "cleaned-ocr-notes.txt", "text/plain;charset=utf-8"));
document.getElementById("btn-dl-md").addEventListener("click", () => downloadFile(inputEl.value, "cleaned-ocr-notes.md", "text/markdown;charset=utf-8"));
document.getElementById("btn-dl-csv").addEventListener("click", () => downloadFile(inputEl.value, "cleaned-ocr-table.csv", "text/csv;charset=utf-8"));

inputEl.addEventListener("input", () => { updateStats(); setStatus("Edited"); });

inputEl.value = SAMPLE_OCR_TEXT;
updateStats();
setStatus("Sample ready — try Quick Clean All");
