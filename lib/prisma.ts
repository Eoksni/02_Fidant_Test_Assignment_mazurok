import * as z from "zod";
import { PrismaClient } from "../app/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const globalForPrisma = global as unknown as {
  prisma: PrismaClient;
};

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});

const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    adapter,
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

export const usersPlanTierValues = ["starter", "pro", "executive"] as const;
export const UsersPlanTier = z.enum(usersPlanTierValues);
export type UsersPlanTier = z.infer<typeof UsersPlanTier>;

export const dailyUsageEventsStatusValues = ["reserved", "committed"] as const;
export const DailyUsageEventsStatus = z.enum(dailyUsageEventsStatusValues);
export type DailyUsageEventsStatus = z.infer<typeof DailyUsageEventsStatus>;

export default prisma;
