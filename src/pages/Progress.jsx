import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import {
  getGlobalStreak,
  getMonthlyCompletionRate,
  getSkillStreak,
  getTrendData
} from "../utils/progress";

export default function ProgressPage({ skills, userData, skillMap }) {
  const rate = getMonthlyCompletionRate(userData);
  const globalStreak = getGlobalStreak(userData);
  const trend = getTrendData(userData, 7);

  return (
    <div className="grid-2">
      <section className="card">
        <h2>Consistency Dashboard</h2>
        <p>
          Monthly completion: <strong>{rate}%</strong>
        </p>
        <p>
          Global streak: <strong>{globalStreak}</strong> day(s)
        </p>
        <p className="small">Small and steady beats big and inconsistent.</p>
      </section>

      <section className="card">
        <h2>7 Day Trend</h2>
        <div style={{ width: "100%", height: 220 }}>
          <ResponsiveContainer>
            <LineChart data={trend}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="day" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Line type="monotone" dataKey="completed" stroke="#1f7a8c" />
              <Line type="monotone" dataKey="target" stroke="#7a8c8f" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="card" style={{ gridColumn: "1 / -1" }}>
        <h2>Per Skill Streak</h2>
        <div className="row">
          {skills.map((skill) => (
            <div key={skill.id} className="card" style={{ minWidth: 210, margin: 0 }}>
              <strong>{skillMap.get(skill.id)?.name || skill.id}</strong>
              <p>{getSkillStreak(userData, skill.id)} day(s)</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
