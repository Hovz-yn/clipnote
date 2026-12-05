import { DEMO_NOTES, normalizeImportedNote } from "./model.js";

const STORAGE_KEY = "clipnote.notes.v1";

export function loadNotes() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === null) {
      const initial = structuredClone(DEMO_NOTES);
      saveNotes(initial);
      return initial;
    }
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) throw new TypeError("笔记数据格式无效");
    return parsed.map((note) => {
      const normalized = normalizeImportedNote(note);
      if (normalized && note?.demo === true) normalized.demo = true;
      return normalized;
    }).filter(Boolean);
  } catch (error) {
    console.warn("Clipnote 无法读取本地笔记，已加载演示数据。", error);
    return structuredClone(DEMO_NOTES);
  }
}

export function saveNotes(notes) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    return true;
  } catch (error) {
    console.error("Clipnote 无法保存到浏览器本地存储。", error);
    return false;
  }
}

export function resetNotes() {
  const notes = structuredClone(DEMO_NOTES);
  return saveNotes(notes) ? notes : null;
}
