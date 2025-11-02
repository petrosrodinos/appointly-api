/*
  Warnings:

  - You are about to drop the column `stripe_subscription_id` on the `accounts` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[stripe_payment_method_id]` on the table `accounts` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "public"."accounts_stripe_subscription_id_key";

-- AlterTable
ALTER TABLE "public"."accounts" DROP COLUMN "stripe_subscription_id",
ADD COLUMN     "stripe_payment_method_id" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "accounts_stripe_payment_method_id_key" ON "public"."accounts"("stripe_payment_method_id");
