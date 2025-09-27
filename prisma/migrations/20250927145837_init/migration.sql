-- CreateEnum
CREATE TYPE "public"."CustomerTag" AS ENUM ('NEW', 'RETURNING', 'FAVORITE', 'FREQUENT_CANCELLER', 'FREQUENT_NO_SHOW', 'VIP', 'CHURNED', 'BLOCKED');

-- CreateEnum
CREATE TYPE "public"."NoteImportance" AS ENUM ('LOW', 'NORMAL', 'HIGH', 'CRITICAL');

-- CreateEnum
CREATE TYPE "public"."NoteType" AS ENUM ('NOTE', 'CALL', 'EMAIL', 'SMS', 'REMINDER', 'COMPLAINT', 'PREFERENCES', 'FEEDBACK', 'OFFER', 'OTHER');

-- AlterTable
ALTER TABLE "public"."customers" ADD COLUMN     "tag" "public"."CustomerTag" DEFAULT 'NEW';

-- AlterTable
ALTER TABLE "public"."documents" ADD COLUMN     "customer_note_uuid" TEXT;

-- CreateTable
CREATE TABLE "public"."customer_notes" (
    "id" SERIAL NOT NULL,
    "uuid" TEXT NOT NULL,
    "provider_uuid" TEXT NOT NULL,
    "customer_uuid" TEXT NOT NULL,
    "title" TEXT,
    "content" TEXT NOT NULL,
    "pinned" BOOLEAN NOT NULL DEFAULT false,
    "private" BOOLEAN NOT NULL DEFAULT false,
    "type" "public"."NoteType" NOT NULL DEFAULT 'NOTE',
    "importance" "public"."NoteImportance" NOT NULL DEFAULT 'NORMAL',
    "metadata" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "customer_notes_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "customer_notes_uuid_key" ON "public"."customer_notes"("uuid");

-- CreateIndex
CREATE INDEX "customer_notes_provider_uuid_idx" ON "public"."customer_notes"("provider_uuid");

-- CreateIndex
CREATE INDEX "customer_notes_customer_uuid_idx" ON "public"."customer_notes"("customer_uuid");

-- CreateIndex
CREATE INDEX "customer_notes_uuid_idx" ON "public"."customer_notes"("uuid");

-- AddForeignKey
ALTER TABLE "public"."customer_notes" ADD CONSTRAINT "customer_notes_provider_uuid_fkey" FOREIGN KEY ("provider_uuid") REFERENCES "public"."accounts"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."customer_notes" ADD CONSTRAINT "customer_notes_customer_uuid_fkey" FOREIGN KEY ("customer_uuid") REFERENCES "public"."customers"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."documents" ADD CONSTRAINT "documents_customer_note_uuid_fkey" FOREIGN KEY ("customer_note_uuid") REFERENCES "public"."customer_notes"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;
