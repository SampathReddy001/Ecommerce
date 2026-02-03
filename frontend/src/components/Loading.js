/**
 * Loading Component
 * ─────────────────────────────────────────────────────────
 * Reusable loading spinner. Used while data is being fetched.
 */
const Loading = () => (
  <div className="spinner-overlay">
    <div className="spinner-border text-primary" role="status">
      <span className="visually-hidden">Loading...</span>
    </div>
  </div>
);

export default Loading;
