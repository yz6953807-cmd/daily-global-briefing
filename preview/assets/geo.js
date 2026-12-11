const place = (id, name, lat, lng, kind, terms, institution = false) => ({ id, name, lat, lng, kind, terms, institution });

// Curated reference coordinates. Text matches are associations unless the copy
// explicitly places an event in/at/near that location. Headquarters never imply
// that an event happened there.
export const LOCATIONS = [
  place("us", "美国", 39.8283, -98.5795, "country", ["United States", "U.S.", "US", "America", "美国"]),
  place("china", "中国", 35.8617, 104.1954, "country", ["China", "Chinese", "中国", "中国大陆"]),
  place("uk", "英国", 55.3781, -3.436, "country", ["United Kingdom", "Britain", "British", "UK", "英国"]),
  place("eu", "欧盟", 50.8503, 4.3517, "region", ["European Union", "EU", "欧盟"]),
  place("japan", "日本", 36.2048, 138.2529, "country", ["Japan", "Japanese", "日本"]),
  place("hongkong", "香港", 22.3193, 114.1694, "finance", ["Hong Kong", "香港"]),
  place("singapore", "新加坡", 1.3521, 103.8198, "finance", ["Singapore", "新加坡"]),
  place("india", "印度", 20.5937, 78.9629, "country", ["India", "Indian", "印度"]),
  place("southkorea", "韩国", 35.9078, 127.7669, "country", ["South Korea", "Korea", "Korean", "韩国"]),
  place("taiwan", "台湾", 23.6978, 120.9605, "region", ["Taiwan", "Taiwanese", "台湾"]),
  place("germany", "德国", 51.1657, 10.4515, "country", ["Germany", "German", "德国"]),
  place("france", "法国", 46.2276, 2.2137, "country", ["France", "French", "法国"]),
  place("italy", "意大利", 41.8719, 12.5674, "country", ["Italy", "Italian", "意大利"]),
  place("switzerland", "瑞士", 46.8182, 8.2275, "country", ["Switzerland", "Swiss", "瑞士"]),
  place("russia", "俄罗斯", 61.524, 105.3188, "country", ["Russia", "Russian", "俄罗斯"]),
  place("ukraine", "乌克兰", 48.3794, 31.1656, "country", ["Ukraine", "Ukrainian", "乌克兰"]),
  place("israel", "以色列", 31.0461, 34.8516, "country", ["Israel", "Israeli", "以色列"]),
  place("iran", "伊朗", 32.4279, 53.688, "country", ["Iran", "Iranian", "伊朗"]),
  place("uae", "阿联酋", 23.4241, 53.8478, "country", ["United Arab Emirates", "UAE", "阿联酋"]),
  place("saudi", "沙特阿拉伯", 23.8859, 45.0792, "country", ["Saudi Arabia", "Saudi", "沙特"]),
  place("brazil", "巴西", -14.235, -51.9253, "country", ["Brazil", "Brazilian", "巴西"]),
  place("canada", "加拿大", 56.1304, -106.3468, "country", ["Canada", "Canadian", "加拿大"]),
  place("mexico", "墨西哥", 23.6345, -102.5528, "country", ["Mexico", "Mexican", "墨西哥"]),
  place("australia", "澳大利亚", -25.2744, 133.7751, "country", ["Australia", "Australian", "澳大利亚"]),
  place("indonesia", "印度尼西亚", -0.7893, 113.9213, "country", ["Indonesia", "Indonesian", "印度尼西亚"]),
  place("thailand", "泰国", 15.87, 100.9925, "country", ["Thailand", "Thai", "泰国"]),
  place("vietnam", "越南", 14.0583, 108.2772, "country", ["Vietnam", "Vietnamese", "越南"]),
  place("turkey", "土耳其", 38.9637, 35.2433, "country", ["Turkey", "Turkish", "土耳其"]),
  place("southafrica", "南非", -30.5595, 22.9375, "country", ["South Africa", "South African", "南非"]),
  place("nigeria", "尼日利亚", 9.082, 8.6753, "country", ["Nigeria", "Nigerian", "尼日利亚"]),
  place("newyork", "纽约", 40.7128, -74.006, "finance", ["New York", "Manhattan", "纽约"]),
  place("washington", "华盛顿特区", 38.9072, -77.0369, "institution", ["Washington, D.C.", "Washington DC", "White House", "Federal Reserve", "the Fed", "BLS", "BEA", "SEC", "U.S. Treasury", "IMF", "World Bank", "白宫", "美联储", "劳工统计局", "经济分析局", "美国证监会", "美国财政部", "国际货币基金组织", "世界银行"], true),
  place("boston", "波士顿", 42.3601, -71.0589, "city", ["Boston", "波士顿"]),
  place("sanfrancisco", "旧金山", 37.7749, -122.4194, "city", ["San Francisco", "旧金山"]),
  place("losangeles", "洛杉矶", 34.0522, -118.2437, "city", ["Los Angeles", "洛杉矶"]),
  place("chicago", "芝加哥", 41.8781, -87.6298, "city", ["Chicago", "芝加哥"]),
  place("london", "伦敦", 51.5072, -0.1276, "finance", ["London", "London Stock Exchange", "LSE", "伦敦", "伦敦证券交易所"]),
  place("frankfurt", "法兰克福", 50.1109, 8.6821, "finance", ["Frankfurt", "European Central Bank", "ECB", "法兰克福", "欧洲央行"] , true),
  place("brussels", "布鲁塞尔", 50.8503, 4.3517, "institution", ["Brussels", "European Commission", "European Parliament", "欧盟委员会", "布鲁塞尔"], true),
  place("paris", "巴黎", 48.8566, 2.3522, "finance", ["Paris", "Euronext Paris", "巴黎", "泛欧交易所巴黎"]),
  place("geneva", "日内瓦", 46.2044, 6.1432, "institution", ["Geneva", "WTO", "World Trade Organization", "WHO", "日内瓦", "世界贸易组织", "世界卫生组织"], true),
  place("moscow", "莫斯科", 55.7558, 37.6173, "city", ["Moscow", "莫斯科"]),
  place("kyiv", "基辅", 50.4501, 30.5234, "city", ["Kyiv", "Kiev", "基辅"]),
  place("beijing", "北京", 39.9042, 116.4074, "institution", ["Beijing", "PBOC", "People's Bank of China", "中国人民银行", "北京"], true),
  place("shanghai", "上海", 31.2304, 121.4737, "finance", ["Shanghai", "SSE", "Shanghai Stock Exchange", "上海", "上海证券交易所"]),
  place("shenzhen", "深圳", 22.5431, 114.0579, "finance", ["Shenzhen", "SZSE", "Shenzhen Stock Exchange", "深圳", "深圳证券交易所"]),
  place("tokyo", "东京", 35.6762, 139.6503, "finance", ["Tokyo", "Tokyo Stock Exchange", "TSE", "Bank of Japan", "BOJ", "东京", "日本银行"] , true),
  place("seoul", "首尔", 37.5665, 126.978, "finance", ["Seoul", "Korea Exchange", "KRX", "首尔", "韩国交易所"]),
  place("mumbai", "孟买", 19.076, 72.8777, "finance", ["Mumbai", "Bombay Stock Exchange", "BSE India", "孟买"]),
  place("dubai", "迪拜", 25.2048, 55.2708, "finance", ["Dubai", "迪拜"]),
  place("riyadh", "利雅得", 24.7136, 46.6753, "finance", ["Riyadh", "Saudi Exchange", "Tadawul", "利雅得"]),
  place("tehran", "德黑兰", 35.6892, 51.389, "city", ["Tehran", "德黑兰"]),
  place("telaviv", "特拉维夫", 32.0853, 34.7818, "city", ["Tel Aviv", "特拉维夫"]),
  place("taipei", "台北", 25.033, 121.5654, "finance", ["Taipei", "Taiwan Stock Exchange", "台北", "台湾证券交易所"]),
  place("toronto", "多伦多", 43.6532, -79.3832, "finance", ["Toronto", "Toronto Stock Exchange", "TSX", "多伦多", "多伦多证券交易所"]),
  place("ottawa", "渥太华", 45.4215, -75.6972, "city", ["Ottawa", "渥太华"]),
  place("mexicocity", "墨西哥城", 19.4326, -99.1332, "finance", ["Mexico City", "墨西哥城"]),
  place("saopaulo", "圣保罗", -23.5505, -46.6333, "finance", ["Sao Paulo", "São Paulo", "B3 exchange", "圣保罗"]),
  place("sydney", "悉尼", -33.8688, 151.2093, "finance", ["Sydney", "ASX", "Australian Securities Exchange", "悉尼", "澳大利亚证券交易所"]),
  place("canberra", "堪培拉", -35.2809, 149.13, "city", ["Canberra", "堪培拉"]),
  place("jakarta", "雅加达", -6.2088, 106.8456, "finance", ["Jakarta", "Indonesia Stock Exchange", "雅加达"]),
  place("bangkok", "曼谷", 13.7563, 100.5018, "finance", ["Bangkok", "Stock Exchange of Thailand", "曼谷"]),
  place("hanoi", "河内", 21.0278, 105.8342, "city", ["Hanoi", "河内"]),
  place("istanbul", "伊斯坦布尔", 41.0082, 28.9784, "city", ["Istanbul", "伊斯坦布尔"]),
  place("johannesburg", "约翰内斯堡", -26.2041, 28.0473, "finance", ["Johannesburg", "JSE", "约翰内斯堡"]),
  place("lagos", "拉各斯", 6.5244, 3.3792, "finance", ["Lagos", "拉各斯"]),
  place("unhq", "联合国总部 · 纽约", 40.7489, -73.968, "institution", ["United Nations", "UN headquarters", "UN HQ", "联合国总部", "联合国"], true),
  place("worldbank", "世界银行 · 华盛顿", 38.8995, -77.0422, "institution", ["World Bank", "世界银行"], true),
  place("hkex", "香港交易所", 22.2855, 114.1577, "exchange", ["HKEX", "Hong Kong Exchanges", "香港交易所"], true),
  place("hkma", "香港金管局", 22.2793, 114.1655, "institution", ["HKMA", "Hong Kong Monetary Authority", "香港金融管理局", "香港金管局"], true),
  place("nyse", "NYSE · 纽约", 40.7069, -74.0113, "exchange", ["NYSE", "New York Stock Exchange", "纽约证券交易所"], true),
  place("nasdaq", "Nasdaq · 纽约", 40.7564, -73.9865, "exchange", ["Nasdaq", "NASDAQ"], true),
  place("lse", "LSE · 伦敦", 51.5155, -0.0922, "exchange", ["London Stock Exchange", "LSE", "伦敦证券交易所"], true),
  place("ecb", "ECB · 法兰克福", 50.1098, 8.6742, "institution", ["European Central Bank", "ECB", "欧洲央行"], true),
  place("boe", "Bank of England · 伦敦", 51.5142, -0.0885, "institution", ["Bank of England", "BOE", "英格兰银行"], true),
  place("boj", "BOJ · 东京", 35.6861, 139.7714, "institution", ["Bank of Japan", "BOJ", "日本银行"], true),
  place("pbc", "中国人民银行 · 北京", 39.9038, 116.3594, "institution", ["People's Bank of China", "PBOC", "中国人民银行"], true),
  place("treasury", "美国财政部 · 华盛顿", 38.8986, -77.0357, "institution", ["U.S. Treasury", "US Treasury", "Treasury Department", "美国财政部"], true)
];

export const MARKET_HUBS = [
  { id: "nyse", name: "纽约 · NYSE / Nasdaq", lat: 40.7128, lng: -74.006, kind: "exchange" },
  { id: "london", name: "伦敦 · LSE", lat: 51.5072, lng: -0.1276, kind: "exchange" },
  { id: "hongkong", name: "香港 · HKEX", lat: 22.3193, lng: 114.1694, kind: "exchange" },
  { id: "tokyo", name: "东京 · TSE", lat: 35.6762, lng: 139.6503, kind: "exchange" },
  { id: "shanghai", name: "上海 · SSE", lat: 31.2304, lng: 121.4737, kind: "exchange" },
  { id: "frankfurt", name: "法兰克福 · ECB", lat: 50.1109, lng: 8.6821, kind: "institution" },
  { id: "singapore", name: "新加坡金融中心", lat: 1.3521, lng: 103.8198, kind: "finance" }
];

function hasTerm(text, term) {
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return /[A-Za-z0-9]/.test(term[0]) ? new RegExp(`(^|[^A-Za-z0-9])${escaped}([^A-Za-z0-9]|$)`, "i").test(text) : text.includes(term);
}

function explicitlyPlacesEvent(text, term) {
  const index = text.toLowerCase().indexOf(term.toLowerCase());
  if (index < 0) return false;
  const before = text.slice(Math.max(0, index - 46), index);
  const after = text.slice(index + term.length, Math.min(text.length, index + term.length + 38));
  return /\b(in|at|near|outside|within|across|around|from|inside)\s+[^.!?;,:]{0,30}$/i.test(before) ||
    /^\s*(发生|位于|在|附近|境内|当地|一带)/.test(after) || /\b(in|at|near|outside|within)\s+$/i.test(before);
}

export function resolveLocations(item) {
  const text = `${item.title || ""} ${item.summary || ""}`;
  const explicit = item.eventLocation && Number.isFinite(Number(item.eventLocation.lat)) && Number.isFinite(Number(item.eventLocation.lng))
    ? [{ ...item.eventLocation, relation: "event", kind: "source", basis: item.eventLocation.basis || "来源提供的坐标" }]
    : [];
  const related = [];
  const events = [...explicit];
  const seen = new Set(explicit.map(location => `${location.lat},${location.lng}`));
  for (const record of LOCATIONS) {
    const term = record.terms.find(candidate => hasTerm(text, candidate));
    if (!term) continue;
    const key = `${record.lat},${record.lng}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const event = !record.institution && explicitlyPlacesEvent(text, term);
    const matched = { lat: record.lat, lng: record.lng, name: record.name, matchedTerm: term, kind: record.kind, relation: event ? "event" : record.institution ? "institution" : "related", basis: `新闻原文提及“${term}”；坐标来自人工核验地点库` };
    (event ? events : related).push(matched);
  }
  return { events, related };
}
