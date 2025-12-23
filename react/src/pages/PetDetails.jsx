import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api.js';

export default function PetDetails({ user }) {
  const { id } = useParams();
  const [pet, setPet] = useState(null);
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState('');

  useEffect(() => {
    (async () => {
      const { data } = await api.get(`/pets/${id}`);
      setPet(data);
    })();
  }, [id]);

  const apply = async () => {
    try {
      await api.post('/applications', { petId: id, message });
      setStatus('Application submitted!');
    } catch (err) {
      setStatus(err.response?.data?.message || err.message);
    }
  };

  if (!pet) return <p>Loading...</p>;
  return (
    <div>
      <h2>{pet.name}</h2>
      <p>{pet.species} {pet.breed ? '• '+pet.breed : ''}</p>
      <p>Age: {pet.age}</p>
      <p>Status: {pet.status}</p>
      <p>{pet.description}</p>
      {user && pet.status === 'available' && (
        <div className="flex" style={{marginTop:'.75rem'}}>
          <input placeholder="Message (optional)" value={message} onChange={e=>setMessage(e.target.value)} />
          <button onClick={apply} className="primary">Apply to adopt</button>
        </div>
      )}
      {status && <p>{status}</p>}
    </div>
  );
}
