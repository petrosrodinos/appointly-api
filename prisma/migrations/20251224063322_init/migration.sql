/*
  Warnings:

  - You are about to drop the column `message_template_uuid` on the `campaigns` table. All the data in the column will be lost.
  - Added the required column `message_content` to the `campaigns` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "campaigns" DROP CONSTRAINT "campaigns_message_template_uuid_fkey";

-- DropIndex
DROP INDEX "campaigns_message_template_uuid_key";

-- AlterTable
ALTER TABLE "campaigns" DROP COLUMN "message_template_uuid",
ADD COLUMN     "message_content" TEXT NOT NULL,
ADD COLUMN     "message_subject" TEXT,
ADD COLUMN     "original_template_uuid" TEXT;

-- AddForeignKey
ALTER TABLE "campaigns" ADD CONSTRAINT "campaigns_original_template_uuid_fkey" FOREIGN KEY ("original_template_uuid") REFERENCES "message_templates"("uuid") ON DELETE SET NULL ON UPDATE CASCADE;
