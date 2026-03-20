// Client-safe topic list (no server imports)
export const TOPICS_CLIENT = [
  { slug: "global", name: "Global News", nameZh: "國際新聞" },
  { slug: "local-hk", name: "Local News (HK)", nameZh: "本地新聞" },
  { slug: "technology", name: "Technology", nameZh: "科技" },
  { slug: "sports", name: "Sports", nameZh: "體育" },
  { slug: "business", name: "Business & Finance", nameZh: "商業財經" },
  { slug: "science", name: "Science", nameZh: "科學" },
  { slug: "entertainment", name: "Entertainment", nameZh: "娛樂" },
  { slug: "health", name: "Health", nameZh: "健康" },
] as const;
