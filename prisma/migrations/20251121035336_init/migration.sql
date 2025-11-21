/*
  Warnings:

  - The values [SUPPORT] on the enum `AuthRole` will be removed. If these variants are still used in the database, this will fail.
  - A unique constraint covering the columns `[email,role]` on the table `users` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterEnum
ALTER TYPE "public"."AccountType" ADD VALUE 'SUPPORT';

-- AlterEnum
BEGIN;
CREATE TYPE "public"."AuthRole_new" AS ENUM ('USER', 'ADMIN', 'SUPER_ADMIN');
ALTER TABLE "public"."users" ALTER COLUMN "role" DROP DEFAULT;
ALTER TABLE "public"."users" ALTER COLUMN "role" TYPE "public"."AuthRole_new" USING ("role"::text::"public"."AuthRole_new");
ALTER TYPE "public"."AuthRole" RENAME TO "AuthRole_old";
ALTER TYPE "public"."AuthRole_new" RENAME TO "AuthRole";
DROP TYPE "public"."AuthRole_old";
ALTER TABLE "public"."users" ALTER COLUMN "role" SET DEFAULT 'USER';
COMMIT;

-- DropIndex
DROP INDEX "public"."accounts_user_uuid_key";

-- CreateIndex
CREATE INDEX "accounts_slug_idx" ON "public"."accounts"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_role_key" ON "public"."users"("email", "role");
