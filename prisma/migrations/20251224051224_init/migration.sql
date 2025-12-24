/*
  Warnings:

  - You are about to drop the column `campaign_uuid` on the `message_templates` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[message_template_uuid]` on the table `campaigns` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `message_template_uuid` to the `campaigns` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "message_templates" DROP CONSTRAINT "message_templates_campaign_uuid_fkey";

-- DropIndex
DROP INDEX "message_templates_campaign_uuid_idx";

-- DropIndex
DROP INDEX "message_templates_campaign_uuid_key";

-- AlterTable
ALTER TABLE "campaigns" ADD COLUMN     "message_template_uuid" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "message_templates" DROP COLUMN "campaign_uuid";

-- CreateIndex
CREATE UNIQUE INDEX "campaigns_message_template_uuid_key" ON "campaigns"("message_template_uuid");

-- AddForeignKey
ALTER TABLE "campaigns" ADD CONSTRAINT "campaigns_message_template_uuid_fkey" FOREIGN KEY ("message_template_uuid") REFERENCES "message_templates"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;
