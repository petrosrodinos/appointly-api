/*
  Warnings:

  - The values [ACCOUNT_GALLERY] on the enum `DocumentType` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "public"."DocumentType_new" AS ENUM ('LOGO', 'BANNER', 'SERVICE_IMAGE', 'ACCOUNT_IMAGE', 'CERTIFICATE');
ALTER TABLE "public"."documents" ALTER COLUMN "type" DROP DEFAULT;
ALTER TABLE "public"."documents" ALTER COLUMN "type" TYPE "public"."DocumentType_new" USING ("type"::text::"public"."DocumentType_new");
ALTER TYPE "public"."DocumentType" RENAME TO "DocumentType_old";
ALTER TYPE "public"."DocumentType_new" RENAME TO "DocumentType";
DROP TYPE "public"."DocumentType_old";
ALTER TABLE "public"."documents" ALTER COLUMN "type" SET DEFAULT 'ACCOUNT_IMAGE';
COMMIT;

-- AlterTable
ALTER TABLE "public"."documents" ALTER COLUMN "type" SET DEFAULT 'ACCOUNT_IMAGE';
