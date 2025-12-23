import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function Navbar({ user, setUser }) {
  const navigate = useNavigate();
  const logout = () => { localStorage.removeItem('token'); setUser(null); navigate('/'); };
  return (
    <header>
      <nav className="container flex" style={{justifyContent:'space-between', alignItems:'center'}}>
        <div>
          <Link to="/">Pets</Link>
        </div>
        <div>
          {!user && (<>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>)}
          {user && (<>
            <Link to="/user">My Applications</Link>
            {user.role === 'admin' && <Link to="/admin">Admin</Link>}
            <button onClick={logout} className="danger">Logout</button>
          </>)}
        </div>
      </nav>
    </header>
  );
}
