import { dailyUsageEventsStatusValues, UsersPlanTier } from "@/lib/prisma";
import { formatDate, randomInt } from "@/lib/utils";
import { PrismaPg } from "@prisma/adapter-pg";
import { add } from "date-fns";
import "dotenv/config";
import { v4 as uuidv4 } from "uuid";
import { Prisma, PrismaClient } from "../app/generated/prisma/client";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});

const prisma = new PrismaClient({
  adapter,
});

const userData: Prisma.usersCreateInput[] = [
  {
    name: "Alice",
    email: "alice@lala",
    plan_tier: "starter" satisfies UsersPlanTier,
  },
  {
    name: "Bob",
    email: "bob@lala",
    plan_tier: "pro" satisfies UsersPlanTier,
  },
  {
    name: "Sally",
    email: "sally@lala",
    plan_tier: "executive" satisfies UsersPlanTier,
  },
];

function generateDailyUsageEventsStatus() {
  const maxI = dailyUsageEventsStatusValues.length - 1;
  return dailyUsageEventsStatusValues[randomInt(0, maxI)];
}

function generateDailyUsageEventsData({
  userId,
  eventsPerDay,
  days,
  date,
}: {
  userId: number;
  eventsPerDay: number;
  days: number;
  date: Date;
}): Prisma.daily_usage_eventsCreateInput[] {
  const result: Prisma.daily_usage_eventsCreateInput[] = new Array(
    eventsPerDay * days,
  );

  const eventDelay = (60 * 24) / eventsPerDay;
  let i = 0;
  for (let dayIndex = 0; dayIndex < days; ++dayIndex) {
    for (let eventIndex = 0; eventIndex < eventsPerDay; ++eventIndex) {
      const status = generateDailyUsageEventsStatus();
      const createdAt = add(date, {
        days: dayIndex,
        minutes: eventDelay * eventIndex,
      });
      const reservedAt = add(createdAt, { minutes: 1 });
      const committedAt =
        status === "committed" ? add(createdAt, { minutes: 2 }) : undefined;

      result[i] = {
        date_key: formatDate(createdAt),
        request_id: uuidv4(),
        status,
        user_id: userId,
        committed_at: committedAt,
        created_at: createdAt,
        reserved_at: reservedAt,
      };
      i += 1;
    }
  }

  return result;
}

export async function main() {
  const dates = [
    add(new Date(), { days: -3 }),
    add(new Date(), { days: -10 }),
    add(new Date(), { days: -30 }),
  ];

  let dateIndex = 0;
  for (const u of userData) {
    const user = await prisma.users.create({ data: u });
    const dailyUsageEventsData = generateDailyUsageEventsData({
      userId: user.id,
      date: dates[dateIndex],
      days: randomInt(7, 15),
      eventsPerDay: randomInt(5, 20),
    });
    for (const d of dailyUsageEventsData) {
      await prisma.daily_usage_events.create({ data: d });
    }
    dateIndex = (dateIndex + 1) % dates.length; // cycle through dates
  }
}

main();
