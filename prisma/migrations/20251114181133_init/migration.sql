/*
  Warnings:

  - You are about to drop the `Voices` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropTable
DROP TABLE "public"."Voices";

-- CreateTable
CREATE TABLE "public"."voices" (
    "id" SERIAL NOT NULL,
    "uuid" TEXT NOT NULL,
    "account_uuid" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "voice_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "voices_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "voices_uuid_key" ON "public"."voices"("uuid");

-- CreateIndex
CREATE INDEX "voices_account_uuid_idx" ON "public"."voices"("account_uuid");

-- AddForeignKey
ALTER TABLE "public"."voices" ADD CONSTRAINT "voices_account_uuid_fkey" FOREIGN KEY ("account_uuid") REFERENCES "public"."accounts"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;
