/**
 * Message Component
 * ─────────────────────────────────────────────────────────
 * Reusable alert message. Variants: success, danger, warning, info.
 */
const Message = ({ variant = 'info', children, onClose }) => (
  <div className={`alert alert-${variant} alert-dismissible fade show`} role="alert">
    {children}
    {onClose && (
      <button type="button" className="btn-close" onClick={onClose}></button>
    )}
  </div>
);

export default Message;
