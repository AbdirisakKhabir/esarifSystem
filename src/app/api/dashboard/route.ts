import { NextRequest, NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const auth = await getAuthUser(req);
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [
      usersCount,
      rolesCount,
      membersCount,
      paymentsCount,
      totalPaymentsAmount,
      recentMembers,
      recentPayments,
    ] = await Promise.all([
      prisma.user.count({ where: { isActive: true } }),
      prisma.role.count(),
      prisma.member.count(),
      prisma.payment.count(),
      prisma.payment.aggregate({
        _sum: { amount: true },
        where: { status: "Completed" },
      }),
      prisma.member.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          name: true,
          username: true,
          createdAt: true,
        },
      }),
      prisma.payment.findMany({
        take: 5,
        orderBy: { date: "desc" },
        include: {
          member: { select: { name: true, username: true } },
        },
      }),
    ]);

    const paymentsByStatus = await prisma.payment.groupBy({
      by: ["status"],
      _count: { id: true },
      _sum: { amount: true },
    });

    return NextResponse.json({
      counts: {
        users: usersCount,
        roles: rolesCount,
        members: membersCount,
        payments: paymentsCount,
        totalPaymentsAmount: totalPaymentsAmount._sum.amount ?? 0,
      },
      recentMembers,
      recentPayments,
      paymentsByStatus: paymentsByStatus.map((p) => ({
        status: p.status,
        count: p._count.id,
        total: p._sum.amount ?? 0,
      })),
    });
  } catch (e) {
    console.error("Dashboard stats error:", e);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}
