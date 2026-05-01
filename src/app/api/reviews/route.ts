import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { goalId, userId, reflection } = body;

    if (!goalId || !userId) {
      return NextResponse.json(
        { error: "goalId and userId are required" },
        { status: 400 }
      );
    }

    const plans = await prisma.plan.findMany({ where: { goalId } });
    const completed = plans.filter((p) => p.completed).length;

    const review = await prisma.review.create({
      data: {
        goalId,
        userId,
        completed,
        total: plans.length,
        reflection,
      },
    });

    return NextResponse.json(review);
  } catch (error) {
    console.error("Error creating review:", error);
    return NextResponse.json({ error: "Failed to create review" }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");

    const where = userId ? { userId } : {};
    const reviews = await prisma.review.findMany({
      where,
      include: { goal: true },
      orderBy: { createdAt: "desc" },
      take: 10,
    });

    return NextResponse.json(reviews);
  } catch (error) {
    console.error("Error fetching reviews:", error);
    return NextResponse.json({ error: "Failed to fetch reviews" }, { status: 500 });
  }
}
