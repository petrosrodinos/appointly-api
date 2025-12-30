/*
  Warnings:

  - Made the column `name` on table `message_templates` required. This step will fail if there are existing NULL values in that column.

*/
-- DropIndex
DROP INDEX "automated_messages_message_template_uuid_key";

-- AlterTable
ALTER TABLE "campaigns" ADD COLUMN     "voice_uuid" TEXT;

-- AlterTable
ALTER TABLE "message_templates" ADD COLUMN     "voice_uuid" TEXT,
ALTER COLUMN "name" SET NOT NULL;

-- AddForeignKey
ALTER TABLE "campaigns" ADD CONSTRAINT "campaigns_voice_uuid_fkey" FOREIGN KEY ("voice_uuid") REFERENCES "voices"("uuid") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "message_templates" ADD CONSTRAINT "message_templates_voice_uuid_fkey" FOREIGN KEY ("voice_uuid") REFERENCES "voices"("uuid") ON DELETE SET NULL ON UPDATE CASCADE;
