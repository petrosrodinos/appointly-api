-- DropIndex
DROP INDEX "public"."chats_provider_uuid_key";

-- CreateIndex
CREATE INDEX "chats_provider_uuid_idx" ON "public"."chats"("provider_uuid");
