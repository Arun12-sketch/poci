import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const JobsPage = () => {
  const [jobs, setJobs] = useState([]);
  const [error, setError] = useState('');
  const { user } = useAuth();

  const getStatusClass = (status) => {
    if (status === 'open') return 'badge badge-open';
    if (status === 'in-progress') return 'badge badge-progress';
    return 'badge badge-completed';
  };

  const fetchJobs = async () => {
    try {
      setError('');
      const { data } = await api.get('/jobs');
      setJobs(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch jobs');
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const applyToJob = async (jobId) => {
    const coverLetter = window.prompt('Enter a short proposal/cover letter:');
    const amount = window.prompt('Enter your proposed amount:');

    if (!coverLetter || !amount) return;

    try {
      await api.post(`/jobs/${jobId}/applications`, {
        coverLetter,
        proposedAmount: Number(amount),
      });
      window.alert('Application submitted successfully.');
    } catch (err) {
      window.alert(err.response?.data?.message || 'Failed to apply');
    }
  };

  return (
    <div className="container">
      <div className="section-head">
        <h2>Find work opportunities</h2>
        <p>Browse active projects from clients and submit winning proposals.</p>
      </div>
      {error && <p className="error">{error}</p>}
      <div className="list">
        {jobs.map((job) => (
          <div className="card" key={job._id}>
            <h3>{job.title}</h3>
            <p>{job.description}</p>
            <p><strong>Budget:</strong> ${job.budget}</p>
            <p><strong>Status:</strong> <span className={getStatusClass(job.status)}>{job.status}</span></p>
            <p><strong>Client:</strong> {job.client?.name}</p>
            <div className="card-actions">
              <Link className="btn btn-secondary" to={`/jobs/${job._id}`}>View Details</Link>
              {user?.role === 'freelancer' && job.status === 'open' && (
                <button className="btn" onClick={() => applyToJob(job._id)}>Apply</button>
              )}
            </div>
          </div>
        ))}
      </div>
      {jobs.length === 0 && !error && <p className="empty-state">No jobs available right now.</p>}
    </div>
  );
};

export default JobsPage;
