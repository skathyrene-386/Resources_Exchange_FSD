import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ResourceCard = ({ resource, onRequestExchange, onDelete }) => {
  const { user } = useAuth();

  const isOwner =
    user && resource.owner && (user._id === resource.owner._id || user._id === resource.owner);

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'Available':
        return 'badge badge-available';
      case 'Pending':
        return 'badge badge-pending';
      case 'Accepted':
        return 'badge badge-accepted';
      case 'Rejected':
        return 'badge badge-rejected';
      default:
        return 'badge';
    }
  };

  return (
    <div className="resource-card">
      <div>
        <div className="card-top">
          <h3 className="card-title">{resource.title}</h3>
          <span className={getStatusBadgeClass(resource.status)}>
            {resource.status}
          </span>
        </div>

        <p className="card-desc">{resource.description}</p>

        <div className="card-meta">
          <div className="card-meta-row">
            <span className="meta-label">Category:</span>
            <span className="meta-value">{resource.category}</span>
          </div>
          <div className="card-meta-row">
            <span className="meta-label">Condition:</span>
            <span className="meta-value">{resource.condition}</span>
          </div>
          <div className="card-meta-row">
            <span className="meta-label">Owner:</span>
            <span className="meta-value">
              {isOwner ? 'You' : resource.owner?.name || 'Unknown'}
            </span>
          </div>
        </div>
      </div>

      <div className="card-actions">
        <Link
          to={`/resources/${resource._id}`}
          className="btn btn-secondary btn-sm"
        >
          View Details
        </Link>

        {isOwner ? (
          <>
            <Link
              to={`/edit-resource/${resource._id}`}
              className="btn btn-outline btn-sm"
            >
              Edit
            </Link>
            <button
              onClick={() => onDelete(resource._id, resource.title)}
              className="btn btn-danger btn-sm"
            >
              Delete
            </button>
          </>
        ) : (
          <button
            onClick={() => onRequestExchange(resource)}
            className="btn btn-primary btn-sm"
            disabled={resource.status === 'Accepted'}
            title={
              resource.status === 'Accepted'
                ? 'This resource has already been exchanged'
                : 'Send exchange request'
            }
          >
            Request Exchange
          </button>
        )}
      </div>
    </div>
  );
};

export default ResourceCard;
