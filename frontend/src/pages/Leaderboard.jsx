import React, { useEffect, useState } from "react";
import API from "../api";
import "./Leaderboard.css";

export default function Leaderboard() {
  const [data, setData] = useState([]);

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const fetchLeaderboard = async () => {
    try {
      const res = await API.get("/leaderboard");
      setData(res.data.leaderboard);
    } catch (err) {
      console.error(err);
    }
  };

  const getBadge = (index) => {
    if (index === 0) return "🥇";
    if (index === 1) return "🥈";
    if (index === 2) return "🥉";
    return "🎖️";
  };

  return (
    <div className="leaderboard-container">
      <h2>🏆 Student Leaderboard</h2>

      {data.map((item, index) => (
        <div key={item.student.id} className="leaderboard-card">
          <div className="rank">{getBadge(index)}</div>

          <div className="info">
            <h3>{item.student.name}</h3>
            <p>{item.student.email}</p>
          </div>

          <div className="stats">
            <p>⭐ Score: {item.score}</p>
            <p>📊 Engagement: {item.engagement}</p>
            <p>📝 Submissions: {item.submissions}</p>
          </div>
        </div>
      ))}
    </div>
  );
}