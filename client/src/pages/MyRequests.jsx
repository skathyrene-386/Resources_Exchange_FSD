import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { requestAPI } from '../services/api';
import AlertMessage from '../components/AlertMessage';

const MyRequests = () => {
  const [activeTab, setActiveTab] = useState('received'); // 'received' or 'sent'
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [alert, setAlert] = useState({ type: '', message: '' });

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const res = await requestAPI.getAll({ type: activeTab });
      setRequests(res.data.requests || []);
    } catch (err) {
      setAlert({
        type: 'error',
        message: err.response?.data?.message || 'Failed to load exchange requests.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, [activeTab]);

  const handleAccept = async (requestId) => {
    try {
      setActionLoadingId(requestId);
      const res = await requestAPI.accept(requestId);
      setAlert({
        type: 'success',
        message: res.data.message || 'Exchange request accepted!',
      });
      // Refresh list
      fetchRequests();
    } catch (err) {
      setAlert({
        type: 'error',
        message: err.response?.data?.message || 'Failed to accept request.',
      });
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleReject = async (requestId) => {
    try {
      setActionLoadingId(requestId);
      const res = await requestAPI.reject(requestId);
      setAlert({
        type: 'info',
        message: res.data.message || 'Exchange request rejected.',
      });
      // Refresh list
      fetchRequests();
    } catch (err) {
      setAlert({
        type: 'error',
        message: err.response?.data?.message || 'Failed to reject request.',
      });
    } finally {
      setActionLoadingId(null);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Accepted':
        return <span className="badge badge-accepted">Accepted</span>;
      case 'Rejected':
        return <span className="badge badge-rejected">Rejected</span>;
      default:
        return <span className="badge badge-pending">Pending</span>;
    }
  };

  return (
    <div>
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 700 }}>Exchange Requests</h1>
        <p style={{ color: '#64748b' }}>
          Manage incoming exchange requests for your listed items, and track requests you sent to others.
        </p>
      </div>

      <AlertMessage
        type={alert.type}
        message={alert.message}
        onClose={() => setAlert({ type: '', message: '' })}
      />

      {/* Tabs */}
      <div className="tabs-container">
        <button
          className={`tab-btn ${activeTab === 'received' ? 'active' : ''}`}
          onClick={() => setActiveTab('received')}
        >
          📥 Received Requests
        </button>
        <button
          className={`tab-btn ${activeTab === 'sent' ? 'active' : ''}`}
          onClick={() => setActiveTab('sent')}
        >
          📤 Sent Requests
        </button>
      </div>

      {loading ? (
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading requests...</p>
        </div>
      ) : requests.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">
            {activeTab === 'received' ? '📬' : '📤'}
          </div>
          <h3>
            {activeTab === 'received'
              ? 'No Received Exchange Requests'
              : 'No Sent Exchange Requests'}
          </h3>
          <p>
            {activeTab === 'received'
              ? 'When other students want to exchange for your items, their proposals will appear here.'
              : 'You have not sent any exchange proposals yet. Explore available resources on the dashboard!'}
          </p>
          <Link to="/" className="btn btn-primary">
            Browse Dashboard
          </Link>
        </div>
      ) : (
        <div className="requests-list">
          {requests.map((req) => (
            <div key={req._id} className="request-item">
              <div className="request-info">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.35rem' }}>
                  <span className="request-resource-title">
                    {req.resource?.title || 'Resource'}
                  </span>
                  {getStatusBadge(req.status)}
                </div>

                <div className="request-message">
                  <strong>Proposal:</strong> "{req.message}"
                </div>

                <div className="request-meta">
                  {activeTab === 'received' ? (
                    <>
                      <span>From: <strong>{req.requester?.name}</strong> ({req.requester?.email})</span>
                    </>
                  ) : (
                    <>
                      <span>Resource Owner: <strong>{req.owner?.name}</strong> ({req.owner?.email})</span>
                    </>
                  )}
                  <span style={{ marginLeft: '1rem', color: '#94a3b8' }}>
                    {new Date(req.createdAt).toLocaleDateString()} at{' '}
                    {new Date(req.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>

              {activeTab === 'received' && req.status === 'Pending' && (
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    onClick={() => handleAccept(req._id)}
                    className="btn btn-success btn-sm"
                    disabled={actionLoadingId === req._id}
                  >
                    {actionLoadingId === req._id ? 'Processing...' : 'Accept'}
                  </button>
                  <button
                    onClick={() => handleReject(req._id)}
                    className="btn btn-danger btn-sm"
                    disabled={actionLoadingId === req._id}
                  >
                    {actionLoadingId === req._id ? 'Processing...' : 'Reject'}
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyRequests;
