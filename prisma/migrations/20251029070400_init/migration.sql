/*
  Warnings:

  - You are about to drop the column `vector_store_id` on the `helper_documents` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "public"."helper_documents_vector_store_id_key";

-- AlterTable
ALTER TABLE "public"."helper_documents" DROP COLUMN "vector_store_id";
