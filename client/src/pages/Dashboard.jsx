import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { resourceAPI, requestAPI } from '../services/api';
import ResourceCard from '../components/ResourceCard';
import RequestModal from '../components/RequestModal';
import AlertMessage from '../components/AlertMessage';

const Dashboard = () => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [showOnlyMine, setShowOnlyMine] = useState(false);

  // Notifications
  const [alert, setAlert] = useState({ type: '', message: '' });

  // Modal State
  const [selectedResource, setSelectedResource] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchResources = async () => {
    try {
      setLoading(true);
      const params = {};
      if (categoryFilter !== 'All') params.category = categoryFilter;
      if (searchTerm.trim()) params.search = searchTerm.trim();
      if (showOnlyMine) params.mine = 'true';

      const response = await resourceAPI.getAll(params);
      setResources(response.data.resources || []);
    } catch (err) {
      setAlert({
        type: 'error',
        message: err.response?.data?.message || 'Failed to load resources.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResources();
  }, [categoryFilter, showOnlyMine]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchResources();
  };

  // Delete Resource Handler
  const handleDeleteResource = async (id, title) => {
    if (!window.confirm(`Are you sure you want to delete "${title}"?`)) {
      return;
    }

    try {
      await resourceAPI.delete(id);
      setAlert({
        type: 'success',
        message: `Resource "${title}" deleted successfully.`,
      });
      // Refresh list
      setResources((prev) => prev.filter((r) => r._id !== id));
    } catch (err) {
      setAlert({
        type: 'error',
        message: err.response?.data?.message || 'Failed to delete resource.',
      });
    }
  };

  // Open Request Modal
  const handleOpenRequestModal = (resource) => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: '/' } } });
      return;
    }
    setSelectedResource(resource);
    setIsModalOpen(true);
  };

  // Submit Exchange Request
  const handleSubmitRequest = async (resourceId, message) => {
    const res = await requestAPI.create({ resourceId, message });
    setAlert({
      type: 'success',
      message: res.data.message || 'Exchange request sent successfully!',
    });
    // Refresh resource list to reflect status update if changed
    fetchResources();
  };

  return (
    <div>
      {/* Dashboard Top Header */}
      <div className="dashboard-header">
        <div className="dashboard-title">
          <h1>Campus Resource Exchange</h1>
          <p>
            {isAuthenticated
              ? `Welcome back, ${user?.name}! Browse or share academic resources.`
              : 'Sign in to exchange books, equipment, and study materials.'}
          </p>
        </div>

        <div className="dashboard-actions">
          {isAuthenticated ? (
            <>
              <Link to="/add-resource" className="btn btn-primary">
                + Add Resource
              </Link>
              <Link to="/my-requests" className="btn btn-secondary">
                My Requests
              </Link>
            </>
          ) : (
            <Link to="/login" className="btn btn-primary">
              Login to Exchange
            </Link>
          )}
        </div>
      </div>

      {/* Alert Banner */}
      <AlertMessage
        type={alert.type}
        message={alert.message}
        onClose={() => setAlert({ type: '', message: '' })}
      />

      {/* Filter and Search Controls */}
      <div className="filters-bar">
        <form
          onSubmit={handleSearchSubmit}
          style={{ display: 'flex', flex: 1, gap: '0.5rem' }}
        >
          <input
            type="text"
            className="form-control filter-input"
            placeholder="Search by title or description..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button type="submit" className="btn btn-secondary">
            Search
          </button>
        </form>

        <select
          className="form-control filter-select"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
        >
          <option value="All">All Categories</option>
          <option value="Books">Books</option>
          <option value="Study Material">Study Material</option>
          <option value="Electronics">Electronics</option>
          <option value="Lab Equipment">Lab Equipment</option>
          <option value="Sports">Sports</option>
          <option value="Other">Other</option>
        </select>

        {isAuthenticated && (
          <button
            type="button"
            className={`btn ${showOnlyMine ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setShowOnlyMine(!showOnlyMine)}
          >
            {showOnlyMine ? 'Showing: My Resources' : 'Filter: My Resources'}
          </button>
        )}
      </div>

      {/* Resource Grid Section */}
      <div style={{ marginBottom: '1.25rem' }}>
        <h2 style={{ fontSize: '1.35rem', fontWeight: 600 }}>
          {showOnlyMine ? 'My Added Resources' : 'Available Resources'}
        </h2>
      </div>

      {loading ? (
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading resources...</p>
        </div>
      ) : resources.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📦</div>
          <h3>No Resources Found</h3>
          <p>
            {searchTerm || categoryFilter !== 'All' || showOnlyMine
              ? 'Try adjusting your search filters or category.'
              : 'Be the first to share an academic resource with your peers!'}
          </p>
          {isAuthenticated && (
            <Link to="/add-resource" className="btn btn-primary">
              + Add a Resource Now
            </Link>
          )}
        </div>
      ) : (
        <div className="resource-grid">
          {resources.map((res) => (
            <ResourceCard
              key={res._id}
              resource={res}
              onRequestExchange={handleOpenRequestModal}
              onDelete={handleDeleteResource}
            />
          ))}
        </div>
      )}

      {/* Request Modal */}
      <RequestModal
        resource={selectedResource}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSubmitRequest}
      />
    </div>
  );
};

export default Dashboard;
