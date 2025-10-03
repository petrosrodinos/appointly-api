/*
  Warnings:

  - A unique constraint covering the columns `[user_uuid]` on the table `accounts` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[user_uuid,account_type]` on the table `accounts` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "accounts_user_uuid_key" ON "public"."accounts"("user_uuid");

-- CreateIndex
CREATE UNIQUE INDEX "accounts_user_uuid_account_type_key" ON "public"."accounts"("user_uuid", "account_type");
