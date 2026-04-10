import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

const MyJobsPage = () => {
  const [jobs, setJobs] = useState([]);
  const [error, setError] = useState('');

  const getStatusClass = (status) => {
    if (status === 'open') return 'badge badge-open';
    if (status === 'in-progress') return 'badge badge-progress';
    return 'badge badge-completed';
  };

  const fetchMyJobs = async () => {
    try {
      setError('');
      const { data } = await api.get('/jobs?mine=true');
      setJobs(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch your jobs');
    }
  };

  useEffect(() => {
    fetchMyJobs();
  }, []);

  const removeJob = async (id) => {
    if (!window.confirm('Delete this job?')) return;

    try {
      await api.delete(`/jobs/${id}`);
      fetchMyJobs();
    } catch (err) {
      window.alert(err.response?.data?.message || 'Failed to delete job');
    }
  };

  return (
    <div className="container">
      <div className="section-head">
        <h2>My posted jobs</h2>
        <p>Track your listings, review activity, and manage applications.</p>
      </div>
      {error && <p className="error">{error}</p>}
      <div className="list">
        {jobs.map((job) => (
          <div key={job._id} className="card">
            <h3>{job.title}</h3>
            <p>Status: <span className={getStatusClass(job.status)}>{job.status}</span></p>
            <p>Budget: ${job.budget}</p>
            <div className="card-actions">
              <Link className="btn btn-secondary" to={`/jobs/${job._id}`}>Manage Applications</Link>
              <button className="btn btn-danger" onClick={() => removeJob(job._id)}>Delete</button>
            </div>
          </div>
        ))}
      </div>
      {jobs.length === 0 && !error && <p className="empty-state">You have not posted any jobs yet.</p>}
    </div>
  );
};

export default MyJobsPage;
