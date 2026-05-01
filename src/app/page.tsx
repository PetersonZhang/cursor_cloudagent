"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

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

interface PendingReminder {
  id: string;
  type: string;
  message: string;
  shouldFire: boolean;
}

async function fetchReminders(): Promise<{
  pending: PendingReminder[];
  justFired: string[];
}> {
  try {
    const res = await fetch("/api/cron");
    const data = await res.json();
    return { pending: data.pending || [], justFired: data.justFired || [] };
  } catch {
    return { pending: [], justFired: [] };
  }
}

export default function Home() {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<GoalResponse | null>(null);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [reminders, setReminders] = useState<PendingReminder[]>([]);
  const [firedReminders, setFiredReminders] = useState<string[]>([]);
  const [stuckMode, setStuckMode] = useState(false);
  const [reminderPollKey, setReminderPollKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fetchReminders().then((data) => {
      if (cancelled) return;
      setReminders(data.pending);
      if (data.justFired.length > 0) {
        setFiredReminders((prev) => [...prev, ...data.justFired]);
      }
    });
    const interval = setInterval(() => {
      fetchReminders().then((data) => {
        if (cancelled) return;
        setReminders(data.pending);
        if (data.justFired.length > 0) {
          setFiredReminders((prev) => [...prev, ...data.justFired]);
        }
      });
    }, 60_000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [reminderPollKey]);

  const dismissReminder = async (reminderId: string) => {
    try {
      await fetch("/api/cron", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reminderId }),
      });
      setReminders((prev) => prev.filter((r) => r.id !== reminderId));
    } catch {
      // silent
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    setLoading(true);
    setStuckMode(false);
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
      setReminderPollKey((k) => k + 1);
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

  const handleStuck = () => {
    if (!result) return;
    setStuckMode(true);
    const p1 = plans.find((p) => p.priority === "P1");
    if (p1) {
      setPlans([
        {
          ...p1,
          title: `【简化版】${p1.title.slice(0, 15)}（仅需5分钟）`,
          duration: "5min",
          trigger: "现在就做，不用准备",
        },
      ]);
    }
  };

  return (
    <div className="space-y-6">
      {/* Reminder Notification Banner */}
      {reminders.length > 0 && (
        <div className="space-y-2">
          {reminders.map((r) => (
            <div
              key={r.id}
              className={`p-3 rounded-xl flex items-center justify-between text-sm ${
                r.type === "noon"
                  ? "bg-amber-50 border border-amber-200 text-amber-800 dark:bg-amber-950 dark:border-amber-800 dark:text-amber-200"
                  : "bg-indigo-50 border border-indigo-200 text-indigo-800 dark:bg-indigo-950 dark:border-indigo-800 dark:text-indigo-200"
              }`}
            >
              <span>
                {r.type === "noon" ? "🔔" : "🌙"} {r.message}
              </span>
              <button
                onClick={() => dismissReminder(r.id)}
                className="ml-2 px-2 py-1 rounded text-xs bg-white/50 hover:bg-white/80 dark:bg-black/20 dark:hover:bg-black/40 transition-colors"
              >
                已读
              </button>
            </div>
          ))}
        </div>
      )}

      {firedReminders.length > 0 && reminders.length === 0 && (
        <div className="p-3 rounded-xl bg-green-50 border border-green-200 text-green-800 dark:bg-green-950 dark:border-green-800 dark:text-green-200 text-sm text-center">
          ✅ 所有提醒已处理
        </div>
      )}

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
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-[var(--card)] border border-[var(--border)]">
            <h2 className="font-bold text-lg mb-1">
              🎯 {stuckMode ? "超轻量模式：只做一件事" : result.summary}
            </h2>
            {stuckMode && (
              <p className="text-sm text-[var(--muted)]">
                没关系，先完成这一小步，其他的明天再说
              </p>
            )}
          </div>

          <div className="space-y-3">
            <h3 className="font-semibold">
              📋 {stuckMode ? "简化行动" : "今日行动清单"}
            </h3>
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

          {!stuckMode && (
            <button
              onClick={handleStuck}
              className="w-full py-3 px-6 rounded-xl border-2 border-dashed border-orange-300 text-orange-600 dark:border-orange-700 dark:text-orange-400 font-medium hover:bg-orange-50 dark:hover:bg-orange-950 transition-colors"
            >
              😰 卡住了？切换超轻量模式
            </button>
          )}

          <div className="p-4 rounded-xl bg-purple-50 border border-purple-200 dark:bg-purple-950 dark:border-purple-800">
            <h3 className="font-semibold mb-1">💭 今日复盘问题</h3>
            <p className="text-sm">{result.reviewQuestion}</p>
          </div>

          <div className="text-center pt-4">
            <Link
              href="/review"
              className="inline-block py-2 px-6 rounded-xl border border-[var(--border)] text-sm hover:bg-[var(--card)] transition-colors"
            >
              去复盘 →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
