import jwt from "jsonwebtoken";

const SECRET = process.env.JWT_SECRET_KEY || "your-secret-key-change-in-production";

export type UserJWTPayload = {
  type: "user";
  userId: number;
  email: string;
  roleId: number;
  iat?: number;
  exp?: number;
};

export type MemberJWTPayload = {
  type: "member";
  memberId: number;
  username: string;
  name: string;
  iat?: number;
  exp?: number;
};

export type JWTPayload = UserJWTPayload | MemberJWTPayload;

export function signToken(payload: Omit<UserJWTPayload, "iat" | "exp">): string;
export function signToken(payload: Omit<MemberJWTPayload, "iat" | "exp">): string;
export function signToken(payload: Omit<JWTPayload, "iat" | "exp">): string {
  return jwt.sign(payload, SECRET, { expiresIn: "7d" });
}

export function verifyToken(token: string): JWTPayload | null {
  try {
    const decoded = jwt.verify(token, SECRET) as JWTPayload;
    return decoded;
  } catch {
    return null;
  }
}

export function isMemberToken(payload: JWTPayload): payload is MemberJWTPayload {
  return payload.type === "member";
}

export function isUserToken(payload: JWTPayload): payload is UserJWTPayload {
  // Legacy tokens without type are treated as user tokens
  return payload.type === "user" || ("userId" in payload && !("memberId" in payload));
}
