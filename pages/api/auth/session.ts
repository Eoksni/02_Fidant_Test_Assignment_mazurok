import { getSession, saveSession } from "@/lib/auth";
import { ApiError, ApiErrorDto } from "@/lib/error";
import { errorMiddleware } from "@/lib/errorMiddleware";
import prisma from "@/lib/prisma";
import type { NextApiRequest, NextApiResponse } from "next";
import * as z from "zod";

export type AuthSessionPostResponse = {
  userId: number;
};
export type AuthSessionDeleteResponse = {
  userId: null;
};
export type AuthSessionResponse =
  | AuthSessionPostResponse
  | AuthSessionDeleteResponse;

export const AuthSessionPostRequestBody = z.object({
  email: z.string(),
});
export type AuthSessionPostRequestBody = z.infer<
  typeof AuthSessionPostRequestBody
>;

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<AuthSessionResponse | ApiErrorDto>,
) {
  try {
    if (req.method === "POST") {
      const body = AuthSessionPostRequestBody.parse(req.body);
      const user = await prisma.users.findUnique({
        where: { email: body.email },
      });
      const session = await getSession(req, res);
      session.destroy();

      if (!user) {
        throw new ApiError(401, "Authentication failed");
      }

      await saveSession(session, { userId: user.id });

      return res
        .status(200)
        .json({ userId: user.id } satisfies AuthSessionPostResponse);
    } else if (req.method === "DELETE") {
      const session = await getSession(req, res);
      session.destroy();
      return res
        .status(200)
        .json({ userId: null } satisfies AuthSessionDeleteResponse);
    } else {
      throw new ApiError(405, "Method Not Allowed");
    }
  } catch (err) {
    return errorMiddleware(err, req, res);
  }
}
