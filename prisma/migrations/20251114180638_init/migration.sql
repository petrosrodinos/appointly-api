-- CreateTable
CREATE TABLE "public"."Voices" (
    "id" SERIAL NOT NULL,
    "uuid" TEXT NOT NULL,
    "account_uuid" TEXT NOT NULL,
    "voice_id" TEXT NOT NULL,

    CONSTRAINT "Voices_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Voices_uuid_key" ON "public"."Voices"("uuid");
