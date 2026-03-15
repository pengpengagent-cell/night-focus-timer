"use client";

import { useState } from "react";
import { BarChart3, Clock, Zap, Calendar, ChevronDown, ChevronUp } from "lucide-react";
import { DayStats } from "../../lib/storage";

interface SessionHistoryProps {
  allStats: DayStats[];
  todayStats: DayStats;
}

function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes}分`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}時間${m}分` : `${h}時間`;
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  const today = new Date().toISOString().split("T")[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];
  if (dateStr === today) return "今日";
  if (dateStr === yesterday) return "昨日";
  return `${date.getMonth() + 1}/${date.getDate()}`;
}

export default function SessionHistory({ allStats, todayStats }: SessionHistoryProps) {
  const [expanded, setExpanded] = useState(false);

  const displayStats = expanded ? allStats : allStats.slice(0, 5);
  const totalFocusAllTime = allStats.reduce((sum, d) => sum + d.totalFocusMinutes, 0);
  const totalPomodoros = allStats.reduce((sum, d) => sum + d.completedPomodoros, 0);

  const maxMinutes = Math.max(...allStats.map((d) => d.totalFocusMinutes), 1);

  return (
    <div className="glass rounded-2xl p-6">
      <div className="flex items-center gap-2 mb-5">
        <BarChart3 size={18} className="text-violet-400" />
        <h2 className="text-base font-semibold text-slate-200">セッション履歴</h2>
      </div>

      {/* Today summary */}
      <div className="grid grid-cols-2 gap-3 mb-5">
        <div className="bg-white/5 rounded-xl p-4">
          <div className="flex items-center gap-1.5 mb-1">
            <Clock size={13} className="text-violet-400" />
            <span className="text-xs text-slate-400">今日の合計</span>
          </div>
          <div className="text-xl font-bold text-violet-300">
            {formatDuration(todayStats.totalFocusMinutes)}
          </div>
        </div>
        <div className="bg-white/5 rounded-xl p-4">
          <div className="flex items-center gap-1.5 mb-1">
            <Zap size={13} className="text-amber-400" />
            <span className="text-xs text-slate-400">ポモドーロ</span>
          </div>
          <div className="text-xl font-bold text-amber-300">
            {todayStats.completedPomodoros}回
          </div>
        </div>
      </div>

      {/* All-time small stats */}
      {totalPomodoros > 0 && (
        <div className="flex gap-4 mb-5 px-1">
          <div className="text-xs text-slate-500">
            累計 <span className="text-slate-300">{formatDuration(totalFocusAllTime)}</span>
          </div>
          <div className="text-xs text-slate-500">
            計 <span className="text-slate-300">{totalPomodoros}ポモドーロ</span>
          </div>
          <div className="text-xs text-slate-500">
            <span className="text-slate-300">{allStats.length}日間</span> 継続
          </div>
        </div>
      )}

      {/* History list */}
      {allStats.length === 0 ? (
        <div className="text-center py-8 text-slate-600">
          <Calendar size={32} className="mx-auto mb-2 opacity-40" />
          <p className="text-sm">まだセッションがありません</p>
          <p className="text-xs mt-1">タイマーをスタートして集中しよう！</p>
        </div>
      ) : (
        <div className="space-y-2">
          {displayStats.map((day) => (
            <div key={day.date} className="flex items-center gap-3">
              <div className="w-10 text-xs text-slate-500 flex-shrink-0">
                {formatDate(day.date)}
              </div>
              <div className="flex-1 relative">
                <div className="h-6 bg-white/5 rounded-md overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-violet-600/70 to-violet-500/50 rounded-md transition-all"
                    style={{ width: `${(day.totalFocusMinutes / maxMinutes) * 100}%` }}
                  />
                </div>
              </div>
              <div className="text-xs text-slate-400 w-16 text-right flex-shrink-0">
                {formatDuration(day.totalFocusMinutes)}
              </div>
              <div className="text-xs text-slate-600 w-8 flex-shrink-0">
                x{day.completedPomodoros}
              </div>
            </div>
          ))}
        </div>
      )}

      {allStats.length > 5 && (
        <button
          onClick={() => setExpanded(!expanded)}
          className="mt-3 w-full flex items-center justify-center gap-1 text-xs text-slate-500 hover:text-slate-300 transition-colors py-2"
        >
          {expanded ? (
            <><ChevronUp size={13} /> 折りたたむ</>
          ) : (
            <><ChevronDown size={13} /> {allStats.length - 5}日分を表示</>
          )}
        </button>
      )}
    </div>
  );
}
