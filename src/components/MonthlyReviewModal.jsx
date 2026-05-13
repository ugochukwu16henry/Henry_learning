import { useMemo, useState } from "react";
import { getMonthKey } from "../utils/date";

export default function MonthlyReviewModal({
  skills,
  suggestedFocus,
  onSubmit,
  onSnooze
}) {
  const [whatWorked, setWhatWorked] = useState("");
  const [tooBig, setTooBig] = useState("");
  const [nextStep, setNextStep] = useState("");
  const [selected, setSelected] = useState(suggestedFocus.slice(0, 3));

  const skillNameMap = useMemo(() => {
    const map = new Map();
    for (const skill of skills) map.set(skill.id, skill.name);
    return map;
  }, [skills]);

  const toggleSkill = (skillId) => {
    setSelected((prev) => {
      if (prev.includes(skillId)) return prev.filter((id) => id !== skillId);
      if (prev.length >= 3) return prev;
      return [...prev, skillId];
    });
  };

  const month = getMonthKey();

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-label="Monthly review">
      <section className="modal-card">
        <h2>Monthly Review ({month})</h2>
        <p className="small">3 tiny prompts to keep your growth loop strong.</p>

        <label>
          What worked this month?
          <textarea value={whatWorked} onChange={(e) => setWhatWorked(e.target.value)} />
        </label>

        <label>
          What felt too big?
          <textarea value={tooBig} onChange={(e) => setTooBig(e.target.value)} />
        </label>

        <label>
          What is your next tiny step?
          <textarea value={nextStep} onChange={(e) => setNextStep(e.target.value)} />
        </label>

        <h3>Suggested Focus (pick up to 3)</h3>
        <div className="row">
          {skills.map((skill) => (
            <label key={skill.id} className="chip-select">
              <input
                type="checkbox"
                checked={selected.includes(skill.id)}
                onChange={() => toggleSkill(skill.id)}
              />
              <span>{skill.name}</span>
            </label>
          ))}
        </div>

        <p className="small">
          Suggested: {suggestedFocus.map((id) => skillNameMap.get(id) || id).join(", ") || "None"}
        </p>

        <div className="row" style={{ justifyContent: "flex-end", marginTop: "0.75rem" }}>
          <button className="secondary" onClick={onSnooze}>
            Snooze for this month
          </button>
          <button
            className="ok"
            onClick={() =>
              onSubmit({
                month,
                whatWorked,
                tooBig,
                nextStep,
                updatedFocusSkills: selected
              })
            }
          >
            Save Monthly Review
          </button>
        </div>
      </section>
    </div>
  );
}
