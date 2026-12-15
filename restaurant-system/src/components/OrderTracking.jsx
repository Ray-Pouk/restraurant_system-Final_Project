import { useState } from "react";
import { ORDER_STATUSES } from "../data/orderStatuses";

function describe(status, isDelivery) {
  switch (status) {
    case "Pending":
      return "We’ve received your order.";
    case "Preparing":
      return "The kitchen is cooking.";
    case "Ready":
      return isDelivery ? "Ready to go out for delivery." : "Ready for pickup at the counter.";
    default:
      return isDelivery ? "Delivered. Enjoy your meal." : "Picked up. Enjoy your meal.";
  }
}

// Read-only for customers: only the restaurant (admin) changes the status.
function OrderTracking({ order }) {
  const [status, setStatus] = useState(order.status);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const isDelivery = order.orderType === "Delivery";
  const currentIndex = ORDER_STATUSES.indexOf(status);

  async function refresh() {
    setRefreshing(true);
    setError("");

    try {
      const response = await fetch("http://localhost:5000/api/orders/my-orders", {
        credentials: "include",
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not refresh status.");
      }

      const latest = data.find((o) => o.order_id === order.orderNumber);
      if (latest) setStatus(latest.status);
    } catch (err) {
      setError(err.message);
    } finally {
      setRefreshing(false);
    }
  }

  return (
    <section className="card detail-card">
      <div className="tracking-head">
        <h2>Order tracking</h2>
        <span className={`status-badge status-${String(status).toLowerCase()}`}>
          {status}
        </span>
      </div>

      {status === "Cancelled" ? (
        <p className="muted">This order has been cancelled.</p>
      ) : (
        <ol className="tracking-steps">
          {ORDER_STATUSES.map((step, index) => {
            const state =
              index < currentIndex ? "done" : index === currentIndex ? "current" : "todo";

            return (
              <li key={step} className={`tracking-step ${state}`}>
                <span className="tracking-dot" aria-hidden="true" />
                <div>
                  <strong>{step}</strong>
                  <p>{describe(step, isDelivery)}</p>
                </div>
              </li>
            );
          })}
        </ol>
      )}

      {error && <p role="alert">{error}</p>}

      <div className="tracking-actions">
        <button type="button" className="btn-outline" onClick={refresh} disabled={refreshing}>
          ↻ {refreshing ? "Refreshing..." : "Refresh status"}
        </button>
        <span className="muted">Refresh to check for status updates.</span>
      </div>
    </section>
  );
}

export default OrderTracking;
