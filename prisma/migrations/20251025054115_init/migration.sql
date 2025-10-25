/*
  Warnings:

  - You are about to drop the column `title` on the `message_templates` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "public"."message_templates" DROP COLUMN "title",
ADD COLUMN     "name" TEXT;
