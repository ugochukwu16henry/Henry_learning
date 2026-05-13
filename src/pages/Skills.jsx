function findVideos(videos, skillId, videoIds) {
  return videos.filter(
    (video) => video.skillId === skillId || videoIds.includes(video.id)
  );
}

export default function SkillsPage({ skills, videos, userData }) {
  const active = new Set(userData.focus.activeSkillIds || []);

  return (
    <section className="card">
      <h2>Skills Library</h2>
      <p className="small">Month 1 is focused on 3 active skills.</p>

      {skills.map((skill) => {
        const skillVideos = findVideos(videos, skill.id, skill.videos || []);
        return (
          <article key={skill.id} className="card">
            <div className="row" style={{ justifyContent: "space-between" }}>
              <h3 style={{ margin: 0 }}>{skill.name}</h3>
              <span>{active.has(skill.id) ? "Active" : "Backlog"}</span>
            </div>
            <p>{skill.description}</p>
            <p className="small">Daily: {skill.dailyAction}</p>
            <p className="small">Weekly: {skill.weeklyPractice}</p>
            <p className="small">Too hard? Reduce to 30 seconds and keep consistency.</p>
            <ul>
              {skillVideos.map((video) => (
                <li key={video.id}>
                  <a href={video.url} target="_blank" rel="noreferrer">
                    {video.title}
                  </a>
                </li>
              ))}
            </ul>
          </article>
        );
      })}
    </section>
  );
}
