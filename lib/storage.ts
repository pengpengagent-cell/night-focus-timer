export interface Session {
  id: string;
  date: string; // ISO date string
  startTime: string; // HH:MM
  endTime: string; // HH:MM
  type: "focus" | "break";
  duration: number; // minutes
  completed: boolean;
  hour: number; // 0-23, for time-of-day analysis
}

export interface DayStats {
  date: string;
  totalFocusMinutes: number;
  completedPomodoros: number;
  sessions: Session[];
}

const STORAGE_KEY = "night-focus-timer-sessions";

export function getSessions(): Session[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function addSession(session: Omit<Session, "id">): Session {
  const sessions = getSessions();
  const newSession: Session = {
    ...session,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
  };
  sessions.push(newSession);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
  return newSession;
}

export function getTodayStats(): DayStats {
  const sessions = getSessions();
  const today = new Date().toISOString().split("T")[0];
  const todaySessions = sessions.filter((s) => s.date === today);

  return {
    date: today,
    totalFocusMinutes: todaySessions
      .filter((s) => s.type === "focus" && s.completed)
      .reduce((sum, s) => sum + s.duration, 0),
    completedPomodoros: todaySessions.filter(
      (s) => s.type === "focus" && s.completed
    ).length,
    sessions: todaySessions,
  };
}

export function getAllDayStats(): DayStats[] {
  const sessions = getSessions();
  const byDate = new Map<string, Session[]>();

  for (const s of sessions) {
    if (!byDate.has(s.date)) byDate.set(s.date, []);
    byDate.get(s.date)!.push(s);
  }

  return Array.from(byDate.entries())
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([date, daySessions]) => ({
      date,
      totalFocusMinutes: daySessions
        .filter((s) => s.type === "focus" && s.completed)
        .reduce((sum, s) => sum + s.duration, 0),
      completedPomodoros: daySessions.filter(
        (s) => s.type === "focus" && s.completed
      ).length,
      sessions: daySessions,
    }));
}

export function clearAllSessions(): void {
  localStorage.removeItem(STORAGE_KEY);
}
