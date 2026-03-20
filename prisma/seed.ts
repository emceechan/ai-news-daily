import Database from "better-sqlite3";
import { join } from "path";

const DB_PATH = join(__dirname, "..", "dev.db");

const topics = [
  { slug: "global", name: "Global News", nameZh: "國際新聞" },
  { slug: "local-hk", name: "Local News (HK)", nameZh: "本地新聞" },
  { slug: "technology", name: "Technology", nameZh: "科技" },
  { slug: "sports", name: "Sports", nameZh: "體育" },
  { slug: "business", name: "Business & Finance", nameZh: "商業財經" },
  { slug: "science", name: "Science", nameZh: "科學" },
  { slug: "entertainment", name: "Entertainment", nameZh: "娛樂" },
  { slug: "health", name: "Health", nameZh: "健康" },
];

const db = new Database(DB_PATH);

const stmt = db.prepare(
  `INSERT INTO Topic (slug, name, nameZh) VALUES (?, ?, ?) ON CONFLICT(slug) DO UPDATE SET name = excluded.name, nameZh = excluded.nameZh`
);

console.log("Seeding topics...");
for (const topic of topics) {
  stmt.run(topic.slug, topic.name, topic.nameZh);
  console.log(`  ✓ ${topic.name} (${topic.nameZh})`);
}
console.log("Done!");
db.close();
