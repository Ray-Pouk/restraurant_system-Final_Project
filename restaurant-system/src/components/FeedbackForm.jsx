
import { useEffect, useState } from "react";

const RATING_LABELS = {
  1: "1 – Terrible",
  2: "2 – Poor",
  3: "3 – Okay",
  4: "4 – Good",
  5: "5 – Excellent",
};

// Customer submits feedback
function FeedbackForm({ order, hideIntro = false }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [existing, setExisting] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  // Load existing feedback
  useEffect(() => {
    async function fetchFeedback() {
      try {
        const response = await fetch(
          `http://localhost:5000/api/feedback/${order.orderNumber}`,
          { credentials: "include" }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load feedback.");
        }

        setExisting(data);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    }

    fetchFeedback();
  }, [order.orderNumber]);

  // Submit feedback
  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const response = await fetch(
        "http://localhost:5000/api/feedback",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            orderId: order.orderNumber,
            rating,
            comment,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to submit feedback.");
      }

      setExisting({ rating, comment });
      setSuccess(true);
    } catch (error) {
      setError(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <p>Loading feedback...</p>;
  }

  if (existing) {
    return (
      <div role="status">
        <h3>Thanks for your feedback!</h3>
        <p>You rated this order {existing.rating}/5.</p>
        {existing.comment && <p>{existing.comment}</p>}
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="feedback-form">
      {!hideIntro && (
        <p className="muted">How was Order #{order.orderNumber}?</p>
      )}

      {error && <p role="alert">{error}</p>}

      {success && <p>Feedback submitted successfully!</p>}

      <p className="field-label">Rating</p>
      <div className="rating-row" role="radiogroup" aria-label="Rating">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={rating === n}
            className={`rating-dot${rating === n ? " active" : ""}`}
            onClick={() => setRating(n)}
          >
            {n}
          </button>
        ))}
      </div>

      <label className="field-label" htmlFor="feedback-comment">
        Tell us more (optional)
      </label>
      <textarea
        id="feedback-comment"
        value={comment}
        onChange={(event) => setComment(event.target.value)}
        rows={3}
      />

      <div className="feedback-actions">
        <button type="submit" disabled={submitting}>
          {submitting ? "Submitting..." : "Submit feedback"}
        </button>
        <span className="muted">{RATING_LABELS[rating]}</span>
      </div>
    </form>
  );
}

export default FeedbackForm;
