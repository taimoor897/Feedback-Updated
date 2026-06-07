import React, { useEffect, useState } from 'react';
import API from '../api';
import { useNavigate } from 'react-router-dom';
import './Dashboard.css';
import NotificationBell from "./NotificationBell";
import Chatbot from "./Chatbot";

export default function Dashboard() {
  const [forms, setForms] = useState([]);
  const [search, setSearch] = useState("");
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  const navigate = useNavigate();

  const [problemText, setProblemText] = useState("");
  const [dark, setDark] = useState(localStorage.getItem("theme") === "dark");
  const [weeklyReport, setWeeklyReport] = useState("");

  useEffect(() => {
    fetchForms();
  }, []);

  const fetchForms = async () => {
    try {
      const res = await API.get('/forms');
      setForms(res.data);
    } catch (err) {
      console.error('Failed to load forms', err);
    }
  };

  const submitProblem = async () => {
    if (!problemText.trim()) return alert("Please type your problem");

    try {
      await API.post('/problems', { text: problemText });
      alert("Problem submitted successfully!");
      setProblemText("");
    } catch (err) {
      console.error(err);
      alert("Failed to submit problem");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this form?")) return;

    try {
      await API.delete(`/forms/${id}`);
      setForms(forms.filter(f => f._id !== id));
    } catch (err) {
      console.error("Delete failed", err);
      alert("Failed to delete form");
    }
  };

  // Apply theme whenever it changes
  useEffect(() => {
    if (dark) {
      document.body.classList.add("dark-mode");
      localStorage.setItem("theme", "dark");
    } else {
      document.body.classList.remove("dark-mode");
      localStorage.setItem("theme", "light");
    }
  }, [dark]);






  const [engagement, setEngagement] = useState(null);

useEffect(() => {
  const fetchEngagement = async () => {
    try {
      const res = await API.get('/engagement/me');
      setEngagement(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  fetchEngagement();
}, []);




useEffect(() => {
  fetchWeeklyReport();
}, []);

const fetchWeeklyReport = async () => {
  try {
    const res = await API.get('/weekly-report');
    setWeeklyReport(res.data.report);
  } catch (err) {
    console.error(err);
  }
};

  return (
    <div className="dashboard-page">

      {/* 🔥 TOP ANIMATED BANNER */}
      <div className="top-banner">
        <h2>📊 Dashboard</h2>
        <p>Manage your feedback forms, responses and analytics</p>

        {/* 🔔 NOTIFICATION BELL (ADDED ONLY) */}
        {user && <NotificationBell />}
      </div>

      {/* LOGOUT BUTTON */}
      {user && (
        <button
          className="logout-btn bounce-hover"
          onClick={() => {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            navigate('/login');
          }}
        >
          Logout
        </button>
      )}

      <button
        className="dark-toggle-btn"
        onClick={() => setDark(!dark)}
      >
        {dark ? "🌙 Dark" : "☀️ Light"}
      </button>

      <h1 className="dashboard-header">Feedback Collection System</h1>

      {/* ⭐ QUICK STATS ROW */}
      <div className="stats-row">
        <div className="stat-card">
          <h3>{forms.length}</h3>
          <p>Total Forms</p>
        </div>
      </div>

      <div className="dashboard-container">
        {user && (
          <p className="welcome-text">
            Welcome,<strong>{user.name}</strong> ({user.role})
          </p>
        )}

        {user?.role !== 'student' && (
          <button
            className="submit-btn1 bounce-hover"
            onClick={() => navigate('/formbuilder')}
          >
            Create Form
          </button>
        )}

        {/* 🔍 SEARCH BAR */}
        <input
          type="text"
          className="search-bar"
          placeholder="Search forms..."
          onChange={e => setSearch(e.target.value.toLowerCase())}
        />

        <h3 className="form-section-title">Available Forms</h3>

        <div className="form-grid">
          {forms
            .filter(f => f.title.toLowerCase().includes(search))
            .map(f => (
              <div
                key={f._id}
                className="form-card"
                onClick={() =>
                  navigate(
                    user?.role === 'student'
                      ? `/forms/${f._id}`
                      : `/analytics/${f._id}`
                  )
                }
              >
                {user?.role !== 'student' && (
                  <span
                    className="delete-icon"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(f._id);
                    }}
                  >
                    ❌
                  </span>
                )}
                <div className="form-card-header">
                  <h4 className="form-card-title">{f.title}</h4>
                </div>
                <div className="form-card-body">
                  <p className="form-card-desc">{f.description}</p>
                </div>
              </div>
            ))}
        </div>

        {/* ⭐ SORTING DROPDOWN */}
        <div className="sort-box">
          <label>Sort by:</label>
          <select
            className="sort-select"
            onChange={(e) => {
              if (e.target.value === "newest") {
                setForms([...forms].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
              } else if (e.target.value === "oldest") {
                setForms([...forms].sort((a, b) => new Date(a.createdAt) - new Date(a.createdAt)));
              } else if (e.target.value === "responses") {
                setForms([...forms].sort((a, b) => (b.responses?.length || 0) - (a.responses?.length || 0)));
              }
            }}
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="responses">Most Responses</option>
          </select>
          <Chatbot />

          {user?.role === 'admin' && (
  <div className="engagement-box">
    <h3>📊 Weekly AI Report</h3>
    <p>{weeklyReport || "Loading report..."}</p>
  </div>
  
)}
{user?.role === 'admin' && (
  <button
    className="students-btn"
    onClick={() => navigate('/students')}
  >
    👨‍🎓 View Students
  </button>
)}

     
        </div>

        {/* 🎓 STUDENT-ONLY SECTION */}
        {user?.role === 'student' && (
          <>
            <div className="student-cards-row">
              <div className="motivation-banner">
                <h3>💡 Tip of the Day</h3>
                <p>Great feedback leads to better decisions. Keep collecting insights!</p>
              </div>

              <div className="recommended-box slide-up aik">
                <h3>⭐ Recommended for You</h3>
                <p>These forms need your attention:</p>
                <ul>
                  {forms.slice(0, 2).map(f => (
                    <li key={f._id}>📝 {f.title}</li>
                  ))}
                </ul>
              </div>

              <div className="student-reminder bounce-soft aik">
                <h3>🔔 Reminder</h3>
                <p>Your feedback helps improve your learning environment.</p>
              </div>
            </div>

            <div className="badge-box">
              <h3>🏅 Your Achievements</h3>
              <div className="badge-list">
                <span className="badge">⭐ First Feedback</span>
                <span className="badge">🔥 Active Student</span>
              </div>
            </div>
            <div className="engagement-box">
  <h3>📊 Your Engagement</h3>

  {engagement && (
    <>
      <p><b>Score:</b> {engagement.score}</p>
      <p>
  <b>Level:</b>
  <span className={`level-badge ${engagement.level.toLowerCase()}`}>
    {engagement.level}
  </span>
</p>
      <p><b>Submissions:</b> {engagement.totalSubmissions}</p>
      <p><b>Comments:</b> {engagement.totalComments}</p>
    </>
  )}
</div>
<button
  className="submit-btn1 bounce-hover"
  onClick={() => navigate("/leaderboard")}
>
  🏆 Leaderboard
</button>

            <div className="student-card">
              <h3>Report a Problem</h3>
              <textarea
                placeholder="Describe your problem..."
                value={problemText}
                onChange={e => setProblemText(e.target.value)}
                rows={3}
                style={{ width: '100%', borderRadius: '8px', padding: '8px' }}
              />
              <button
                className="submit-btn12"
                onClick={submitProblem}
                style={{ marginTop: '10px' }}
              >
                Submit
              </button>
            </div>
            <Chatbot />
          </>
          
        )}

        <footer className="dashboard-footer">
          <p>Feedback System © 2025 • Dashboard by Ahmed ✨</p>
        </footer>
      </div>
    </div>
  );
}
