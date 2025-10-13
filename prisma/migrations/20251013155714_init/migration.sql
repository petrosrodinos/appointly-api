-- CreateEnum
CREATE TYPE "public"."ChatType" AS ENUM ('DIRECT', 'GROUP', 'SYSTEM');

-- CreateEnum
CREATE TYPE "public"."ChatParticipantRole" AS ENUM ('OWNER', 'MEMBER', 'ASSISTANT', 'SUPPORT');

-- CreateEnum
CREATE TYPE "public"."ChatMessageType" AS ENUM ('MESSAGE', 'EMAIL', 'SMS');

-- CreateEnum
CREATE TYPE "public"."ChatMessageStatus" AS ENUM ('SENT', 'DELIVERED', 'READ', 'FAILED');

-- CreateTable
CREATE TABLE "public"."chats" (
    "id" SERIAL NOT NULL,
    "uuid" TEXT NOT NULL,
    "title" TEXT,
    "type" "public"."ChatType" NOT NULL DEFAULT 'DIRECT',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "chats_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."chat_participants" (
    "id" SERIAL NOT NULL,
    "uuid" TEXT NOT NULL,
    "chat_uuid" TEXT NOT NULL,
    "account_uuid" TEXT NOT NULL,
    "customer_uuid" TEXT,
    "role" "public"."ChatParticipantRole" NOT NULL DEFAULT 'MEMBER',
    "joined_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "last_read_at" TIMESTAMP(3),
    "notifications" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "chat_participants_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."chat_messages" (
    "id" SERIAL NOT NULL,
    "uuid" TEXT NOT NULL,
    "chat_uuid" TEXT NOT NULL,
    "sender_uuid" TEXT NOT NULL,
    "content" TEXT,
    "message_type" "public"."ChatMessageType" NOT NULL DEFAULT 'MESSAGE',
    "status" "public"."ChatMessageStatus" NOT NULL DEFAULT 'SENT',
    "metadata" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "chat_messages_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "chats_uuid_key" ON "public"."chats"("uuid");

-- CreateIndex
CREATE INDEX "chats_uuid_idx" ON "public"."chats"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "chat_participants_uuid_key" ON "public"."chat_participants"("uuid");

-- CreateIndex
CREATE INDEX "chat_participants_chat_uuid_idx" ON "public"."chat_participants"("chat_uuid");

-- CreateIndex
CREATE INDEX "chat_participants_account_uuid_idx" ON "public"."chat_participants"("account_uuid");

-- CreateIndex
CREATE UNIQUE INDEX "chat_participants_chat_uuid_account_uuid_key" ON "public"."chat_participants"("chat_uuid", "account_uuid");

-- CreateIndex
CREATE UNIQUE INDEX "chat_messages_uuid_key" ON "public"."chat_messages"("uuid");

-- CreateIndex
CREATE INDEX "chat_messages_chat_uuid_idx" ON "public"."chat_messages"("chat_uuid");

-- CreateIndex
CREATE INDEX "chat_messages_sender_uuid_idx" ON "public"."chat_messages"("sender_uuid");

-- CreateIndex
CREATE INDEX "chat_messages_message_type_idx" ON "public"."chat_messages"("message_type");

-- AddForeignKey
ALTER TABLE "public"."chat_participants" ADD CONSTRAINT "chat_participants_chat_uuid_fkey" FOREIGN KEY ("chat_uuid") REFERENCES "public"."chats"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."chat_participants" ADD CONSTRAINT "chat_participants_account_uuid_fkey" FOREIGN KEY ("account_uuid") REFERENCES "public"."accounts"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."chat_participants" ADD CONSTRAINT "chat_participants_customer_uuid_fkey" FOREIGN KEY ("customer_uuid") REFERENCES "public"."customers"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."chat_messages" ADD CONSTRAINT "chat_messages_chat_uuid_fkey" FOREIGN KEY ("chat_uuid") REFERENCES "public"."chats"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."chat_messages" ADD CONSTRAINT "chat_messages_sender_uuid_fkey" FOREIGN KEY ("sender_uuid") REFERENCES "public"."accounts"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;
