import { UsersPlanTier } from "./prisma";

export const planLimits = {
  starter: 30,
  pro: 100,
  executive: 500,
} satisfies Record<UsersPlanTier, number>;

export const reserveExpirationMinutes = 15;
