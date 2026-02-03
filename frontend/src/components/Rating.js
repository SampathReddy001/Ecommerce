/**
 * Rating Component
 * ─────────────────────────────────────────────────────────
 * Renders star icons based on a rating value (0-5).
 * Supports full stars, half stars, and empty stars.
 */
const Rating = ({ value = 0, count = 0, showCount = true }) => {
  const stars = [];

  for (let i = 1; i <= 5; i++) {
    if (value >= i) {
      stars.push(<i key={i} className="bi bi-star-fill star-filled"></i>);
    } else if (value >= i - 0.5) {
      stars.push(<i key={i} className="bi bi-star-half star-filled"></i>);
    } else {
      stars.push(<i key={i} className="bi bi-star star-empty"></i>);
    }
  }

  return (
    <div className="d-flex align-items-center gap-1 small">
      {stars}
      {showCount && <span className="text-muted ms-1">({count})</span>}
    </div>
  );
};

export default Rating;
