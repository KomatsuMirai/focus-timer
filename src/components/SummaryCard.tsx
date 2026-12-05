import { secondsToString } from "../lib/formatDateTime";
import type { DailySummary } from "../types";

export function SummaryCard({ date, count, duration }: DailySummary) {
  return (
    <li className="grid grid-cols-[2fr_1fr_1.5fr] items-center rounded-lg bg-mist-200 px-2 py-1">
      <span className="text-lg font-bold text-mist-800">{date}</span>
      <span className="text-2xl font-semibold text-mist-600">{count}回</span>
      <span className="text-xl font-semibold text-mist-600">
        {secondsToString(duration)}
      </span>
    </li>
  );
}
