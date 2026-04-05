import { Prisma } from "@/app/generated/prisma/client";
import { requireSessionAuthed } from "@/lib/auth";
import { ApiError, ApiErrorDto } from "@/lib/error";
import { errorMiddleware } from "@/lib/errorMiddleware";
import { planLimits, reserveExpirationMinutes } from "@/lib/plan";
import prisma, { UsersPlanTier } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import { queryIntPreprocess } from "@/lib/validation";
import assert from "assert";
import { add, startOfDay } from "date-fns";
import type { NextApiRequest, NextApiResponse } from "next";
import * as z from "zod";

export type Period = {
  from: string; // "2026-03-27"
  to: string; // "2026-03-27"
};

export type UsageStatsDayData = {
  date: string; // "2026-03-27"
  committed: number;
  reserved: number;
  limit: number;
  utilization: number;
};

export type UsageStatsResponse = {
  plan: UsersPlanTier;
  daily_limit: number;
  period: Period;
  days: UsageStatsDayData[];
  summary: {
    total_committed: number;
    avg_daily: number;
    peak_day: {
      date: string; // "2026-03-27"
      count: number;
    };
    current_streak: number;
  };
};

const Query = z.object({
  days: z.preprocess(queryIntPreprocess, z.int().gte(1).lte(90).default(7)),
});

const cacheExpirationMinutes = 5;

function mergeAggregatedStats(
  aggregationResult: Array<{
    date_key: string;
    status: string;
    _count: { _all: number };
  }>,
  { userId }: { userId: number },
): Array<Prisma.daily_usage_cacheCreateInput> {
  const groupedByDate = Object.groupBy(aggregationResult, (e) => e.date_key);
  const days = Object.entries(groupedByDate).map(([dateKey, group]) => {
    assert(group);

    const { committed, reserved } = group.reduce(
      (acc, curr) => {
        if (curr.status === "committed") {
          acc.committed += curr._count._all;
        } else if (curr.status === "reserved") {
          acc.reserved += curr._count._all;
        }
        return acc;
      },
      { committed: 0, reserved: 0 },
    );
    return {
      date_key: dateKey,
      committed,
      reserved,
      start_of_day: startOfDay(new Date(dateKey)),
      user_id: userId,
    };
  });
  days.sort((a, b) => {
    if (a.date_key === b.date_key) return 0;
    if (a.start_of_day < b.start_of_day) return -1;
    return 1;
  });

  return days;
}

function calculateStats({
  events,
  limit,
  days,
  currentDate,
}: {
  events: Array<{ date_key: string; committed: number; reserved: number }>;
  limit: number;
  days: number;
  currentDate: Date;
}) {
  const daysData = events.map((v) => ({
    date: v.date_key,
    limit,
    utilization: v.committed / limit,
    committed: v.committed,
    reserved: v.reserved,
  }));

  const totalCommitted = daysData.reduce(
    (acc, curr) => acc + curr.committed,
    0,
  );
  const avgDaily = totalCommitted / days;

  // calculate currentStreak
  let currentStreak = 0;
  for (let i = daysData.length - 1; i >= 0; --i) {
    if (daysData[i].committed === 0) break;
    currentStreak += 1;
  }

  // calculate peakDay
  let peakDayIndex = 0;
  let peak = daysData[peakDayIndex]?.committed ?? 0;
  for (let i = 1; i < daysData.length; ++i) {
    const curr = daysData[i].committed;
    if (curr >= peak) {
      peakDayIndex = i;
      peak = curr;
    }
  }
  const peakDay = daysData[peakDayIndex]
    ? {
        date: daysData[peakDayIndex].date,
        count: daysData[peakDayIndex].committed,
      }
    : {
        date: formatDate(currentDate),
        count: 0,
      };

  return {
    days: daysData,
    summary: {
      totalCommitted,
      avgDaily,
      currentStreak,
      peakDay,
    },
  };
}

function mergeAndFillMissingDays(
  days1: Array<{
    date_key: string; // "2026-03-27"
    committed: number;
    reserved: number;
  }>,
  days2: Array<{
    date_key: string; // "2026-03-27"
    committed: number;
    reserved: number;
  }>,
  { startDate, days }: { startDate: Date; days: number },
): Array<{
  date_key: string; // "2026-03-27"
  committed: number;
  reserved: number;
}> {
  // we expect no intersection between days1 and days2
  assert(
    days1.length + days2.length <= days,
    "overlapping cache and fetched data",
  );

  // A little optimization: if entire data is fetched from single source AND is complete
  // then just return it immediately without unnecessary array copying.
  if (days1.length === days) return days1;
  if (days2.length === days) return days2;

  let index1 = 0;
  let index2 = 0;
  const result = new Array(days);
  for (let i = 0; i < days; ++i) {
    // assuming both days1 and days2 are unique and sorted by date_key
    const dateKey = formatDate(add(startDate, { days: i }));
    if (index1 < days1.length && days1[index1].date_key === dateKey) {
      // if that date is in days1 array
      result[i] = days1[index1];
      index1 += 1;
    } else if (index2 < days2.length && days2[index2].date_key === dateKey) {
      // if that date is in days2 array
      result[i] = days2[index2];
      index2 += 1;
    } else {
      // otherwise create a stub
      result[i] = { date_key: dateKey, committed: 0, reserved: 0 };
    }
  }
  // both arrays should be completed exhausted by now
  assert.equal(index1, days1.length, "days1 not exhausted");
  assert.equal(index2, days2.length, "days2 not exhausted");
  return result;
}

function calculateMissingIntervals(
  cached: Prisma.daily_usage_cacheModel[],
  { startDate, endDate }: { startDate: Date; endDate: Date },
): Array<[from: Date, to: Date]> {
  const missingIntervals: Array<[from: Date, to: Date]> = [];

  let date = startDate;
  let dateKey = formatDate(date);
  for (const c of cached) {
    // assuming cached is unique by date_key and sorted by start_of_day
    if (c.date_key === dateKey) {
      date = add(date, { days: 1 });
      dateKey = formatDate(date);
    } else {
      // We expected to find day dateKey, but it is missing.
      missingIntervals.push([date, c.start_of_day]);
      // Now we expect to find the next day on the next iteration
      date = add(c.start_of_day, { days: 1 });
      dateKey = formatDate(date);
    }
  }
  if (dateKey !== formatDate(endDate)) {
    // means we didn't reach endDate, so we have to add another missing interval
    missingIntervals.push([date, endDate]);
  }

  return missingIntervals;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<UsageStatsResponse | ApiErrorDto>,
) {
  try {
    if (req.method !== "GET") throw new ApiError(405, "Method Not Allowed");

    const { userId } = await requireSessionAuthed(req, res);

    const query = Query.parse(req.query);

    const user = await prisma.users.findUnique({
      where: { id: userId },
    });
    if (!user) {
      throw new ApiError(404, "User not found");
    }

    const days = query.days;
    const currentDate = new Date();
    // Using start of the next day instead of end of current day ensures full data coverage with subsequent intervals.
    // It doesn't make much sense for current situation where we query up to current time because there shouldn't be any events with the future date.
    // But it would make a difference for picking arbitrary date interval in the past.
    const endDate = startOfDay(add(currentDate, { days: 1 }));
    // but for displaying purposes it does make sense to make both range ends to be inclusive
    const endDateDisplay = formatDate(currentDate);
    // And number of days is reduced by 1 because current day is included too.
    // Otherwise it is kind of weird to have `days` array length not match the number of days to include.
    const startDate = startOfDay(add(currentDate, { days: -(days - 1) }));
    const startDateDisplay = formatDate(startDate);
    const plan = user.plan_tier as UsersPlanTier;
    const limit = planLimits[plan];
    const reserveExpireDate = add(currentDate, {
      minutes: -reserveExpirationMinutes,
    });
    const cacheExpireDate = add(currentDate, {
      minutes: -cacheExpirationMinutes,
    });

    const cached = await prisma.daily_usage_cache.findMany({
      where: {
        user_id: userId,
        start_of_day: {
          gte: startDate,
          lt: endDate,
        },
        created_at: {
          gte: cacheExpireDate,
        },
      },
      orderBy: [
        {
          start_of_day: "asc",
        },
        {
          created_at: "desc",
        },
      ],
      distinct: "date_key",
    });
    console.debug(
      `Requested ${days} days for user ${userId}, got ${cached.length} from cache`,
    );

    // calculating non-cached intervals of days which we are gonna fetch raw
    const missingIntervals = calculateMissingIntervals(cached, {
      startDate,
      endDate,
    });

    let toBeCached: Array<Prisma.daily_usage_cacheCreateInput> = [];
    if (missingIntervals.length > 0) {
      const aggregationResult = await prisma.daily_usage_events.groupBy({
        where: {
          AND: {
            user_id: userId,
            OR: missingIntervals.map(([from, to]) => ({
              // It wasn't specified, so for simplicity we assume that we count stats based on when events were created and NOT when they were committed.
              created_at: {
                gte: from,
                lt: to,
              },
            })),
          },
          OR: [
            {
              status: "reserved",
              reserved_at: {
                gte: reserveExpireDate,
              },
            },
            {
              status: "committed",
            },
          ],
        },
        by: ["date_key", "status"],
        _count: {
          _all: true,
        },
      });
      toBeCached = mergeAggregatedStats(aggregationResult, { userId });
      console.debug(
        `Requested ${days} days for user ${userId}, caching ${toBeCached.length} daily stats`,
      );
      await prisma.daily_usage_cache.createMany({ data: toBeCached });
    }

    // now we need to combine cached and newly fetched data and fill in missing days
    const events = mergeAndFillMissingDays(cached, toBeCached, {
      startDate,
      days,
    });

    const stats = calculateStats({
      events,
      limit,
      days,
      currentDate,
    });

    return res.status(200).json({
      plan,
      daily_limit: limit,
      period: {
        from: startDateDisplay,
        to: endDateDisplay,
      },
      days: stats.days,
      summary: {
        total_committed: stats.summary.totalCommitted,
        avg_daily: stats.summary.avgDaily,
        peak_day: stats.summary.peakDay,
        current_streak: stats.summary.currentStreak,
      },
    });
  } catch (err) {
    return errorMiddleware(err, req, res);
  }
}
