import { useCallback, useEffect, useState } from "react";

const ANALYTICS_URL = "http://localhost:5000/api/analytics";

// A simple horizontal bar sized relative to the largest value
function Bar({ value, max }) {
  const width = max > 0 ? (value / max) * 100 : 0;
  return (
    <span
      style={{
        display: "inline-block",
        height: "12px",
        width: `${width}%`,
        maxWidth: "250px",
        minWidth: value > 0 ? "4px" : 0,
        background: "#b5451b",
        verticalAlign: "middle",
      }}
    />
  );
}

function AdminAnalytics() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  // Load the figures from MySQL
  const loadAnalytics = useCallback(async () => {
    try {
      const response = await fetch(ANALYTICS_URL, { credentials: "include" });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load analytics.");
      }

      setData(result);
      setError("");
    } catch (requestError) {
      setError(requestError.message);
    }
  }, []);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  if (!data) {
    return (
      <div>
        <h2>Analytics</h2>
        {error ? (
          <>
            <p role="alert">{error}</p>
            <button onClick={loadAnalytics}>Try Again</button>
          </>
        ) : (
          <p>Loading analytics...</p>
        )}
      </div>
    );
  }

  const { days, popularItems, feedback } = data;
  const maxDay = Math.max(...days.map((day) => day.orders));
  const maxItem = popularItems[0]?.quantity ?? 0;

  return (
    <div>
      <h2>Analytics</h2>

      <button onClick={loadAnalytics}>Refresh</button>
      {error && <p role="alert">{error}</p>}

      <p>
        Total orders: <strong>{data.totalOrders}</strong> · Last 7 days:{" "}
        <strong>{data.weekOrders}</strong> · Revenue (incl. GST):{" "}
        <strong>${data.revenue.toFixed(2)}</strong>
      </p>

      <h3>Orders per Day (last 7 days)</h3>
      {days.map((day) => (
        <div key={day.date}>
          {day.label}: <Bar value={day.orders} max={maxDay} /> {day.orders}
        </div>
      ))}

      <h3>Most Popular Items</h3>
      {popularItems.length === 0 ? (
        <p>No orders yet.</p>
      ) : (
        popularItems.map((item) => (
          <div key={item.name}>
            {item.name}: <Bar value={item.quantity} max={maxItem} />{" "}
            {item.quantity} ordered
          </div>
        ))
      )}

      <h3>Customer Feedback</h3>
      {feedback.total === 0 ? (
        <p>No feedback yet. Customers can rate an order from its tracking page.</p>
      ) : (
        <>
          <p>
            Average rating: <strong>{feedback.average.toFixed(1)} / 5</strong>{" "}
            from {feedback.total} review{feedback.total === 1 ? "" : "s"}
          </p>
          <p>
            Positive (4-5): {feedback.positive} · Neutral (3):{" "}
            {feedback.neutral} · Negative (1-2): {feedback.negative}
          </p>

          <h4>Recent comments</h4>
          {feedback.recent.map((review) => (
            <p key={review.id}>
              {"★".repeat(review.rating)}
              {"☆".repeat(5 - review.rating)} {review.customerName} (order #
              {review.orderId}){review.comment ? `: "${review.comment}"` : ""}
            </p>
          ))}
        </>
      )}
    </div>
  );
}

export default AdminAnalytics;
