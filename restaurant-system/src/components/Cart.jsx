function Cart({ cart, onRemove, onUpdateQuantity }) {
  return (
    <ul className="cart-list">
      {cart.map((item) => (
        <li key={item.id} className="cart-row">
          <div className="cart-row-info">
            <h3>{item.name}</h3>
            <p className="muted">${item.price.toFixed(2)} each</p>
          </div>

          <div className="qty-control">
            <button
              type="button"
              className="qty-btn"
              aria-label={`Decrease ${item.name}`}
              onClick={() => onUpdateQuantity(item.id, -1)}
            >
              −
            </button>
            <span className="qty-value">{item.quantity}</span>
            <button
              type="button"
              className="qty-btn"
              aria-label={`Increase ${item.name}`}
              onClick={() => onUpdateQuantity(item.id, 1)}
            >
              +
            </button>
          </div>

          <strong className="cart-row-total">
            ${(item.price * item.quantity).toFixed(2)}
          </strong>

          <button
            type="button"
            className="link-button"
            onClick={() => onRemove(item.id)}
          >
            Remove
          </button>
        </li>
      ))}
    </ul>
  );
}

export default Cart;
