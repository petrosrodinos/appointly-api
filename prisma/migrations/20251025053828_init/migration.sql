/*
  Warnings:

  - You are about to drop the column `html_content` on the `message_templates` table. All the data in the column will be lost.
  - Made the column `content` on table `message_templates` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "public"."message_templates" DROP COLUMN "html_content",
ADD COLUMN     "title" TEXT,
ALTER COLUMN "content" SET NOT NULL;
