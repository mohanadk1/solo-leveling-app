"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";

export type Quest = {
  id: string;
  title: string;
  description?: string;
  xp: number;
  category: "daily" | "training" | "study" | "health" | "custom";
  status: "todo" | "doing" | "done";
  createdAt: number;
};

type State = {
  level: number;
  xp: number;
  quests: Quest[];
  xpToNext: number;
};

type Actions = {
  addQuest: (q: Omit<Quest, "id" | "createdAt" | "status">) => void;
  addQuests: (qs: Omit<Quest, "id" | "createdAt" | "status">[]) => void;
  toggle: (id: string) => void;
  remove: (id: string) => void;
  resetDaily: () => void;
};

const xpRequired = (level: number) => Math.floor(100 * Math.pow(level, 1.5));

export const useGame = create<State & Actions>()(
  persist(
    (set, get) => ({
      level: 1,
      xp: 0,
      quests: [],
      get xpToNext() {
        return xpRequired(get().level);
      },
      addQuest(q) {
        const quest: Quest = {
          ...q,
          id: crypto.randomUUID(),
          createdAt: Date.now(),
          status: "todo",
        };
        set({ quests: [quest, ...get().quests] });
      },
      addQuests(qs) {
        const now = Date.now();
        const mapped: Quest[] = qs.map((q) => ({
          ...q,
          id: crypto.randomUUID(),
          createdAt: now,
          status: "todo",
        }));
        set({ quests: [...mapped, ...get().quests] });
      },
      toggle(id) {
        const { quests, level, xp } = get();
        const next = quests.map((q) =>
          q.id !== id
            ? q
            : { ...q, status: q.status === "done" ? "todo" : "done" }
        );
        const completed = quests.find((q) => q.id === id && q.status !== "done");
        let nxp = xp;
        let nlevel = level;
        if (completed) {
          nxp += completed.xp;
          while (nxp >= xpRequired(nlevel)) {
            nxp -= xpRequired(nlevel);
            nlevel += 1;
          }
        }
        set({ quests: next, xp: nxp, level: nlevel });
      },
      remove(id) {
        set({ quests: get().quests.filter((q) => q.id !== id) });
      },
      resetDaily() {
        set({
          quests: get().quests.filter((q) => q.category !== "daily"),
        });
      },
    }),
    { name: "solo-leveling" }
  )
);
