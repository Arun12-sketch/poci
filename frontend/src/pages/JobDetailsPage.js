import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const JobDetailsPage = () => {
  const { id } = useParams();
  const { user } = useAuth();

  const [job, setJob] = useState(null);
  const [applications, setApplications] = useState([]);
  const [messages, setMessages] = useState([]);
  const [messageText, setMessageText] = useState('');
  const [sendingMessage, setSendingMessage] = useState(false);
  const [chatError, setChatError] = useState('');
  const [reviews, setReviews] = useState([]);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [reviewError, setReviewError] = useState('');
  const [reviewMessage, setReviewMessage] = useState('');
  const [error, setError] = useState('');

  const getStatusClass = (status) => {
    if (status === 'open') return 'badge badge-open';
    if (status === 'in-progress') return 'badge badge-progress';
    return 'badge badge-completed';
  };

  const getApplicationStatusClass = (status) => {
    if (status === 'accepted') return 'badge badge-completed';
    if (status === 'rejected') return 'badge badge-rejected';
    return 'badge badge-pending';
  };

  const fetchJobDetails = async () => {
    try {
      setError('');
      const { data } = await api.get(`/jobs/${id}`);
      setJob(data);

      const isOwner = user?.role === 'client' && data.client?._id === user._id;
      const isAdmin = user?.role === 'admin';

      if (isOwner || isAdmin) {
        const apps = await api.get(`/jobs/${id}/applications`);
        setApplications(apps.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch job details');
    }
  };

  const fetchMessages = async () => {
    try {
      const { data } = await api.get(`/jobs/${id}/messages`);
      setMessages(data);
      setChatError('');
    } catch (err) {
      setChatError(err.response?.data?.message || 'Unable to load chat messages.');
    }
  };

  const fetchReviews = async () => {
    try {
      const { data } = await api.get(`/jobs/${id}/reviews`);
      setReviews(data);
    } catch (err) {
      setReviews([]);
    }
  };

  useEffect(() => {
    if (user) fetchJobDetails();
  }, [id, user]);

  useEffect(() => {
    if (user) fetchReviews();
  }, [id, user]);

  useEffect(() => {
    if (!job || !user) return;

    const isClientOwner = user.role === 'client' && job.client?._id === user._id;
    const isSelectedFreelancer = user.role === 'freelancer' && job.selectedFreelancer?._id === user._id;
    const isAdmin = user.role === 'admin';

    if (!isClientOwner && !isSelectedFreelancer && !isAdmin) return;

    fetchMessages();
    const intervalId = setInterval(fetchMessages, 5000);

    return () => clearInterval(intervalId);
  }, [job, user, id]);

  const updateApplication = async (applicationId, status) => {
    try {
      await api.patch(`/applications/${applicationId}/status`, { status });
      fetchJobDetails();
    } catch (err) {
      window.alert(err.response?.data?.message || 'Failed to update application');
    }
  };

  const updateJobStatus = async (status) => {
    try {
      await api.patch(`/jobs/${id}/status`, { status });
      fetchJobDetails();
    } catch (err) {
      window.alert(err.response?.data?.message || 'Failed to update status');
    }
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!messageText.trim()) return;

    try {
      setSendingMessage(true);
      await api.post(`/jobs/${id}/messages`, { text: messageText });
      setMessageText('');
      fetchMessages();
    } catch (err) {
      setChatError(err.response?.data?.message || 'Failed to send message.');
    } finally {
      setSendingMessage(false);
    }
  };

  const submitReview = async (e) => {
    e.preventDefault();
    try {
      setReviewError('');
      setReviewMessage('');
      await api.post(`/jobs/${id}/reviews`, {
        rating: Number(reviewForm.rating),
        comment: reviewForm.comment,
      });
      setReviewMessage('Review submitted successfully.');
      setReviewForm({ rating: 5, comment: '' });
      fetchReviews();
      fetchJobDetails();
    } catch (err) {
      setReviewError(err.response?.data?.message || 'Failed to submit review.');
    }
  };

  const renderStars = (rating = 0) => {
    const rounded = Math.round(Number(rating) || 0);
    return `${'★'.repeat(rounded)}${'☆'.repeat(5 - rounded)}`;
  };

  if (error) return <div className="container"><p className="error">{error}</p></div>;
  if (!job) return <div className="container"><p>Loading...</p></div>;

  const isClientOwner = user?.role === 'client' && job.client?._id === user._id;
  const isSelectedFreelancer = user?.role === 'freelancer' && job.selectedFreelancer?._id === user._id;
  const canChat = isClientOwner || isSelectedFreelancer || user?.role === 'admin';
  const hasClientReviewed = reviews.some((review) => review.reviewer?._id === user?._id);

  return (
    <div className="container">
      <div className="section-head">
        <h2>{job.title}</h2>
        <p>{job.description}</p>
      </div>
      <p><strong>Budget:</strong> ${job.budget}</p>
      <p><strong>Status:</strong> <span className={getStatusClass(job.status)}>{job.status}</span></p>
      <p><strong>Skills:</strong> {job.skills?.join(', ') || 'N/A'}</p>

      {isClientOwner && (
        <div className="status-actions">
          <button className="btn btn-secondary" onClick={() => updateJobStatus('open')}>Set Open</button>
          <button className="btn btn-secondary" onClick={() => updateJobStatus('in-progress')}>Set In-Progress</button>
          <button className="btn" onClick={() => updateJobStatus('completed')}>Set Completed</button>
        </div>
      )}

      {(isClientOwner || user?.role === 'admin') && (
        <>
          <h3>Applications</h3>
          {applications.length === 0 ? (
            <p>No applications yet.</p>
          ) : (
            <div className="list">
              {applications.map((a) => (
                <div key={a._id} className="card">
                  <p><strong>Freelancer:</strong> {a.freelancer?.name}</p>
                  <p>
                    <strong>Rating:</strong> {renderStars(a.freelancer?.freelancerRatingAvg)}
                    {' '}
                    ({Number(a.freelancer?.freelancerRatingAvg || 0).toFixed(1)} from {a.freelancer?.freelancerRatingCount || 0} reviews)
                  </p>
                  <p><strong>Hourly Rate:</strong> ${a.freelancer?.hourlyRate || 0}/hr</p>
                  <p><strong>Amount:</strong> ${a.proposedAmount}</p>
                  <p><strong>Status:</strong> <span className={getApplicationStatusClass(a.status)}>{a.status}</span></p>
                  <p>{a.coverLetter}</p>

                  {a.freelancer?.pastWork?.length > 0 && (
                    <div className="past-work-wrap">
                      <p><strong>Past Work:</strong></p>
                      <ul>
                        {a.freelancer.pastWork.slice(0, 3).map((work, index) => (
                          <li key={`${work.title}-${index}`}>
                            <strong>{work.title}</strong>
                            {work.description ? ` - ${work.description}` : ''}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {isClientOwner && a.status === 'pending' && (
                    <div className="card-actions">
                      <button className="btn" onClick={() => updateApplication(a._id, 'accepted')}>Accept</button>
                      <button className="btn btn-danger" onClick={() => updateApplication(a._id, 'rejected')}>Reject</button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {job.selectedFreelancer && (
        <div className="review-section">
          <h3>Freelancer Rating</h3>
          <p>
            <strong>{job.selectedFreelancer.name}</strong> · {renderStars(job.selectedFreelancer.freelancerRatingAvg)}
            {' '}
            ({Number(job.selectedFreelancer.freelancerRatingAvg || 0).toFixed(1)} / 5)
          </p>

          {isClientOwner && job.status === 'completed' && !hasClientReviewed && (
            <form className="form" onSubmit={submitReview}>
              <label className="field-label">Rating</label>
              <select
                value={reviewForm.rating}
                onChange={(e) => setReviewForm((prev) => ({ ...prev, rating: e.target.value }))}
              >
                <option value={5}>5 - Excellent</option>
                <option value={4}>4 - Very Good</option>
                <option value={3}>3 - Good</option>
                <option value={2}>2 - Fair</option>
                <option value={1}>1 - Poor</option>
              </select>
              <label className="field-label">Comment</label>
              <textarea
                rows={3}
                value={reviewForm.comment}
                onChange={(e) => setReviewForm((prev) => ({ ...prev, comment: e.target.value }))}
                placeholder="Share feedback about this freelancer"
              />
              <button className="btn" type="submit">Submit Review</button>
            </form>
          )}

          {reviewError && <p className="error">{reviewError}</p>}
          {reviewMessage && <p className="success">{reviewMessage}</p>}

          <h4>Project Reviews</h4>
          {reviews.length === 0 ? (
            <p className="empty-state">No reviews for this project yet.</p>
          ) : (
            <div className="list">
              {reviews.map((review) => (
                <div className="card" key={review._id}>
                  <p><strong>{renderStars(review.rating)}</strong></p>
                  <p>{review.comment || 'No comment.'}</p>
                  <p className="muted">By {review.reviewer?.name}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {canChat && (
        <div className="chat-section">
          <h3>Project Chat</h3>
          <p className="muted">Use this chat to discuss updates and project requirements.</p>

          {chatError && <p className="error">{chatError}</p>}

          <div className="chat-box">
            {messages.length === 0 ? (
              <p className="empty-state">No messages yet. Start the conversation.</p>
            ) : (
              messages.map((m) => {
                const mine = m.sender?._id === user?._id;
                return (
                  <div key={m._id} className={`chat-message ${mine ? 'chat-message-mine' : ''}`}>
                    <p className="chat-meta">
                      <strong>{m.sender?.name || 'User'}</strong> ({m.sender?.role})
                    </p>
                    <p className="chat-text">{m.text}</p>
                  </div>
                );
              })
            )}
          </div>

          <form className="chat-form" onSubmit={sendMessage}>
            <textarea
              placeholder="Write a message..."
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              rows={3}
            />
            <button className="btn" type="submit" disabled={sendingMessage}>
              {sendingMessage ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default JobDetailsPage;
