import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const LoginPage = () => {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const onChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const { data } = await api.post('/auth/login', form);
      login(data);
      navigate('/jobs');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    }
  };

  return (
    <div className="login-scene">
      <div className="login-orb login-orb-one" />
      <div className="login-orb login-orb-two" />

      <div className="container small auth-card login-card-animated">
        <h2>Welcome back</h2>
        <p className="muted">Log in to manage jobs, proposals, and hiring.</p>
        {error && <p className="error">{error}</p>}
        <form onSubmit={onSubmit} className="form">
          <input className="login-input" name="email" type="email" placeholder="Email" onChange={onChange} required />
          <input className="login-input" name="password" type="password" placeholder="Password" onChange={onChange} required />
          <button className="btn login-btn" type="submit">Login</button>
        </form>
        <p>
          New user? <Link to="/signup">Create account</Link>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
