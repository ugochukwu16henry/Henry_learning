import { useState } from "react";
import defaultUserData from "../data/defaultUserData.json";
import { exportUserData, importUserData, resetUserData } from "../utils/storage";
import { suggestNextFocusSkillIds } from "../utils/progress";

export default function SettingsPage({ skills, userData, onUpdateUserData }) {
  const [message, setMessage] = useState("");

  const active = new Set(userData.focus.activeSkillIds || []);
  const suggested = suggestNextFocusSkillIds(userData, skills, 3);
  const skillNameMap = new Map(skills.map((skill) => [skill.id, skill.name]));

  const applySuggestedFocus = () => {
    onUpdateUserData((prev) => {
      const next = structuredClone(prev);
      next.focus.activeSkillIds = suggested;
      return next;
    });
    setMessage("Suggested focus applied.");
  };

  const toggleFocusSkill = (skillId) => {
    onUpdateUserData((prev) => {
      const next = structuredClone(prev);
      const set = new Set(next.focus.activeSkillIds || []);
      if (set.has(skillId)) {
        set.delete(skillId);
      } else {
        set.add(skillId);
      }
      next.focus.activeSkillIds = Array.from(set);
      return next;
    });
  };

  const enforceThreeFocus = () => {
    onUpdateUserData((prev) => {
      const next = structuredClone(prev);
      next.focus.activeSkillIds = (next.focus.activeSkillIds || []).slice(0, 3);
      return next;
    });
    setMessage("Focus list capped to first 3 skills.");
  };

  const onFileImport = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const parsed = await importUserData(file);
      onUpdateUserData(parsed);
      setMessage("Import successful.");
    } catch (error) {
      setMessage(error.message || "Import failed.");
    }
  };

  const onReset = () => {
    const reset = resetUserData(defaultUserData);
    onUpdateUserData(reset);
    setMessage("Data reset to defaults.");
  };

  return (
    <section className="card">
      <h2>Settings</h2>
      <p className="small">Manage focus skills and backup your data.</p>

      <h3>Focus Skills</h3>
      <p className="small">Recommended: keep 3 active skills for this month.</p>
      <div className="row">
        {skills.map((skill) => (
          <label key={skill.id} className="card" style={{ minWidth: 220, margin: 0 }}>
            <div className="row" style={{ justifyContent: "space-between" }}>
              <span>{skill.name}</span>
              <input
                type="checkbox"
                checked={active.has(skill.id)}
                onChange={() => toggleFocusSkill(skill.id)}
                aria-label={`Toggle focus ${skill.name}`}
              />
            </div>
          </label>
        ))}
      </div>

      <div className="row" style={{ marginTop: "1rem" }}>
        <button className="secondary" onClick={applySuggestedFocus}>
          Apply Suggested Focus
        </button>
        <button className="secondary" onClick={enforceThreeFocus}>
          Enforce 3 Focus Skills
        </button>
        <button onClick={() => exportUserData(userData)}>Export Data</button>
        <label className="secondary" style={{ padding: "0.55rem 0.85rem", borderRadius: 8 }}>
          Import Data
          <input type="file" accept="application/json" onChange={onFileImport} hidden />
        </label>
        <button onClick={onReset}>Reset to Defaults</button>
      </div>

      <p className="small" style={{ marginTop: "0.8rem" }}>
        Suggested next focus: {suggested.map((id) => skillNameMap.get(id) || id).join(", ") || "No suggestion yet"}
      </p>

      {message ? <p className="small" style={{ marginTop: "0.8rem" }}>{message}</p> : null}
    </section>
  );
}
