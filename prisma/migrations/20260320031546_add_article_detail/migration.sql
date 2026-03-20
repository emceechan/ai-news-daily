-- CreateTable
CREATE TABLE "ArticleDetail" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "dailySummaryId" INTEGER NOT NULL,
    "rank" INTEGER NOT NULL,
    "detailEn" TEXT NOT NULL,
    "detailZh" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ArticleDetail_dailySummaryId_fkey" FOREIGN KEY ("dailySummaryId") REFERENCES "DailySummary" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "ArticleDetail_dailySummaryId_rank_key" ON "ArticleDetail"("dailySummaryId", "rank");
