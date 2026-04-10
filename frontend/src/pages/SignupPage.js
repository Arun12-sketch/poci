import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const SignupPage = () => {
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'freelancer',
  });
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
      const { data } = await api.post('/auth/signup', form);
      login(data);
      navigate('/jobs');
    } catch (err) {
      setError(err.response?.data?.message || 'Signup failed');
    }
  };

  return (
    <div className="container small auth-card">
      <h2>Create your account</h2>
      <p className="muted">Join as a client or freelancer and start collaborating.</p>
      {error && <p className="error">{error}</p>}
      <form onSubmit={onSubmit} className="form">
        <input name="name" placeholder="Name" onChange={onChange} required />
        <input name="email" type="email" placeholder="Email" onChange={onChange} required />
        <input name="password" type="password" placeholder="Password" onChange={onChange} required />
        <select name="role" onChange={onChange} value={form.role}>
          <option value="freelancer">Freelancer</option>
          <option value="client">Client</option>
        </select>
        <button className="btn" type="submit">Create Account</button>
      </form>
      <p>
        Already registered? <Link to="/login">Login</Link>
      </p>
    </div>
  );
};

export default SignupPage;
