"use client";

import { useState, useEffect, useCallback } from "react";
import { Moon, Stars } from "lucide-react";
import PomodoroTimer from "./components/PomodoroTimer";
import SessionHistory from "./components/SessionHistory";
import AIAnalysis from "./components/AIAnalysis";
import { getTodayStats, getAllDayStats, DayStats } from "../lib/storage";

function NightClock() {
  const [time, setTime] = useState("");
  const [isNightTime, setIsNightTime] = useState(false);

  useEffect(() => {
    const update = () => {
      const now = new Date();
      const h = now.getHours();
      setTime(now.toLocaleTimeString("ja-JP", { hour: "2-digit", minute: "2-digit" }));
      setIsNightTime(h >= 22 || h < 6);
    };
    update();
    const interval = setInterval(update, 10000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex items-center gap-2 text-sm">
      {isNightTime ? (
        <Moon size={14} className="text-violet-400" />
      ) : (
        <Stars size={14} className="text-slate-500" />
      )}
      <span className={isNightTime ? "text-violet-300" : "text-slate-500"}>{time}</span>
      {isNightTime && (
        <span className="text-xs text-violet-500/70 border border-violet-500/30 px-1.5 py-0.5 rounded-full">
          夜間モード
        </span>
      )}
    </div>
  );
}

export default function Home() {
  const [todayStats, setTodayStats] = useState<DayStats>({
    date: "",
    totalFocusMinutes: 0,
    completedPomodoros: 0,
    sessions: [],
  });
  const [allStats, setAllStats] = useState<DayStats[]>([]);

  const refreshStats = useCallback(() => {
    setTodayStats(getTodayStats());
    setAllStats(getAllDayStats());
  }, []);

  useEffect(() => {
    refreshStats();
  }, [refreshStats]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0a1a] via-[#0d0d20] to-[#0a0f1a]">
      {/* Ambient background glow */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-violet-900/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/3 right-1/4 w-64 h-64 bg-indigo-900/10 rounded-full blur-3xl" />
      </div>

      <div className="relative max-w-4xl mx-auto px-4 py-10">
        {/* Header */}
        <header className="flex items-center justify-between mb-10">
          <div>
            <h1 className="text-xl font-bold text-slate-100 flex items-center gap-2">
              <span className="text-violet-400">🌙</span>
              Night Focus Timer
            </h1>
            <p className="text-xs text-slate-600 mt-0.5">夜間AI開発者向けポモドーロ</p>
          </div>
          <NightClock />
        </header>

        {/* Main grid */}
        <div className="grid md:grid-cols-2 gap-5">
          {/* Left: Timer */}
          <div className="space-y-5">
            <PomodoroTimer onSessionComplete={refreshStats} />
          </div>

          {/* Right: History + Analysis */}
          <div className="space-y-5">
            <SessionHistory allStats={allStats} todayStats={todayStats} />
            <AIAnalysis allStats={allStats} />
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-12 text-center text-slate-700 text-xs">
          <p>Night Focus Timer — 22:00〜02:00の深夜開発者を支援するポモドーロタイマー</p>
          <p className="mt-1">データはブラウザのLocalStorageに保存されます</p>
        </footer>
      </div>
    </div>
  );
}
