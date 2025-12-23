import React, { useEffect, useState } from 'react';
import api from '../api.js';

export default function UserDashboard() {
  const [apps, setApps] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get('/applications/my');
        setApps(data);
      } catch (err) {
        setError('Please login to view your applications.');
      }
    })();
  }, []);

  return (
    <div>
      <h2>My Applications</h2>
      {error && <p className="error">{error}</p>}
      {!apps.length && <p>No applications yet.</p>}
      <ul>
        {apps.map(a => (
          <li key={a._id}>
            <strong>{a.pet?.name}</strong> — {a.status}
            {a.message && <> • <em>{a.message}</em></>}
          </li>
        ))}
      </ul>
    </div>
  );
}
