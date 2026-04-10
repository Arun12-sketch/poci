import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const FreelancerProfilePage = () => {
  const { user } = useAuth();

  const [form, setForm] = useState({
    bio: '',
    skills: '',
    hourlyRate: 0,
    pastWork: [],
  });
  const [workForm, setWorkForm] = useState({ title: '', description: '', projectUrl: '' });
  const [reviews, setReviews] = useState([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const fetchProfile = async () => {
    try {
      setError('');
      const { data } = await api.get(`/freelancers/${user._id}/profile`);
      setForm({
        bio: data.bio || '',
        skills: (data.skills || []).join(', '),
        hourlyRate: data.hourlyRate || 0,
        pastWork: data.pastWork || [],
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load profile.');
    }
  };

  const fetchReviews = async () => {
    try {
      const { data } = await api.get(`/freelancers/${user._id}/reviews`);
      setReviews(data);
    } catch (err) {
      setReviews([]);
    }
  };

  useEffect(() => {
    if (!user?._id) return;
    fetchProfile();
    fetchReviews();
  }, [user]);

  const saveProfile = async (e) => {
    e.preventDefault();
    try {
      setError('');
      setMessage('');
      await api.put('/freelancers/me/profile', {
        bio: form.bio,
        hourlyRate: Number(form.hourlyRate),
        skills: form.skills.split(',').map((s) => s.trim()).filter(Boolean),
        pastWork: form.pastWork,
      });
      setMessage('Profile updated successfully.');
      fetchProfile();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save profile.');
    }
  };

  const addPastWork = () => {
    if (!workForm.title.trim()) return;
    setForm((prev) => ({
      ...prev,
      pastWork: [...prev.pastWork, { ...workForm }],
    }));
    setWorkForm({ title: '', description: '', projectUrl: '' });
  };

  const removePastWork = (index) => {
    setForm((prev) => ({
      ...prev,
      pastWork: prev.pastWork.filter((_, i) => i !== index),
    }));
  };

  return (
    <div className="container">
      <div className="section-head">
        <h2>Freelancer Profile</h2>
        <p>Show your skills, ratings, and past projects to clients.</p>
      </div>

      {message && <p className="success">{message}</p>}
      {error && <p className="error">{error}</p>}

      <form className="form" onSubmit={saveProfile}>
        <label className="field-label">Bio</label>
        <textarea
          rows={4}
          value={form.bio}
          onChange={(e) => setForm((prev) => ({ ...prev, bio: e.target.value }))}
          placeholder="Tell clients about your experience"
        />

        <label className="field-label">Skills (comma separated)</label>
        <input
          value={form.skills}
          onChange={(e) => setForm((prev) => ({ ...prev, skills: e.target.value }))}
          placeholder="React, Node.js, MongoDB"
        />

        <label className="field-label">Hourly Rate (USD)</label>
        <input
          type="number"
          min="0"
          value={form.hourlyRate}
          onChange={(e) => setForm((prev) => ({ ...prev, hourlyRate: e.target.value }))}
        />

        <h3>Past Work</h3>
        <div className="card">
          <input
            placeholder="Project title"
            value={workForm.title}
            onChange={(e) => setWorkForm((prev) => ({ ...prev, title: e.target.value }))}
          />
          <textarea
            rows={2}
            placeholder="Project description"
            value={workForm.description}
            onChange={(e) => setWorkForm((prev) => ({ ...prev, description: e.target.value }))}
          />
          <input
            placeholder="Project URL (optional)"
            value={workForm.projectUrl}
            onChange={(e) => setWorkForm((prev) => ({ ...prev, projectUrl: e.target.value }))}
          />
          <button className="btn btn-secondary" type="button" onClick={addPastWork}>Add Past Work</button>
        </div>

        <div className="list">
          {form.pastWork.map((work, index) => (
            <div className="card" key={`${work.title}-${index}`}>
              <p><strong>{work.title}</strong></p>
              <p>{work.description}</p>
              {work.projectUrl && (
                <p>
                  <a href={work.projectUrl} target="_blank" rel="noreferrer">{work.projectUrl}</a>
                </p>
              )}
              <button className="btn btn-danger" type="button" onClick={() => removePastWork(index)}>Remove</button>
            </div>
          ))}
        </div>

        <button className="btn" type="submit">Save Profile</button>
      </form>

      <h3 style={{ marginTop: 24 }}>Client Reviews</h3>
      {reviews.length === 0 ? (
        <p className="empty-state">No reviews yet.</p>
      ) : (
        <div className="list">
          {reviews.map((review) => (
            <div className="card" key={review._id}>
              <p><strong>{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</strong></p>
              <p>{review.comment || 'No comment.'}</p>
              <p className="muted">By {review.reviewer?.name} on {review.job?.title}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default FreelancerProfilePage;
