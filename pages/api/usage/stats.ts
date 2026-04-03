// Next.js API route support: https://nextjs.org/docs/api-routes/introduction
import { AppError, errorMiddleware } from "@/lib/error";
import type { NextApiRequest, NextApiResponse } from "next";
import * as z from "zod";
import { queryIntPreprocess } from "@/lib/validation";
import { UsersPlanTier } from "@/lib/prisma";

type Period = {
  from: string; // "2026-03-27"
  to: string; // "2026-03-27"
};

type Datum = {
  date: string; // "2026-03-27"
  committed: number;
  reserved: number;
  limit: number;
  utilization: number;
};

type Data = {
  plan: UsersPlanTier;
  daily_limit: number;
  period: Period;
  days: Datum[];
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

export default function handler(
  req: NextApiRequest,
  res: NextApiResponse<Data | AppError>,
) {
  try {
    const query = Query.parse(req.query);
    return res.status(200).json({
      plan: "starter",
      daily_limit: 30,
      period: { from: "2026-03-27", to: "2026-04-02" },
      days: [
        {
          date: "2026-04-02",
          committed: 12,
          reserved: 2,
          limit: 30,
          utilization: 0.4,
        },
      ],
      summary: {
        total_committed: 87,
        avg_daily: 12.4,
        peak_day: { date: "2026-03-30", count: 28 },
        current_streak: 5,
      },
    });
  } catch (err) {
    return errorMiddleware(err, req, res);
  }
}
