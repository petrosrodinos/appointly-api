-- CreateEnum
CREATE TYPE "public"."AnalyticsEventType" AS ENUM ('PROVIDER_PAGE_VIEW', 'BOOKING_PAGE_VIEW', 'BOOKING_STARTED');

-- CreateTable
CREATE TABLE "public"."analytics_events" (
    "id" SERIAL NOT NULL,
    "uuid" TEXT NOT NULL,
    "provider_uuid" TEXT NOT NULL,
    "service_uuid" TEXT,
    "booking_uuid" TEXT,
    "type" "public"."AnalyticsEventType" NOT NULL,
    "metadata" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "analytics_events_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "analytics_events_uuid_key" ON "public"."analytics_events"("uuid");

-- CreateIndex
CREATE INDEX "analytics_events_uuid_idx" ON "public"."analytics_events"("uuid");

-- CreateIndex
CREATE INDEX "analytics_events_provider_uuid_idx" ON "public"."analytics_events"("provider_uuid");

-- CreateIndex
CREATE INDEX "analytics_events_service_uuid_idx" ON "public"."analytics_events"("service_uuid");

-- CreateIndex
CREATE INDEX "analytics_events_type_idx" ON "public"."analytics_events"("type");

-- AddForeignKey
ALTER TABLE "public"."analytics_events" ADD CONSTRAINT "analytics_events_provider_uuid_fkey" FOREIGN KEY ("provider_uuid") REFERENCES "public"."accounts"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."analytics_events" ADD CONSTRAINT "analytics_events_service_uuid_fkey" FOREIGN KEY ("service_uuid") REFERENCES "public"."services"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."analytics_events" ADD CONSTRAINT "analytics_events_booking_uuid_fkey" FOREIGN KEY ("booking_uuid") REFERENCES "public"."bookings"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;
