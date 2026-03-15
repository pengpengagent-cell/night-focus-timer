"use client";

import { useState } from "react";
import { Brain, Sparkles, TrendingUp, AlertCircle, ChevronRight, Loader2 } from "lucide-react";
import { Session, DayStats } from "../../lib/storage";

interface AIAnalysisProps {
  allStats: DayStats[];
}

interface AnalysisResult {
  summary: string;
  peakHour: string;
  pattern: string;
  tip: string;
  score: number;
  emoji: string;
}

function analyzePatterns(allStats: DayStats[]): AnalysisResult {
  const allSessions: Session[] = allStats.flatMap((d) => d.sessions);
  const focusSessions = allSessions.filter((s) => s.type === "focus" && s.completed);

  if (focusSessions.length === 0) {
    return {
      summary: "まだデータが不足しています。数回のセッションを完了してから再分析してください。",
      peakHour: "--",
      pattern: "データなし",
      tip: "まずポモドーロを完了させましょう！",
      score: 0,
      emoji: "🌙",
    };
  }

  // Hour distribution analysis
  const hourCounts: Record<number, number> = {};
  const hourMinutes: Record<number, number> = {};
  for (const s of focusSessions) {
    hourCounts[s.hour] = (hourCounts[s.hour] || 0) + 1;
    hourMinutes[s.hour] = (hourMinutes[s.hour] || 0) + s.duration;
  }

  const peakHourNum = Object.entries(hourCounts).sort(([, a], [, b]) => b - a)[0];
  const peakHour = peakHourNum ? parseInt(peakHourNum[0]) : 23;
  const peakHourLabel = `${peakHour}:00〜${peakHour + 1}:00`;

  // Night vs early morning split
  const nightSessions = focusSessions.filter((s) => s.hour >= 22 || s.hour < 2).length;
  const earlyMorningSessions = focusSessions.filter((s) => s.hour >= 2 && s.hour < 6).length;
  const eveningSessions = focusSessions.filter((s) => s.hour >= 18 && s.hour < 22).length;

  // Consecutive days
  const dates = [...new Set(allStats.map((d) => d.date))].sort();
  let maxStreak = 1;
  let currentStreak = 1;
  for (let i = 1; i < dates.length; i++) {
    const prev = new Date(dates[i - 1]);
    const curr = new Date(dates[i]);
    const diff = (curr.getTime() - prev.getTime()) / 86400000;
    if (diff === 1) {
      currentStreak++;
      maxStreak = Math.max(maxStreak, currentStreak);
    } else {
      currentStreak = 1;
    }
  }

  // Average session time
  const totalMinutes = focusSessions.reduce((sum, s) => sum + s.duration, 0);
  const avgMinutes = Math.round(totalMinutes / allStats.length);

  // Score calculation (0-100)
  const consistencyScore = Math.min(dates.length * 8, 40);
  const volumeScore = Math.min(focusSessions.length * 3, 35);
  const streakScore = Math.min(maxStreak * 5, 25);
  const score = consistencyScore + volumeScore + streakScore;

  // Generate analysis text
  let pattern = "";
  if (nightSessions > earlyMorningSessions && nightSessions > eveningSessions) {
    pattern = "深夜型（22:00-02:00集中）";
  } else if (earlyMorningSessions > nightSessions) {
    pattern = "早朝型（02:00-06:00集中）";
  } else {
    pattern = "夕方〜夜型（18:00-22:00集中）";
  }

  const summaryParts = [
    `過去${allStats.length}日間のデータを分析しました。`,
    `最も集中できる時間帯は **${peakHourLabel}** で、この時間に ${peakHourNum ? hourCounts[peakHour] : 0} セッションを記録しています。`,
    `1日平均 **${avgMinutes}分** の集中時間を維持しています。`,
  ];

  if (maxStreak > 1) {
    summaryParts.push(`最大 **${maxStreak}日連続** でセッションを継続した記録があります。`);
  }

  // Time-based recommendations
  const now = new Date();
  const currentHour = now.getHours();
  let tip = "";
  if (currentHour >= 22 || currentHour < 2) {
    const nightMinutes = hourMinutes[peakHour] || 0;
    if (peakHour >= 22 || peakHour < 2) {
      tip = `今まさにあなたのピーク時間帯！過去のデータでは、この時間帯に平均${Math.round(nightMinutes / Math.max(hourCounts[peakHour] || 1, 1))}分集中できています。`;
    } else {
      tip = `深夜の作業は90分を超えると集中力が急降下します。${avgMinutes > 90 ? "適切な休憩を忘れずに！" : "あなたは適切な休憩が取れています。"}`;
    }
  } else if (currentHour >= 0 && currentHour < 6) {
    tip = "深夜から早朝にかけての作業お疲れ様です。次のポモドーロが終わったら少し横になることをおすすめします。";
  } else {
    tip = `${peakHourLabel}に向けて体力を温存しつつ、軽いウォームアップセッションで今日をスタートしましょう。`;
  }

  const emoji = score >= 80 ? "🔥" : score >= 50 ? "⭐" : score >= 20 ? "🌙" : "🌱";

  return {
    summary: summaryParts.join(" "),
    peakHour: peakHourLabel,
    pattern,
    tip,
    score,
    emoji,
  };
}

function renderMarkdown(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g);
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="text-violet-300 font-semibold">
        {part}
      </strong>
    ) : (
      <span key={i}>{part}</span>
    )
  );
}

export default function AIAnalysis({ allStats }: AIAnalysisProps) {
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);

  const runAnalysis = async () => {
    setLoading(true);
    // Simulate AI "thinking" delay for UX
    await new Promise((r) => setTimeout(r, 1800));
    const analysis = analyzePatterns(allStats);
    setResult(analysis);
    setLoading(false);
  };

  const hasData = allStats.some((d) => d.completedPomodoros > 0);

  return (
    <div className="glass rounded-2xl p-6">
      <div className="flex items-center gap-2 mb-4">
        <Brain size={18} className="text-violet-400" />
        <h2 className="text-base font-semibold text-slate-200">AI 集中分析</h2>
        <span className="ml-auto text-xs text-violet-400/70 bg-violet-500/10 px-2 py-0.5 rounded-full border border-violet-500/20">
          Beta
        </span>
      </div>

      {!result && !loading && (
        <div className="text-center py-6">
          <div className="text-4xl mb-3">🧠</div>
          <p className="text-slate-400 text-sm mb-1">
            過去のセッションデータからAIが集中パターンを分析します
          </p>
          <p className="text-slate-600 text-xs mb-5">
            時間帯、連続日数、ピーク時間帯を考慮した個別分析
          </p>
          {!hasData && (
            <div className="flex items-center gap-2 justify-center text-xs text-amber-500/70 mb-4 bg-amber-500/10 border border-amber-500/20 rounded-lg px-3 py-2">
              <AlertCircle size={13} />
              <span>分析にはポモドーロ完了データが必要です</span>
            </div>
          )}
          <button
            onClick={runAnalysis}
            disabled={!hasData}
            className={`flex items-center gap-2 mx-auto px-6 py-2.5 rounded-full font-medium text-sm transition-all ${
              hasData
                ? "bg-gradient-to-r from-violet-600/40 to-purple-600/40 text-violet-200 border border-violet-500/40 hover:from-violet-600/50 hover:to-purple-600/50 hover:border-violet-400/50"
                : "bg-white/5 text-slate-600 border border-white/10 cursor-not-allowed"
            }`}
          >
            <Sparkles size={14} />
            集中度を分析する
            <ChevronRight size={14} />
          </button>
        </div>
      )}

      {loading && (
        <div className="text-center py-8 fade-in">
          <Loader2 size={28} className="mx-auto mb-3 text-violet-400 animate-spin" />
          <p className="text-slate-400 text-sm">パターンを解析中...</p>
          <div className="mt-3 space-y-1.5 text-left max-w-xs mx-auto">
            {["時間帯分布を分析", "集中セッションを集計", "パターンを特定中"].map((step, i) => (
              <div key={i} className="flex items-center gap-2 text-xs text-slate-600">
                <div className="w-1.5 h-1.5 rounded-full bg-violet-500/50" />
                {step}
              </div>
            ))}
          </div>
        </div>
      )}

      {result && !loading && (
        <div className="fade-in space-y-4">
          {/* Score */}
          <div className="flex items-center gap-3 bg-white/5 rounded-xl p-4">
            <div className="text-3xl">{result.emoji}</div>
            <div className="flex-1">
              <div className="text-xs text-slate-400 mb-1">集中スコア</div>
              <div className="flex items-center gap-2">
                <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-violet-600 to-purple-400 rounded-full transition-all"
                    style={{ width: `${result.score}%` }}
                  />
                </div>
                <span className="text-sm font-bold text-violet-300">{result.score}</span>
              </div>
            </div>
          </div>

          {/* Key stats */}
          <div className="grid grid-cols-2 gap-2">
            <div className="bg-white/5 rounded-lg p-3">
              <div className="text-xs text-slate-500 mb-1 flex items-center gap-1">
                <TrendingUp size={11} /> ピーク時間帯
              </div>
              <div className="text-sm font-semibold text-slate-200">{result.peakHour}</div>
            </div>
            <div className="bg-white/5 rounded-lg p-3">
              <div className="text-xs text-slate-500 mb-1">集中パターン</div>
              <div className="text-sm font-semibold text-slate-200">{result.pattern}</div>
            </div>
          </div>

          {/* Summary */}
          <div className="bg-violet-500/10 border border-violet-500/20 rounded-xl p-4">
            <div className="text-xs text-violet-400 mb-2 font-medium">分析サマリー</div>
            <p className="text-sm text-slate-300 leading-relaxed">
              {renderMarkdown(result.summary)}
            </p>
          </div>

          {/* Tip */}
          <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4">
            <div className="text-xs text-amber-400 mb-2 font-medium flex items-center gap-1">
              <Sparkles size={11} /> 今夜のアドバイス
            </div>
            <p className="text-sm text-slate-300 leading-relaxed">{result.tip}</p>
          </div>

          <button
            onClick={() => setResult(null)}
            className="w-full text-xs text-slate-600 hover:text-slate-400 transition-colors py-2"
          >
            再分析する
          </button>
        </div>
      )}
    </div>
  );
}
