import { useMemo, useState } from "react";
import DailyChecklist from "../components/DailyChecklist";
import {
  getGlobalStreak,
  getLogForDate,
  saveTodayReflection,
  upsertTodayCompletion
} from "../utils/progress";
import { getDayKey } from "../utils/date";

export default function HomePage({ skills, userData, onUpdateUserData }) {
  const [reflectionInput, setReflectionInput] = useState(() => {
    const today = getLogForDate(userData, getDayKey());
    return today?.reflection || "";
  });

  const activeCount = (userData.focus.activeSkillIds || []).length;
  const completedCount = useMemo(() => {
    const today = getLogForDate(userData, getDayKey());
    return today?.completions.length || 0;
  }, [userData]);

  const globalStreak = useMemo(() => getGlobalStreak(userData), [userData]);

  const onToggle = (skillId) => {
    onUpdateUserData((prev) => upsertTodayCompletion(prev, skillId));
  };

  const onSaveReflection = () => {
    onUpdateUserData((prev) => saveTodayReflection(prev, reflectionInput));
  };

  return (
    <div className="grid-2">
      <div>
        <DailyChecklist skills={skills} userData={userData} onToggle={onToggle} />
      </div>

      <div>
        <section className="card">
          <h2>Daily Summary</h2>
          <p>
            Completed: <strong>{completedCount}</strong> / {activeCount}
          </p>
          <p>
            Global streak: <strong>{globalStreak}</strong> day(s)
          </p>
          <p className="small">Consistency over intensity.</p>
        </section>

        <section className="card">
          <h2>Today Reflection</h2>
          <textarea
            value={reflectionInput}
            onChange={(event) => setReflectionInput(event.target.value)}
            placeholder="What worked today?"
          />
          <div className="row" style={{ marginTop: "0.5rem" }}>
            <button onClick={onSaveReflection}>Save Reflection</button>
          </div>
        </section>
      </div>
    </div>
  );
}
