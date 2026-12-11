import { loadBriefing, eventDate } from "./data.js?v=20261211-preview3";
import { initThemeEngine, playSoftTone } from "./theme.js?v=20261211-preview2";
import { createGlobe } from "./globe.js?v=20261211-preview2";
import { resolveLocations } from "./geo.js?v=20261211-preview2";

const layerNames = {
  zh: { official_raw: "官方原始信息", media_report: "媒体报道", market_view: "市场观点" },
  en: { official_raw: "Official release", media_report: "Media report", market_view: "Market view" }
};
const filterButtons = [...document.querySelectorAll(".key-filter")];
const storyList = document.getElementById("story-list");
const template = document.getElementById("news-entry-template");
const reader = document.getElementById("reader");
const readerContent = document.getElementById("reader-content");
const site = { data: null, items: [], filtered: [], selected: null, layer: "all", category: "all", rangeStart: 0, rangeEnd: Date.now(), timelineCursor: Infinity, language: "zh", status: null, health: null };
let themeEngine;
let globe;
let clockTick;

const uiCopy = {
  zh: {
    language: "语言", titleUnavailable: "中文译名暂不可用", navList: "新闻索引", navHistory: "历史回溯", navUpdate: "手动更新", skip: "跳到新闻列表", tagline: "在世界的坐标里<br>读懂资本与变化", clock: "北京时间", page: "网站更新时间",
    orbit: "全球 · 市场 · 时间", modes: ["全球事件", "资本关系", "金融市场", "历史追踪"], layers: ["全部", "官方", "报道", "观点"],
    outlook: "Investment Outlook", outlookCn: "投资观察", evidence: "判断依据", archive: "历史观察", caveat: "只在证据充分时表达方向；缺少数据时保留空白。",
    rolling: "滚动新闻", rollingTitle: "世界正在发生", list: "打开全部新闻索引", headlineLabel: "观点总结", sourceSummary: "来源摘要", noOutlook: "观点总结暂不可用；以下为来源摘要。",
    explorer: "展开阅读", random: "随便看看", theme: "季节与节日", timeDial: "时间回溯", currentNews: "当前新闻", earlier: "更早", latest: "最新",
    marketClock: "市场时钟 · 北京时间", markets: ["东京", "香港", "伦敦", "纽约"], open: "常规时段", closed: "盘外", weekend: "周末", sessionNote: "当地常规交易时间；不含临时休市判断",
    scene: "场景", auto: "按北京时间自动", seasons: ["春 · 雾青", "夏 · 深海", "秋 · 铜金", "冬 · 静夜", "圣诞 · 星灯", "元旦 · 微光", "春节 · 灯火", "元宵 · 月灯", "中秋 · 月潮", "万圣 · 暮紫"],
    decor: "环境装饰", sound: "交互音效", reduceMotion: "减少动态效果", lightweight: "轻量地球渲染", index: "新闻索引", noEntries: "没有符合筛选条件的条目。", topics: ["全部", "财经", "科技", "政策", "能源", "AI"],
    original: "查看原文", event: "事件时间", published: "原始发布时间", collected: "采集时间", source: "来源", unknown: "未知", timeUnknown: "具体时刻未知", history: "历史新闻", notice: "新闻保留原始标题和原文链接。没有地理关联的事件仍可从列表阅读。",
    noModel: "没有可用模型，本条保留原始信息。", unknownPlace: "地点关联：未知", readerClose: "收起阅读", sourceDrawer: "数据状态", sourceDrawerLoading: "正在读取来源状态。", latestInEnglish: "未知", footer: "新闻保留来源标题与原文链接 · 北京时间 Asia/Shanghai",
    noSourceSummary: "来源未提供摘要，请打开原文查看。", eventUnknown: "来源时间未知，无法回溯", noTime: "没有来源发布时间", noStories: "新闻暂时无法读取", retryText: "失败重试 / 手动更新", sourceStatus: "来源状态"
  },
  en: {
    language: "Language", titleUnavailable: "Chinese translation unavailable", navList: "News index", navHistory: "History", navUpdate: "Refresh", skip: "Skip to news index", tagline: "Read capital and change<br>through a global lens", clock: "Beijing time", page: "Website updated",
    orbit: "GLOBAL · MARKETS · TIME", modes: ["Global events", "Capital links", "Financial markets", "History"], layers: ["All", "Official", "Reports", "Views"],
    outlook: "Investment Outlook", outlookCn: "Investment view", evidence: "Evidence", archive: "Past views", caveat: "Views are shown only when evidence supports them; missing data stays blank.",
    rolling: "Live news", rollingTitle: "Happening now", list: "Open full news index", headlineLabel: "Viewpoint summary", sourceSummary: "Source summary", noOutlook: "No supported viewpoint is available; showing the source summary.",
    explorer: "Read story", random: "Explore", theme: "Season & festivals", timeDial: "Time travel", currentNews: "Current news", earlier: "Earlier", latest: "Latest",
    marketClock: "Market clocks · Beijing time", markets: ["Tokyo", "Hong Kong", "London", "New York"], open: "Regular hours", closed: "Closed", weekend: "Weekend", sessionNote: "Local regular trading hours; unscheduled closures are not reflected",
    scene: "Scene", auto: "Automatic · Beijing time", seasons: ["Spring · Mist", "Summer · Deep sea", "Autumn · Brass", "Winter · Still night", "Christmas · Starlight", "New Year · Glow", "Lunar New Year · Lanterns", "Lantern Festival · Moonlight", "Mid-Autumn · Moon tide", "Halloween · Dusk"],
    decor: "Ambient decor", sound: "Interaction sounds", reduceMotion: "Reduce motion", lightweight: "Lightweight globe", index: "News index", noEntries: "No stories match this filter.", topics: ["All", "Markets", "Technology", "Policy", "Energy", "AI"],
    original: "Open source", event: "Event time", published: "Published", collected: "Collected", source: "Source", unknown: "Unknown", timeUnknown: "time unknown", history: "News history", notice: "Headlines and source links are preserved. Stories without clear locations remain in the index.",
    noModel: "No model is available; original source information is shown.", unknownPlace: "Location relation: unknown", readerClose: "Close reading", sourceDrawer: "Data status", sourceDrawerLoading: "Loading source status.", latestInEnglish: "Unknown", footer: "Original source headlines and links · Asia/Shanghai time",
    noSourceSummary: "No source summary was provided. Open the original item for details.", eventUnknown: "No source publication time", noTime: "No publication times in the source data", noStories: "News is temporarily unavailable", retryText: "Retry / run update", sourceStatus: "Source status"
  }
};

function lang() { return uiCopy[site.language]; }
function layerName(layer) { return layerNames[site.language][layer] || (site.language === "en" ? "Public information" : "公开信息"); }
function setDirectText(node, value) {
  if (!node) return;
  const textNode = [...node.childNodes].find(child => child.nodeType === Node.TEXT_NODE && child.textContent.trim());
  if (textNode) textNode.textContent = value + " "; else node.prepend(document.createTextNode(value + " "));
}

function setLanguage(next) {
  site.language = next;
  document.documentElement.lang = next === "en" ? "en" : "zh-CN";
  document.title = next === "en" ? "Global · Markets in Motion" : "全球 · 市场在发生";
  document.getElementById("language-select").value = next;
  document.getElementById("language-label").textContent = lang().language;
  document.getElementById("wordmark-title").innerHTML = next === "en" ? "Global<br>Briefing" : "全球<br>资讯";
  document.querySelector(".wordmark").setAttribute("aria-label", next === "en" ? "Global briefing home" : "全球资讯简报首页");
  document.querySelector(".masthead-nav").setAttribute("aria-label", next === "en" ? "Main navigation" : "主导航");
  document.querySelector(".skip-link").textContent = lang().skip;
  document.getElementById("nav-index").textContent = lang().navList;
  document.getElementById("nav-history").textContent = lang().navHistory;
  document.getElementById("nav-update").textContent = lang().navUpdate;
  document.querySelector(".masthead-note").innerHTML = lang().tagline;
  document.getElementById("beijing-clock-label").textContent = lang().clock;
  document.getElementById("site-update-label").textContent = lang().page;
  document.querySelector(".orbit-label-north").textContent = lang().orbit;
  document.querySelectorAll("[data-world-mode]").forEach((button, index) => button.textContent = lang().modes[index]);
  document.querySelector(".world-modes").setAttribute("aria-label", next === "en" ? "Globe exploration modes" : "地球探索模式");
  filterButtons.forEach((button, index) => { const dot = button.querySelector("i"); button.replaceChildren(...(dot ? [dot, document.createTextNode(lang().layers[index])] : [document.createTextNode(lang().layers[index])])); });
  document.querySelector(".map-key").setAttribute("aria-label", next === "en" ? "Information layers" : "信息层级筛选");
  document.getElementById("globe-frame").setAttribute("aria-label", next === "en" ? "Draggable, zoomable global news globe" : "可拖动缩放的全球新闻地球");
  document.getElementById("globe-mount").setAttribute("aria-label", next === "en" ? "Globe for exploring news, markets, and history" : "可探索全球新闻、市场节点与历史事件的地球");
  document.querySelectorAll("[data-hub-name]").forEach((node, index) => node.textContent = lang().markets[[3, 2, 1, 0][index]]);
  document.querySelectorAll(".fallback-pin").forEach((node, index) => node.textContent = lang().markets[[3, 2, 1, 0][index]]);
  document.getElementById("outlook-toggle").setAttribute("aria-label", lang().outlook);
  setDirectText(document.getElementById("outlook-toggle"), lang().outlook);
  document.querySelector("#investment-outlook .rail-heading h2").textContent = lang().outlook;
  document.querySelector("#investment-outlook .rail-heading p").textContent = lang().outlookCn;
  document.querySelector(".outlook-evidence h3").textContent = lang().evidence;
  setDirectText(document.getElementById("outlook-archive-toggle"), lang().archive);
  document.getElementById("outlook-caveat").textContent = lang().caveat;
  setDirectText(document.getElementById("news-rail-toggle"), lang().rolling);
  document.querySelector("#news-rail .rail-heading h2").textContent = lang().rollingTitle;
  document.getElementById("index-title").textContent = lang().index;
  document.getElementById("list-jump").innerHTML = `${lang().list} <span aria-hidden="true">↗</span>`;
  document.getElementById("theme-button").textContent = lang().theme;
  document.getElementById("section-whisper").textContent = next === "en" ? "News beyond the map" : "没有地图也能找到新闻";
  document.getElementById("index-count").textContent = `${site.filtered.length} ${next === "en" ? "stories" : "条新闻"}`;
  const categoryLabels = lang().topics;
  [...document.querySelectorAll(".index-filters button[data-category]")].forEach((button, index) => button.textContent = categoryLabels[index]);
  document.getElementById("random-story").innerHTML = `${lang().random} <span aria-hidden="true">⤨</span>`;
  document.getElementById("read-story").innerHTML = `${lang().explorer} <span aria-hidden="true">↗</span>`;
  document.getElementById("history-note").textContent = lang().notice;
  document.getElementById("timeline-label-title").textContent = lang().timeDial;
  document.getElementById("timeline-start").textContent = lang().earlier;
  document.getElementById("timeline-end").textContent = lang().latest;
  document.querySelector(".market-ring .instrument-label").textContent = lang().marketClock;
  document.querySelectorAll("[data-market-name]").forEach((node, index) => node.textContent = lang().markets[index]);
  document.getElementById("nyse-core").textContent = next === "en" ? "core" : "核心";
  document.querySelector(".market-ring > small").textContent = lang().sessionNote;
  document.getElementById("theme-scene-label").textContent = lang().scene;
  document.getElementById("theme-select").options[0].textContent = lang().auto;
  lang().seasons.forEach((label, index) => { document.getElementById("theme-select").options[index + 1].textContent = label; });
  document.getElementById("decor-label").textContent = lang().decor;
  document.getElementById("sound-label").textContent = lang().sound;
  document.getElementById("motion-label").textContent = lang().reduceMotion;
  document.getElementById("lightweight-label").textContent = lang().lightweight;
  document.getElementById("reader-close-label").textContent = lang().readerClose;
  document.getElementById("reader-close").setAttribute("aria-label", lang().readerClose);
  document.getElementById("day-night-label").textContent = next === "en" ? "Day and night" : "地球昼夜";
  document.getElementById("day-night-state").textContent = next === "en" ? "Live" : "即时";
  document.getElementById("globe-gesture-hint").textContent = next === "en" ? "Drag to rotate · Scroll to zoom" : "拖动旋转 · 滚轮缩放";
  document.getElementById("time-dial").setAttribute("aria-label", next === "en" ? "Browse news history" : "回溯历史新闻时间");
  document.querySelector(".index-filters").setAttribute("aria-label", next === "en" ? "Filter news by topic" : "按主题筛选新闻");
  document.querySelector(".site-footer span").textContent = lang().footer;
  setDirectText(document.querySelector(".site-footer a"), lang().index);
  document.getElementById("source-drawer-label").textContent = lang().sourceDrawer;
  document.getElementById("source-status-link").textContent = lang().sourceStatus;
  document.getElementById("retry-link").textContent = lang().retryText;
  if (site.status) renderSourceStatus(site.status, site.health);
  localStorage.setItem("globalBriefingLanguage", next);
  if (site.data) renderInvestmentOutlook();
  if (site.selected) showStory(site.selected, false);
  if (!reader.hidden && site.selected) openReader(site.selected);
  updateClockLanguage();
  renderList();
  renderNewsRail();
}

function bestHeadline(item) {
  const report = reportArticle(item);
  if (site.language === "en") return sourceHeadline(report?.title_en || item.title || item.source || "Untitled source item");
  if (item.headlineTranslation) return sourceHeadline(item.headlineTranslation);
  const translated = report?.title_cn;
  if (translated && hasVerifiedChineseTitle(translated)) return sourceHeadline(translated);
  const sourceTitle = String(item.title || "");
  return /[\u3400-\u9fff]/.test(sourceTitle) ? sourceHeadline(sourceTitle) : lang().titleUnavailable;
}
function hasVerifiedChineseTitle(value) {
  const title = String(value || "").replace(/^\s*\d+\.\s*/, "").trim();
  if (!/[\u3400-\u9fff]/.test(title) || /^原文标题(?:（未翻译）)?[：:]/.test(title)) return false;
  return !["AI 与算力产业出现新动向", "全球能源供需出现新变化", "全球资本市场出现新信号", "关键科技产业出现新进展", "重大政策和监管动态更新", "今日全球重点消息更新"].some(prefix => title.startsWith(prefix));
}
function sourceHeadline(value) {
  return String(value || "Source item")
    .replace(/^\s*\d+\.\s*/, "")
    .replace(/^原文标题(?:（未翻译）)?[：:]\s*/, "")
    .trim();
}
function cleanSummary(item) { return item.summary || (site.language === "en" ? "No source summary was provided. Open the original item for details." : "来源未提供摘要，请打开原文查看。"); }
function formatUiBeijing(value, options = { dateStyle: "short", timeStyle: "medium" }) {
  if (!value) return lang().unknown;
  return new Intl.DateTimeFormat(site.language === "en" ? "en-GB" : "zh-CN", { timeZone: "Asia/Shanghai", ...options }).format(new Date(value));
}
function viewpointSummary(item) {
  const article = reportArticle(item);
  const specific = site.language === "en"
    ? (article?.viewpoint_summary_en || article?.viewpointSummaryEn)
    : (article?.viewpoint_summary_cn || article?.viewpointSummaryCn);
  return specific ? { label: lang().headlineLabel, text: specific } : { label: lang().sourceSummary, text: cleanSummary(item) || lang().noSourceSummary };
}
function collectTime(item) { return item.collectedAt ? formatUiBeijing(item.collectedAt) : lang().unknown; }
function publicationTime(item) {
  if (item.publishedAt) return formatUiBeijing(item.publishedAt);
  if (item.publishedDate) return `${item.publishedDate} (${lang().timeUnknown})`;
  return lang().unknown;
}

function setSelected(item, moveGlobe = true) {
  if (!item) return;
  site.selected = item;
  showStory(item, moveGlobe);
  playSoftTone(themeEngine?.getSoundEnabled(), item.layer === "official_raw" ? 660 : 510);
}

function showStory(item, moveGlobe = true) {
  const point = item.eventLocation;
  document.getElementById("story-layer").textContent = layerName(item.layer);
  document.getElementById("story-time").textContent = `${lang().published} ${publicationTime(item)}`;
  document.getElementById("explorer-title").textContent = bestHeadline(item);
  const summary = viewpointSummary(item);
  document.getElementById("story-summary-label").textContent = summary.label;
  document.getElementById("story-summary").textContent = summary.text;
  const sourceLink = document.getElementById("story-source");
  sourceLink.href = item.url || "#news-list";
  sourceLink.textContent = `${lang().source} · ${item.source || "原文"}`;
  sourceLink.target = item.url ? "_blank" : "";
  sourceLink.rel = "noopener";
  if (moveGlobe) globe?.focus(item);
}

function pointTimestamp(item) {
  const value = eventDate(item);
  const timestamp = value ? new Date(value).getTime() : NaN;
  return Number.isFinite(timestamp) ? timestamp : null;
}

function applyFilters() {
  const matchesLayer = item => site.layer === "all" || item.layer === site.layer;
  const matchesCategory = item => site.category === "all" || [item.category, item.categories].join(" ").toLowerCase().includes(site.category.toLowerCase());
  const matchesTime = item => { const stamp = pointTimestamp(item); return stamp === null || stamp <= site.timelineCursor; };
  site.filtered = site.items.filter(item => matchesLayer(item) && matchesCategory(item) && matchesTime(item));
  renderList();
  globe?.setData(site.filtered, site.layer, site.worldMode);
  renderNewsRail();
  renderInvestmentOutlook();
}

function renderList() {
  if (!site.data) return;
  const fragment = document.createDocumentFragment();
  site.filtered.forEach((item, index) => {
    const row = document.createElement("li");
    const article = template.content.firstElementChild.cloneNode(true);
    article.id = `story-${index}`;
    article.dataset.url = item.url || "";
    article.dataset.searchText = `${bestHeadline(item)} ${cleanSummary(item)} ${item.categories || ""}`.toLowerCase();
    article.dataset.tags = (item.categories || item.category || "").toLowerCase();
    article.querySelector(".entry-layer").textContent = layerName(item.layer);
    const publication = publicationTime(item);
    article.querySelector(".entry-time").textContent = publication;
    const report = reportArticle(item);
    const categoryText = site.language === "en" ? (report?.tag_en || item.categories || "") : (report?.tag_cn || item.categories || "");
    article.querySelector(".entry-source").textContent = `${item.source || ""}${categoryText ? ` · ${categoryText}` : ""}`;
    article.querySelector(".entry-title").textContent = bestHeadline(item);
    const summary = viewpointSummary(item);
    article.querySelector(".entry-summary-label").textContent = summary.label;
    article.querySelector(".entry-summary").textContent = summary.text;
    const times = [];
    times.push(`${lang().event}: ${item.eventTime ? formatUiBeijing(item.eventTime) : lang().unknown}`);
    times.push(`${lang().collected}: ${collectTime(item)}`);
    if (item.eventLocation?.name) times.push((site.language === "en" ? "Location" : "地点") + ": " + item.eventLocation.name);
    article.querySelector(".entry-times").textContent = times.join("　·　");
    const link = article.querySelector(".entry-link");
    link.href = item.url || "#";
    link.textContent = `${lang().original} ↗`;
    article.addEventListener("click", event => {
      if (event.target.closest("a")) return;
      setSelected(item);
      if (event.detail === 2) openReader(item);
    });
    article.addEventListener("keydown", event => { if (event.key === "Enter") setSelected(item); });
    row.appendChild(article);
    fragment.appendChild(row);
  });
  storyList.replaceChildren(fragment);
  document.getElementById("index-count").textContent = `${site.filtered.length} ${site.language === "en" ? "stories" : "条新闻"}`;
  if (!site.filtered.length) {
    const empty = document.createElement("li");
    empty.className = "empty-list";
    empty.textContent = lang().noEntries;
    storyList.appendChild(empty);
  }
}

function renderNewsRail() {
  const list = document.getElementById("rail-news-list");
  if (!list) return;
  const fragment = document.createDocumentFragment();
  site.filtered.slice(0, 7).forEach((item, index) => {
    const row = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    button.className = "rail-story";
    button.innerHTML = `<span class="rail-story-mark" aria-hidden="true">${String(index + 1).padStart(2, "0")}</span><span><span class="rail-story-title"></span><span class="rail-story-meta"></span></span>`;
    button.querySelector(".rail-story-title").textContent = bestHeadline(item);
    button.querySelector(".rail-story-meta").textContent = `${item.source || (site.language === "en" ? "Public source" : "公开来源")} · ${publicationTime(item)}`;
    button.addEventListener("click", () => { setSelected(item); document.getElementById("topline-story").scrollIntoView({ behavior: document.body.classList.contains("reduce-motion") ? "auto" : "smooth", block: "center" }); });
    row.append(button); fragment.append(row);
  });
  list.replaceChildren(fragment);
  document.getElementById("rail-news-count").textContent = site.language === "en" ? `${site.filtered.length} stories` : `${site.filtered.length} 条`;
}

const OUTLOOK_FIELDS = [
  ["macroEnvironment", "宏观环境"], ["marketExpectations", "市场预期"], ["capitalFlows", "资本流向"],
  ["industryOpportunities", "行业机会"], ["earningsValuation", "盈利与估值"], ["risks", "潜在风险"],
  ["shortTerm", "短期观察"], ["mediumTerm", "中期观察"], ["longTerm", "长期观察"]
];

function renderInvestmentOutlook() {
  if (!site.data) return;
  const report = site.data.latest.report || {};
  const outlook = site.language === "en" ? (report.investmentOutlookEn || {}) : (report.investmentOutlook || {});
  const hasConclusion = outlook.available === true && OUTLOOK_FIELDS.some(([key]) => String(outlook[key] || "").trim());
  document.getElementById("outlook-date").textContent = site.data.latest.date || "—";
  document.getElementById("outlook-lead").textContent = hasConclusion
    ? (outlook.conclusion || (site.language === "en" ? "Read this view alongside the evidence and time horizons below." : "判断以以下证据和期限为准"))
    : (site.language === "en" ? "No directional view is supported this period. Evidence is shown without filling gaps in market expectations or asset pricing." : "本期没有形成方向性判断。先展示可核验来源；缺少市场预期和资产价格数据时不补写结论。");
  const fields = document.getElementById("outlook-fields");
  fields.replaceChildren();
  for (const [key, title] of OUTLOOK_FIELDS) {
    if (!outlook[key]) continue;
    const line = document.createElement("section");
    line.className = "outlook-field";
    line.innerHTML = "<h3></h3><p></p>";
    const fieldLabels = site.language === "en" ? ["Macro environment", "Market expectations", "Capital flows", "Industry opportunities", "Earnings and valuation", "Risks", "Near term", "Medium term", "Long term"] : OUTLOOK_FIELDS.map(field => field[1]);
    line.querySelector("h3").textContent = fieldLabels[OUTLOOK_FIELDS.findIndex(field => field[0] === key)];
    line.querySelector("p").textContent = outlook[key];
    fields.append(line);
  }
  const evidence = document.getElementById("outlook-evidence-list");
  evidence.replaceChildren();
  (outlook.evidence || report.investmentOutlook?.evidence || report.articles || []).slice(0, 5).forEach(entry => {
    const li = document.createElement("li");
    const link = document.createElement("a");
    link.href = entry.url || "#news-list"; link.target = entry.url ? "_blank" : ""; link.rel = "noopener";
    link.textContent = sourceHeadline(entry.title || entry.title_cn || "来源条目");
    li.append(link); evidence.append(li);
  });
  const archive = [...(site.data.outlookArchive || [])].sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  document.getElementById("outlook-archive-count").textContent = `${archive.length} 期`;
  const archiveList = document.getElementById("outlook-archive");
  archiveList.replaceChildren();
  archive.forEach(entry => {
    const li = document.createElement("li");
    const details = document.createElement("details");
    const summary = document.createElement("summary");
    const archiveOutlook = site.language === "en" ? (entry.outlookEn || {}) : (entry.outlook || {});
    const hasArchiveView = site.language === "en" ? archiveOutlook.available === true : entry.judgmentAvailable;
    summary.textContent = `${entry.date || (site.language === "en" ? "Date unknown" : "日期未知")} · ${hasArchiveView ? (site.language === "en" ? "View recorded" : "有观点记录") : (site.language === "en" ? "Evidence archived; no view formed" : "证据归档，未形成结论")}`;
    details.append(summary);
    const note = document.createElement("p");
    note.textContent = hasArchiveView ? (archiveOutlook.conclusion || (site.language === "en" ? "See the detailed dimensions for this period." : "观点见本期详细维度")) : (site.language === "en" ? "Source evidence is preserved without inventing a directional view." : "本期保存来源证据；没有可用判断时不补写方向性结论。");
    details.append(note);
    const sources = document.createElement("ul");
    (entry.evidence || []).slice(0, 4).forEach(source => {
      const item = document.createElement("li"); const link = document.createElement("a");
      link.href = source.url || "#news-list"; link.target = "_blank"; link.rel = "noopener"; link.textContent = source.title || source.source || "原始证据";
      link.textContent = sourceHeadline(source.title || source.source || "原始证据");
      item.append(link); sources.append(item);
    });
    details.append(sources);
    const verification = document.createElement("p");
    verification.className = "archive-verification";
    verification.textContent = site.language === "en"
      ? `Assumptions: ${(entry.assumptionsEn || []).join("; ") || "Not recorded"} · Follow-up: ${(entry.validationEn || entry.validation)?.status || "Pending"} · Revisions: ${(entry.revisionsEn || []).length}`
      : `假设：${(entry.assumptions || []).join("；") || "未记录"} · 后续验证：${entry.validation?.status || "待验证"} · 修正：${(entry.revisions || []).length} 次`;
    details.append(verification); li.append(details); archiveList.append(li);
  });
}

function reportArticle(item) {
  return item.report || site.data.latest.report?.articles?.find(article => article.url === item.url) || null;
}

function openReader(item = site.selected || site.items[0]) {
  if (!item) return;
  const report = reportArticle(item);
  const isEnglish = site.language === "en";
  const title = isEnglish ? (report?.title_en || bestHeadline(item)) : bestHeadline(item);
  const body = isEnglish ? (report?.paragraphs_en || [cleanSummary(item)]) : (report?.paragraphs_cn || [`原文标题：${bestHeadline(item)}`, `来源摘要：${cleanSummary(item)}`]);
  const kicker = `${layerName(item.layer)}　·　${item.source || ""}`;
  const times = [
    `${lang().event}: ${item.eventTime ? formatUiBeijing(item.eventTime) : lang().unknown}`,
    `${lang().published}: ${publicationTime(item)}`,
    `${lang().collected}: ${collectTime(item)}`,
    `${lang().page}: ${formatUiBeijing(site.data.latest.websiteUpdatedAt)}`
  ];
  const paragraphs = body.map(text => `<p>${escapeHtml(text)}</p>`).join("");
  const article = report;
  const points = (article?.points || []).map(point => `<li><strong>${escapeHtml(isEnglish ? (point.en || point.cn || "Information") : (point.cn || "信息"))}</strong> ${escapeHtml(isEnglish ? (point.value_en || point.value || "") : (point.value || ""))}</li>`).join("");
  const hasOpinion = Boolean(article?.viewpoint_summary_cn || article?.viewpoint_summary_en || article?.viewpointSummaryCn || article?.viewpointSummaryEn);
  const readouts = hasOpinion ? (article?.readouts || []).map(readout => `<section class="reader-readout"><h3>${escapeHtml(isEnglish ? (readout.label_en || readout.label_cn || "Readout") : (readout.label_cn || "阅读线索"))}</h3><p>${escapeHtml(isEnglish ? (readout.text_en || readout.text_cn || "") : (readout.text_cn || ""))}</p></section>`).join("") : "";
  const why = isEnglish ? article?.why_en : article?.why_cn;
  const watch = isEnglish ? article?.watch_en : article?.watch_cn;
  const extra = hasOpinion && (why || watch) ? `<p class="reader-analysis">${escapeHtml(why || "")}${watch ? `<br>${escapeHtml(watch)}` : ""}</p>` : "";
  const summary = viewpointSummary(item);
  const location = item.geo?.events?.[0]?.name || item.geo?.related?.[0]?.name || lang().unknownPlace;
  const sourcePunctuation = isEnglish ? ": " : "：";
  readerContent.innerHTML = `<div class="reader-kicker">${escapeHtml(kicker)}</div><h2 id="reader-title" tabindex="-1">${escapeHtml(title)}</h2><p class="reader-deck-label">${escapeHtml(summary.label)}</p><p class="reader-deck">${escapeHtml(summary.text)}</p><div class="reader-meta">${times.map(escapeHtml).join("<br>")}<span>${escapeHtml(location)}</span></div><div class="reader-copy">${paragraphs}</div>${points ? `<ul class="reader-points">${points}</ul>` : ""}${readouts}${extra}<p class="reader-analysis">${escapeHtml(lang().source)}${sourcePunctuation}<a href="${escapeAttr(item.url || "#news-list")}" target="_blank" rel="noopener">${escapeHtml(item.source || (isEnglish ? "Source" : "原文"))}</a></p>`;
  reader.hidden = false;
  reader.setAttribute("aria-modal", "true");
  document.getElementById("reader-close").focus();
}

function escapeHtml(value) { return String(value ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]); }
function escapeAttr(value) { return escapeHtml(value); }

function initTimeline() {
  const stamps = site.items.map(pointTimestamp).filter(value => value !== null).sort((a, b) => a - b);
  const dial = document.getElementById("time-dial");
  const label = document.getElementById("timeline-label");
  if (!stamps.length) {
    dial.disabled = true;
    label.textContent = lang().eventUnknown;
    return;
  }
  site.rangeStart = stamps[0];
  site.rangeEnd = Math.max(stamps.at(-1), Date.now());
  site.timelineCursor = site.rangeEnd;
  document.getElementById("timeline-start").textContent = formatUiBeijing(site.rangeStart, { dateStyle: "short", timeStyle: "short" });
  document.getElementById("timeline-end").textContent = formatUiBeijing(site.rangeEnd, { dateStyle: "short", timeStyle: "short" });
  const dateFrom = document.createElement("input");
  dateFrom.type = "range";
  dial.addEventListener("input", () => {
    const time = site.rangeStart + (site.rangeEnd - site.rangeStart) * (Number(dial.value) / 1000);
    label.textContent = formatUiBeijing(time);
    site.timelineCursor = time;
    applyFilters();
    const available = site.filtered.filter(item => {
      const stamp = pointTimestamp(item);
      return stamp === null || stamp <= time;
    });
    const selected = available.find(item => pointTimestamp(item) !== null) || available[0];
    if (selected) setSelected(selected);
    document.getElementById("history-note").textContent = site.language === "en" ? `${lang().history} · ${available.length} source items at or before the selected time. Items without publication times remain in the index.` : `${lang().history} · ${available.length} 条在选定时间之前的来源信息；无发布时间条目保留在索引中。`;
  });
  dial.dispatchEvent(new Event("input"));
}

function initFilters() {
  filterButtons.forEach(button => button.addEventListener("click", () => {
    site.layer = button.dataset.filter || "all";
    filterButtons.forEach(other => { const active = other === button; other.classList.toggle("is-active", active); other.setAttribute("aria-pressed", String(active)); });
    applyFilters();
  }));
  document.querySelectorAll(".index-filters [data-category]").forEach(button => button.addEventListener("click", () => {
    site.category = button.dataset.category || "all";
    document.querySelectorAll(".index-filters [data-category]").forEach(other => other.setAttribute("aria-pressed", String(other === button)));
    applyFilters();
  }));
  document.getElementById("language-select").addEventListener("change", event => setLanguage(event.target.value));
}

function initClocks() {
  const markets = [
    { key: "tokyo", zone: "Asia/Tokyo", sessions: [[540, 690], [750, 930]] },
    { key: "hongkong", zone: "Asia/Hong_Kong", sessions: [[570, 720], [780, 960]] },
    { key: "london", zone: "Europe/London", sessions: [[480, 990]] },
    { key: "newyork", zone: "America/New_York", sessions: [[570, 960]] }
  ];
  const formatter = (timeZone, options) => new Intl.DateTimeFormat(site.language === "en" ? "en-US" : "zh-CN", { timeZone, ...options }).format(new Date());
  clockTick = () => {
    document.getElementById("beijing-clock").textContent = formatter("Asia/Shanghai", { dateStyle: "short", timeStyle: "medium" });
    for (const market of markets) {
      const node = document.querySelector(`[data-market="${market.key}"]`);
      if (node) node.textContent = formatter(market.zone, { hour: "2-digit", minute: "2-digit", hour12: false });
      const parts = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: market.zone, weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date()).filter(part => part.type !== "literal").map(part => [part.type, part.value]));
      const minuteOfDay = Number(parts.hour) * 60 + Number(parts.minute);
      const weekend = ["Sat", "Sun"].includes(parts.weekday);
      const open = !weekend && market.sessions.some(([start, end]) => minuteOfDay >= start && minuteOfDay < end);
      const state = document.querySelector(`[data-market-state="${market.key}"]`);
      if (state) { state.textContent = weekend ? lang().weekend : open ? lang().open : lang().closed; state.classList.toggle("is-open", open); }
    }
  };
  clockTick();
  setInterval(clockTick, 30_000);
}
function updateClockLanguage() { clockTick?.(); }

function renderSourceStatus(status, health) {
  site.status = status;
  site.health = health;
  const all = health?.sources || status?.sourceStatuses || {};
  const sources = Object.values(all);
  const ok = sources.filter(source => source.status === "ok").length;
  const failed = sources.filter(source => source.status === "error" || source.status === "empty").length;
  const node = document.querySelector(".data-status-light");
  node.classList.toggle("is-error", failed > 0);
  document.getElementById("data-status-short").textContent = failed
    ? (site.language === "en" ? `${failed} issues` : `${failed} 个异常`)
    : (site.language === "en" ? `${ok} sources OK` : `${ok} 个来源正常`);
  const update = status?.websiteUpdatedAt || site.data.latest.websiteUpdatedAt;
  document.getElementById("site-update-value").textContent = update ? formatUiBeijing(update) : lang().unknown;
  const footer = document.getElementById("status-footer");
  const age = update ? Math.floor((Date.now() - new Date(update).getTime()) / 60_000) : null;
  footer.textContent = update
    ? (site.language === "en" ? `Website data updated ${formatUiBeijing(update)} · Beijing time. ${age > 90 ? `Data is about ${age} minutes behind.` : "Scheduled collection is active."}` : `网站数据更新时间：${formatUiBeijing(update)} · 北京时间。${age > 90 ? `当前数据延迟约 ${age} 分钟。` : "自动更新按计划运行。"}`)
    : (site.language === "en" ? "Website update time is unknown." : "网站更新时间未知。");
  const detailList = document.getElementById("source-status-list");
  detailList.replaceChildren();
  for (const [name, source] of Object.entries(all).sort((a, b) => (a[1].status === "ok") - (b[1].status === "ok"))) {
    const line = document.createElement("p");
    const reason = source.error || source.reason || "";
    const stateName = site.language === "en" ? ({ ok: "ok", error: "error", empty: "empty", not_integrated: "not integrated" }[source.status] || source.status || "unknown") : (source.status || "未知");
    line.textContent = `${name} · ${stateName}${source.items != null ? ` · ${source.items} ${site.language === "en" ? "items" : "条"}` : ""}${source.checkedAt ? ` · ${formatUiBeijing(source.checkedAt)}` : ""}${reason ? ` · ${reason}` : ""}`;
    detailList.append(line);
  }
}

function initControls() {
  document.getElementById("read-story").addEventListener("click", () => openReader(site.selected || site.items[0]));
  document.getElementById("random-story").addEventListener("click", () => { if (site.items.length) setSelected(site.items[Math.floor(Math.random() * site.items.length)]); });
  document.getElementById("list-jump").addEventListener("click", () => document.getElementById("news-list").scrollIntoView({ behavior: document.body.classList.contains("reduce-motion") ? "auto" : "smooth" }));
  document.getElementById("reader-close").addEventListener("click", () => { reader.hidden = true; reader.removeAttribute("aria-modal"); document.getElementById("read-story").focus(); });
  document.getElementById("theme-menu").addEventListener("change", event => { if (event.target.id === "motion-toggle") document.dispatchEvent(new CustomEvent("motionchange", { detail: { reduceMotion: event.target.checked } })); });
  document.getElementById("theme-menu").addEventListener("change", event => { if (event.target.id === "motion-toggle") document.body.classList.toggle("reduce-motion", event.target.checked); });
  for (const [buttonId, panelId] of [["outlook-toggle", "investment-outlook"], ["news-rail-toggle", "news-rail"]]) {
    const button = document.getElementById(buttonId);
    button.addEventListener("click", () => {
      const open = button.getAttribute("aria-expanded") === "true";
      if (!open && matchMedia("(max-width: 760px)").matches) {
        const other = buttonId === "outlook-toggle" ? ["news-rail-toggle", "news-rail"] : ["outlook-toggle", "investment-outlook"];
        document.getElementById(other[0]).setAttribute("aria-expanded", "false");
        document.getElementById(other[1]).classList.add("is-collapsed");
      }
      button.setAttribute("aria-expanded", String(!open));
      document.getElementById(panelId).classList.toggle("is-collapsed", open);
    });
  }
  if (matchMedia("(max-width: 760px)").matches) {
    for (const [buttonId, panelId] of [["outlook-toggle", "investment-outlook"], ["news-rail-toggle", "news-rail"]]) {
      document.getElementById(buttonId).setAttribute("aria-expanded", "false");
      document.getElementById(panelId).classList.add("is-collapsed");
    }
  }
  document.getElementById("outlook-archive-toggle").addEventListener("click", event => {
    const list = document.getElementById("outlook-archive");
    list.hidden = !list.hidden;
    event.currentTarget.setAttribute("aria-expanded", String(!list.hidden));
  });
  document.querySelectorAll("[data-world-mode]").forEach(button => button.addEventListener("click", () => {
    site.worldMode = button.dataset.worldMode;
    document.querySelectorAll("[data-world-mode]").forEach(other => other.setAttribute("aria-pressed", String(other === button)));
    applyFilters();
  }));
  const lightweight = document.getElementById("lightweight-toggle");
  lightweight.checked = localStorage.getItem("globalBriefingLightweight") === "on" || Number(navigator.deviceMemory || 8) <= 2;
  lightweight.addEventListener("change", () => { localStorage.setItem("globalBriefingLightweight", lightweight.checked ? "on" : "off"); window.location.reload(); });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      document.getElementById("theme-menu").hidden = true;
      if (!reader.hidden) { reader.hidden = true; reader.removeAttribute("aria-modal"); document.getElementById("read-story").focus(); }
    }
  });
  const globeFrame = document.getElementById("globe-frame");
  document.addEventListener("pointermove", event => {
    if (document.body.classList.contains("reduce-motion") || matchMedia("(max-width: 700px)").matches) return;
    const x = (event.clientX / innerWidth - .5) * 4;
    const y = (event.clientY / innerHeight - .5) * 4;
    globeFrame.style.setProperty("--parallax-x", `${x}px`);
    globeFrame.style.setProperty("--parallax-y", `${y}px`);
  }, { passive: true });
}

async function init() {
  themeEngine = initThemeEngine();
  initClocks();
  initControls();
  initFilters();
  site.language = localStorage.getItem("globalBriefingLanguage") === "en" ? "en" : "zh";
  const bunnyHtml = await fetch("./assets/bunny.html").then(response => response.text()).catch(() => "");
  document.getElementById("bunny-mount").outerHTML = bunnyHtml;
  document.dispatchEvent(new Event("bunnyready"));
  try {
    site.data = await loadBriefing();
    site.items = site.data.items.map(item => ({ ...item, geo: resolveLocations(item) }));
    globe = await createGlobe(item => setSelected(item, false));
    applyFilters();
    renderSourceStatus(site.data.status, site.data.health);
    initTimeline();
    if (site.items.length) setSelected(site.items[0], false);
    const allTimes = site.data.items.map(item => item.publishedAt).filter(Boolean);
    document.getElementById("timeline-label").textContent = allTimes.length ? formatUiBeijing(allTimes.sort().at(-1)) : lang().eventUnknown;
    document.getElementById("history-note").textContent = lang().notice;
    setLanguage(site.language);
    if (site.items.length) renderList();
    const bunnyScript = document.createElement("script");
    bunnyScript.src = "./assets/bunny.js";
    bunnyScript.defer = true;
    bunnyScript.onload = () => {
      if (matchMedia("(max-width: 620px)").matches) {
        document.getElementById("bunnyBasket")?.classList.add("is-collapsed");
        document.getElementById("bunnyHouse")?.classList.add("is-collapsed");
      }
    };
    document.body.appendChild(bunnyScript);
  } catch (error) {
    document.getElementById("explorer-title").textContent = lang().noStories;
    document.getElementById("story-summary-label").textContent = lang().sourceSummary;
    document.getElementById("story-summary").textContent = site.language === "en" ? `Check the data files or use the update action. ${error.message}` : `请检查数据文件或使用上方手动更新入口。${error.message}`;
    document.getElementById("data-status-short").textContent = site.language === "en" ? "Data load issue" : "数据加载异常";
    document.getElementById("status-footer").textContent = site.language === "en" ? `Data load failed: ${error.message}` : `数据加载失败：${error.message}`;
    document.getElementById("data-drawer").open = true;
    globe = await createGlobe();
  }
}

site.worldMode = "events";
init();
