export const DEMO_NOTES = [
  {
    id: "demo-focus",
    title: "把一周安排得更从容",
    sourceUrl: "",
    createdAt: "2025-03-12T09:00:00.000Z",
    tags: ["学习", "效率"],
    favorite: true,
    demo: true,
    summary: "一段虚构的演示笔记：用主题日、缓冲时间和每周回顾，把任务安排从清单变成更可持续的节奏。",
    moments: [
      { time: "00:34", text: "先确定本周最重要的三件事" },
      { time: "02:18", text: "在日程里留出缓冲时间" },
      { time: "05:42", text: "用简短回顾调整下一周" },
    ],
  },
  {
    id: "demo-grid",
    title: "用 CSS Grid 搭建响应式版式",
    sourceUrl: "",
    createdAt: "2025-03-08T11:20:00.000Z",
    tags: ["设计", "前端"],
    favorite: false,
    demo: true,
    summary: "虚构示例：从列轨道与间距开始，再用 minmax 和 auto-fit 让布局在不同屏幕宽度下自然变化。",
    moments: [
      { time: "01:06", text: "先定义容器的网格列" },
      { time: "03:27", text: "minmax 适合设置弹性边界" },
      { time: "06:11", text: "auto-fit 让卡片自动换行" },
    ],
  },
  {
    id: "demo-coffee",
    title: "手冲咖啡：稳定复现一杯好风味",
    sourceUrl: "",
    createdAt: "2025-03-04T07:30:00.000Z",
    tags: ["生活", "练习"],
    favorite: true,
    demo: true,
    summary: "虚构示例：记录粉水比例、水温、研磨度与注水节奏；每次只调整一个变量，更容易找到喜欢的风味。",
    moments: [
      { time: "00:51", text: "先称量咖啡粉和水" },
      { time: "02:02", text: "闷蒸时让咖啡粉充分排气" },
      { time: "04:39", text: "每次只调整一个萃取变量" },
    ],
  },
  {
    id: "demo-story",
    title: "短故事的三幕结构",
    sourceUrl: "",
    createdAt: "2025-02-25T13:10:00.000Z",
    tags: ["写作", "灵感"],
    favorite: false,
    demo: true,
    summary: "虚构示例：开端建立人物目标，中段让代价不断增加，结尾则让主人公做出有意义的选择。",
    moments: [
      { time: "00:29", text: "开场尽早交代人物想要什么" },
      { time: "03:05", text: "中段让目标变得更难实现" },
      { time: "07:16", text: "结局来自人物自己的选择" },
    ],
  },
  {
    id: "demo-bonsai",
    title: "盆景养护入门：观察比修剪更重要",
    sourceUrl: "",
    createdAt: "2025-02-19T08:45:00.000Z",
    tags: ["生活", "园艺"],
    favorite: false,
    demo: true,
    summary: "虚构示例：先了解树种和生长状态，再观察光照、土壤湿度与新芽情况，避免为了造型一次剪得过多。",
    moments: [
      { time: "01:12", text: "辨认树种后再调整养护方式" },
      { time: "04:08", text: "检查土壤湿度和排水情况" },
      { time: "06:33", text: "分阶段修剪，保留恢复空间" },
    ],
  },
];

export function isHttpUrl(value) {
  if (!value || typeof value !== "string") return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function toSeconds(time) {
  if (typeof time !== "string" || !/^\d{1,3}:\d{2}(?::\d{2})?$/.test(time)) return null;
  const parts = time.split(":").map(Number);
  if (parts.some((part) => !Number.isFinite(part))) return null;
  if (parts.length === 2) {
    const [minutes, seconds] = parts;
    if (seconds > 59) return null;
    return minutes * 60 + seconds;
  }
  const [hours, minutes, seconds] = parts;
  if (minutes > 59 || seconds > 59) return null;
  return hours * 3600 + minutes * 60 + seconds;
}

function urlAtTime(sourceUrl, time, isSupportedHost) {
  if (!isHttpUrl(sourceUrl)) return null;
  const seconds = toSeconds(time);
  if (seconds === null) return null;
  try {
    const url = new URL(sourceUrl);
    if (!isSupportedHost(url.hostname.toLowerCase())) return null;
    // YouTube and Bilibili both accept ?t=<seconds>. Existing parameters
    // (e.g. Bilibili's ?p= for multi-part videos) are preserved.
    url.searchParams.set("t", String(seconds));
    return url.toString();
  } catch {
    return null;
  }
}

export function videoUrlAtTime(sourceUrl, time) {
  return urlAtTime(sourceUrl, time, (host) =>
    host === "youtu.be" || host === "youtube.com" || host.endsWith(".youtube.com") ||
    host === "bilibili.com" || host.endsWith(".bilibili.com") || host === "b23.tv");
}

// Kept for backward compatibility with existing imports/tests.
export function youtubeUrlAtTime(sourceUrl, time) {
  return urlAtTime(sourceUrl, time, (host) =>
    host === "youtu.be" || host === "youtube.com" || host.endsWith(".youtube.com"));
}

export function searchNotes(notes, { query = "", tag = "all", favoritesOnly = false } = {}) {
  const normalizedQuery = query.trim().toLocaleLowerCase();
  return notes.filter((note) => {
    if (favoritesOnly && !note.favorite) return false;
    if (tag !== "all" && !note.tags.includes(tag)) return false;
    if (!normalizedQuery) return true;
    const searchable = [note.title, note.summary, ...note.tags, ...note.moments.map((moment) => moment.text)]
      .join(" ")
      .toLocaleLowerCase();
    return searchable.includes(normalizedQuery);
  });
}

export function parseMoments(text) {
  return text.split(/\r?\n/).map((line) => {
    const match = line.trim().match(/^((?:\d{1,3}:)?\d{1,3}:\d{2})\s*(?:\||—|-)\s*(.+)$/);
    if (!match || toSeconds(match[1]) === null) return null;
    return { time: match[1], text: match[2].trim() };
  }).filter((moment) => moment && moment.text);
}

export function normalizeImportedNote(note) {
  if (!note || typeof note !== "object" || typeof note.title !== "string" || !note.title.trim()) return null;
  const moments = Array.isArray(note.moments)
    ? note.moments.filter((item) => item && typeof item.time === "string" && toSeconds(item.time) !== null && typeof item.text === "string").map((item) => ({ time: item.time, text: item.text.slice(0, 500) }))
    : [];
  return {
    id: typeof note.id === "string" && note.id ? note.id : crypto.randomUUID(),
    title: note.title.trim().slice(0, 120),
    sourceUrl: isHttpUrl(note.sourceUrl) ? note.sourceUrl : "",
    createdAt: typeof note.createdAt === "string" && !Number.isNaN(Date.parse(note.createdAt)) ? note.createdAt : new Date().toISOString(),
    tags: Array.isArray(note.tags) ? [...new Set(note.tags.filter((tag) => typeof tag === "string").map((tag) => tag.trim().slice(0, 32)).filter(Boolean))].slice(0, 12) : [],
    favorite: Boolean(note.favorite),
    demo: false,
    summary: typeof note.summary === "string" ? note.summary.slice(0, 3000) : "",
    moments,
  };
}
