import React, { useEffect, useState } from 'react';
import API from '../api';
import './Students.css';

export default function Students() {
  const [students, setStudents] = useState([]);

  const user = JSON.parse(localStorage.getItem('user'));

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      const res = await API.get('/users/students');
      setStudents(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  if (user?.role !== 'admin') {
    return <h2 style={{ padding: 20 }}>Access Denied</h2>;
  }

  return (
    <div className="students-page">
      <div className="students-container">
        <h2>👨‍🎓 Registered Students</h2>

        <div className="students-grid">
          {students.map(s => (
            <div key={s._id} className="student-card">
              <h3>{s.name}</h3>
              <p>{s.email}</p>
              <span className="role">{s.role}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}