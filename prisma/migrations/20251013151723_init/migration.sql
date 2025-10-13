/*
  Warnings:

  - The primary key for the `account_themes` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - The `id` column on the `account_themes` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - A unique constraint covering the columns `[slug]` on the table `accounts` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "public"."account_themes" DROP CONSTRAINT "account_themes_pkey",
ADD COLUMN     "font_family" TEXT,
ADD COLUMN     "font_size" TEXT,
ADD COLUMN     "letter_spacing" TEXT,
ADD COLUMN     "line_height" TEXT,
DROP COLUMN "id",
ADD COLUMN     "id" SERIAL NOT NULL,
ADD CONSTRAINT "account_themes_pkey" PRIMARY KEY ("id");

-- CreateIndex
CREATE UNIQUE INDEX "accounts_slug_key" ON "public"."accounts"("slug");
