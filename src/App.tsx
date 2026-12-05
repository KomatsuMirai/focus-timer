import type { WorkingRecord } from "./types";
import { useState } from "react";

import { History } from "lucide-react";
import { CircularProgressCombined } from "@/components/ui/circular-progress";
import { timeToString, dateToLocaleString } from "./lib/formatDateTime";
import { useTimer } from "./hooks/useTimer";
import { getStatusStyle } from "./lib/statusStyle";
import { TodayRecordFrame } from "./components/TodayRecordFrame";
import { collectDailySummaries } from "./lib/dailySummaries";
import { SummaryCard } from "./components/SummaryCard";

//サンプルの記録
const sampleRecords: WorkingRecord[] = [
  { date: new Date(2026, 0, 1, 10, 0), duration: 1250 },
  { date: new Date(2026, 1, 1, 10, 0), duration: 12500 },
  { date: new Date(2026, 3, 1, 10, 0), duration: 120 },
  { date: new Date(2026, 7, 1, 10, 0), duration: 75 },
  { date: new Date(2026, 8, 1, 10, 0), duration: 1000 },
  { date: new Date(2026, 9, 1, 10, 0), duration: 600 },
  { date: new Date(2026, 10, 1, 10, 0), duration: 800 },
  { date: new Date(2026, 11, 1, 9, 0), duration: 60 },
  { date: new Date(2026, 11, 1, 10, 0), duration: 60 },
  { date: new Date(2026, 11, 1, 14, 0), duration: 60 },
];

function App() {
  const { startTime, passedTime, isAchieved, status, startTimer, resetTimer } =
    useTimer();
  // const [records, setRecords] = useState<WorkingRecord[]>([]);
  const [records, setRecords] = useState<WorkingRecord[]>(sampleRecords);

  const [isHistoryOpen, setIsHistoryOpen] = useState<boolean>(false);

  const stopTimer = () => {
    if (startTime !== null) {
      if (isAchieved) {
        const duration = (new Date().getTime() - startTime.getTime()) / 1000;
        setRecords([...records, { date: startTime, duration: duration }]);
      }
      resetTimer();
    }
  };

  const today = dateToLocaleString(new Date());
  const todayRecords = records.filter(
    (record) => dateToLocaleString(record.date) === today,
  );
  const todayAchievedCount = todayRecords.length;
  const todaySeconds = todayRecords.reduce(
    (total, record) => total + record.duration,
    0,
  );
  const todayMinutes = Math.trunc(todaySeconds / 60);
  const statusStyle = getStatusStyle(status, isAchieved);

  const dailySummaries = collectDailySummaries(records).reverse().slice(0, 7);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-mist-200 text-mist-800">
      <h1 className="text-4xl font-semibold">まずは1分タイマー</h1>
      <div className="flex w-full max-w-sm flex-col items-center gap-2 rounded-2xl bg-mist-100 py-5 font-semibold shadow-2xl">
        <p
          className={`flex w-1/3 justify-center rounded-full py-1 transition-colors duration-500 ${statusStyle.color}`}
        >
          {statusStyle.text}
        </p>
        <CircularProgressCombined
          value={isAchieved ? 100 : ((60 - passedTime) / 60) * 100}
          size={220}
          thickness={18}
          textClass={`font-bold ${passedTime >= 6000 ? "text-[50px]" : "text-6xl"}`}
          rangeClass={isAchieved ? "text-amber-500/80" : "text-blue-300"}
        >
          {timeToString(passedTime)}
        </CircularProgressCombined>
        <p className={`${isAchieved ? "" : "invisible"} text-sm`}>
          お疲れ様でした。疲れたら休憩しましょう☕
        </p>
        {status === "休憩中" && (
          <button
            className="rounded-lg border-3 border-transparent bg-blue-500 px-4 py-2 text-white active:scale-95"
            onClick={() => {
              startTimer();
            }}
          >
            1分だけ始める
          </button>
        )}
        {status === "作業中" && (
          <button
            key={String(isAchieved)}
            className={`animate-in fade-in rounded-lg border-3 px-4 py-2 transition-none duration-400 active:scale-95 ${isAchieved ? "border-amber-600 bg-amber-50 text-amber-600" : "border-blue-400 bg-white text-blue-500"}`}
            onClick={() => stopTimer()}
          >
            {isAchieved ? "終了する" : "中断する"}
          </button>
        )}
      </div>

      {/* 記録部分 */}
      <div className="flex w-full max-w-sm flex-col items-center rounded-2xl bg-mist-100 px-4 py-1.5 shadow-2xl">
        <p className="text-xl font-semibold">今日の達成記録</p>
        <div className="flex gap-3 font-bold">
          <TodayRecordFrame value={todayAchievedCount} unit="回" />
          <TodayRecordFrame value={todayMinutes} unit="分" />
        </div>
        <button
          className="flex min-h-11 items-center gap-0.5 self-end text-sm"
          onClick={() => setIsHistoryOpen(true)}
        >
          <History className="size-4" />
          履歴を表示
        </button>
      </div>
      {isHistoryOpen && (
        <div
          onClick={() => setIsHistoryOpen(false)}
          className="fixed inset-0 flex items-center justify-center bg-black/50 px-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex h-4/5 w-full max-w-sm flex-col rounded-xl bg-white p-2"
          >
            <div className="flex justify-between">
              <h2 className="text-2xl font-bold">履歴</h2>
              <button
                onClick={() => setIsHistoryOpen(false)}
                className="text-3xl"
                aria-label="閉じる"
              >
                ×
              </button>
            </div>
            <div className="grid grid-cols-[2fr_1fr_1.5fr] px-2 font-semibold">
              <span>日付</span>
              <span>達成回数</span>
              <span>時間</span>
            </div>

            {dailySummaries.length === 0 && <p>履歴がありません</p>}
            <ul className="flex flex-col gap-2 overflow-y-auto">
              {dailySummaries.map((dailySummary) => (
                <SummaryCard
                  key={dailySummary.date}
                  date={dailySummary.date}
                  count={dailySummary.count}
                  duration={dailySummary.duration}
                />
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
