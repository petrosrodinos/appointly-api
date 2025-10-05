-- CreateTable
CREATE TABLE "public"."account_themes" (
    "id" TEXT NOT NULL,
    "uuid" TEXT NOT NULL,
    "account_uuid" TEXT NOT NULL,
    "primary" TEXT,
    "secondary" TEXT,
    "background" TEXT,
    "foreground" TEXT,
    "muted" TEXT,
    "accent" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "account_themes_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "account_themes_uuid_key" ON "public"."account_themes"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "account_themes_account_uuid_key" ON "public"."account_themes"("account_uuid");

-- CreateIndex
CREATE INDEX "account_themes_account_uuid_idx" ON "public"."account_themes"("account_uuid");

-- AddForeignKey
ALTER TABLE "public"."account_themes" ADD CONSTRAINT "account_themes_account_uuid_fkey" FOREIGN KEY ("account_uuid") REFERENCES "public"."accounts"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;
