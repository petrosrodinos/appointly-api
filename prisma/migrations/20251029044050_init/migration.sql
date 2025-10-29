/*
  Warnings:

  - A unique constraint covering the columns `[helper_document_uuid]` on the table `documents` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterEnum
ALTER TYPE "public"."DocumentType" ADD VALUE 'HELPER_DOCUMENT';

-- AlterTable
ALTER TABLE "public"."documents" ADD COLUMN     "helper_document_uuid" TEXT;

-- CreateTable
CREATE TABLE "public"."helper_documents" (
    "id" SERIAL NOT NULL,
    "uuid" TEXT NOT NULL,
    "account_uuid" TEXT NOT NULL,
    "document_uuid" TEXT NOT NULL,
    "raw_text" TEXT NOT NULL,
    "vector_store_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "helper_documents_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "helper_documents_uuid_key" ON "public"."helper_documents"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "helper_documents_document_uuid_key" ON "public"."helper_documents"("document_uuid");

-- CreateIndex
CREATE UNIQUE INDEX "helper_documents_vector_store_id_key" ON "public"."helper_documents"("vector_store_id");

-- CreateIndex
CREATE INDEX "helper_documents_uuid_idx" ON "public"."helper_documents"("uuid");

-- CreateIndex
CREATE INDEX "helper_documents_account_uuid_idx" ON "public"."helper_documents"("account_uuid");

-- CreateIndex
CREATE UNIQUE INDEX "documents_helper_document_uuid_key" ON "public"."documents"("helper_document_uuid");

-- CreateIndex
CREATE INDEX "documents_helper_document_uuid_idx" ON "public"."documents"("helper_document_uuid");

-- AddForeignKey
ALTER TABLE "public"."helper_documents" ADD CONSTRAINT "helper_documents_account_uuid_fkey" FOREIGN KEY ("account_uuid") REFERENCES "public"."accounts"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."helper_documents" ADD CONSTRAINT "helper_documents_document_uuid_fkey" FOREIGN KEY ("document_uuid") REFERENCES "public"."documents"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;
