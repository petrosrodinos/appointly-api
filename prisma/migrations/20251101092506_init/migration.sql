/*
  Warnings:

  - A unique constraint covering the columns `[booking_uuid]` on the table `ratings` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "ratings_booking_uuid_key" ON "public"."ratings"("booking_uuid");
