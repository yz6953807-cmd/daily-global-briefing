import { loadBriefing, formatBeijing, eventDate } from "./data.js?v=20261211-preview2";
import { initThemeEngine, playSoftTone } from "./theme.js?v=20261211-preview2";
import { createGlobe } from "./globe.js?v=20261211-preview2";
import { resolveLocations } from "./geo.js?v=20261211-preview2";

const layerNames = { official_raw: "官方原始信息", media_report: "媒体报道", market_view: "市场观点" };
const filterButtons = [...document.querySelectorAll(".key-filter")];
const storyList = document.getElementById("story-list");
const template = document.getElementById("news-entry-template");
const reader = document.getElementById("reader");
const readerContent = document.getElementById("reader-content");
const site = { data: null, items: [], filtered: [], selected: null, layer: "all", category: "all", rangeStart: 0, rangeEnd: Date.now(), timelineCursor: Infinity, language: "zh" };
let themeEngine;
let globe;

const uiCopy = {
  zh: { navList: "新闻索引", navArchive: "历史存档", navUpdate: "手动更新", explorer: "展开阅读", random: "随便看看", theme: "季节与节日", list: "打开新闻索引", noEntries: "没有符合筛选条件的条目。", index: "新闻索引", all: "全部", topics: ["全部", "财经", "科技", "政策", "能源", "AI"], original: "查看原文", event: "事件时间", published: "原始发布时间", collected: "采集时间", page: "网站更新时间", source: "来源", unknown: "未知", timeUnknown: "具体时刻未知", history: "历史新闻", notice: "新闻保留原始标题和原文链接。没有地理关联的事件仍可从列表阅读。", noModel: "没有可用模型，本条保留原始信息。" },
  en: { navList: "Story index", navArchive: "Archive", navUpdate: "Refresh", explorer: "Read story", random: "Explore", theme: "Season & festival", list: "Open story index", noEntries: "No stories match this filter.", index: "Story index", all: "All", topics: ["All", "Markets", "Technology", "Policy", "Energy", "AI"], original: "Open source", event: "Event time", published: "Published", collected: "Collected", page: "Page updated", source: "Source", unknown: "Unknown", timeUnknown: "exact time unknown", history: "News archive", notice: "Headlines and source links are preserved. Stories without geographic relations remain in the index.", noModel: "No model is available; original source information is shown." }
};

function lang() { return uiCopy[site.language]; }

function setLanguage(next) {
  site.language = next;
  document.documentElement.lang = next === "en" ? "en" : "zh-CN";
  document.getElementById("language-toggle").setAttribute("aria-pressed", String(next === "en"));
  document.getElementById("index-title").textContent = lang().index;
  document.getElementById("list-jump").textContent = lang().list;
  document.getElementById("theme-button").textContent = lang().theme;
  document.getElementById("index-count").textContent = `${site.filtered.length} ${next === "en" ? "stories" : "条新闻"}`;
  const categoryLabels = next === "en" ? lang().topics : ["全部", "财经", "科技", "政策", "能源", "AI"];
  [...document.querySelectorAll(".index-filters button[data-category]")].forEach((button, index) => button.textContent = categoryLabels[index]);
  document.getElementById("random-story").innerHTML = `${lang().random} <span aria-hidden="true">⤨</span>`;
  document.getElementById("read-story").innerHTML = `${lang().explorer} <span aria-hidden="true">↗</span>`;
  document.getElementById("history-note")?.replaceChildren(document.createTextNode(lang().notice));
  localStorage.setItem("globalBriefingLanguage", next);
  if (site.selected) showStory(site.selected, false);
  renderList();
  renderNewsRail();
}

function bestHeadline(item) { return item.title || item.report?.title_cn || item.source || "Untitled source item"; }
function sourceHeadline(value) {
  return String(value || "Source item")
    .replace(/^\s*\d+\.\s*/, "")
    .replace(/^原文标题(?:（未翻译）)?[：:]\s*/, "")
    .trim();
}
function cleanSummary(item) { return item.summary || (site.language === "en" ? "No source summary was provided. Open the original item for details." : "来源未提供摘要，请打开原文查看。"); }
function collectTime(item) { return item.collectedAt ? formatBeijing(item.collectedAt, { dateStyle: "short", timeStyle: "medium" }) : "未知"; }
function publicationTime(item) {
  if (item.publishedAt) return formatBeijing(item.publishedAt);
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
  document.getElementById("story-layer").textContent = layerNames[item.layer] || "公开信息";
  document.getElementById("story-time").textContent = `${lang().published} ${publicationTime(item)}`;
  document.getElementById("explorer-title").textContent = bestHeadline(item);
  document.getElementById("story-summary").textContent = cleanSummary(item);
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
    article.querySelector(".entry-layer").textContent = layerNames[item.layer] || "公开信息";
    const publication = publicationTime(item);
    article.querySelector(".entry-time").textContent = publication;
    article.querySelector(".entry-source").textContent = `${item.source || ""}${item.categories ? ` · ${item.categories}` : ""}`;
    article.querySelector(".entry-title").textContent = bestHeadline(item);
    article.querySelector(".entry-summary").textContent = cleanSummary(item);
    const times = [];
    times.push(`${lang().event}：${item.eventTime ? formatBeijing(item.eventTime) : lang().unknown}`);
    times.push(`${lang().collected}：${collectTime(item)}`);
    if (item.eventLocation?.name) times.push(`地点：${item.eventLocation.name}`);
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
    button.querySelector(".rail-story-meta").textContent = `${item.source || "公开来源"} · ${publicationTime(item)}`;
    button.addEventListener("click", () => { setSelected(item); document.getElementById("topline-story").scrollIntoView({ behavior: document.body.classList.contains("reduce-motion") ? "auto" : "smooth", block: "center" }); });
    row.append(button); fragment.append(row);
  });
  list.replaceChildren(fragment);
  document.getElementById("rail-news-count").textContent = `${site.filtered.length} 条`;
}

const OUTLOOK_FIELDS = [
  ["macroEnvironment", "宏观环境"], ["marketExpectations", "市场预期"], ["capitalFlows", "资本流向"],
  ["industryOpportunities", "行业机会"], ["earningsValuation", "盈利与估值"], ["risks", "潜在风险"],
  ["shortTerm", "短期观察"], ["mediumTerm", "中期观察"], ["longTerm", "长期观察"]
];

function renderInvestmentOutlook() {
  if (!site.data) return;
  const outlook = site.data.latest.report?.investmentOutlook || {};
  const hasConclusion = outlook.available === true && OUTLOOK_FIELDS.some(([key]) => String(outlook[key] || "").trim());
  document.getElementById("outlook-date").textContent = site.data.latest.date || "—";
  document.getElementById("outlook-lead").textContent = hasConclusion ? (outlook.conclusion || "判断以以下证据和期限为准") : "本期没有形成方向性判断。先展示可核验来源；缺少市场预期和资产价格数据时不补写结论。";
  const fields = document.getElementById("outlook-fields");
  fields.replaceChildren();
  for (const [key, title] of OUTLOOK_FIELDS) {
    if (!outlook[key]) continue;
    const line = document.createElement("section");
    line.className = "outlook-field";
    line.innerHTML = "<h3></h3><p></p>";
    line.querySelector("h3").textContent = title;
    line.querySelector("p").textContent = outlook[key];
    fields.append(line);
  }
  const evidence = document.getElementById("outlook-evidence-list");
  evidence.replaceChildren();
  (outlook.evidence || site.data.latest.report?.articles || []).slice(0, 5).forEach(entry => {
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
    summary.textContent = `${entry.date || "日期未知"} · ${entry.judgmentAvailable ? "有观点记录" : "证据归档，未形成结论"}`;
    details.append(summary);
    const note = document.createElement("p");
    note.textContent = entry.judgmentAvailable ? (entry.outlook?.conclusion || "观点见本期详细维度") : "本期保存来源证据；没有可用判断时不补写方向性结论。";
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
    verification.textContent = `假设：${(entry.assumptions || []).join("；") || "未记录"} · 后续验证：${entry.validation?.status || "待验证"} · 修正：${(entry.revisions || []).length} 次`;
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
  const kicker = `${layerNames[item.layer] || "公开信息"}　·　${item.source || ""}`;
  const times = [
    `${lang().event}：${item.eventTime ? formatBeijing(item.eventTime) : lang().unknown}`,
    `${lang().published}：${publicationTime(item)}`,
    `${lang().collected}：${collectTime(item)}`,
    `${lang().page}：${formatBeijing(site.data.latest.websiteUpdatedAt)}`
  ];
  const paragraphs = body.map(text => `<p>${escapeHtml(text)}</p>`).join("");
  const article = report;
  const points = (article?.points || []).map(point => `<li><strong>${escapeHtml(point.cn || point.label_cn || "信息")}</strong> ${escapeHtml(point.value || "")}</li>`).join("");
  const readouts = (article?.readouts || []).map(readout => `<section class="reader-readout"><h3>${escapeHtml(readout.label_cn || readout.label_en || "阅读线索")}</h3><p>${escapeHtml(readout.text_cn || readout.text_en || "")}</p></section>`).join("");
  const extra = article ? `<p class="reader-analysis">${escapeHtml(isEnglish ? (article.why_en || lang().noModel) : (article.why_cn || lang().noModel))}<br>${escapeHtml(isEnglish ? (article.watch_en || "") : (article.watch_cn || ""))}</p>` : `<p class="reader-analysis">${escapeHtml(lang().noModel)}</p>`;
  readerContent.innerHTML = `<div class="reader-kicker">${escapeHtml(kicker)}</div><h2 id="reader-title" tabindex="-1">${escapeHtml(title)}</h2><p class="reader-deck">${escapeHtml(cleanSummary(item))}</p><div class="reader-meta">${times.map(escapeHtml).join("<br>")}<span>${escapeHtml(item.geo?.events?.[0]?.name || item.geo?.related?.[0]?.name || "地点关联：未知")}</span></div><div class="reader-copy">${paragraphs}</div>${points ? `<ul class="reader-points">${points}</ul>` : ""}${readouts}${extra}<p class="reader-analysis">${escapeHtml(lang().source)}：<a href="${escapeAttr(item.url || "#news-list")}" target="_blank" rel="noopener">${escapeHtml(item.source || "原文")}</a></p>`;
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
    label.textContent = site.language === "en" ? "No source publication times" : "来源时间未知，无法回溯";
    return;
  }
  site.rangeStart = stamps[0];
  site.rangeEnd = Math.max(stamps.at(-1), Date.now());
  site.timelineCursor = site.rangeEnd;
  document.getElementById("timeline-start").textContent = formatBeijing(site.rangeStart, { dateStyle: "short", timeStyle: "short" });
  document.getElementById("timeline-end").textContent = formatBeijing(site.rangeEnd, { dateStyle: "short", timeStyle: "short" });
  const dateFrom = document.createElement("input");
  dateFrom.type = "range";
  dial.addEventListener("input", () => {
    const time = site.rangeStart + (site.rangeEnd - site.rangeStart) * (Number(dial.value) / 1000);
    label.textContent = formatBeijing(time);
    site.timelineCursor = time;
    applyFilters();
    const available = site.filtered.filter(item => {
      const stamp = pointTimestamp(item);
      return stamp === null || stamp <= time;
    });
    const selected = available.find(item => pointTimestamp(item) !== null) || available[0];
    if (selected) setSelected(selected);
    document.getElementById("history-note").textContent = `${lang().history} · ${available.length} 条在选定时间之前的来源信息；无发布时间条目保留在索引中。`;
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
  document.getElementById("language-toggle").addEventListener("click", () => setLanguage(site.language === "zh" ? "en" : "zh"));
}

function initClocks() {
  const markets = [
    { key: "tokyo", zone: "Asia/Tokyo", sessions: [[540, 690], [750, 930]] },
    { key: "hongkong", zone: "Asia/Hong_Kong", sessions: [[570, 720], [780, 960]] },
    { key: "london", zone: "Europe/London", sessions: [[480, 990]] },
    { key: "newyork", zone: "America/New_York", sessions: [[570, 960]] }
  ];
  const formatter = (timeZone, options) => new Intl.DateTimeFormat("zh-CN", { timeZone, ...options }).format(new Date());
  const tick = () => {
    document.getElementById("beijing-clock").textContent = `北京时间 ${formatter("Asia/Shanghai", { dateStyle: "short", timeStyle: "medium" })}`;
    for (const market of markets) {
      const node = document.querySelector(`[data-market="${market.key}"]`);
      if (node) node.textContent = formatter(market.zone, { hour: "2-digit", minute: "2-digit", hour12: false });
      const parts = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: market.zone, weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date()).filter(part => part.type !== "literal").map(part => [part.type, part.value]));
      const minuteOfDay = Number(parts.hour) * 60 + Number(parts.minute);
      const weekend = ["Sat", "Sun"].includes(parts.weekday);
      const open = !weekend && market.sessions.some(([start, end]) => minuteOfDay >= start && minuteOfDay < end);
      const state = document.querySelector(`[data-market-state="${market.key}"]`);
      if (state) { state.textContent = weekend ? "周末" : open ? "常规时段" : "盘外"; state.classList.toggle("is-open", open); }
    }
  };
  tick();
  setInterval(tick, 30_000);
}

function renderSourceStatus(status, health) {
  const all = health?.sources || status?.sourceStatuses || {};
  const sources = Object.values(all);
  const ok = sources.filter(source => source.status === "ok").length;
  const failed = sources.filter(source => source.status === "error" || source.status === "empty").length;
  const node = document.querySelector(".data-status-light");
  node.classList.toggle("is-error", failed > 0);
  document.getElementById("data-status-short").textContent = failed ? `${failed} 个异常` : `${ok} 个来源正常`;
  const update = status?.websiteUpdatedAt || site.data.latest.websiteUpdatedAt;
  document.getElementById("site-update").textContent = `${lang().page} ${update ? formatBeijing(update, { dateStyle: "short", timeStyle: "medium" }) : lang().unknown}`;
  const footer = document.getElementById("status-footer");
  const age = update ? Math.floor((Date.now() - new Date(update).getTime()) / 60_000) : null;
  footer.textContent = update ? `网站数据更新时间：${formatBeijing(update)} · 北京时间。${age > 90 ? `当前数据延迟约 ${age} 分钟。` : "自动更新按计划运行。"}` : "网站更新时间未知。";
  const detailList = document.getElementById("source-status-list");
  detailList.replaceChildren();
  for (const [name, source] of Object.entries(all).sort((a, b) => (a[1].status === "ok") - (b[1].status === "ok"))) {
    const line = document.createElement("p");
    const reason = source.error || source.reason || "";
    line.textContent = `${name} · ${source.status || "unknown"}${source.items != null ? ` · ${source.items} 条` : ""}${source.checkedAt ? ` · ${formatBeijing(source.checkedAt)}` : ""}${reason ? ` · ${reason}` : ""}`;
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
    document.getElementById("timeline-label").textContent = allTimes.length ? formatBeijing(allTimes.sort().at(-1)) : "来源时间未知，无法回溯";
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
    document.getElementById("explorer-title").textContent = "新闻暂时无法读取";
    document.getElementById("story-summary").textContent = "请检查数据文件或使用上方手动更新入口。";
    document.getElementById("data-status-short").textContent = "数据加载异常";
    document.getElementById("status-footer").textContent = `数据加载失败：${error.message}`;
    document.getElementById("data-drawer").open = true;
    globe = await createGlobe();
  }
}

site.worldMode = "events";
init();
