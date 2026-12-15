import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import OrderConfirmation from "../components/OrderConfirmation";
import OrderTracking from "../components/OrderTracking";
import FeedbackForm from "../components/FeedbackForm";

const REDIRECT_SECONDS = 15;

function OrderConfirmationPage({ order, onNewOrder }) {
  const [secondsLeft, setSecondsLeft] = useState(REDIRECT_SECONDS);
  const [paused, setPaused] = useState(false);

  // Count down, then go back to the menu
  useEffect(() => {
    if (!order || paused) return;

    if (secondsLeft <= 0) {
      onNewOrder();
      return;
    }

    const timer = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [order, paused, secondsLeft, onNewOrder]);

  if (!order) {
    return (
      <div className="empty-state">
        <p>No active order found.</p>
        <Link to="/menu" className="link-underline">Browse the menu</Link>
      </div>
    );
  }

  return (
    <div>
      <OrderConfirmation order={order} />

      <div className="order-detail-grid">
        <OrderConfirmation.Summary order={order} />
        <OrderTracking order={order} />
        <OrderConfirmation.Info order={order} />

        <section className="card detail-card">
          <h2>How was your order?</h2>
          <FeedbackForm order={order} hideIntro />
        </section>
      </div>

      <div className="new-order">
        <button type="button" className="link-button" onClick={onNewOrder}>
          Place another order
        </button>

        <span className="muted" role="status">
          {paused
            ? "Auto-redirect cancelled."
            : `Returning to the menu in ${secondsLeft}s.`}
        </span>
        {!paused && (
          <button type="button" className="link-button" onClick={() => setPaused(true)}>
            Stay on this page
          </button>
        )}
      </div>
    </div>
  );
}

export default OrderConfirmationPage;
