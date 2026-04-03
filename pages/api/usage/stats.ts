// Next.js API route support: https://nextjs.org/docs/api-routes/introduction
import { AppError, errorMiddleware } from "@/lib/error";
import type { NextApiRequest, NextApiResponse } from "next";
import * as z from "zod";
import { queryIntPreprocess } from "@/lib/validation";

type Data = {
  name: string;
  days: number;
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
    return res.status(200).json({ name: "John Doe", days: query.days });
  } catch (err) {
    return errorMiddleware(err, req, res);
  }
}
