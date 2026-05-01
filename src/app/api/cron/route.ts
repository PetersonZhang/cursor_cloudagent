import { NextRequest, NextResponse } from "next/server";
import { checkReminders, fireReminder, getCronSchedule } from "@/lib/cron";

export async function GET() {
  try {
    const pendingReminders = await checkReminders();
    const schedule = getCronSchedule();

    const fired: string[] = [];
    for (const r of pendingReminders) {
      if (r.shouldFire) {
        await fireReminder(r.id);
        fired.push(r.id);
      }
    }

    return NextResponse.json({
      schedule,
      pending: pendingReminders.filter((r) => !r.shouldFire),
      justFired: fired,
      totalPending: pendingReminders.length - fired.length,
    });
  } catch (error) {
    console.error("Error in cron check:", error);
    return NextResponse.json({ error: "Cron check failed" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { reminderId } = body;

    if (!reminderId) {
      return NextResponse.json({ error: "reminderId is required" }, { status: 400 });
    }

    const reminder = await fireReminder(reminderId);
    return NextResponse.json({ fired: true, reminder });
  } catch (error) {
    console.error("Error firing reminder:", error);
    return NextResponse.json({ error: "Failed to fire reminder" }, { status: 500 });
  }
}
