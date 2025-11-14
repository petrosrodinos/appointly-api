/*
  Warnings:

  - Added the required column `title` to the `Voices` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "public"."Voices" ADD COLUMN     "title" TEXT NOT NULL;
