"use client";

import { useState } from "react";

interface Plan {
  id: string;
  priority: string;
  title: string;
  duration: string;
  trigger: string;
  completed: boolean;
}

interface GoalResponse {
  goal: { id: string; input: string };
  summary: string;
  plans: Plan[];
  quickStart: string;
  reviewQuestion: string;
  userId: string;
}

export default function Home() {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<GoalResponse | null>(null);
  const [plans, setPlans] = useState<Plan[]>([]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    setLoading(true);
    try {
      const userId = localStorage.getItem("daypilot_userId") || "";
      const res = await fetch("/api/goals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input, userId }),
      });
      const data: GoalResponse = await res.json();
      setResult(data);
      setPlans(data.plans);
      localStorage.setItem("daypilot_userId", data.userId);
      localStorage.setItem("daypilot_goalId", data.goal.id);
    } catch (err) {
      console.error("Failed to create goal:", err);
    } finally {
      setLoading(false);
    }
  };

  const togglePlan = async (planId: string, completed: boolean) => {
    try {
      await fetch("/api/plans", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId, completed: !completed }),
      });
      setPlans((prev) =>
        prev.map((p) =>
          p.id === planId ? { ...p, completed: !completed } : p
        )
      );
    } catch (err) {
      console.error("Failed to update plan:", err);
    }
  };

  return (
    <div className="space-y-6">
      <section className="text-center py-8">
        <h1 className="text-3xl font-bold mb-2">今天要做什么？</h1>
        <p className="text-[var(--muted)]">
          告诉我你今天最想推进的事，我给你3步可执行计划
        </p>
      </section>

      <form onSubmit={handleSubmit} className="space-y-3">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="例如：我要减脂+准备面试+处理账单"
          className="w-full p-4 rounded-xl border border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] resize-none h-24 focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="w-full py-3 px-6 rounded-xl bg-[var(--primary)] text-white font-medium hover:bg-[var(--primary-hover)] disabled:opacity-50 transition-colors"
        >
          {loading ? "生成中..." : "生成今日计划 ✨"}
        </button>
      </form>

      {result && (
        <div className="space-y-4 animate-in fade-in">
          <div className="p-4 rounded-xl bg-[var(--card)] border border-[var(--border)]">
            <h2 className="font-bold text-lg mb-1">🎯 {result.summary}</h2>
          </div>

          <div className="space-y-3">
            <h3 className="font-semibold">📋 今日行动清单</h3>
            {plans.map((plan) => (
              <div
                key={plan.id}
                className={`p-4 rounded-xl border transition-all cursor-pointer ${
                  plan.completed
                    ? "bg-green-50 border-green-200 dark:bg-green-950 dark:border-green-800"
                    : "bg-[var(--card)] border-[var(--border)] hover:border-[var(--primary)]"
                }`}
                onClick={() => togglePlan(plan.id, plan.completed)}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold shrink-0 mt-0.5 ${
                      plan.priority === "P1"
                        ? "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300"
                        : plan.priority === "P2"
                        ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300"
                        : "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300"
                    }`}
                  >
                    {plan.priority}
                  </span>
                  <div className="flex-1">
                    <p
                      className={`font-medium ${
                        plan.completed ? "line-through text-[var(--muted)]" : ""
                      }`}
                    >
                      {plan.title}
                    </p>
                    <p className="text-sm text-[var(--muted)] mt-1">
                      ⏱ {plan.duration} · 🔑 {plan.trigger}
                    </p>
                  </div>
                  <span className="text-xl">
                    {plan.completed ? "✅" : "⬜"}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 dark:bg-blue-950 dark:border-blue-800">
            <h3 className="font-semibold mb-1">⚡ 现在就开始（5分钟内）</h3>
            <p className="text-sm">{result.quickStart}</p>
          </div>

          <div className="p-4 rounded-xl bg-purple-50 border border-purple-200 dark:bg-purple-950 dark:border-purple-800">
            <h3 className="font-semibold mb-1">💭 今日复盘问题</h3>
            <p className="text-sm">{result.reviewQuestion}</p>
          </div>

          <div className="text-center pt-4">
            <a
              href="/review"
              className="inline-block py-2 px-6 rounded-xl border border-[var(--border)] text-sm hover:bg-[var(--card)] transition-colors"
            >
              去复盘 →
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
