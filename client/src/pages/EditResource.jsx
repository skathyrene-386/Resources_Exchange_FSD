import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { resourceAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import AlertMessage from '../components/AlertMessage';

const EditResource = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    condition: '',
    status: 'Available',
  });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');

  useEffect(() => {
    const fetchResource = async () => {
      try {
        setLoading(true);
        const res = await resourceAPI.getById(id);
        const resource = res.data.resource;

        // Verify ownership
        if (
          user &&
          resource.owner &&
          user._id !== resource.owner._id &&
          user._id !== resource.owner
        ) {
          setServerError('You are not authorized to edit this resource');
          return;
        }

        setFormData({
          title: resource.title || '',
          description: resource.description || '',
          category: resource.category || 'Books',
          condition: resource.condition || 'Good',
          status: resource.status || 'Available',
        });
      } catch (err) {
        setServerError(
          err.response?.data?.message || 'Failed to load resource details.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchResource();
  }, [id, user]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: '' });
    }
  };

  const validate = () => {
    const errs = {};
    if (!formData.title.trim()) errs.title = 'Title is required';
    if (!formData.description.trim()) errs.description = 'Description is required';
    if (!formData.category.trim()) errs.category = 'Category is required';
    if (!formData.condition.trim()) errs.condition = 'Condition is required';

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    if (!validate()) return;

    try {
      setSubmitting(true);
      await resourceAPI.update(id, formData);
      navigate('/');
    } catch (err) {
      setServerError(
        err.response?.data?.message || 'Failed to update resource. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading resource information...</p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '640px', margin: '1rem auto' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <Link to="/" style={{ fontSize: '0.9rem', color: '#64748b' }}>
          &larr; Back to Dashboard
        </Link>
        <h1 style={{ fontSize: '1.75rem', marginTop: '0.5rem' }}>Edit Resource</h1>
        <p style={{ color: '#64748b' }}>Update details for your listed resource.</p>
      </div>

      <div
        style={{
          background: 'white',
          padding: '2rem',
          borderRadius: '10px',
          border: '1px solid #e2e8f0',
          boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
        }}
      >
        <AlertMessage
          type="error"
          message={serverError}
          onClose={() => setServerError('')}
        />

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label className="form-label" htmlFor="edit-title">
              Resource Title <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <input
              id="edit-title"
              type="text"
              name="title"
              className="form-control"
              value={formData.title}
              onChange={handleChange}
              required
            />
            {errors.title && <div className="form-text-error">{errors.title}</div>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="edit-category">
              Category <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <select
              id="edit-category"
              name="category"
              className="form-control"
              value={formData.category}
              onChange={handleChange}
              required
            >
              <option value="Books">Books</option>
              <option value="Study Material">Study Material</option>
              <option value="Electronics">Electronics</option>
              <option value="Lab Equipment">Lab Equipment</option>
              <option value="Sports">Sports</option>
              <option value="Other">Other</option>
            </select>
            {errors.category && (
              <div className="form-text-error">{errors.category}</div>
            )}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="edit-condition">
              Condition <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <select
              id="edit-condition"
              name="condition"
              className="form-control"
              value={formData.condition}
              onChange={handleChange}
              required
            >
              <option value="New">New</option>
              <option value="Like New">Like New</option>
              <option value="Good">Good</option>
              <option value="Fair">Fair</option>
            </select>
            {errors.condition && (
              <div className="form-text-error">{errors.condition}</div>
            )}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="edit-status">
              Status
            </label>
            <select
              id="edit-status"
              name="status"
              className="form-control"
              value={formData.status}
              onChange={handleChange}
            >
              <option value="Available">Available</option>
              <option value="Pending">Pending</option>
              <option value="Accepted">Accepted</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="edit-desc">
              Description <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <textarea
              id="edit-desc"
              name="description"
              className="form-control"
              rows="4"
              value={formData.description}
              onChange={handleChange}
              required
            />
            {errors.description && (
              <div className="form-text-error">{errors.description}</div>
            )}
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
              style={{ flex: 1 }}
            >
              {submitting ? (
                <>
                  <span className="spinner" style={{ width: 16, height: 16 }}></span>
                  Updating...
                </>
              ) : (
                'Save Changes'
              )}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => navigate('/')}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditResource;
