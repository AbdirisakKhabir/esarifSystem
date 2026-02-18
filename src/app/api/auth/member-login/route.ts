import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { signToken } from "@/lib/jwt";

/**
 * App login - authenticates against Members (not Users).
 * Accepts username and password. Also accepts "email" as alias for username
 * for backward compatibility with apps that use email field.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { username, email, password } = body;

    // Support both "username" and "email" - Members use username
    const loginId = (username ?? email ?? "").toString().trim().toLowerCase();
    if (!loginId || !password) {
      return NextResponse.json(
        { error: "Username and password are required" },
        { status: 400 }
      );
    }

    const member = await prisma.member.findUnique({
      where: { username: loginId },
    });

    if (!member) {
      return NextResponse.json(
        { error: "Invalid username or password" },
        { status: 401 }
      );
    }

    const valid = await bcrypt.compare(String(password), member.password);
    if (!valid) {
      return NextResponse.json(
        { error: "Invalid username or password" },
        { status: 401 }
      );
    }

    const token = signToken({
      type: "member",
      memberId: member.id,
      username: member.username,
      name: member.name,
    });

    return NextResponse.json({
      token,
      access_token: token,
      user: {
        id: member.id,
        username: member.username,
        name: member.name,
      },
    });
  } catch (e) {
    console.error("Member login error:", e);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}
