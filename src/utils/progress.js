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

export function getReviewForMonth(userData, monthKey = getMonthKey()) {
  return userData.monthlyReviews.find((review) => review.month === monthKey) || null;
}

export function shouldPromptMonthlyReview(userData, monthKey = getMonthKey()) {
  const hasReview = Boolean(getReviewForMonth(userData, monthKey));
  if (hasReview) return false;

  const dismissedMonth = userData.settings?.dismissedReviewMonth || "";
  if (dismissedMonth === monthKey) return false;

  return true;
}

export function dismissMonthlyReview(userData, monthKey = getMonthKey()) {
  const next = structuredClone(userData);
  next.settings = next.settings || {};
  next.settings.dismissedReviewMonth = monthKey;
  return next;
}

export function submitMonthlyReview(userData, payload) {
  const next = structuredClone(userData);
  const month = payload.month || getMonthKey();
  const review = {
    month,
    whatWorked: payload.whatWorked || "",
    tooBig: payload.tooBig || "",
    nextStep: payload.nextStep || "",
    updatedFocusSkills: payload.updatedFocusSkills || []
  };

  const existingIndex = next.monthlyReviews.findIndex((item) => item.month === month);
  if (existingIndex >= 0) {
    next.monthlyReviews[existingIndex] = review;
  } else {
    next.monthlyReviews.push(review);
  }

  next.settings = next.settings || {};
  next.settings.dismissedReviewMonth = "";
  next.settings.lastReviewedMonth = month;

  if (Array.isArray(review.updatedFocusSkills) && review.updatedFocusSkills.length > 0) {
    next.focus.activeSkillIds = review.updatedFocusSkills.slice(0, 3);
  }

  return next;
}

export function suggestNextFocusSkillIds(userData, skills, maxCount = 3) {
  const currentFocus = userData.focus?.activeSkillIds || [];
  const monthKey = getMonthKey();
  const monthLogs = userData.dailyLogs.filter((log) => log.date.startsWith(monthKey));

  const scoreMap = new Map();
  for (const skill of skills) {
    scoreMap.set(skill.id, 0);
  }

  for (const log of monthLogs) {
    for (const skillId of log.completions || []) {
      scoreMap.set(skillId, (scoreMap.get(skillId) || 0) + 1);
    }
  }

  const sortedByScore = [...skills]
    .map((skill) => ({ id: skill.id, score: scoreMap.get(skill.id) || 0 }))
    .sort((a, b) => b.score - a.score);

  const suggestions = [];

  if (currentFocus.length > 0) {
    const bestCurrent = [...currentFocus].sort(
      (a, b) => (scoreMap.get(b) || 0) - (scoreMap.get(a) || 0)
    )[0];
    if (bestCurrent) suggestions.push(bestCurrent);
  }

  for (const item of sortedByScore) {
    if (suggestions.length >= maxCount) break;
    if (!suggestions.includes(item.id)) suggestions.push(item.id);
  }

  return suggestions.slice(0, maxCount);
}
