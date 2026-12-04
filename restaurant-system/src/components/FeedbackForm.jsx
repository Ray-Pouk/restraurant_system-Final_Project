
import { useEffect, useState } from "react";

// Customer submits feedback
function FeedbackForm({ order }) {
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
    <form onSubmit={handleSubmit}>
      <h3>How was your order?</h3>

      {error && <p role="alert">{error}</p>}

      {success && <p>Feedback submitted successfully!</p>}

      <label>Rating: </label>
      <select
        value={rating}
        onChange={(event) => setRating(Number(event.target.value))}
      >
        <option value={5}>5 - Excellent</option>
        <option value={4}>4 - Good</option>
        <option value={3}>3 - Okay</option>
        <option value={2}>2 - Poor</option>
        <option value={1}>1 - Terrible</option>
      </select>

      <textarea
        placeholder="Tell us more (optional)"
        value={comment}
        onChange={(event) => setComment(event.target.value)}
        rows={3}
      />

      <button type="submit" disabled={submitting}>
        {submitting ? "Submitting..." : "Submit Feedback"}
      </button>
    </form>
  );
}

export default FeedbackForm;
