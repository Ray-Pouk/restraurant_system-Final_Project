import { useCallback, useEffect, useState } from "react";

const ANALYTICS_URL = "http://localhost:5000/api/analytics";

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
        <h2 className="section-title">Analytics</h2>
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
  const maxDay = Math.max(1, ...days.map((day) => day.orders));
  const maxItem = popularItems[0]?.quantity ?? 0;
  const maxFeedback = Math.max(1, feedback.positive, feedback.neutral, feedback.negative);

  return (
    <div>
      <div className="section-header">
        <div>
          <h2 className="section-title">Analytics</h2>
          <p className="section-sub">
            How orders, items and feedback are trending.
          </p>
        </div>
        <button className="btn-outline" onClick={loadAnalytics}>
          ↻ Refresh
        </button>
      </div>

      {error && <p role="alert">{error}</p>}

      <div className="stat-grid">
        <div className="card stat-card">
          <p className="stat-label">Total orders</p>
          <p className="stat-value">{data.totalOrders}</p>
          <p className="stat-note">All time</p>
        </div>
        <div className="card stat-card">
          <p className="stat-label">Last 7 days</p>
          <p className="stat-value">{data.weekOrders}</p>
          <p className="stat-note">Orders placed</p>
        </div>
        <div className="card stat-card">
          <p className="stat-label">Revenue</p>
          <p className="stat-value">${data.revenue.toFixed(2)}</p>
          <p className="stat-note">Incl. GST</p>
        </div>
        <div className="card stat-card">
          <p className="stat-label">Average rating</p>
          <p className="stat-value">
            {feedback.total > 0 ? `${feedback.average.toFixed(1)} / 5` : "—"}
          </p>
          <p className="stat-note">
            From {feedback.total} review{feedback.total === 1 ? "" : "s"}
          </p>
        </div>
      </div>

      <div className="analytics-grid">
        <div className="card">
          <h3>Orders per day</h3>
          <div className="column-chart">
            {days.map((day) => (
              <div key={day.date} className="column">
                <span className="column-value">{day.orders}</span>
                <div className="column-track">
                  <div
                    className="column-bar"
                    style={{ height: `${(day.orders / maxDay) * 100}%` }}
                  />
                </div>
                <span className="column-label">{day.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h3>Most popular items</h3>
          {popularItems.length === 0 ? (
            <p className="empty-state">No orders yet.</p>
          ) : (
            popularItems.map((item) => (
              <div key={item.name} className="bar-row">
                <span>{item.name}</span>
                <div className="bar-track">
                  <div
                    className="bar-fill"
                    style={{ width: `${(item.quantity / maxItem) * 100}%` }}
                  />
                </div>
                <strong>{item.quantity}</strong>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="card feedback-card">
        <div>
          <h3>Customer feedback</h3>
          {feedback.total === 0 ? (
            <p className="empty-state">
              No feedback yet. Customers can rate an order from its tracking page.
            </p>
          ) : (
            <>
              <p className="big-rating">
                {feedback.average.toFixed(1)}{" "}
                <span>
                  / 5 from {feedback.total} review{feedback.total === 1 ? "" : "s"}
                </span>
              </p>

              {[
                ["Positive (4–5)", feedback.positive],
                ["Neutral (3)", feedback.neutral],
                ["Negative (1–2)", feedback.negative],
              ].map(([label, count]) => (
                <div key={label} className="bar-row">
                  <span>{label}</span>
                  <div className="bar-track">
                    <div
                      className="bar-fill bar-fill-olive"
                      style={{ width: `${(count / maxFeedback) * 100}%` }}
                    />
                  </div>
                  <strong>{count}</strong>
                </div>
              ))}
            </>
          )}
        </div>

        <div>
          <h3>Recent comments</h3>
          {feedback.recent.length === 0 ? (
            <p className="empty-state">No comments yet.</p>
          ) : (
            feedback.recent.map((review) => (
              <div key={review.id} className="comment-row">
                <span>
                  {review.comment ? `“${review.comment}”` : "No comment left"}
                </span>
                <span className="muted small">
                  {review.customerName} · {review.rating}/5 · order #{review.orderId}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default AdminAnalytics;
