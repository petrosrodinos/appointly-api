/*
  Warnings:

  - You are about to drop the column `title` on the `voices` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "public"."voices" DROP COLUMN "title",
ADD COLUMN     "custom" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "name" TEXT DEFAULT '',
ALTER COLUMN "voice_id" DROP NOT NULL;
