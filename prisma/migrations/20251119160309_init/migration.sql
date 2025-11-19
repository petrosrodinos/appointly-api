-- CreateEnum
CREATE TYPE "public"."AutomatedMessageContext" AS ENUM ('BOOKING_CONFIRMATION', 'BOOKING_REMINDER', 'BOOKING_COMPLETED', 'BOOKING_CANCELLED', 'BOOKING_NO_SHOW', 'BOOKING_PENDING', 'BOOKING_REJECTED', 'BOOKING_PENDING_PAYMENT', 'BOOKING_PENDING_APPROVAL', 'CUSTOMER_BIRTHDAY', 'CUSTOMER_ANNIVERSARY');

-- CreateEnum
CREATE TYPE "public"."AutomatedMessageSendAt" AS ENUM ('IMMEDIATELY');

-- AlterEnum
ALTER TYPE "public"."CreditsUsageContext" ADD VALUE 'AUTOMATED_MESSAGE';

-- AlterTable
ALTER TABLE "public"."payments" ADD COLUMN     "message" TEXT DEFAULT '';

-- CreateTable
CREATE TABLE "public"."automated_messages" (
    "id" SERIAL NOT NULL,
    "uuid" TEXT NOT NULL,
    "account_uuid" TEXT NOT NULL,
    "message_template_uuid" TEXT NOT NULL,
    "channel" "public"."MessageChannel" NOT NULL,
    "context" "public"."AutomatedMessageContext" NOT NULL,
    "send_at" "public"."AutomatedMessageSendAt",
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "metadata" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "automated_messages_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "automated_messages_uuid_key" ON "public"."automated_messages"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "automated_messages_message_template_uuid_key" ON "public"."automated_messages"("message_template_uuid");

-- CreateIndex
CREATE INDEX "automated_messages_uuid_idx" ON "public"."automated_messages"("uuid");

-- CreateIndex
CREATE INDEX "automated_messages_account_uuid_idx" ON "public"."automated_messages"("account_uuid");

-- AddForeignKey
ALTER TABLE "public"."automated_messages" ADD CONSTRAINT "automated_messages_account_uuid_fkey" FOREIGN KEY ("account_uuid") REFERENCES "public"."accounts"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."automated_messages" ADD CONSTRAINT "automated_messages_message_template_uuid_fkey" FOREIGN KEY ("message_template_uuid") REFERENCES "public"."message_templates"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;
