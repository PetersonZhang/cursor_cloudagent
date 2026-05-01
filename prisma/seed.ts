import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const user1 = await prisma.user.create({ data: { name: "张三" } });
  const user2 = await prisma.user.create({ data: { name: "李四" } });
  const user3 = await prisma.user.create({ data: { name: "王五" } });

  const goals = [
    { userId: user1.id, input: "减脂+准备面试+处理账单" },
    { userId: user1.id, input: "学习React和TypeScript" },
    { userId: user2.id, input: "完成项目报告+约客户开会" },
    { userId: user2.id, input: "准备托福考试+背单词" },
    { userId: user3.id, input: "健身打卡+读书30页" },
  ];

  for (const goalData of goals) {
    const goal = await prisma.goal.create({ data: goalData });

    const planSets = [
      [
        { priority: "P1", title: "完成最紧急的任务", duration: "30min", trigger: "现在开始" },
        { priority: "P2", title: "处理次要事务", duration: "20min", trigger: "完成P1后" },
        { priority: "P3", title: "整理和规划", duration: "10min", trigger: "下班前" },
      ],
    ];

    for (const plans of planSets) {
      for (const plan of plans) {
        await prisma.plan.create({
          data: {
            goalId: goal.id,
            ...plan,
            completed: Math.random() > 0.5,
            completedAt: Math.random() > 0.5 ? new Date() : null,
          },
        });
      }
    }

    await prisma.reminder.createMany({
      data: [
        { goalId: goal.id, type: "noon", message: `午间提醒：检查P1任务进度` },
        { goalId: goal.id, type: "evening", message: `晚间提醒：提交今日复盘` },
      ],
    });

    await prisma.review.create({
      data: {
        goalId: goal.id,
        userId: goalData.userId,
        completed: Math.floor(Math.random() * 3) + 1,
        total: 3,
        reflection: [
          "今天效率不错，完成了大部分任务",
          "有点拖延，明天要早点开始",
          "状态很好，继续保持",
          "被临时事务打断了，需要更好地管理时间",
          null,
        ][Math.floor(Math.random() * 5)],
      },
    });
  }

  console.log("Seed data created successfully!");
  console.log(`Created ${3} users, ${goals.length} goals with plans, reviews, and reminders`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
