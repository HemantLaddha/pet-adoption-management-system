import React, { useEffect, useState } from 'react';
import api from '../api.js';

export default function AdminDashboard() {
  const [pets, setPets] = useState([]);
  const [apps, setApps] = useState([]);
  const [form, setForm] = useState({ name: '', species: '', breed: '', age: 0, description: '' });
  const [error, setError] = useState('');

  const loadData = async () => {
    try {
      const petsRes = await api.get('/pets', { params: { status: 'available', limit: 50 } });
      setPets(petsRes.data.items);
      const appsRes = await api.get('/applications');
      setApps(appsRes.data);
    } catch (err) {
      setError('Admin access required.');
    }
  };

  useEffect(() => { loadData(); }, []);

  const createPet = async () => {
    try {
      const { data } = await api.post('/pets', form);
      setPets(p => [data, ...p]);
      setForm({ name: '', species: '', breed: '', age: 0, description: '' });
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create pet');
    }
  };

  const deletePet = async (id) => {
    try { await api.delete(`/pets/${id}`); setPets(p => p.filter(x => x._id !== id)); } catch (err) { alert('Delete failed'); }
  };

  const updateAppStatus = async (id, status) => {
    try {
      const { data } = await api.put(`/applications/${id}/status`, { status });
      setApps(apps => apps.map(a => a._id === id ? data : a));
      const petsRes = await api.get('/pets', { params: { status: 'available', limit: 50 } });
      setPets(petsRes.data.items);
    } catch (err) {
      alert(err.response?.data?.message || 'Update failed');
    }
  };

  return (
    <div>
      <h2>Admin Dashboard</h2>
      {error && <p className="error">{error}</p>}

      <section style={{marginBottom:'1rem'}}>
        <h3>Add Pet</h3>
        <div className="flex">
          <input placeholder="Name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} />
          <input placeholder="Species" value={form.species} onChange={e=>setForm({...form,species:e.target.value})} />
          <input placeholder="Breed" value={form.breed} onChange={e=>setForm({...form,breed:e.target.value})} />
          <input type="number" placeholder="Age" value={form.age} onChange={e=>setForm({...form,age:Number(e.target.value)})} />
          <input placeholder="Description" value={form.description} onChange={e=>setForm({...form,description:e.target.value})} />
          <button className="primary" onClick={createPet}>Create</button>
        </div>
      </section>

      <section style={{marginBottom:'1rem'}}>
        <h3>Available Pets</h3>
        <ul>
          {pets.map(p => (
            <li key={p._id}>
              <strong>{p.name}</strong> — {p.species} {p.breed ? '• '+p.breed : ''} — Age {p.age}
              <button className="danger" onClick={() => deletePet(p._id)} style={{marginLeft:'.5rem'}}>Delete</button>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h3>Adoption Applications</h3>
        {!apps.length && <p>No applications.</p>}
        <ul>
          {apps.map(a => (
            <li key={a._id}>
              <strong>{a.user?.name}</strong> → <em>{a.pet?.name}</em> — <b>{a.status}</b>
              <span style={{marginLeft:'.75rem'}}>Actions:</span>
              <button onClick={() => updateAppStatus(a._id, 'approved')} className="primary" style={{marginLeft:'.25rem'}}>Approve</button>
              <button onClick={() => updateAppStatus(a._id, 'rejected')} className="danger" style={{marginLeft:'.25rem'}}>Reject</button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
