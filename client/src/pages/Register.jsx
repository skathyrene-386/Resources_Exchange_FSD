import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AlertMessage from '../components/AlertMessage';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  const { register } = useAuth();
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

    if (!formData.name.trim()) {
      errs.name = 'Full name is required';
    }

    if (!formData.email.trim()) {
      errs.email = 'Email address is required';
    } else if (!/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/.test(formData.email)) {
      errs.email = 'Please enter a valid email address';
    }

    if (!formData.password) {
      errs.password = 'Password is required';
    } else if (formData.password.length < 6) {
      errs.password = 'Password must be at least 6 characters long';
    }

    if (formData.password !== formData.confirmPassword) {
      errs.confirmPassword = 'Passwords do not match';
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
      await register(formData.name, formData.email, formData.password);
      navigate('/');
    } catch (err) {
      setServerError(
        err.response?.data?.message || 'Registration failed. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-header">
        <h2>Create Account</h2>
        <p>Join ResourceX to share and exchange resources</p>
      </div>

      <AlertMessage
        type="error"
        message={serverError}
        onClose={() => setServerError('')}
      />

      <form onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label className="form-label" htmlFor="register-name">
            Full Name <span style={{ color: '#ef4444' }}>*</span>
          </label>
          <input
            id="register-name"
            type="text"
            name="name"
            className="form-control"
            placeholder="Anjali Sharma"
            value={formData.name}
            onChange={handleChange}
            required
          />
          {errors.name && <div className="form-text-error">{errors.name}</div>}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="register-email">
            Email Address <span style={{ color: '#ef4444' }}>*</span>
          </label>
          <input
            id="register-email"
            type="email"
            name="email"
            className="form-control"
            placeholder="anjali@example.com"
            value={formData.email}
            onChange={handleChange}
            required
          />
          {errors.email && <div className="form-text-error">{errors.email}</div>}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="register-password">
            Password <span style={{ color: '#ef4444' }}>*</span>
          </label>
          <input
            id="register-password"
            type="password"
            name="password"
            className="form-control"
            placeholder="Min. 6 characters"
            value={formData.password}
            onChange={handleChange}
            required
          />
          {errors.password && (
            <div className="form-text-error">{errors.password}</div>
          )}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="register-confirm">
            Confirm Password <span style={{ color: '#ef4444' }}>*</span>
          </label>
          <input
            id="register-confirm"
            type="password"
            name="confirmPassword"
            className="form-control"
            placeholder="Re-enter password"
            value={formData.confirmPassword}
            onChange={handleChange}
            required
          />
          {errors.confirmPassword && (
            <div className="form-text-error">{errors.confirmPassword}</div>
          )}
        </div>

        <button
          type="submit"
          className="btn btn-primary"
          style={{ width: '100%', marginTop: '0.5rem' }}
          disabled={loading}
        >
          {loading ? (
            <>
              <span className="spinner" style={{ width: 16, height: 16 }}></span>
              Creating Account...
            </>
          ) : (
            'Register'
          )}
        </button>
      </form>

      <div className="auth-footer">
        Already have an account?{' '}
        <Link to="/login" style={{ fontWeight: 600 }}>
          Login
        </Link>
      </div>
    </div>
  );
};

export default Register;
