/*
  Warnings:

  - A unique constraint covering the columns `[provider_uuid]` on the table `chats` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "public"."chats" ADD COLUMN     "provider_uuid" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "chats_provider_uuid_key" ON "public"."chats"("provider_uuid");

-- AddForeignKey
ALTER TABLE "public"."chats" ADD CONSTRAINT "chats_provider_uuid_fkey" FOREIGN KEY ("provider_uuid") REFERENCES "public"."accounts"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;
