"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useGame, type Quest } from "@/store/game";
import { cn } from "@/lib/utils";

export default function Dashboard() {
  const { level, xp, xpToNext, quests, toggle, remove, addQuest, addQuests, resetDaily } = useGame();
  const [loading, setLoading] = useState(false);
  const [custom, setCustom] = useState({ title: "", description: "", xp: 25 });

  // gentle entry animation
  useEffect(() => {}, []);

  async function generateQuests() {
    try {
      setLoading(true);
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ goals: [], focus: ["training", "study", "health"] }),
      });
      const data = await res.json();
      const qs: Omit<Quest, "id" | "createdAt" | "status">[] = (data.quests ?? []).map((q: any) => ({
        title: q.title,
        description: q.description,
        xp: Number(q.xp) || 25,
        category: ["daily","training","study","health"].includes(q.category) ? q.category : "daily",
      }));
      addQuests(qs);
    } finally {
      setLoading(false);
    }
  }

  function addCustomQuest() {
    if (!custom.title.trim()) return;
    addQuest({
      title: custom.title.trim(),
      description: custom.description.trim(),
      xp: Math.max(5, Math.min(500, Number(custom.xp) || 25)),
      category: "custom",
    });
    setCustom({ title: "", description: "", xp: 25 });
  }

  const pct = Math.round((xp / xpToNext) * 100);

  return (
    <div className="space-y-8">
      {/* Header / Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <StatCard label="Level" value={level.toString()} />
        <StatCard label="XP" value={`${xp} / ${xpToNext}`} />
        <div className="rounded-2xl border p-4 shadow-soft">
          <div className="mb-2 font-medium">Progress to next level</div>
          <div className="h-3 w-full rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${pct}%` }}
              transition={{ type: "spring", stiffness: 120, damping: 16 }}
              className="h-full bg-brand-500"
            />
          </div>
          <div className="mt-1 text-xs opacity-70">{pct}%</div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          onClick={generateQuests}
          disabled={loading}
          className="h-10 px-4 rounded-xl bg-brand-500 text-white hover:opacity-90 transition"
        >
          {loading ? "Generating…" : "Generate Daily Quests (AI)"}
        </button>
        <button
          onClick={() => resetDaily()}
          className="h-10 px-4 rounded-xl border hover:bg-black/5 dark:hover:bg-white/10 transition"
        >
          Clear Daily
        </button>
      </div>

      {/* Add custom quest */}
      <div className="rounded-2xl border p-4 shadow-soft">
        <div className="text-sm mb-2 font-medium">Add your own quest</div>
        <div className="grid md:grid-cols-[1fr,1fr,120px,120px] gap-2">
          <input
            className="rounded-xl border px-3 h-10 bg-transparent"
            placeholder="Title"
            value={custom.title}
            onChange={(e) => setCustom({ ...custom, title: e.target.value })}
          />
          <input
            className="rounded-xl border px-3 h-10 bg-transparent"
            placeholder="Description"
            value={custom.description}
            onChange={(e) => setCustom({ ...custom, description: e.target.value })}
          />
          <input
            type="number"
            min={5}
            max={500}
            className="rounded-xl border px-3 h-10 bg-transparent"
            placeholder="XP"
            value={custom.xp}
            onChange={(e) => setCustom({ ...custom, xp: Number(e.target.value) })}
          />
          <button onClick={addCustomQuest} className="h-10 rounded-xl bg-black/90 text-white dark:bg-white/90 dark:text-black">
            Add Quest
          </button>
        </div>
      </div>

      {/* Quest list */}
      <div className="grid gap-3">
        <AnimatePresence>
          {quests.map((q) => (
            <motion.div
              key={q.id}
              layout
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className={cn(
                "rounded-2xl border p-4 shadow-soft flex items-start gap-4",
                q.status === "done" && "opacity-60"
              )}
            >
              <button
                onClick={() => toggle(q.id)}
                className={cn(
                  "mt-1 size-5 rounded border",
                  q.status === "done" ? "bg-brand-500 border-brand-500" : "bg-transparent"
                )}
                aria-label="Toggle done"
              />
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <div className="font-medium">{q.title}</div>
                  <span className="text-xs rounded-full border px-2 py-0.5">{q.category}</span>
                </div>
                {q.description && <div className="text-sm opacity-80">{q.description}</div>}
              </div>
              <div className="text-sm font-medium">{q.xp} XP</div>
              <button onClick={() => remove(q.id)} className="text-xs opacity-70 hover:opacity-100">
                remove
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
        {quests.length === 0 && (
          <div className="opacity-70 text-sm">No quests yet. Click “Generate Daily Quests (AI)”.</div>
        )}
      </div>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border p-4 shadow-soft">
      <div className="text-sm opacity-70">{label}</div>
      <div className="text-2xl font-semibold">{value}</div>
    </div>
  );
}
