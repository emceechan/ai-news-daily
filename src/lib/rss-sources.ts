import { TopicConfig } from "@/types";

export const TOPICS: TopicConfig[] = [
  {
    slug: "global",
    name: "Global News",
    nameZh: "國際新聞",
    feeds: [
      // UK
      { name: "BBC World", url: "https://feeds.bbci.co.uk/news/world/rss.xml" },
      { name: "The Guardian", url: "https://www.theguardian.com/world/rss" },
      { name: "Reuters", url: "https://www.reutersagency.com/feed/?taxonomy=best-sectors&post_type=best" },
      // US
      { name: "CNN World", url: "http://rss.cnn.com/rss/edition_world.rss" },
      { name: "AP News", url: "https://rsshub.app/apnews/topics/apf-topnews" },
      { name: "NPR", url: "https://feeds.npr.org/1004/rss.xml" },
      { name: "New York Times", url: "https://rss.nytimes.com/services/xml/rss/nyt/World.xml" },
      // Europe
      { name: "DW (Germany)", url: "https://rss.dw.com/rdf/rss-en-all" },
      { name: "France 24", url: "https://www.france24.com/en/rss" },
      // Middle East
      { name: "Al Jazeera", url: "https://www.aljazeera.com/xml/rss/all.xml" },
      // Asia
      { name: "NHK World (Japan)", url: "https://www3.nhk.or.jp/nhkworld/en/news/list/rss.xml" },
      { name: "CNA (Singapore)", url: "https://www.channelnewsasia.com/api/v1/rss-outbound-feed?_format=xml" },
    ],
  },
  {
    slug: "local-hk",
    name: "Local News (HK)",
    nameZh: "本地新聞",
    feeds: [
      { name: "RTHK English", url: "https://rthk.hk/rthk/news/rss/e_expressnews_elocal.xml" },
      { name: "RTHK 中文", url: "https://rthk.hk/rthk/news/rss/c_expressnews_clocal.xml" },
      { name: "SCMP", url: "https://www.scmp.com/rss/91/feed" },
      { name: "The Standard", url: "https://www.thestandard.com.hk/newsfeed/latest/news.xml" },
      { name: "HK Free Press", url: "https://hongkongfp.com/feed/" },
    ],
  },
  {
    slug: "technology",
    name: "Technology",
    nameZh: "科技",
    feeds: [
      { name: "TechCrunch", url: "https://techcrunch.com/feed/" },
      { name: "The Verge", url: "https://www.theverge.com/rss/index.xml" },
      { name: "Ars Technica", url: "https://feeds.arstechnica.com/arstechnica/index" },
      { name: "Wired", url: "https://www.wired.com/feed/rss" },
      { name: "MIT Tech Review", url: "https://www.technologyreview.com/feed/" },
      { name: "NYT Technology", url: "https://rss.nytimes.com/services/xml/rss/nyt/Technology.xml" },
      { name: "ZDNet", url: "https://www.zdnet.com/news/rss.xml" },
    ],
  },
  {
    slug: "sports",
    name: "Sports",
    nameZh: "體育",
    feeds: [
      { name: "BBC Sport", url: "https://feeds.bbci.co.uk/sport/rss.xml" },
      { name: "ESPN", url: "https://www.espn.com/espn/rss/news" },
      { name: "Sky Sports", url: "https://www.skysports.com/rss/12040" },
      { name: "The Guardian Sport", url: "https://www.theguardian.com/uk/sport/rss" },
      { name: "Reuters Sports", url: "https://www.reutersagency.com/feed/?taxonomy=best-sectors&post_type=best&best-sectors=sports" },
    ],
  },
  {
    slug: "business",
    name: "Business & Finance",
    nameZh: "商業財經",
    feeds: [
      { name: "BBC Business", url: "https://feeds.bbci.co.uk/news/business/rss.xml" },
      { name: "CNBC", url: "https://search.cnbc.com/rs/search/combinedcms/view.xml?partnerId=wrss01&id=100003114" },
      { name: "NYT Business", url: "https://rss.nytimes.com/services/xml/rss/nyt/Business.xml" },
      { name: "The Economist", url: "https://www.economist.com/finance-and-economics/rss.xml" },
      { name: "Financial Times", url: "https://www.ft.com/rss/home" },
      { name: "Nikkei Asia", url: "https://asia.nikkei.com/rss" },
      { name: "Reuters Business", url: "https://www.reutersagency.com/feed/?taxonomy=best-sectors&post_type=best&best-sectors=economy" },
    ],
  },
  {
    slug: "science",
    name: "Science",
    nameZh: "科學",
    feeds: [
      { name: "BBC Science", url: "https://feeds.bbci.co.uk/news/science_and_environment/rss.xml" },
      { name: "Nature", url: "https://www.nature.com/nature.rss" },
      { name: "New Scientist", url: "https://www.newscientist.com/section/news/feed/" },
      { name: "Science Daily", url: "https://www.sciencedaily.com/rss/all.xml" },
      { name: "Phys.org", url: "https://phys.org/rss-feed/" },
      { name: "NYT Science", url: "https://rss.nytimes.com/services/xml/rss/nyt/Science.xml" },
    ],
  },
  {
    slug: "entertainment",
    name: "Entertainment",
    nameZh: "娛樂",
    feeds: [
      { name: "BBC Entertainment", url: "https://feeds.bbci.co.uk/news/entertainment_and_arts/rss.xml" },
      { name: "Variety", url: "https://variety.com/feed/" },
      { name: "Hollywood Reporter", url: "https://www.hollywoodreporter.com/feed/" },
      { name: "Rolling Stone", url: "https://www.rollingstone.com/feed/" },
      { name: "Deadline", url: "https://deadline.com/feed/" },
    ],
  },
  {
    slug: "health",
    name: "Health",
    nameZh: "健康",
    feeds: [
      { name: "BBC Health", url: "https://feeds.bbci.co.uk/news/health/rss.xml" },
      { name: "Medical News Today", url: "https://www.medicalnewstoday.com/newsfeeds/rss" },
      { name: "NYT Health", url: "https://rss.nytimes.com/services/xml/rss/nyt/Health.xml" },
      { name: "The Guardian Health", url: "https://www.theguardian.com/society/health/rss" },
      { name: "WHO News", url: "https://www.who.int/feeds/entity/news/en/rss.xml" },
      { name: "NPR Health", url: "https://feeds.npr.org/1128/rss.xml" },
    ],
  },
];

export function getTopicBySlug(slug: string): TopicConfig | undefined {
  return TOPICS.find((t) => t.slug === slug);
}
