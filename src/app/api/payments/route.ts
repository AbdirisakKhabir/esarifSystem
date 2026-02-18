import { NextRequest, NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const auth = await getAuthUser(req);
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const payments = await prisma.payment.findMany({
      include: {
        member: {
          select: { id: true, name: true, username: true },
        },
      },
      orderBy: { date: "desc" },
    });

    return NextResponse.json(payments);
  } catch (e) {
    console.error("Payments list error:", e);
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
    const { memberId, amount, date, status } = body;

    const parsedMemberId = Number(memberId);
    const parsedAmount = Number(amount);

    if (!Number.isInteger(parsedMemberId) || !parsedAmount || parsedAmount <= 0) {
      return NextResponse.json(
        { error: "Valid member and amount are required" },
        { status: 400 }
      );
    }

    const member = await prisma.member.findUnique({
      where: { id: parsedMemberId },
    });
    if (!member) {
      return NextResponse.json(
        { error: "Member not found" },
        { status: 400 }
      );
    }

    const paymentDate = date ? new Date(date) : new Date();

    const payment = await prisma.payment.create({
      data: {
        memberId: parsedMemberId,
        amount: parsedAmount,
        date: paymentDate,
        status: status || "Pending",
      },
      include: {
        member: {
          select: { id: true, name: true, username: true },
        },
      },
    });

    return NextResponse.json(payment);
  } catch (e) {
    console.error("Create payment error:", e);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}
