import type { DailySummary, WorkingRecord } from "../types";
import { dateToLocaleString } from "./formatDateTime";

const collectDailySummaries = (records: WorkingRecord[]): DailySummary[] => {
  const dailySummaries: DailySummary[] = [];
  for (const record of records) {
    const date = dateToLocaleString(record.date);
    const found = dailySummaries.find((summary) => summary.date === date);
    if (found) {
      found.count += 1;
      found.duration += record.duration;
      continue;
    }
    dailySummaries.push({ date: date, count: 1, duration: record.duration });
  }
  return dailySummaries;
};

const collectRecentDailySummaries = (
  records: WorkingRecord[],
  dayCount: number,
): DailySummary[] => {
  return collectDailySummaries(records).reverse().slice(0, dayCount);
};

export { collectRecentDailySummaries };
