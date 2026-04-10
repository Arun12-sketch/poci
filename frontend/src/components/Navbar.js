import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();

  return (
    <nav className="navbar">
      <Link to="/jobs" className="brand">WorkHub</Link>
      <div className="nav-links">
        {user ? (
          <>
            <span className="user-pill">{user.name} ({user.role})</span>
            <Link to="/jobs" className="nav-link">Browse Jobs</Link>
            {user.role === 'client' && <Link to="/jobs/new" className="nav-link nav-cta">Post Job</Link>}
            {user.role === 'client' && <Link to="/my-jobs" className="nav-link">My Jobs</Link>}
            {user.role === 'freelancer' && <Link to="/freelancer/profile" className="nav-link">My Profile</Link>}
            {user.role === 'admin' && <Link to="/admin" className="nav-link">Admin</Link>}
            <button className="btn btn-secondary" onClick={logout}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login" className="nav-link">Login</Link>
            <Link to="/signup" className="nav-link nav-cta">Signup</Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
