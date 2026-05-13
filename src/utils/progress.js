import { getDayKey, getMonthKey, shiftDayKey } from "./date";

export function getLogForDate(userData, dayKey = getDayKey()) {
  return userData.dailyLogs.find((log) => log.date === dayKey) || null;
}

export function upsertTodayCompletion(userData, skillId) {
  const dayKey = getDayKey();
  const next = structuredClone(userData);
  const index = next.dailyLogs.findIndex((log) => log.date === dayKey);

  if (index === -1) {
    next.dailyLogs.push({
      date: dayKey,
      completions: [skillId],
      reflection: "",
      mood: 7,
      notes: ""
    });
    return next;
  }

  const set = new Set(next.dailyLogs[index].completions);
  if (set.has(skillId)) {
    set.delete(skillId);
  } else {
    set.add(skillId);
  }
  next.dailyLogs[index].completions = Array.from(set);
  return next;
}

export function saveTodayReflection(userData, reflection) {
  const dayKey = getDayKey();
  const next = structuredClone(userData);
  const index = next.dailyLogs.findIndex((log) => log.date === dayKey);
  if (index === -1) {
    next.dailyLogs.push({
      date: dayKey,
      completions: [],
      reflection,
      mood: 7,
      notes: ""
    });
  } else {
    next.dailyLogs[index].reflection = reflection;
  }
  return next;
}

export function getSkillStreak(userData, skillId) {
  let streak = 0;
  let key = getDayKey();
  for (let i = 0; i < 365; i += 1) {
    const log = userData.dailyLogs.find((item) => item.date === key);
    if (!log || !log.completions.includes(skillId)) break;
    streak += 1;
    key = shiftDayKey(key, -1);
  }
  return streak;
}

export function getGlobalStreak(userData) {
  const active = userData.focus.activeSkillIds || [];
  if (active.length === 0) return 0;

  let streak = 0;
  let key = getDayKey();
  for (let i = 0; i < 365; i += 1) {
    const log = userData.dailyLogs.find((item) => item.date === key);
    if (!log) break;
    const allDone = active.every((skillId) => log.completions.includes(skillId));
    if (!allDone) break;
    streak += 1;
    key = shiftDayKey(key, -1);
  }
  return streak;
}

export function getMonthlyCompletionRate(userData) {
  const active = userData.focus.activeSkillIds || [];
  const monthKey = getMonthKey();
  const logs = userData.dailyLogs.filter((log) => log.date.startsWith(monthKey));
  const possible = logs.length * Math.max(active.length, 1);
  const actual = logs.reduce((sum, log) => {
    if (active.length === 0) return sum;
    const done = active.filter((id) => log.completions.includes(id)).length;
    return sum + done;
  }, 0);
  if (possible === 0) return 0;
  return Math.round((actual / possible) * 100);
}

export function getTrendData(userData, days = 7) {
  const active = userData.focus.activeSkillIds || [];
  const series = [];
  let key = getDayKey();

  for (let i = 0; i < days; i += 1) {
    const log = userData.dailyLogs.find((item) => item.date === key);
    const completed = log ? log.completions.length : 0;
    series.push({
      day: key.slice(5),
      completed,
      target: active.length
    });
    key = shiftDayKey(key, -1);
  }

  return series.reverse();
}
