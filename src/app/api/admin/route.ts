import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { subDays, startOfDay, endOfDay } from "date-fns";

export async function GET() {
  try {
    const now = new Date();
    const todayStart = startOfDay(now);
    const todayEnd = endOfDay(now);
    const yesterdayStart = startOfDay(subDays(now, 1));
    const yesterdayEnd = endOfDay(subDays(now, 1));

    const todayUsers = await prisma.goal.findMany({
      where: { createdAt: { gte: todayStart, lte: todayEnd } },
      select: { userId: true },
      distinct: ["userId"],
    });
    const dau = todayUsers.length;

    const totalPlansGenerated = await prisma.goal.count();

    const allPlans = await prisma.plan.findMany();
    const completedPlans = allPlans.filter((p) => p.completed).length;
    const completionRate =
      allPlans.length > 0
        ? Math.round((completedPlans / allPlans.length) * 100)
        : 0;

    const yesterdayUsers = await prisma.goal.findMany({
      where: { createdAt: { gte: yesterdayStart, lte: yesterdayEnd } },
      select: { userId: true },
      distinct: ["userId"],
    });
    const yesterdayUserIds = new Set(yesterdayUsers.map((u) => u.userId));

    const todayActiveUserIds = new Set(todayUsers.map((u) => u.userId));
    let retainedCount = 0;
    yesterdayUserIds.forEach((id) => {
      if (todayActiveUserIds.has(id)) retainedCount++;
    });
    const nextDayRetention =
      yesterdayUserIds.size > 0
        ? Math.round((retainedCount / yesterdayUserIds.size) * 100)
        : 0;

    const recentGoals = await prisma.goal.findMany({
      include: { plans: true, user: true },
      orderBy: { createdAt: "desc" },
      take: 20,
    });

    return NextResponse.json({
      metrics: {
        dau,
        totalPlansGenerated,
        completionRate,
        nextDayRetention,
      },
      recentGoals,
    });
  } catch (error) {
    console.error("Error fetching admin data:", error);
    return NextResponse.json(
      { error: "Failed to fetch admin data" },
      { status: 500 }
    );
  }
}
