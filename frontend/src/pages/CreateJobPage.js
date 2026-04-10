import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

const CreateJobPage = () => {
  const [form, setForm] = useState({
    title: '',
    description: '',
    budget: '',
    skills: '',
  });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const onChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      await api.post('/jobs', {
        ...form,
        budget: Number(form.budget),
        skills: form.skills.split(',').map((s) => s.trim()).filter(Boolean),
      });
      navigate('/my-jobs');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create job');
    }
  };

  return (
    <div className="container small">
      <div className="section-head">
        <h2>Post a new job</h2>
        <p>Describe your requirement clearly to attract quality freelancers.</p>
      </div>
      {error && <p className="error">{error}</p>}
      <form onSubmit={onSubmit} className="form">
        <label className="field-label">Job title</label>
        <input name="title" placeholder="Job title" onChange={onChange} required />
        <label className="field-label">Description</label>
        <textarea name="description" placeholder="Description" onChange={onChange} required />
        <label className="field-label">Budget (USD)</label>
        <input name="budget" type="number" min="0" placeholder="Budget" onChange={onChange} required />
        <label className="field-label">Required skills</label>
        <input name="skills" placeholder="Skills (comma separated)" onChange={onChange} />
        <button className="btn" type="submit">Publish Job</button>
      </form>
    </div>
  );
};

export default CreateJobPage;
