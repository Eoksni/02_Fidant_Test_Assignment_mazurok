-- CreateTable
CREATE TABLE "daily_usage_cache" (
    "id" SERIAL NOT NULL,
    "date_key" VARCHAR(10) NOT NULL,
    "start_of_day" TIMESTAMP(3) NOT NULL,
    "user_id" INTEGER NOT NULL,
    "committed" INTEGER NOT NULL,
    "reserved" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "daily_usage_cache_pkey" PRIMARY KEY ("id")
);
