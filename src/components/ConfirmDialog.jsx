import { createPortal } from 'react-dom';

export default function ConfirmDialog({ message, confirmLabel = 'Delete', onConfirm, onCancel }) {
  return createPortal(
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onCancel()}>
      <div className="modal confirm-dialog">
        <div className="confirm-dialog-body">
          <span className="confirm-dialog-icon">⚠️</span>
          <p>{message}</p>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onCancel}>Cancel</button>
          <button className="btn btn-danger" onClick={onConfirm}>{confirmLabel}</button>
        </div>
      </div>
    </div>,
    document.body
  );
}
