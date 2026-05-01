import { generatePlan } from "@/lib/llm";

describe("Plan Completion Logic", () => {
  it("should calculate completion rate correctly", () => {
    const plans = [
      { completed: true },
      { completed: false },
      { completed: true },
    ];
    const completed = plans.filter((p) => p.completed).length;
    const rate = Math.round((completed / plans.length) * 100);
    expect(rate).toBe(67);
  });

  it("should handle zero plans case", () => {
    const plans: { completed: boolean }[] = [];
    const rate = plans.length > 0
      ? Math.round((plans.filter((p) => p.completed).length / plans.length) * 100)
      : 0;
    expect(rate).toBe(0);
  });

  it("should handle all-completed case", () => {
    const plans = [
      { completed: true },
      { completed: true },
      { completed: true },
    ];
    const rate = Math.round(
      (plans.filter((p) => p.completed).length / plans.length) * 100
    );
    expect(rate).toBe(100);
  });

  it("should generate different plans for different inputs", async () => {
    const plan1 = await generatePlan("面试准备");
    const plan2 = await generatePlan("健身运动");
    expect(plan1.summary).not.toBe(plan2.summary);
  });
});
