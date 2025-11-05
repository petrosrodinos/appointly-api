-- CreateTable
CREATE TABLE "public"."promotion_codes" (
    "id" SERIAL NOT NULL,
    "uuid" TEXT NOT NULL,
    "coupon_uuid" TEXT NOT NULL,
    "stripe_promotion_code_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "promotion_codes_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "promotion_codes_uuid_key" ON "public"."promotion_codes"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "promotion_codes_stripe_promotion_code_id_key" ON "public"."promotion_codes"("stripe_promotion_code_id");

-- CreateIndex
CREATE INDEX "promotion_codes_coupon_uuid_idx" ON "public"."promotion_codes"("coupon_uuid");

-- AddForeignKey
ALTER TABLE "public"."promotion_codes" ADD CONSTRAINT "promotion_codes_coupon_uuid_fkey" FOREIGN KEY ("coupon_uuid") REFERENCES "public"."coupons"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;
