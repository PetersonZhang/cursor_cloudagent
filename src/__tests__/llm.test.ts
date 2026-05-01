import { generatePlan, generateReducedPlan } from "@/lib/llm";

describe("LLM Plan Generation", () => {
  it("should generate a plan with 3 action items", async () => {
    const result = await generatePlan("减脂+准备面试");
    expect(result.plans).toHaveLength(3);
    expect(result.summary).toBeTruthy();
    expect(result.quickStart).toBeTruthy();
    expect(result.reviewQuestion).toBeTruthy();
  });

  it("should assign correct priorities P1, P2, P3", async () => {
    const result = await generatePlan("学习TypeScript");
    expect(result.plans[0].priority).toBe("P1");
    expect(result.plans[1].priority).toBe("P2");
    expect(result.plans[2].priority).toBe("P3");
  });

  it("should include duration and trigger for each plan", async () => {
    const result = await generatePlan("健身打卡");
    for (const plan of result.plans) {
      expect(plan.duration).toBeTruthy();
      expect(plan.trigger).toBeTruthy();
      expect(plan.title).toBeTruthy();
    }
  });

  it("should generate fitness-specific plan for fitness keywords", async () => {
    const result = await generatePlan("我要减脂健身");
    expect(result.summary).toContain("动起来");
  });

  it("should generate interview-specific plan for interview keywords", async () => {
    const result = await generatePlan("准备面试");
    expect(result.summary).toContain("面试");
  });

  it("should generate reduced plan with only 1 item", () => {
    const result = generateReducedPlan("做很多事情");
    expect(result.plans).toHaveLength(1);
    expect(result.plans[0].priority).toBe("P1");
  });
});
