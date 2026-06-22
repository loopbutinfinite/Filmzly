import { STATUS_LABELS, type WatchStatus } from "@/lib/types";

const STYLES: Record<WatchStatus, string> = {
  Watching: "bg-marquee/15 text-marquee border-marquee/30",
  Completed: "bg-emerald-500/10 text-emerald-300 border-emerald-500/25",
  PlanToWatch: "bg-sky-500/10 text-sky-300 border-sky-500/25",
  Dropped: "bg-oxblood/20 text-oxblood-bright border-oxblood/40",
};

export function StatusBadge({ status }: { status: WatchStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${STYLES[status]}`}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}
