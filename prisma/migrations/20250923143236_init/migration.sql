-- AlterTable
ALTER TABLE "public"."payments" ADD COLUMN     "payment_method" "public"."PaymentType" NOT NULL DEFAULT 'ONLINE_PAYMENT';

-- CreateTable
CREATE TABLE "public"."holidays" (
    "id" SERIAL NOT NULL,
    "uuid" TEXT NOT NULL,
    "account_uuid" TEXT NOT NULL,
    "service_uuid" TEXT,
    "date_from" TEXT NOT NULL,
    "date_to" TEXT,
    "time_from" TEXT,
    "time_to" TEXT,
    "description" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "holidays_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "holidays_uuid_key" ON "public"."holidays"("uuid");

-- CreateIndex
CREATE INDEX "holidays_uuid_idx" ON "public"."holidays"("uuid");

-- CreateIndex
CREATE INDEX "holidays_account_uuid_idx" ON "public"."holidays"("account_uuid");

-- AddForeignKey
ALTER TABLE "public"."holidays" ADD CONSTRAINT "holidays_account_uuid_fkey" FOREIGN KEY ("account_uuid") REFERENCES "public"."accounts"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."holidays" ADD CONSTRAINT "holidays_service_uuid_fkey" FOREIGN KEY ("service_uuid") REFERENCES "public"."services"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;
