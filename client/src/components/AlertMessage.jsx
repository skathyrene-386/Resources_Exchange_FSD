import React from 'react';

const AlertMessage = ({ type = 'error', message, onClose }) => {
  if (!message) return null;

  const alertClass = type === 'success' ? 'alert alert-success' : 'alert alert-error';

  return (
    <div className={alertClass} role="alert">
      <span>
        {type === 'success' ? '✅ ' : '❌ '}
        {message}
      </span>
      {onClose && (
        <button
          type="button"
          className="alert-close"
          onClick={onClose}
          aria-label="Close"
        >
          &times;
        </button>
      )}
    </div>
  );
};

export default AlertMessage;
