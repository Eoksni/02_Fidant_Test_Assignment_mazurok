import { requireSessionAuthed } from "@/lib/auth";
import { ApiError, ApiErrorDto } from "@/lib/error";
import { errorMiddleware } from "@/lib/errorMiddleware";
import { planLimits, reserveExpirationMinutes } from "@/lib/plan";
import prisma, { UsersPlanTier } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import { queryIntPreprocess } from "@/lib/validation";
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

function calculateStats({
  events,
  limit,
  days,
  currentDate,
  startDate,
}: {
  events: Array<{ date_key: string; status: string; _count: { _all: number } }>;
  limit: number;
  days: number;
  currentDate: Date;
  startDate: Date;
}) {
  const groupedByDate = Object.groupBy(events, (e) => e.date_key);
  const daysData = new Array(days).fill(undefined).map((_v, i) => {
    const date = add(startDate, { days: i });
    const dateKey = formatDate(date);
    const group = groupedByDate[dateKey] ?? [];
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
      date: dateKey,
      limit,
      utilization: committed / limit,
      committed,
      reserved,
    };
  });

  const totalCommitted = daysData.reduce(
    (acc, curr) => acc + curr.committed,
    0,
  );
  const avgDaily = totalCommitted / days;

  // calculate currentStreak
  let currentStreak = 0;
  let dateIter = currentDate;
  for (let i = daysData.length - 1; i >= 0; --i) {
    if (daysData[i].date !== formatDate(dateIter)) break;
    dateIter = add(dateIter, { days: -1 });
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

    const events = await prisma.daily_usage_events.groupBy({
      where: {
        AND: {
          user_id: userId,
          created_at: {
            // exclusive on right end, combined with how endDate is constructed guarantees
            // that a couple of intervals
            // `[datetime1, datetime2), [datetime2, datetime3) `
            // covers the whole
            // `[datetime1, datetime3)` interval
            gte: startDate,
            lt: endDate,
          },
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
    const stats = calculateStats({
      events,
      limit,
      days,
      currentDate,
      startDate,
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
