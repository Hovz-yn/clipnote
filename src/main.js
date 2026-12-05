import { DEMO_NOTES, isHttpUrl, normalizeImportedNote, parseMoments, searchNotes, youtubeUrlAtTime } from "./model.js";
import { loadNotes, saveNotes } from "./storage.js";

let notes = loadNotes();
let activeScope = "all";
let activeTag = "all";
let selectedId = notes[0]?.id ?? null;
let toastTimer;

const $ = (selector) => document.querySelector(selector);
const noteList = $("#note-list");
const detailPanel = $("#detail-panel");
const detailContent = $("#detail-content");
const searchInput = $("#search-input");
const dialog = $("#note-dialog");
const noteForm = $("#note-form");

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
}

function safeLink(value) {
  return isHttpUrl(value) ? value : "";
}

function dateLabel(isoDate) {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "日期未知";
  return new Intl.DateTimeFormat("zh-CN", { year: "numeric", month: "short", day: "numeric" }).format(date);
}

function allTags() {
  return [...new Set(notes.flatMap((note) => note.tags))].sort((a, b) => a.localeCompare(b, "zh-CN"));
}

function visibleNotes() {
  return searchNotes(notes, { query: searchInput.value, tag: activeTag, favoritesOnly: activeScope === "favorites" })
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

function renderSidebar() {
  $("#all-count").textContent = String(notes.length);
  $("#favorite-count").textContent = String(notes.filter((note) => note.favorite).length);
  $("#tag-list").innerHTML = allTags().map((tag) => `
    <button class="tag-filter ${activeTag === tag ? "is-active" : ""}" data-tag="${escapeHtml(tag)}" type="button">
      <span class="tag-swatch" aria-hidden="true"></span><span>${escapeHtml(tag)}</span>
    </button>`).join("");
  document.querySelectorAll(".nav-item").forEach((button) => {
    button.classList.toggle("is-active", button.dataset.scope === activeScope && activeTag === "all");
  });
  document.querySelectorAll(".tag-filter").forEach((button) => button.classList.toggle("is-active", button.dataset.tag === activeTag));
  $("#view-title").textContent = activeTag !== "all" ? activeTag : activeScope === "favorites" ? "我的收藏" : "全部笔记";
  $("#view-eyebrow").textContent = activeTag !== "all" ? "FILTERED BY TAG" : activeScope === "favorites" ? "YOUR FAVORITES" : "CLIPNOTE LIBRARY";
}

function renderList() {
  const list = visibleNotes();
  $("#result-count").textContent = `${list.length} 条`;
  if (!list.length) {
    const searched = searchInput.value.trim();
    noteList.innerHTML = `<div class="empty-state"><div class="empty-symbol">⌕</div><strong>${searched ? "没有找到匹配的笔记" : "这里还没有笔记"}</strong><span>${searched ? "换个关键词试试看，或清空搜索。" : "点击右上角“新建笔记”，记录第一个想法。"}</span></div>`;
    if (selectedId && !notes.some((note) => note.id === selectedId)) selectedId = null;
    renderDetail();
    return;
  }
  if (!list.some((note) => note.id === selectedId)) selectedId = list[0].id;
  noteList.innerHTML = list.map((note) => `
    <article class="note-card ${note.id === selectedId ? "is-selected" : ""}" data-id="${escapeHtml(note.id)}" tabindex="0" role="button" aria-label="打开笔记：${escapeHtml(note.title)}">
      <div class="note-card-top"><h2>${escapeHtml(note.title)}</h2>${note.favorite ? '<span class="favorite-mark" aria-label="已收藏">★</span>' : ""}</div>
      <p class="note-preview">${escapeHtml(note.summary || "还没有添加摘要。")}</p>
      <div class="note-meta"><span>${dateLabel(note.createdAt)}</span><span class="meta-separator">·</span><span>${note.moments.length} 个时刻</span></div>
      <div class="tag-pills">${note.tags.slice(0, 3).map((tag) => `<span class="tag-pill">${escapeHtml(tag)}</span>`).join("")}${note.demo ? '<span class="tag-pill demo-pill">演示</span>' : ""}</div>
    </article>`).join("");
  renderDetail();
}

function renderDetail() {
  const note = notes.find((item) => item.id === selectedId);
  if (!note) {
    detailContent.innerHTML = '<div class="detail-empty"><div class="empty-symbol">✳</div><strong>选择一条笔记，开始回看重点</strong></div>';
    return;
  }
  const sourceUrl = safeLink(note.sourceUrl);
  const moments = note.moments.length ? note.moments.map((moment) => {
    const jumpUrl = sourceUrl ? youtubeUrlAtTime(sourceUrl, moment.time) : null;
    return `<div class="moment-row"><${jumpUrl ? `a href="${escapeHtml(jumpUrl)}" target="_blank" rel="noopener noreferrer"` : "span"} class="moment-time ${jumpUrl ? "" : "is-static"}" ${jumpUrl ? `aria-label="在新窗口打开视频 ${escapeHtml(moment.time)}"` : ""}>${escapeHtml(moment.time)}</${jumpUrl ? "a" : "span"}><div class="moment-text">${escapeHtml(moment.text)}</div></div>`;
  }).join("") : '<div class="summary-card">还没有添加关键时刻。编辑这条笔记即可补充。</div>';
  detailContent.innerHTML = `
    <div class="detail-topline"><div class="detail-badge"><span class="detail-badge-dot" aria-hidden="true"></span>${note.demo ? "演示笔记 · 虚构内容" : "仅保存在此浏览器"}</div>
      <div class="detail-actions"><button class="icon-button" data-action="favorite" title="${note.favorite ? "取消收藏" : "收藏"}" aria-label="${note.favorite ? "取消收藏" : "收藏"}">${note.favorite ? "★" : "☆"}</button><button class="icon-button" data-action="edit" title="编辑笔记" aria-label="编辑笔记">✎</button><button class="icon-button" data-action="delete" title="删除笔记" aria-label="删除笔记">⌫</button></div>
    </div>
    <h2 class="detail-title">${escapeHtml(note.title)}</h2>
    <div class="detail-meta"><span>${dateLabel(note.createdAt)}</span>${sourceUrl ? `<span>·</span><a class="source-link" href="${escapeHtml(sourceUrl)}" target="_blank" rel="noopener noreferrer">打开原视频 ↗</a>` : ""}</div>
    <div class="tag-pills detail-tags">${note.tags.map((tag) => `<span class="tag-pill">${escapeHtml(tag)}</span>`).join("")}</div>
    <section class="detail-section"><div class="section-heading">内容摘要</div><div class="summary-card">${escapeHtml(note.summary || "还没有添加摘要。")}</div></section>
    <section class="detail-section"><div class="section-heading">关键时刻 <span>${note.moments.length}</span></div><div class="moment-list">${moments}</div></section>
    ${sourceUrl ? `<a class="open-source" href="${escapeHtml(sourceUrl)}" target="_blank" rel="noopener noreferrer">↗　在新标签页打开视频</a>` : ""}`;
}

function render() {
  renderSidebar();
  renderList();
}

function persistAndRender(message = "已保存到此浏览器") {
  const success = saveNotes(notes);
  render();
  showToast(success ? message : "保存失败：浏览器存储空间可能已满");
}

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2400);
}

function openEditor(note = null) {
  $("#dialog-title").textContent = note ? "编辑笔记" : "新建笔记";
  $("#note-id").value = note?.id ?? "";
  $("#note-title").value = note?.title ?? "";
  $("#note-url").value = note?.sourceUrl ?? "";
  $("#note-tags").value = note?.tags.join(", ") ?? "";
  $("#note-summary").value = note?.summary ?? "";
  $("#note-moments").value = note?.moments.map((moment) => `${moment.time} | ${moment.text}`).join("\n") ?? "";
  if (!dialog.open) dialog.showModal();
  $("#note-title").focus();
}

function closeEditor() {
  if (dialog.open) dialog.close();
}

function exportNotes() {
  const payload = { app: "Clipnote", schemaVersion: 1, exportedAt: new Date().toISOString(), notes };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `clipnote-backup-${new Date().toISOString().slice(0, 10)}.json`;
  anchor.click();
  URL.revokeObjectURL(url);
  showToast("已导出 JSON 备份");
}

async function importNotes(file) {
  try {
    const parsed = JSON.parse(await file.text());
    const incoming = Array.isArray(parsed) ? parsed : parsed.notes;
    if (!Array.isArray(incoming)) throw new Error("找不到笔记数组");
    const imported = incoming.map(normalizeImportedNote).filter(Boolean);
    if (!imported.length) throw new Error("文件中没有有效笔记");
    const seen = new Set(notes.map((note) => note.id));
    const unique = imported.map((note) => {
      if (!seen.has(note.id)) { seen.add(note.id); return note; }
      const copy = { ...note, id: crypto.randomUUID() };
      seen.add(copy.id);
      return copy;
    });
    notes = [...unique, ...notes];
    selectedId = unique[0].id;
    persistAndRender(`已导入 ${unique.length} 条笔记`);
  } catch (error) {
    showToast(`导入失败：${error.message || "请检查 JSON 文件"}`);
  } finally {
    $("#import-file").value = "";
  }
}

function handleSubmit(event) {
  event.preventDefault();
  const id = $("#note-id").value;
  const title = $("#note-title").value.trim();
  const sourceText = $("#note-url").value.trim();
  if (sourceText && !isHttpUrl(sourceText)) {
    showToast("链接必须以 http:// 或 https:// 开头");
    $("#note-url").focus();
    return;
  }
  const tags = [...new Set($("#note-tags").value.split(",").map((tag) => tag.trim().slice(0, 32)).filter(Boolean))].slice(0, 12);
  const oldNote = notes.find((note) => note.id === id);
  const nextNote = {
    id: oldNote?.id ?? crypto.randomUUID(),
    title: title.slice(0, 120),
    sourceUrl: safeLink(sourceText),
    createdAt: oldNote?.createdAt ?? new Date().toISOString(),
    tags,
    favorite: oldNote?.favorite ?? false,
    demo: false,
    summary: $("#note-summary").value.trim().slice(0, 3000),
    moments: parseMoments($("#note-moments").value),
  };
  notes = oldNote ? notes.map((note) => note.id === id ? nextNote : note) : [nextNote, ...notes];
  selectedId = nextNote.id;
  activeScope = "all";
  activeTag = "all";
  closeEditor();
  noteForm.reset();
  persistAndRender(oldNote ? "笔记已更新" : "笔记已创建");
}

noteList.addEventListener("click", (event) => {
  const card = event.target.closest(".note-card");
  if (!card) return;
  selectedId = card.dataset.id;
  renderList();
  if (window.matchMedia("(max-width: 800px)").matches) {
    detailPanel.classList.add("is-mobile-open");
    $("#mobile-detail-close").classList.add("is-visible");
  }
});
noteList.addEventListener("keydown", (event) => {
  if ((event.key === "Enter" || event.key === " ") && event.target.matches(".note-card")) {
    event.preventDefault();
    selectedId = event.target.dataset.id;
    renderList();
  }
});
$("#tag-list").addEventListener("click", (event) => {
  const button = event.target.closest("[data-tag]");
  if (!button) return;
  activeTag = activeTag === button.dataset.tag ? "all" : button.dataset.tag;
  activeScope = "all";
  render();
});
document.querySelectorAll(".nav-item").forEach((button) => button.addEventListener("click", () => {
  activeScope = button.dataset.scope;
  activeTag = "all";
  render();
}));
searchInput.addEventListener("input", renderList);
$("#new-note-button").addEventListener("click", () => openEditor());
$("#export-button").addEventListener("click", exportNotes);
$("#import-button").addEventListener("click", () => $("#import-file").click());
$("#import-file").addEventListener("change", (event) => { if (event.target.files?.[0]) importNotes(event.target.files[0]); });
$("#close-dialog").addEventListener("click", closeEditor);
$("#cancel-dialog").addEventListener("click", closeEditor);
dialog.addEventListener("click", (event) => { if (event.target === dialog) closeEditor(); });
noteForm.addEventListener("submit", handleSubmit);
detailContent.addEventListener("click", (event) => {
  const action = event.target.closest("[data-action]")?.dataset.action;
  if (!action) return;
  const note = notes.find((item) => item.id === selectedId);
  if (!note) return;
  if (action === "favorite") {
    note.favorite = !note.favorite;
    persistAndRender(note.favorite ? "已加入收藏" : "已取消收藏");
  } else if (action === "edit") {
    openEditor(note);
  } else if (action === "delete") {
    if (!window.confirm(`确定删除“${note.title}”吗？此操作无法撤销。`)) return;
    notes = notes.filter((item) => item.id !== note.id);
    selectedId = visibleNotes()[0]?.id ?? notes[0]?.id ?? null;
    persistAndRender("笔记已删除");
  }
});
$("#mobile-detail-close").addEventListener("click", () => {
  detailPanel.classList.remove("is-mobile-open");
  $("#mobile-detail-close").classList.remove("is-visible");
});
document.addEventListener("keydown", (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    searchInput.focus();
  }
  if (event.key === "Escape") {
    detailPanel.classList.remove("is-mobile-open");
    $("#mobile-detail-close").classList.remove("is-visible");
  }
});

// If this is the first visit and there is no saved content, populate only synthetic examples.
if (!notes.length && !localStorage.getItem("clipnote.notes.v1")) {
  notes = structuredClone(DEMO_NOTES);
  saveNotes(notes);
}
render();
