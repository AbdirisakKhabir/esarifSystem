import { NextRequest } from "next/server";
import { verifyToken, isUserToken, isMemberToken } from "./jwt";
import type { UserJWTPayload, MemberJWTPayload } from "./jwt";

export function getTokenFromRequest(req: NextRequest): string | null {
  const authHeader = req.headers.get("authorization");
  if (authHeader?.startsWith("Bearer ")) {
    return authHeader.slice(7);
  }
  return null;
}

/** Returns user payload for admin routes. Returns null for member tokens or invalid tokens. */
export async function getAuthUser(req: NextRequest): Promise<UserJWTPayload | null> {
  const token = getTokenFromRequest(req);
  if (!token) return null;
  const payload = verifyToken(token);
  if (!payload || !isUserToken(payload)) return null;
  return payload;
}

/** Returns member payload for app routes. Returns null for user tokens or invalid tokens. */
export async function getAuthMember(req: NextRequest): Promise<MemberJWTPayload | null> {
  const token = getTokenFromRequest(req);
  if (!token) return null;
  const payload = verifyToken(token);
  if (!payload || !isMemberToken(payload)) return null;
  return payload;
}
