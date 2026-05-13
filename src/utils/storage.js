const STORAGE_KEY = "henry.kaizen.userData";
const BACKUP_KEY = "henry.kaizen.userData.backup";

function isObject(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isValidUserData(data) {
  if (!isObject(data)) return false;
  if (typeof data.schemaVersion !== "string") return false;
  if (!isObject(data.user)) return false;
  if (!isObject(data.focus)) return false;
  if (!Array.isArray(data.dailyLogs)) return false;
  if (!Array.isArray(data.monthlyReviews)) return false;
  if (!isObject(data.settings)) return false;
  return true;
}

export function loadUserData(defaultUserData) {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultUserData;
    const parsed = JSON.parse(raw);
    if (isValidUserData(parsed)) return parsed;

    const backupRaw = localStorage.getItem(BACKUP_KEY);
    if (!backupRaw) return defaultUserData;
    const backupParsed = JSON.parse(backupRaw);
    return isValidUserData(backupParsed) ? backupParsed : defaultUserData;
  } catch {
    return defaultUserData;
  }
}

export function saveUserData(userData) {
  if (!isValidUserData(userData)) return;
  const existing = localStorage.getItem(STORAGE_KEY);
  if (existing) {
    localStorage.setItem(BACKUP_KEY, existing);
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(userData));
}

export function resetUserData(defaultUserData) {
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(BACKUP_KEY);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultUserData));
  return defaultUserData;
}

export function exportUserData(userData) {
  const content = JSON.stringify(userData, null, 2);
  const blob = new Blob([content], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "henry-kaizen-user-data.json";
  a.click();
  URL.revokeObjectURL(url);
}

export async function importUserData(file) {
  const text = await file.text();
  const parsed = JSON.parse(text);
  if (!isValidUserData(parsed)) {
    throw new Error("Invalid user data format.");
  }
  saveUserData(parsed);
  return parsed;
}
