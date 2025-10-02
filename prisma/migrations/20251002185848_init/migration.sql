/*
  Warnings:

  - You are about to drop the column `meta` on the `bookings` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[stripe_transfer_id]` on the table `payments` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "public"."bookings" DROP COLUMN "meta",
ADD COLUMN     "metadata" JSONB;

-- AlterTable
ALTER TABLE "public"."payments" ADD COLUMN     "stripe_transfer_id" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "payments_stripe_transfer_id_key" ON "public"."payments"("stripe_transfer_id");
