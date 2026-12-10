# 免费来源登记与核验

本表记录可由项目直接使用的官方 RSS/API。运行时状态写入 `data/source-health.json`。仅把政府/机构公开文档明确列出的机器可读渠道作为接口；没有核实的机构不猜测 RSS 路径，也不把第三方聚合当作官方接口。采集仅保留标题、摘要、时间和原文链接。

| 来源 | 已核实的公开渠道 | 本次接入 | 核验依据 |
|---|---|---:|---|
| GDELT DOC | 免费 DOC 2.0 JSON ArticleList；按 Bloomberg、Reuters、FT、WSJ 域名检索 | 是 | [GDELT DOC 2.0 API](https://blog.gdeltproject.org/gdelt-doc-2-0-api-debuts/)；GDELT seendate 只视为索引信息，不冒充媒体发布时间 |
| Federal Reserve | 官方 press RSS `https://www.federalreserve.gov/feeds/press_all.xml` | 是 | [Fed RSS 目录](https://www.federalreserve.gov/feeds/feeds.htm) |
| BLS | 官方 Latest Numbers RSS `https://www.bls.gov/feed/bls_latest.rss` | 是 | [BLS RSS 说明](https://www.bls.gov/help/hlp_rss.htm) |
| BEA | 官方新闻稿 RSS `https://apps.bea.gov/rss/rss.xml` | 是 | [BEA Developer Resources](https://www.bea.gov/resources/for-developers) 列明 Data News Release Feed；另有需申请 API key 的 BEA 数据 API |
| ECB | 官方 press RSS `https://www.ecb.europa.eu/rss/press.html` | 是 | [ECB RSS and data services](https://www.ecb.europa.eu/stats/accessing-our-data/html/index.en.html) |
| SEC EDGAR | SEC 官方 press RSS；提交记录另有免 key 的 `data.sec.gov` JSON API | 是（press RSS） | [SEC EDGAR API 文档](https://www.sec.gov/search-filings/edgar-application-programming-interfaces) |
| IMF | IMF Social Hub 提供 RSS 入口信息；旧代码使用的 `/en/News/RSS` 在云端返回 HTTP 404 | 暂不接入，等待确认可用的直接订阅地址 | [IMF Social Hub](https://www.imf.org/en/Social-Hub)；运行状态会标记未接入 |
| 联合国 | UN News RSS `https://news.un.org/feed/subscribe/en/news/all/rss.xml` | 是 | 联合国新闻官方 feed；运行状态核验 |
| HKEX | 官方 News Releases RSS | 是 | [HKEX RSS 目录](https://www.hkex.com.hk/Services/RSS-Feeds?sc_lang=en) |
| HKMA | 免费免注册 press releases JSON API `https://api.hkma.gov.hk/public/press-releases?lang=en&offset=0` | 是 | [HKMA Press Releases API 文档](https://apidocs.hkma.gov.hk/documentation/press-releases/) 和 [API 使用说明](https://apidocs.hkma.gov.hk/abouthkmasapi/) |
| BOJ | What's New RSS `https://www.boj.or.jp/en/rss/whatsnew.xml` | 是 | [BOJ 官方 RSS 说明](https://www.boj.or.jp/en/tips.htm) |
| 美国财政部 | TreasuryDirect RSS 页面可访问，但云端响应不是可解析的 RSS/Atom；不能据此声称已接入 | 暂不接入，状态标记未接入 | [TreasuryDirect RSS](https://www.treasurydirect.gov/rss/) |
| 白宫 | 本轮未验证到官方 RSS/API 地址 | 不接入 | 仅保留官方新闻页供后续核对，不创建猜测接口 |
| 中国人民银行 | 本轮未验证到可公开稳定使用的官方 RSS/API 地址；第三方 RSSHub 不作为官方源 | 不接入 | 官方网站主页/栏目页待确认可持续机器读取渠道 |
| 中国外交部 | 本轮未验证到可公开稳定使用的官方 RSS/API 地址 | 不接入 | 不采用非官方仿制 feed |
| 欧盟委员会 | Press Corner RSS `https://ec.europa.eu/commission/presscorner/api/rss?language=en` | 是 | [Press releases notifications](https://commission.europa.eu/about/contact/press-services/press-releases-and-notifications_en)；运行时检测 XML/RSS 结构 |

## 时间和准确性规则

- RSS/API 的原始发布时间带时区时才转为 `Asia/Shanghai`。仅有日期或缺少时区的值不会被填成当前时间。
- GDELT 的 `seendate` 表示 GDELT 发现/索引文章的时间，不代表出版时间；标题无真实发布时间时标记“未知”。
- `eventTime` 只有来源明确提供事件发生时间时填写；当前大多数 feed 不提供，保持 `null`。
- `collectedAt` 是采集系统时间，`websiteUpdatedAt` 是本次生成页面的时间，两者分别保存。
