const base = document.documentElement.dataset.newsRoot || "./data";
const getJson = async (path) => {
  const response = await fetch(`${base}/${path}`, { cache: "no-store" });
  if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`);
  return response.json();
};

export async function loadBriefing() {
  const [latest, status, health, index, outlookArchive, translations] = await Promise.all([
    getJson("latest-news.json"),
    getJson("status.json").catch(() => null),
    getJson("source-health.json").catch(() => null),
    getJson("archive-index.json").catch(() => ({ dates: [] })),
    getJson("outlook-archive.json").catch(() => ({ entries: [] })),
    getJson("headline-translations.json").catch(() => ({}))
  ]);
  const dates = [...new Set([latest.date, ...(index.dates || [])].filter(Boolean))].sort();
  const past = await Promise.all(dates.filter(date => date !== latest.date).map(date => getJson(`${date}-news.json`).catch(() => null)));
  const byKey = new Map();
  for (const record of [latest, ...past.filter(Boolean)]) {
    const reportByUrl = new Map((record.report?.articles || []).filter(article => article.url).map(article => [article.url, article]));
    for (const item of record.sourceItems || []) {
      const key = item.url || `${item.source}:${item.title}`;
      const prior = byKey.get(key);
      if (!prior || (item.collectedAt || "") > (prior.collectedAt || "")) byKey.set(key, {
        ...item,
        headlineTranslation: translations[item.url] || null,
        report: reportByUrl.get(item.url) || null
      });
    }
  }
  const items = [...byKey.values()].sort((a, b) => (b.publishedAt || b.collectedAt || "").localeCompare(a.publishedAt || a.collectedAt || ""));
  return { latest, status, health, dates, items, outlookArchive: outlookArchive.entries || [] };
}

export function getBeijingNow() {
  return new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Shanghai" }));
}

export function formatBeijing(value, options = { dateStyle: "medium", timeStyle: "short" }) {
  if (!value) return "未知";
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return "未知";
  return new Intl.DateTimeFormat("zh-CN", { ...options, timeZone: "Asia/Shanghai" }).format(date);
}

export function eventDate(item) {
  return item.eventTime || item.publishedAt || null;
}
