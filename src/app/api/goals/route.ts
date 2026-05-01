import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { generatePlan } from "@/lib/llm";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { input, userId } = body;

    if (!input) {
      return NextResponse.json({ error: "Input is required" }, { status: 400 });
    }

    let user;
    if (userId) {
      user = await prisma.user.findUnique({ where: { id: userId } });
    }
    if (!user) {
      user = await prisma.user.create({ data: { name: "User" } });
    }

    const goal = await prisma.goal.create({
      data: { input, userId: user.id },
    });

    const planResponse = await generatePlan(input);

    const plans = await Promise.all(
      planResponse.plans.map((p) =>
        prisma.plan.create({
          data: {
            goalId: goal.id,
            priority: p.priority,
            title: p.title,
            duration: p.duration,
            trigger: p.trigger,
          },
        })
      )
    );

    await prisma.reminder.createMany({
      data: [
        {
          goalId: goal.id,
          type: "noon",
          message: `午间提醒：你的P1任务"${plans[0].title}"完成了吗？`,
        },
        {
          goalId: goal.id,
          type: "evening",
          message: "晚间提醒：来回顾一下今天的完成情况吧",
        },
      ],
    });

    return NextResponse.json({
      goal,
      summary: planResponse.summary,
      plans,
      quickStart: planResponse.quickStart,
      reviewQuestion: planResponse.reviewQuestion,
      userId: user.id,
    });
  } catch (error) {
    console.error("Error creating goal:", error);
    return NextResponse.json({ error: "Failed to create goal" }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");

    const where = userId ? { userId } : {};
    const goals = await prisma.goal.findMany({
      where,
      include: { plans: true },
      orderBy: { createdAt: "desc" },
      take: 10,
    });

    return NextResponse.json(goals);
  } catch (error) {
    console.error("Error fetching goals:", error);
    return NextResponse.json({ error: "Failed to fetch goals" }, { status: 500 });
  }
}
