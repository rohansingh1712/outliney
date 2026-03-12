import React from 'react';

const ConfirmModal = ({ isOpen, title, message, onConfirm, onCancel }) => {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <h2 className="modal-title">{title}</h2>
        <p className="modal-message">{message}</p>
        <div className="modal-actions">
          <button className="modal-button modal-button-cancel" onClick={onCancel}>
            Cancel
          </button>
          <button className="modal-button modal-button-confirm" onClick={onConfirm}>
            Clear All
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;
