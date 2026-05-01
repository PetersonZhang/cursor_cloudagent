"use client";

import { useState, useEffect } from "react";

interface ReviewData {
  id: string;
  completed: number;
  total: number;
  reflection: string | null;
  createdAt: string;
  goal: { id: string; input: string };
}

export default function ReviewPage() {
  const [reflection, setReflection] = useState("");
  const [reviews, setReviews] = useState<ReviewData[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const userId = localStorage.getItem("daypilot_userId");
    if (userId) {
      fetch(`/api/reviews?userId=${userId}`)
        .then((r) => r.json())
        .then((data) => setReviews(data))
        .catch(console.error);
    }
  }, [submitted]);

  const handleSubmitReview = async () => {
    const goalId = localStorage.getItem("daypilot_goalId");
    const userId = localStorage.getItem("daypilot_userId");

    if (!goalId || !userId) {
      alert("请先在首页创建今日计划");
      return;
    }

    setSubmitting(true);
    try {
      await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ goalId, userId, reflection }),
      });
      setSubmitted(true);
      setReflection("");
    } catch (err) {
      console.error("Failed to submit review:", err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">🌙 晚间复盘</h1>

      <div className="p-4 rounded-xl bg-[var(--card)] border border-[var(--border)] space-y-4">
        <p className="text-[var(--muted)]">
          回顾今天的执行情况，记录你的感受和收获
        </p>
        <textarea
          value={reflection}
          onChange={(e) => setReflection(e.target.value)}
          placeholder="今天完成了什么？有什么阻碍？明天想改进什么？"
          className="w-full p-4 rounded-xl border border-[var(--border)] bg-white dark:bg-gray-900 resize-none h-32 focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
        />
        <button
          onClick={handleSubmitReview}
          disabled={submitting}
          className="w-full py-3 px-6 rounded-xl bg-[var(--primary)] text-white font-medium hover:bg-[var(--primary-hover)] disabled:opacity-50 transition-colors"
        >
          {submitting ? "提交中..." : "提交复盘 📝"}
        </button>
        {submitted && (
          <p className="text-[var(--success)] text-center text-sm">
            ✅ 复盘已提交！坚持下去！
          </p>
        )}
      </div>

      {reviews.length > 0 && (
        <div className="space-y-3">
          <h2 className="font-semibold text-lg">📊 历史复盘</h2>
          {reviews.map((review) => (
            <div
              key={review.id}
              className="p-4 rounded-xl bg-[var(--card)] border border-[var(--border)]"
            >
              <div className="flex justify-between items-start mb-2">
                <span className="text-sm text-[var(--muted)]">
                  {new Date(review.createdAt).toLocaleDateString("zh-CN")}
                </span>
                <span className="text-sm font-medium">
                  完成 {review.completed}/{review.total}
                </span>
              </div>
              <p className="text-sm text-[var(--muted)] mb-1">
                目标：{review.goal.input}
              </p>
              {review.reflection && (
                <p className="text-sm mt-2">{review.reflection}</p>
              )}
              <div className="mt-2 w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div
                  className="bg-[var(--success)] h-2 rounded-full transition-all"
                  style={{
                    width: `${
                      review.total > 0
                        ? (review.completed / review.total) * 100
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
