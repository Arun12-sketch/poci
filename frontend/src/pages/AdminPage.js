import React, { useEffect, useState } from 'react';
import api from '../api/axios';

const AdminPage = () => {
  const [users, setUsers] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [error, setError] = useState('');

  const fetchAdminData = async () => {
    try {
      setError('');
      const [usersRes, jobsRes] = await Promise.all([
        api.get('/admin/users'),
        api.get('/admin/jobs'),
      ]);
      setUsers(usersRes.data);
      setJobs(jobsRes.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch admin data');
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const deleteUser = async (id) => {
    if (!window.confirm('Delete this user?')) return;

    try {
      await api.delete(`/admin/users/${id}`);
      fetchAdminData();
    } catch (err) {
      window.alert(err.response?.data?.message || 'Failed to delete user');
    }
  };

  return (
    <div className="container">
      <div className="section-head">
        <h2>Admin Panel</h2>
        <p>Monitor platform users and posted jobs from one dashboard.</p>
      </div>
      {error && <p className="error">{error}</p>}

      <h3>Users</h3>
      <div className="list">
        {users.map((u) => (
          <div className="card" key={u._id}>
            <p><strong>{u.name}</strong> ({u.role})</p>
            <p>{u.email}</p>
            {u.role !== 'admin' && <button className="btn btn-danger" onClick={() => deleteUser(u._id)}>Delete</button>}
          </div>
        ))}
      </div>

      <h3>Jobs</h3>
      <div className="list">
        {jobs.map((j) => (
          <div className="card" key={j._id}>
            <p><strong>{j.title}</strong></p>
            <p>Status: {j.status}</p>
            <p>Client: {j.client?.name}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminPage;
