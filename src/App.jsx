import { NavLink, Route, Routes } from "react-router-dom";
import { useMemo, useState } from "react";
import skillsData from "./data/skills.json";
import videosData from "./data/videos.json";
import defaultUserData from "./data/defaultUserData.json";
import HomePage from "./pages/Home";
import SkillsPage from "./pages/Skills";
import ProgressPage from "./pages/Progress";
import SettingsPage from "./pages/Settings";
import MonthlyReviewModal from "./components/MonthlyReviewModal";
import { loadUserData, saveUserData } from "./utils/storage";
import {
  dismissMonthlyReview,
  shouldPromptMonthlyReview,
  submitMonthlyReview,
  suggestNextFocusSkillIds
} from "./utils/progress";

const NAV_ITEMS = [
  { to: "/", label: "Home" },
  { to: "/skills", label: "Skills" },
  { to: "/progress", label: "Progress" },
  { to: "/settings", label: "Settings" }
];

export default function App() {
  const [userData, setUserData] = useState(() => loadUserData(defaultUserData));

  const updateUserData = (updater) => {
    setUserData((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      saveUserData(next);
      return next;
    });
  };

  const skillMap = useMemo(() => {
    const map = new Map();
    for (const skill of skillsData.skills) {
      map.set(skill.id, skill);
    }
    return map;
  }, []);

  const showMonthlyReview = useMemo(
    () => shouldPromptMonthlyReview(userData),
    [userData]
  );

  const suggestedFocus = useMemo(
    () => suggestNextFocusSkillIds(userData, skillsData.skills, 3),
    [userData]
  );

  const onSubmitMonthlyReview = (payload) => {
    updateUserData((prev) => submitMonthlyReview(prev, payload));
  };

  const onSnoozeMonthlyReview = () => {
    updateUserData((prev) => dismissMonthlyReview(prev));
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <h1>Henry Learning Kaizen Tracker</h1>
        <p>1% better every day through tiny consistent actions.</p>
      </header>

      <nav className="app-nav" aria-label="Main navigation">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === "/"}
            className={({ isActive }) =>
              isActive ? "nav-item nav-item-active" : "nav-item"
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>

      <main className="app-main">
        <Routes>
          <Route
            path="/"
            element={
              <HomePage
                skills={skillsData.skills}
                userData={userData}
                onUpdateUserData={updateUserData}
              />
            }
          />
          <Route
            path="/skills"
            element={
              <SkillsPage
                skills={skillsData.skills}
                videos={videosData.videos}
                userData={userData}
                onUpdateUserData={updateUserData}
              />
            }
          />
          <Route
            path="/progress"
            element={
              <ProgressPage
                skills={skillsData.skills}
                userData={userData}
                skillMap={skillMap}
              />
            }
          />
          <Route
            path="/settings"
            element={
              <SettingsPage
                skills={skillsData.skills}
                userData={userData}
                onUpdateUserData={updateUserData}
              />
            }
          />
        </Routes>
      </main>

      {showMonthlyReview ? (
        <MonthlyReviewModal
          skills={skillsData.skills}
          suggestedFocus={suggestedFocus}
          onSubmit={onSubmitMonthlyReview}
          onSnooze={onSnoozeMonthlyReview}
        />
      ) : null}
    </div>
  );
}
