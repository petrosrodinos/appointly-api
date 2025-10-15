-- AlterEnum
ALTER TYPE "public"."DocumentType" ADD VALUE 'CHAT_MESSAGE_DOCUMENT';

-- AlterTable
ALTER TABLE "public"."documents" ADD COLUMN     "chat_message_uuid" TEXT;

-- CreateIndex
CREATE INDEX "documents_chat_message_uuid_idx" ON "public"."documents"("chat_message_uuid");

-- AddForeignKey
ALTER TABLE "public"."documents" ADD CONSTRAINT "documents_chat_message_uuid_fkey" FOREIGN KEY ("chat_message_uuid") REFERENCES "public"."chat_messages"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;
