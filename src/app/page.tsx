import { Suspense } from "react";
import Dashboard from "@/components/dashboard";

export default function Page() {
  return (
    <Suspense fallback={<div className="opacity-60">Loading…</div>}>
      <Dashboard />
    </Suspense>
  );
}
