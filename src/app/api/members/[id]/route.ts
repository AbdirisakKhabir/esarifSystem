import { NextRequest, NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { deleteImage, deleteFile } from "@/lib/cloudinary";
import bcrypt from "bcryptjs";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(req: NextRequest, ctx: RouteContext) {
  try {
    const auth = await getAuthUser(req);
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: rawId } = await ctx.params;
    const id = Number(rawId);
    if (!Number.isInteger(id)) {
      return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
    }

    const member = await prisma.member.findUnique({
      where: { id },
      include: {
        payments: {
          orderBy: { date: "desc" },
          take: 10,
        },
      },
    });

    if (!member) {
      return NextResponse.json({ error: "Member not found" }, { status: 404 });
    }

    return NextResponse.json({
      id: member.id,
      name: member.name,
      username: member.username,
      businessLicenseUrl: member.businessLicenseUrl,
      businessLicensePublicId: member.businessLicensePublicId,
      createdAt: member.createdAt,
      payments: member.payments,
    });
  } catch (e) {
    console.error("Get member error:", e);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest, ctx: RouteContext) {
  try {
    const auth = await getAuthUser(req);
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: rawId } = await ctx.params;
    const id = Number(rawId);
    if (!Number.isInteger(id)) {
      return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
    }

    const body = await req.json();
    const data: Record<string, unknown> = {};

    if (body.name !== undefined) data.name = String(body.name).trim();
    if (body.username !== undefined) {
      const trimmed = String(body.username).trim().toLowerCase();
      const existing = await prisma.member.findFirst({
        where: { username: trimmed, NOT: { id } },
      });
      if (existing) {
        return NextResponse.json(
          { error: "A member with this username already exists" },
          { status: 400 }
        );
      }
      data.username = trimmed;
    }
    if (body.password !== undefined && String(body.password).trim()) {
      data.password = await bcrypt.hash(String(body.password), 10);
    }

    // Handle business license update: delete old file from Cloudinary if replaced
    if (body.businessLicenseUrl !== undefined) {
      const current = await prisma.member.findUnique({
        where: { id },
        select: { businessLicenseUrl: true, businessLicensePublicId: true },
      });
      const newPublicId = body.businessLicensePublicId || null;
      if (
        current?.businessLicensePublicId &&
        current.businessLicensePublicId !== newPublicId
      ) {
        try {
          const url = current.businessLicenseUrl?.toLowerCase() ?? "";
          const isPdf = url.includes(".pdf") || url.includes("/raw/");
          await (isPdf ? deleteFile(current.businessLicensePublicId, "raw") : deleteImage(current.businessLicensePublicId));
        } catch {
          // Ignore Cloudinary deletion errors
        }
      }
      data.businessLicenseUrl = body.businessLicenseUrl || null;
      data.businessLicensePublicId = body.businessLicensePublicId || null;
    }

    const member = await prisma.member.update({
      where: { id },
      data,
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
    console.error("Update member error:", e);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest, ctx: RouteContext) {
  try {
    const auth = await getAuthUser(req);
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: rawId } = await ctx.params;
    const id = Number(rawId);
    if (!Number.isInteger(id)) {
      return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
    }

    const member = await prisma.member.findUnique({
      where: { id },
      select: { businessLicenseUrl: true, businessLicensePublicId: true },
    });

    if (member?.businessLicensePublicId) {
      try {
        const url = member.businessLicenseUrl?.toLowerCase() ?? "";
        const isPdf = url.includes(".pdf") || url.includes("/raw/");
        await (isPdf ? deleteFile(member.businessLicensePublicId, "raw") : deleteImage(member.businessLicensePublicId));
      } catch {
        // Ignore Cloudinary deletion errors
      }
    }

    await prisma.member.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (e) {
    console.error("Delete member error:", e);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}
