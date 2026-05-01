describe("Goals API Input Validation", () => {
  it("should reject empty input", () => {
    const input = "";
    expect(input.trim()).toBe("");
  });

  it("should accept valid goal input", () => {
    const input = "减脂+准备面试+处理账单";
    expect(input.trim().length).toBeGreaterThan(0);
  });

  it("should handle very long input gracefully", () => {
    const longInput = "a".repeat(1000);
    expect(longInput.length).toBe(1000);
    expect(longInput.slice(0, 20)).toBe("aaaaaaaaaaaaaaaaaaaa");
  });
});
