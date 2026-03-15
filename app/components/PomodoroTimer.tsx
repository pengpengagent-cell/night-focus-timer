"use client";

import { useState, useEffect, useCallback } from "react";
import { Play, Pause, RotateCcw, Coffee, Target } from "lucide-react";
import { addSession } from "../../lib/storage";

interface PomodoroTimerProps {
  onSessionComplete: () => void;
}

const FOCUS_DURATION = 25 * 60;
const BREAK_DURATION = 5 * 60;

export default function PomodoroTimer({ onSessionComplete }: PomodoroTimerProps) {
  const [timeLeft, setTimeLeft] = useState(FOCUS_DURATION);
  const [isActive, setIsActive] = useState(false);
  const [mode, setMode] = useState<"focus" | "break">("focus");
  const [sessionStart, setSessionStart] = useState<Date | null>(null);
  const [pomodoroCount, setPomodoroCount] = useState(0);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, "0");
    const s = (seconds % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  const progress = mode === "focus"
    ? ((FOCUS_DURATION - timeLeft) / FOCUS_DURATION) * 100
    : ((BREAK_DURATION - timeLeft) / BREAK_DURATION) * 100;

  const handleComplete = useCallback(() => {
    if (!sessionStart) return;
    const end = new Date();
    const duration = mode === "focus" ? 25 : 5;
    const startHour = sessionStart.getHours();
    const startStr = sessionStart.toTimeString().slice(0, 5);
    const endStr = end.toTimeString().slice(0, 5);
    const dateStr = sessionStart.toISOString().split("T")[0];

    addSession({
      date: dateStr,
      startTime: startStr,
      endTime: endStr,
      type: mode,
      duration,
      completed: true,
      hour: startHour,
    });

    if (mode === "focus") {
      setPomodoroCount((c) => c + 1);
      setMode("break");
      setTimeLeft(BREAK_DURATION);
    } else {
      setMode("focus");
      setTimeLeft(FOCUS_DURATION);
    }
    setIsActive(false);
    setSessionStart(null);
    onSessionComplete();
  }, [sessionStart, mode, onSessionComplete]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((t) => t - 1);
      }, 1000);
    } else if (isActive && timeLeft === 0) {
      handleComplete();
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft, handleComplete]);

  // Update tab title with timer
  useEffect(() => {
    if (isActive) {
      document.title = `${formatTime(timeLeft)} — ${mode === "focus" ? "🎯 Focus" : "☕ Break"}`;
    } else {
      document.title = "Night Focus Timer";
    }
  }, [timeLeft, isActive, mode]);

  const handleStart = () => {
    if (!isActive && !sessionStart) {
      setSessionStart(new Date());
    }
    setIsActive(!isActive);
  };

  const handleReset = () => {
    if (isActive && sessionStart) {
      // Log partial session
      const end = new Date();
      addSession({
        date: sessionStart.toISOString().split("T")[0],
        startTime: sessionStart.toTimeString().slice(0, 5),
        endTime: end.toTimeString().slice(0, 5),
        type: mode,
        duration: mode === "focus"
          ? Math.round((FOCUS_DURATION - timeLeft) / 60)
          : Math.round((BREAK_DURATION - timeLeft) / 60),
        completed: false,
        hour: sessionStart.getHours(),
      });
      onSessionComplete();
    }
    setIsActive(false);
    setSessionStart(null);
    setTimeLeft(mode === "focus" ? FOCUS_DURATION : BREAK_DURATION);
  };

  const switchMode = (newMode: "focus" | "break") => {
    setIsActive(false);
    setSessionStart(null);
    setMode(newMode);
    setTimeLeft(newMode === "focus" ? FOCUS_DURATION : BREAK_DURATION);
  };

  const circumference = 2 * Math.PI * 90;
  const strokeDash = circumference - (progress / 100) * circumference;

  return (
    <div className="glass rounded-2xl p-8 text-center">
      {/* Mode pills */}
      <div className="flex gap-2 justify-center mb-8">
        <button
          onClick={() => switchMode("focus")}
          className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
            mode === "focus"
              ? "bg-violet-500/30 text-violet-300 border border-violet-500/50"
              : "bg-white/5 text-slate-400 hover:bg-white/10"
          }`}
        >
          <Target size={13} /> フォーカス 25分
        </button>
        <button
          onClick={() => switchMode("break")}
          className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
            mode === "break"
              ? "bg-emerald-500/30 text-emerald-300 border border-emerald-500/50"
              : "bg-white/5 text-slate-400 hover:bg-white/10"
          }`}
        >
          <Coffee size={13} /> 休憩 5分
        </button>
      </div>

      {/* Circular progress */}
      <div className="relative w-52 h-52 mx-auto mb-8">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 200 200">
          {/* Track */}
          <circle
            cx="100" cy="100" r="90"
            fill="none"
            stroke="rgba(255,255,255,0.06)"
            strokeWidth="8"
          />
          {/* Progress */}
          <circle
            cx="100" cy="100" r="90"
            fill="none"
            stroke={mode === "focus" ? "#8b5cf6" : "#10b981"}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDash}
            className="transition-all duration-1000"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div
            className={`text-5xl font-mono font-bold tracking-tight ${
              mode === "focus" ? "text-violet-200" : "text-emerald-200"
            } ${isActive ? "pulse-active" : ""}`}
          >
            {formatTime(timeLeft)}
          </div>
          <div className="text-xs text-slate-500 mt-1 uppercase tracking-widest">
            {mode === "focus" ? "集中中" : "休憩中"}
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex gap-3 justify-center">
        <button
          onClick={handleStart}
          className={`flex items-center gap-2 px-8 py-3 rounded-full font-semibold transition-all text-sm ${
            isActive
              ? "bg-red-500/20 text-red-300 border border-red-500/30 hover:bg-red-500/30"
              : mode === "focus"
              ? "bg-violet-500/30 text-violet-200 border border-violet-500/40 hover:bg-violet-500/40"
              : "bg-emerald-500/30 text-emerald-200 border border-emerald-500/40 hover:bg-emerald-500/40"
          }`}
        >
          {isActive ? <Pause size={16} /> : <Play size={16} />}
          {isActive ? "一時停止" : "スタート"}
        </button>
        <button
          onClick={handleReset}
          className="flex items-center gap-2 px-4 py-3 rounded-full text-slate-400 hover:text-slate-200 hover:bg-white/5 transition-all text-sm"
        >
          <RotateCcw size={15} />
        </button>
      </div>

      {/* Today count */}
      {pomodoroCount > 0 && (
        <div className="mt-6 flex items-center justify-center gap-2">
          <span className="text-slate-500 text-xs">本日のポモドーロ:</span>
          <div className="flex gap-1">
            {Array.from({ length: Math.min(pomodoroCount, 8) }).map((_, i) => (
              <div
                key={i}
                className="w-2 h-2 rounded-full bg-violet-500/70 fade-in"
              />
            ))}
            {pomodoroCount > 8 && (
              <span className="text-violet-400 text-xs">+{pomodoroCount - 8}</span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
