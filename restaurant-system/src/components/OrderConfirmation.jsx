// Green banner at the top of the order details page
function OrderConfirmation({ order }) {
  return (
    <header className="confirm-banner">
      <div className="confirm-check" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
      </div>

      <div className="confirm-text">
        <p className="eyebrow">Order details</p>
        <h1>Order confirmed!</h1>
        <p>Thank you, {order.customerName}. We’re getting your order ready.</p>
      </div>

      <div className="confirm-chips">
        <span className="chip chip-solid">Order #{order.orderNumber}</span>
        <span className="chip">{order.orderType}</span>
      </div>
    </header>
  );
}

// Items and totals (totals are calculated and saved by the server)
function Summary({ order }) {
  const { subtotal, tax, totalAmount } = order;

  return (
    <section className="card detail-card">
      <h2>Order summary</h2>

      <div className="order-items">
        {order.items.map((item) => (
          <div key={item.id} className="order-line">
            <span>{item.name} × {item.quantity}</span>
            <strong>${(item.price * item.quantity).toFixed(2)}</strong>
          </div>
        ))}
      </div>

      <div className="summary-line">
        <span>Subtotal</span>
        <span>${subtotal.toFixed(2)}</span>
      </div>
      <div className="summary-line">
        <span>GST (5%)</span>
        <span>${tax.toFixed(2)}</span>
      </div>
      <div className="summary-line summary-total">
        <strong>Total</strong>
        <strong className="grand-total">${totalAmount.toFixed(2)}</strong>
      </div>
    </section>
  );
}

function Info({ order }) {
  const isDelivery = order.orderType === "Delivery";

  return (
    <section className="card detail-card">
      <h2>Order information</h2>

      <dl className="info-grid">
        <div>
          <dt>Phone</dt>
          <dd>{order.phone}</dd>
        </div>
        <div>
          <dt>Order type</dt>
          <dd>{order.orderType}</dd>
        </div>
        {isDelivery && (
          <div className="info-wide">
            <dt>Delivery address</dt>
            <dd>{order.address}</dd>
          </div>
        )}
      </dl>

      <p className="muted">
        {isDelivery
          ? "We’ll bring it to your address. Pay when it arrives."
          : "Pick up at the counter. Pay when you collect."}
      </p>
    </section>
  );
}

OrderConfirmation.Summary = Summary;
OrderConfirmation.Info = Info;

export default OrderConfirmation;
