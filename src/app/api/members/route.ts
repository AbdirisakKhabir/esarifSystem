import { NextRequest, NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function GET(req: NextRequest) {
  try {
    const auth = await getAuthUser(req);
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const members = await prisma.member.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        username: true,
        businessLicenseUrl: true,
        businessLicensePublicId: true,
        createdAt: true,
        _count: { select: { payments: true } },
      },
    });

    return NextResponse.json(members);
  } catch (e) {
    console.error("Members list error:", e);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await getAuthUser(req);
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const {
      name,
      username,
      password,
      businessLicenseUrl,
      businessLicensePublicId,
    } = body;

    if (!name || !username || !password) {
      return NextResponse.json(
        { error: "Name, username, and password are required" },
        { status: 400 }
      );
    }

    const trimmedUsername = String(username).trim().toLowerCase();
    const existing = await prisma.member.findUnique({
      where: { username: trimmedUsername },
    });
    if (existing) {
      return NextResponse.json(
        { error: "A member with this username already exists" },
        { status: 400 }
      );
    }

    const hashedPassword = await bcrypt.hash(String(password), 10);

    const member = await prisma.member.create({
      data: {
        name: String(name).trim(),
        username: trimmedUsername,
        password: hashedPassword,
        businessLicenseUrl: businessLicenseUrl || null,
        businessLicensePublicId: businessLicensePublicId || null,
      },
    });

    return NextResponse.json({
      id: member.id,
      name: member.name,
      username: member.username,
      businessLicenseUrl: member.businessLicenseUrl,
      businessLicensePublicId: member.businessLicensePublicId,
      createdAt: member.createdAt,
    });
  } catch (e: unknown) {
    if (
      typeof e === "object" &&
      e !== null &&
      "code" in e &&
      (e as { code: string }).code === "P2002"
    ) {
      return NextResponse.json(
        { error: "A member with this username already exists" },
        { status: 400 }
      );
    }
    console.error("Create member error:", e);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}
