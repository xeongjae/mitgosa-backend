-- CreateTable
CREATE TABLE "recent_analyses" (
    "id" TEXT NOT NULL,
    "client_key" TEXT NOT NULL,
    "source_url" TEXT NOT NULL,
    "payload" JSONB NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "recent_analyses_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "recent_analyses_client_key_created_at_idx" ON "recent_analyses"("client_key", "created_at" DESC);
