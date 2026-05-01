import prisma from "./prisma";

export interface SimulatedReminder {
  id: string;
  goalId: string;
  type: "noon" | "evening";
  message: string;
  sentAt: Date | null;
  createdAt: Date;
  shouldFire: boolean;
}

export async function checkReminders(): Promise<SimulatedReminder[]> {
  const now = new Date();
  const hour = now.getHours();

  const todayStart = new Date(now);
  todayStart.setHours(0, 0, 0, 0);

  const reminders = await prisma.reminder.findMany({
    where: {
      sentAt: null,
      createdAt: { gte: todayStart },
    },
    orderBy: { createdAt: "desc" },
  });

  return reminders.map((r) => {
    let shouldFire = false;
    if (r.type === "noon" && hour >= 12) shouldFire = true;
    if (r.type === "evening" && hour >= 20) shouldFire = true;
    return { ...r, type: r.type as "noon" | "evening", shouldFire };
  });
}

export async function fireReminder(reminderId: string) {
  return prisma.reminder.update({
    where: { id: reminderId },
    data: { sentAt: new Date() },
  });
}

export function getCronSchedule() {
  return [
    { time: "12:30", type: "noon", description: "午间提醒：检查P1任务完成情况" },
    { time: "20:30", type: "evening", description: "晚间提醒：提交今日复盘" },
  ];
}
