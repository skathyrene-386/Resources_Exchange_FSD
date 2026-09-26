import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { resourceAPI, requestAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import RequestModal from '../components/RequestModal';
import AlertMessage from '../components/AlertMessage';

const ResourceDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const [resource, setResource] = useState(null);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState({ type: '', message: '' });
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    const fetchResource = async () => {
      try {
        setLoading(true);
        const res = await resourceAPI.getById(id);
        setResource(res.data.resource);
      } catch (err) {
        setAlert({
          type: 'error',
          message: err.response?.data?.message || 'Resource not found.',
        });
      } finally {
        setLoading(false);
      }
    };

    fetchResource();
  }, [id]);

  const isOwner =
    user && resource?.owner && (user._id === resource.owner._id || user._id === resource.owner);

  const handleDelete = async () => {
    if (!window.confirm(`Are you sure you want to delete "${resource.title}"?`)) {
      return;
    }

    try {
      await resourceAPI.delete(resource._id);
      navigate('/', { replace: true });
    } catch (err) {
      setAlert({
        type: 'error',
        message: err.response?.data?.message || 'Failed to delete resource.',
      });
    }
  };

  const handleRequestExchange = async (resourceId, message) => {
    const res = await requestAPI.create({ resourceId, message });
    setAlert({
      type: 'success',
      message: res.data.message || 'Exchange request sent successfully!',
    });
    // Update local resource status to Pending
    setResource((prev) => ({ ...prev, status: 'Pending' }));
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading resource details...</p>
      </div>
    );
  }

  if (!resource) {
    return (
      <div style={{ maxWidth: '600px', margin: '2rem auto' }}>
        <AlertMessage type="error" message={alert.message || 'Resource not found'} />
        <Link to="/" className="btn btn-secondary">
          &larr; Back to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '750px', margin: '1rem auto' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <Link to="/" style={{ fontSize: '0.9rem', color: '#64748b' }}>
          &larr; Back to Dashboard
        </Link>
      </div>

      <AlertMessage
        type={alert.type}
        message={alert.message}
        onClose={() => setAlert({ type: '', message: '' })}
      />

      <div
        style={{
          background: 'white',
          borderRadius: '12px',
          border: '1px solid #e2e8f0',
          padding: '2rem',
          boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', marginBottom: '1.25rem' }}>
          <h1 style={{ fontSize: '1.85rem', fontWeight: 700, color: '#0f172a' }}>
            {resource.title}
          </h1>
          <span className={`badge badge-${resource.status.toLowerCase()}`} style={{ fontSize: '0.85rem', padding: '0.3rem 0.75rem' }}>
            {resource.status}
          </span>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '1rem',
            background: '#f8fafc',
            padding: '1.25rem',
            borderRadius: '8px',
            marginBottom: '1.5rem',
          }}
        >
          <div>
            <span style={{ fontSize: '0.8rem', color: '#64748b', display: 'block' }}>
              Category
            </span>
            <strong style={{ fontSize: '1rem' }}>{resource.category}</strong>
          </div>
          <div>
            <span style={{ fontSize: '0.8rem', color: '#64748b', display: 'block' }}>
              Condition
            </span>
            <strong style={{ fontSize: '1rem' }}>{resource.condition}</strong>
          </div>
          <div>
            <span style={{ fontSize: '0.8rem', color: '#64748b', display: 'block' }}>
              Listed By
            </span>
            <strong style={{ fontSize: '1rem' }}>
              {isOwner ? 'You (Owner)' : resource.owner?.name || 'User'}
            </strong>
          </div>
          <div>
            <span style={{ fontSize: '0.8rem', color: '#64748b', display: 'block' }}>
              Contact
            </span>
            <span style={{ fontSize: '0.9rem', color: '#334155' }}>
              {resource.owner?.email || 'N/A'}
            </span>
          </div>
        </div>

        <div style={{ marginBottom: '2rem' }}>
          <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem', fontWeight: 600 }}>
            Description
          </h3>
          <p style={{ color: '#334155', lineHeight: '1.6', whiteSpace: 'pre-line' }}>
            {resource.description}
          </p>
        </div>

        <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '1.25rem', display: 'flex', gap: '0.75rem' }}>
          {isOwner ? (
            <>
              <Link to={`/edit-resource/${resource._id}`} className="btn btn-outline">
                Edit Resource
              </Link>
              <button onClick={handleDelete} className="btn btn-danger">
                Delete Resource
              </button>
            </>
          ) : (
            <button
              onClick={() => {
                if (!isAuthenticated) {
                  navigate('/login', { state: { from: { pathname: `/resources/${resource._id}` } } });
                } else {
                  setIsModalOpen(true);
                }
              }}
              className="btn btn-primary"
              disabled={resource.status === 'Accepted'}
            >
              {resource.status === 'Accepted'
                ? 'Resource Already Exchanged'
                : 'Request Exchange'}
            </button>
          )}
        </div>
      </div>

      <RequestModal
        resource={resource}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleRequestExchange}
      />
    </div>
  );
};

export default ResourceDetails;
