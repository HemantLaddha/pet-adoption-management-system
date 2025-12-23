import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api.js';

export default function PetList() {
  const [query, setQuery] = useState('');
  const [species, setSpecies] = useState('');
  const [breed, setBreed] = useState('');
  const [page, setPage] = useState(1);
  const [limit] = useState(8);
  const [data, setData] = useState({ items: [], total: 0, pages: 0, page: 1 });

  const fetchPets = async () => {
    const params = { page, limit, status: 'available' };
    if (query) params.q = query;
    if (species) params.species = species;
    if (breed) params.breed = breed;
    const { data } = await api.get('/pets', { params });
    setData(data);
  };

  useEffect(() => { fetchPets(); }, [page, query, species, breed]);

  return (
    <div>
      <h2>Available Pets</h2>
      <div className="flex" style={{marginBottom:'.75rem'}}>
        <input placeholder="Search by name or breed" value={query} onChange={e=>setQuery(e.target.value)} />
        <input placeholder="Species" value={species} onChange={e=>setSpecies(e.target.value)} />
        <input placeholder="Breed" value={breed} onChange={e=>setBreed(e.target.value)} />
      </div>
      <div className="grid">
        {data.items.map(p => (
          <div className="card" key={p._id}>
            <h3>{p.name}</h3>
            <p>{p.species} {p.breed ? '- '+p.breed : ''}</p>
            <p>Age: {p.age}</p>
            <Link to={`/pets/${p._id}`}>View details</Link>
          </div>
        ))}
      </div>
      <div className="flex" style={{justifyContent:'space-between', marginTop:'1rem'}}>
        <button onClick={() => setPage(p => Math.max(1, p-1))}>Prev</button>
        <span>Page {data.page} / {data.pages}</span>
        <button onClick={() => setPage(p => (p < data.pages ? p+1 : p))}>Next</button>
      </div>
    </div>
  );
}
