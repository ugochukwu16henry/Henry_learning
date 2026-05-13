import { getDayKey } from "../utils/date";
import { getLogForDate } from "../utils/progress";

export default function DailyChecklist({ skills, userData, onToggle }) {
  const activeIds = userData.focus.activeSkillIds || [];
  const activeSkills = skills.filter((skill) => activeIds.includes(skill.id));
  const log = getLogForDate(userData, getDayKey());
  const completed = new Set(log?.completions || []);

  return (
    <section className="card">
      <h2>Today Micro Actions</h2>
      <p className="small">Keep it tiny. If it feels hard, shrink it.</p>
      {activeSkills.map((skill) => {
        const checked = completed.has(skill.id);
        return (
          <label key={skill.id} className="card" style={{ margin: "0.6rem 0" }}>
            <div className="row" style={{ justifyContent: "space-between" }}>
              <strong>{skill.name}</strong>
              <input
                type="checkbox"
                checked={checked}
                onChange={() => onToggle(skill.id)}
                aria-label={`Toggle ${skill.name}`}
              />
            </div>
            <p>{skill.dailyAction}</p>
            <p className="small">Kaizen prompt: {skill.kaizenQuestion}</p>
            <p className="small">Reward: {skill.smallReward}</p>
          </label>
        );
      })}
    </section>
  );
}
