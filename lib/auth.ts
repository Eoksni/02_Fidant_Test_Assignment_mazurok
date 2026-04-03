import { withQueryParams } from "@/shared/utils";
import assert from "assert";
import "dotenv/config";
import { IncomingMessage, ServerResponse } from "http";
import { getIronSession, IronSession } from "iron-session";
import { NextApiRequest, NextApiResponse } from "next";
import { ApiError } from "./error";

export const sessionCookieName = "user_session_v1";

export type SessionPayload = {
  userId: number;
};

export type Session = IronSession<Partial<SessionPayload>>;
export type SessionAuthed = IronSession<SessionPayload>;

export async function getSession(
  req: NextApiRequest | IncomingMessage,
  res: NextApiResponse | ServerResponse,
): Promise<Session> {
  const password = process.env["SESSION_SECRET_KEY"];
  assert(password);
  const session = await getIronSession(req, res, {
    password,
    cookieName: sessionCookieName,
  });
  return session;
}

export async function saveSession(
  session: Session,
  payload: SessionPayload,
): Promise<void> {
  session.userId = payload.userId;
  await session.save();
}

export function isSessionAuthed(session: Session): session is SessionAuthed {
  return session.userId !== undefined;
}

export async function requireSessionAuthed(
  req: NextApiRequest,
  res: NextApiResponse,
): Promise<SessionAuthed> {
  const session = await getSession(req, res);
  if (!isSessionAuthed(session)) {
    throw new ApiError(401, "Not authenticated");
  }
  return session;
}

/**
 * Helper function intended to be used in getServerSideProps.
 * Checks if session is authenticated, and if not, redirects to login
 * while keeping original url as `redirect` query param.
 */
export async function requireServerSessionAuthed(
  req: IncomingMessage,
  res: ServerResponse,
) {
  const session = await getSession(req, res);

  if (!isSessionAuthed(session)) {
    const originalUrl = req.url;
    let href = "/login";
    if (originalUrl) {
      href = withQueryParams(href, { redirect: originalUrl });
    }
    return {
      shouldReturn: {
        redirect: {
          destination: href,
          permanent: false,
        },
      },
    };
  }

  return {
    session,
  };
}
