/*
  Warnings:

  - You are about to drop the column `price` on the `campaigns` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "public"."campaigns" DROP COLUMN "price",
ADD COLUMN     "cost" INTEGER NOT NULL DEFAULT 0;
