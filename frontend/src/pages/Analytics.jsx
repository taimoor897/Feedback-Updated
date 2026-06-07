import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import API from '../api';
import { Bar, Pie } from 'react-chartjs-2';
import { saveAs } from 'file-saver';
import './Analytics.css';

// Chart.js registration
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend);

export default function Analytics() {
  const { id } = useParams(); // expects route /analytics/:id
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchAnalytics(); }, [id]);

  const fetchAnalytics = async () => {
    try {
      const res = await API.get(`/analytics/form/${id}`);
      setAnalytics(res.data);
    } catch (err) {
      console.error('Failed to load analytics', err);
    } finally {
      setLoading(false);
    }
  };

  const downloadCSV = async () => {
    try {
      const res = await API.get(`/reports/form/${id}/csv`, { responseType: 'blob' });
      saveAs(res.data, `${analytics.title}_responses.csv`);
    } catch (err) {
      console.error('CSV download failed', err);
    }
  };

  const downloadPDF = async () => {
    try {
      const res = await API.get(`/reports/form/${id}/pdf`, { responseType: 'blob' });
      saveAs(res.data, `${analytics.title}_responses.pdf`);
    } catch (err) {
      console.error('PDF download failed', err);
    }
  };

  if (loading) return <div>Loading analytics...</div>;
  if (!analytics) return <div>No analytics available.</div>;

  // build rating chart and choice charts
  const ratingQuestions = Object.values(analytics.questions).filter(q => q.type === 'rating');
  const choiceQuestions = Object.values(analytics.questions).filter(q => (q.type === 'radio' || q.type === 'checkbox'));

  return (
    
    
    
    <div className="analytics-page">
        <div className="top-banner">
        <h2>📊 Dashboard</h2>
        <p>Manage your feedback forms, responses and analytics</p>
      </div>

      <h2>Analytics — {analytics.title}</h2>
      <p>Total responses: {analytics.totalResponses}</p>

      <div style={{ display: 'flex', gap: 16, marginBottom: 12 }}>
        <div className="analytics-buttons">
          <button onClick={downloadCSV}>Download CSV</button>
          <button onClick={downloadPDF}>Download PDF</button>
        </div>
      </div>

      <section>
        <h3>Sentiment Overview</h3>
        <Pie
          data={{
            labels: ['Positive', 'Neutral', 'Negative'],
            datasets: [{
              data: [analytics.sentiment.positive, analytics.sentiment.neutral, analytics.sentiment.negative],
              backgroundColor: ['#4CAF50', '#FFC107', '#F44336']
            }]
          }}
        />
        <p>Average sentiment score: {analytics.sentiment.averageScore}</p>
      </section>
      <section>
  <h3>💡 AI Recommendations</h3>

  {analytics.recommendations && analytics.recommendations.length > 0 ? (
    analytics.recommendations.map((r, idx) => (
      <div
        key={idx}
        style={{
          borderLeft: '4px solid #2196F3',
          padding: '10px',
          marginBottom: '10px',
          background: '#f5f5f5',
          borderRadius: '6px'
        }}
      >
        <p><strong>Recommendation:</strong> {r.recommendation}</p>
        <p style={{ fontSize: '12px', color: '#555' }}>
          Detected in {r.mentions} feedback entries
        </p>
      </div>
    ))
  ) : (
    <p>No patterns detected for recommendations yet.</p>
  )}
</section>
<section>
  <h3>🧠 AI Summary Report</h3>

  <div style={{
    padding: '15px',
    background: '#e3f2fd',
    borderLeft: '5px solid #2196F3',
    borderRadius: '8px',
    marginBottom: '20px'
  }}>
    <p style={{ fontSize: '16px', fontWeight: '500' }}>
      {analytics.summary}
    </p>
  </div>
</section>

      <section>
        <h3>Ratings</h3>
        {ratingQuestions.length === 0 && <p>No rating questions.</p>}
        {ratingQuestions.map(q => (
          <div key={q.qid} style={{ marginBottom: 20 }}>
            <h4>{q.label}</h4>
            <Bar data={{
              labels: ['avg'],
              datasets: [{ label: 'Average Rating', data: [q.rating.avg || 0] }]
            }} options={{ indexAxis: 'y', scales: { x: { max: 5 } }}}/>
            <p>Responses: {q.rating.count}</p>
          </div>
        ))}
      </section>

      <section>
        <h3>Choice Distributions</h3>
        {choiceQuestions.map(q => {
          const labels = Object.keys(q.choices || {});
          const data = labels.map(l => q.choices[l] || 0);
          return (
            <div key={q.qid} style={{ marginBottom: 24 }}>
              <h4>{q.label}</h4>
              <Bar data={{ labels, datasets: [{ label: 'Count', data }] }} />
            </div>
          );
        })}
      </section>

      {/* 🎯 NEW: Textual Feedback with Sentiment */}
      <section>
        <h3>Textual Feedback</h3>
        {analytics.comments && analytics.comments.length > 0 ? (
          <div className="feedback-list">
            {analytics.comments.map((c, idx) => (
              <div key={idx} className="feedback-card" style={{
                borderLeft: c.sentiment === 'positive' ? '4px solid #4CAF50' :
                            c.sentiment === 'negative' ? '4px solid #F44336' : '4px solid #FFC107',
                padding: '8px 12px',
                marginBottom: '8px',
                borderRadius: '6px',
                backgroundColor: '#f9f9f9'
              }}>
                <p><strong>{c.student?.name}</strong> ({c.student?.email})</p>
                <p>{c.text}</p>
                <p style={{ fontStyle: 'italic', color: '#666' }}>Sentiment: {c.sentiment}</p>
              </div>
            ))}
          </div>
        ) : (
          <p>No textual feedback submitted yet.</p>
        )}
      </section>

    </div>
  );
}
