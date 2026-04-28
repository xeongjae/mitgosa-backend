/*
  Warnings:

  - You are about to drop the column `client_key` on the `recent_analyses` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "recent_analyses_client_key_created_at_idx";

-- AlterTable
ALTER TABLE "recent_analyses" DROP COLUMN "client_key";

-- CreateIndex
CREATE INDEX "recent_analyses_created_at_idx" ON "recent_analyses"("created_at" DESC);
