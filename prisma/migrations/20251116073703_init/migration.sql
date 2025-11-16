/*
  Warnings:

  - A unique constraint covering the columns `[account_uuid,is_default]` on the table `voices` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "public"."voices" ADD COLUMN     "is_default" BOOLEAN NOT NULL DEFAULT false;

-- CreateIndex
CREATE UNIQUE INDEX "voices_account_uuid_is_default_key" ON "public"."voices"("account_uuid", "is_default");
