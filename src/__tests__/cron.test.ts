import { getCronSchedule } from "@/lib/cron";
import { generateReducedPlan } from "@/lib/llm";

describe("Cron / Reminder System", () => {
  it("should have two scheduled reminder slots (noon + evening)", () => {
    const schedule = getCronSchedule();
    expect(schedule).toHaveLength(2);
    expect(schedule[0].type).toBe("noon");
    expect(schedule[1].type).toBe("evening");
  });

  it("noon reminder should fire at 12:30", () => {
    const schedule = getCronSchedule();
    expect(schedule[0].time).toBe("12:30");
  });

  it("evening reminder should fire at 20:30", () => {
    const schedule = getCronSchedule();
    expect(schedule[1].time).toBe("20:30");
  });
});

describe("Stuck Mode (Reduced Difficulty)", () => {
  it("should return only 1 plan when user is stuck", () => {
    const result = generateReducedPlan("减脂+准备面试+处理账单");
    expect(result.plans).toHaveLength(1);
    expect(result.plans[0].priority).toBe("P1");
  });

  it("should have an encouraging summary", () => {
    const result = generateReducedPlan("做很多事情");
    expect(result.summary).toContain("一件");
  });
});
