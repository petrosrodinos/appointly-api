/*
  Warnings:

  - The values [CALL,EMAIL] on the enum `NoteType` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
ALTER TYPE "public"."AccountType" ADD VALUE 'SUB_PROVIDER';

-- AlterEnum
ALTER TYPE "public"."DocumentType" ADD VALUE 'NOTE_DOCUMENT';

-- AlterEnum
BEGIN;
CREATE TYPE "public"."NoteType_new" AS ENUM ('NOTE', 'SMS', 'REMINDER', 'COMPLAINT', 'PREFERENCES', 'FEEDBACK', 'OFFER', 'OTHER', 'MEDICAL_CONDITION', 'MEDICAL_TREATMENT', 'MEDICAL_PRESCRIPTION', 'MEDICAL_TEST', 'MEDICAL_RESULT', 'MEDICAL_DIAGNOSIS', 'MEDICAL_SURGERY', 'MEDICAL_RECOVERY');
ALTER TABLE "public"."customer_notes" ALTER COLUMN "type" DROP DEFAULT;
ALTER TABLE "public"."customer_notes" ALTER COLUMN "type" TYPE "public"."NoteType_new" USING ("type"::text::"public"."NoteType_new");
ALTER TYPE "public"."NoteType" RENAME TO "NoteType_old";
ALTER TYPE "public"."NoteType_new" RENAME TO "NoteType";
DROP TYPE "public"."NoteType_old";
ALTER TABLE "public"."customer_notes" ALTER COLUMN "type" SET DEFAULT 'NOTE';
COMMIT;

-- AlterTable
ALTER TABLE "public"."customer_notes" ALTER COLUMN "private" SET DEFAULT true;
