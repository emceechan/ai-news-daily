const Database = require("better-sqlite3");

try {
  const db = new Database("prisma/dev.db");
  const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all();
  console.log("prisma/dev.db tables:", tables);
  db.close();
} catch (e: any) {
  console.log("prisma/dev.db error:", e.message);
}

try {
  const db = new Database("dev.db");
  const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all();
  console.log("dev.db tables:", tables);
  db.close();
} catch (e: any) {
  console.log("dev.db error:", e.message);
}
