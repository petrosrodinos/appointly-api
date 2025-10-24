/*
  Warnings:

  - You are about to drop the column `html_content` on the `campaigns` table. All the data in the column will be lost.
  - You are about to drop the column `message` on the `campaigns` table. All the data in the column will be lost.
  - You are about to drop the column `subject` on the `campaigns` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "public"."campaigns" DROP COLUMN "html_content",
DROP COLUMN "message",
DROP COLUMN "subject";
