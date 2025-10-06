-- DropIndex
DROP INDEX "public"."bookings_client_uuid_idx";

-- CreateTable
CREATE TABLE "public"."ratings" (
    "id" SERIAL NOT NULL,
    "uuid" TEXT NOT NULL,
    "provider_uuid" TEXT NOT NULL,
    "client_uuid" TEXT NOT NULL,
    "booking_uuid" TEXT NOT NULL,
    "service_uuid" TEXT,
    "punctuality" INTEGER NOT NULL DEFAULT 0,
    "friendliness" INTEGER NOT NULL DEFAULT 0,
    "professionalism" INTEGER NOT NULL DEFAULT 0,
    "experience" INTEGER NOT NULL DEFAULT 0,
    "trustworthiness" INTEGER NOT NULL DEFAULT 0,
    "total" INTEGER NOT NULL DEFAULT 0,
    "comment" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ratings_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ratings_uuid_key" ON "public"."ratings"("uuid");

-- CreateIndex
CREATE INDEX "ratings_uuid_idx" ON "public"."ratings"("uuid");

-- CreateIndex
CREATE INDEX "ratings_provider_uuid_idx" ON "public"."ratings"("provider_uuid");

-- CreateIndex
CREATE INDEX "ratings_booking_uuid_idx" ON "public"."ratings"("booking_uuid");

-- AddForeignKey
ALTER TABLE "public"."ratings" ADD CONSTRAINT "ratings_provider_uuid_fkey" FOREIGN KEY ("provider_uuid") REFERENCES "public"."accounts"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."ratings" ADD CONSTRAINT "ratings_client_uuid_fkey" FOREIGN KEY ("client_uuid") REFERENCES "public"."accounts"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."ratings" ADD CONSTRAINT "ratings_booking_uuid_fkey" FOREIGN KEY ("booking_uuid") REFERENCES "public"."bookings"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."ratings" ADD CONSTRAINT "ratings_service_uuid_fkey" FOREIGN KEY ("service_uuid") REFERENCES "public"."services"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;
