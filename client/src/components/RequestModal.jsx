import React, { useState } from 'react';
import AlertMessage from './AlertMessage';

const RequestModal = ({ resource, isOpen, onClose, onSubmit }) => {
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen || !resource) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validation
    if (!message.trim()) {
      setError('Please enter a message explaining what you would like to exchange.');
      return;
    }

    try {
      setLoading(true);
      await onSubmit(resource._id, message);
      setMessage('');
      onClose();
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to submit exchange request. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Request Exchange</h3>
          <button
            type="button"
            className="alert-close"
            onClick={onClose}
            aria-label="Close modal"
          >
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <p style={{ marginBottom: '1rem', color: '#475569' }}>
              Send an exchange proposal for <strong>{resource.title}</strong> to{' '}
              <strong>{resource.owner?.name || 'the owner'}</strong>.
            </p>

            <AlertMessage
              type="error"
              message={error}
              onClose={() => setError('')}
            />

            <div className="form-group">
              <label htmlFor="exchange-message" className="form-label">
                Your Proposal / Message <span style={{ color: '#ef4444' }}>*</span>
              </label>
              <textarea
                id="exchange-message"
                className="form-control"
                rows="4"
                placeholder="e.g., I have a Python Programming Book or semester notes I can exchange with you."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner" style={{ width: 16, height: 16 }}></span>
                  Sending...
                </>
              ) : (
                'Send Request'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RequestModal;
