"use client";

import { useState, useEffect } from "react";

interface Metrics {
  dau: number;
  totalPlansGenerated: number;
  completionRate: number;
  nextDayRetention: number;
}

interface GoalData {
  id: string;
  input: string;
  createdAt: string;
  user: { name: string };
  plans: { id: string; completed: boolean; title: string }[];
}

export default function AdminPage() {
  const [metrics, setMetrics] = useState<Metrics | null>(null);
  const [goals, setGoals] = useState<GoalData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin")
      .then((r) => r.json())
      .then((data) => {
        setMetrics(data.metrics);
        setGoals(data.recentGoals || []);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <p className="text-[var(--muted)]">加载中...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">📊 管理后台</h1>

      {metrics && (
        <div className="grid grid-cols-2 gap-4">
          <MetricCard
            label="DAU (今日活跃)"
            value={metrics.dau}
            icon="👥"
          />
          <MetricCard
            label="计划生成数"
            value={metrics.totalPlansGenerated}
            icon="📋"
          />
          <MetricCard
            label="完成率"
            value={`${metrics.completionRate}%`}
            icon="✅"
          />
          <MetricCard
            label="次日留存"
            value={`${metrics.nextDayRetention}%`}
            icon="📈"
          />
        </div>
      )}

      <div className="space-y-3">
        <h2 className="font-semibold text-lg">最近的目标</h2>
        {goals.length === 0 ? (
          <p className="text-[var(--muted)] text-center py-4">暂无数据</p>
        ) : (
          goals.map((goal) => (
            <div
              key={goal.id}
              className="p-4 rounded-xl bg-[var(--card)] border border-[var(--border)]"
            >
              <div className="flex justify-between items-start mb-2">
                <span className="font-medium">{goal.input}</span>
                <span className="text-xs text-[var(--muted)]">
                  {new Date(goal.createdAt).toLocaleString("zh-CN")}
                </span>
              </div>
              <div className="flex gap-2 flex-wrap">
                {goal.plans.map((plan) => (
                  <span
                    key={plan.id}
                    className={`text-xs px-2 py-1 rounded-full ${
                      plan.completed
                        ? "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300"
                        : "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400"
                    }`}
                  >
                    {plan.completed ? "✅" : "⬜"} {plan.title.slice(0, 15)}...
                  </span>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function MetricCard({
  label,
  value,
  icon,
}: {
  label: string;
  value: string | number;
  icon: string;
}) {
  return (
    <div className="p-4 rounded-xl bg-[var(--card)] border border-[var(--border)] text-center">
      <div className="text-2xl mb-1">{icon}</div>
      <div className="text-2xl font-bold">{value}</div>
      <div className="text-sm text-[var(--muted)]">{label}</div>
    </div>
  );
}
