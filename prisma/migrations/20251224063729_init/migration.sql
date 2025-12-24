/*
  Warnings:

  - You are about to drop the column `message_content` on the `campaigns` table. All the data in the column will be lost.
  - You are about to drop the column `message_subject` on the `campaigns` table. All the data in the column will be lost.
  - Added the required column `content` to the `campaigns` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "campaigns" DROP COLUMN "message_content",
DROP COLUMN "message_subject",
ADD COLUMN     "content" TEXT NOT NULL,
ADD COLUMN     "subject" TEXT;
