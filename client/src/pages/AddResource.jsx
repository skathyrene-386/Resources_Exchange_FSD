import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { resourceAPI } from '../services/api';
import AlertMessage from '../components/AlertMessage';

const AddResource = () => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Books',
    condition: 'Good',
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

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

    if (!formData.title.trim()) {
      errs.title = 'Title is required';
    }
    if (!formData.description.trim()) {
      errs.description = 'Description is required';
    }
    if (!formData.category.trim()) {
      errs.category = 'Category is required';
    }
    if (!formData.condition.trim()) {
      errs.condition = 'Condition is required';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    if (!validate()) return;

    try {
      setLoading(true);
      await resourceAPI.create(formData);
      navigate('/');
    } catch (err) {
      setServerError(
        err.response?.data?.message || 'Failed to add resource. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '640px', margin: '1rem auto' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <Link to="/" style={{ fontSize: '0.9rem', color: '#64748b' }}>
          &larr; Back to Dashboard
        </Link>
        <h1 style={{ fontSize: '1.75rem', marginTop: '0.5rem' }}>Add a New Resource</h1>
        <p style={{ color: '#64748b' }}>
          List an academic book, material, or tool available for exchange.
        </p>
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
            <label className="form-label" htmlFor="res-title">
              Resource Title <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <input
              id="res-title"
              type="text"
              name="title"
              className="form-control"
              placeholder="e.g., Java Programming Book (8th Edition)"
              value={formData.title}
              onChange={handleChange}
              required
            />
            {errors.title && <div className="form-text-error">{errors.title}</div>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="res-category">
              Category <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <select
              id="res-category"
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
            <label className="form-label" htmlFor="res-condition">
              Condition <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <select
              id="res-condition"
              name="condition"
              className="form-control"
              value={formData.condition}
              onChange={handleChange}
              required
            >
              <option value="New">New (Unused / Pristine)</option>
              <option value="Like New">Like New (Barely used)</option>
              <option value="Good">Good (Minor wear, fully functional)</option>
              <option value="Fair">Fair (Noticeable wear, still usable)</option>
            </select>
            {errors.condition && (
              <div className="form-text-error">{errors.condition}</div>
            )}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="res-desc">
              Description <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <textarea
              id="res-desc"
              name="description"
              className="form-control"
              rows="4"
              placeholder="Describe what edition it is, subjects covered, condition notes, or exchange preferences..."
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
              disabled={loading}
              style={{ flex: 1 }}
            >
              {loading ? (
                <>
                  <span className="spinner" style={{ width: 16, height: 16 }}></span>
                  Saving Resource...
                </>
              ) : (
                'Add Resource'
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

export default AddResource;
