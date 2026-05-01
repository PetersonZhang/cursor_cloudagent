import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

function daysAgo(n: number): Date {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(9 + Math.floor(Math.random() * 3), Math.floor(Math.random() * 60));
  return d;
}

async function main() {
  const user1 = await prisma.user.create({ data: { name: "张三" } });
  const user2 = await prisma.user.create({ data: { name: "李四" } });
  const user3 = await prisma.user.create({ data: { name: "王五" } });
  const user4 = await prisma.user.create({ data: { name: "赵六" } });
  const user5 = await prisma.user.create({ data: { name: "孙七" } });

  const goalDefs = [
    { userId: user1.id, input: "减脂+准备面试+处理账单", daysAgo: 0, plans: [
      { priority: "P1", title: "完成20分钟HIIT训练", duration: "20min", trigger: "午饭前换运动装", completed: true },
      { priority: "P2", title: "用STAR法准备3个项目案例", duration: "45min", trigger: "午休后", completed: false },
      { priority: "P3", title: "在线支付信用卡账单", duration: "10min", trigger: "晚饭后", completed: true },
    ]},
    { userId: user1.id, input: "复习数据结构+刷leetcode", daysAgo: 1, plans: [
      { priority: "P1", title: "复习二叉树和图的遍历", duration: "45min", trigger: "早上9点", completed: true },
      { priority: "P2", title: "刷3道Medium难度题", duration: "60min", trigger: "完成P1后", completed: true },
      { priority: "P3", title: "整理错题笔记", duration: "15min", trigger: "睡前", completed: false },
    ]},
    { userId: user2.id, input: "完成项目报告+约客户开会", daysAgo: 0, plans: [
      { priority: "P1", title: "写完Q2项目总结报告", duration: "60min", trigger: "到公司后立即", completed: false },
      { priority: "P2", title: "发邮件约王总下周三开会", duration: "10min", trigger: "完成P1后", completed: true },
      { priority: "P3", title: "整理会议材料PPT", duration: "30min", trigger: "下午3点", completed: false },
    ]},
    { userId: user2.id, input: "准备托福考试+背单词", daysAgo: 1, plans: [
      { priority: "P1", title: "做一套阅读模拟题", duration: "40min", trigger: "早上安静时段", completed: true },
      { priority: "P2", title: "背50个高频单词", duration: "30min", trigger: "午休", completed: true },
      { priority: "P3", title: "听一篇TED练听力", duration: "20min", trigger: "通勤路上", completed: true },
    ]},
    { userId: user3.id, input: "健身打卡+读书30页", daysAgo: 0, plans: [
      { priority: "P1", title: "完成胸肌训练日计划", duration: "45min", trigger: "下班后去健身房", completed: true },
      { priority: "P2", title: "阅读《原子习惯》30页", duration: "30min", trigger: "睡前", completed: true },
      { priority: "P3", title: "记录今天的饮食和体重", duration: "5min", trigger: "睡前", completed: true },
    ]},
    { userId: user3.id, input: "学做西班牙海鲜饭+收拾房间", daysAgo: 2, plans: [
      { priority: "P1", title: "去超市买海鲜和藏红花", duration: "30min", trigger: "上午出门", completed: true },
      { priority: "P2", title: "跟着YouTube教程做海鲜饭", duration: "60min", trigger: "下午3点", completed: true },
      { priority: "P3", title: "整理客厅和厨房", duration: "20min", trigger: "做完饭后", completed: false },
    ]},
    { userId: user4.id, input: "写周报+学习Figma设计", daysAgo: 0, plans: [
      { priority: "P1", title: "整理本周工作亮点写周报", duration: "20min", trigger: "上午第一件事", completed: true },
      { priority: "P2", title: "完成Figma教程第3章", duration: "45min", trigger: "午休后", completed: false },
      { priority: "P3", title: "用Figma设计一个简单按钮", duration: "15min", trigger: "完成P2后", completed: false },
    ]},
    { userId: user4.id, input: "陪女朋友逛街+买生日礼物", daysAgo: 3, plans: [
      { priority: "P1", title: "在小红书选好3个备选礼物", duration: "15min", trigger: "出门前", completed: true },
      { priority: "P2", title: "逛商场买礼物+吃午饭", duration: "120min", trigger: "中午12点", completed: true },
      { priority: "P3", title: "写一张手写贺卡", duration: "10min", trigger: "回家后", completed: true },
    ]},
    { userId: user5.id, input: "搬家打包+通知快递改地址", daysAgo: 0, plans: [
      { priority: "P1", title: "打包书籍和衣物（6箱）", duration: "90min", trigger: "一早开始", completed: false },
      { priority: "P2", title: "在各快递APP改收货地址", duration: "15min", trigger: "打包休息时", completed: true },
      { priority: "P3", title: "联系搬家公司确认明天时间", duration: "5min", trigger: "下午打电话", completed: true },
    ]},
    { userId: user5.id, input: "看完3集纪录片+写观后感", daysAgo: 1, plans: [
      { priority: "P1", title: "看《宇宙时空之旅》E1-E3", duration: "90min", trigger: "晚饭后", completed: true },
      { priority: "P2", title: "写300字观后感", duration: "20min", trigger: "看完后", completed: false },
      { priority: "P3", title: "分享到朋友圈", duration: "5min", trigger: "写完后", completed: false },
    ]},
    { userId: user1.id, input: "投递5家公司+修改简历", daysAgo: 3, plans: [
      { priority: "P1", title: "根据JD修改简历亮点", duration: "30min", trigger: "上午", completed: true },
      { priority: "P2", title: "在Boss直聘投递5个岗位", duration: "20min", trigger: "完成P1后", completed: true },
      { priority: "P3", title: "在领英更新工作状态", duration: "5min", trigger: "投完后", completed: true },
    ]},
    { userId: user3.id, input: "练吉他30分钟+录一段视频", daysAgo: 1, plans: [
      { priority: "P1", title: "练习《小星星》指法", duration: "20min", trigger: "饭后", completed: true },
      { priority: "P2", title: "录一段30秒练习视频", duration: "10min", trigger: "练熟后", completed: true },
      { priority: "P3", title: "发到吉他学习群打卡", duration: "2min", trigger: "录完后", completed: true },
    ]},
  ];

  const reflections = [
    "今天效率不错，完成了大部分任务",
    "有点拖延，明天要早点开始",
    "状态很好，继续保持",
    "被临时事务打断了，需要更好地管理时间",
    "虽然没有全部完成，但做了最重要的事",
    "今天太累了，明天调整节奏",
    "超额完成，给自己一个奖励",
    null,
  ];

  for (const def of goalDefs) {
    const createdAt = daysAgo(def.daysAgo);

    const goal = await prisma.goal.create({
      data: { userId: def.userId, input: def.input, createdAt },
    });

    for (const plan of def.plans) {
      await prisma.plan.create({
        data: {
          goalId: goal.id,
          priority: plan.priority,
          title: plan.title,
          duration: plan.duration,
          trigger: plan.trigger,
          completed: plan.completed,
          completedAt: plan.completed ? new Date(createdAt.getTime() + 3_600_000 * Math.random() * 8) : null,
          createdAt,
        },
      });
    }

    await prisma.reminder.createMany({
      data: [
        { goalId: goal.id, type: "noon", message: `午间提醒：你的P1任务完成了吗？`, createdAt, sentAt: def.daysAgo > 0 ? new Date(createdAt.getTime() + 12 * 3_600_000) : null },
        { goalId: goal.id, type: "evening", message: `晚间提醒：来回顾今天的完成情况吧`, createdAt, sentAt: def.daysAgo > 0 ? new Date(createdAt.getTime() + 20 * 3_600_000) : null },
      ],
    });

    const completedCount = def.plans.filter((p) => p.completed).length;
    await prisma.review.create({
      data: {
        goalId: goal.id,
        userId: def.userId,
        completed: completedCount,
        total: def.plans.length,
        reflection: reflections[Math.floor(Math.random() * reflections.length)],
        createdAt: new Date(createdAt.getTime() + 21 * 3_600_000),
      },
    });
  }

  const counts = {
    users: 5,
    goals: goalDefs.length,
    plans: goalDefs.reduce((sum, g) => sum + g.plans.length, 0),
    reminders: goalDefs.length * 2,
    reviews: goalDefs.length,
  };

  console.log("✅ Seed data created successfully!");
  console.log(`   ${counts.users} users, ${counts.goals} goals, ${counts.plans} plans, ${counts.reminders} reminders, ${counts.reviews} reviews`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
