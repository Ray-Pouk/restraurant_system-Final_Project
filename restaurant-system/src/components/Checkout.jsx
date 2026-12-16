
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { Link } from "react-router-dom";
import { calculateTotals } from "../data/pricing";

function Checkout({ cart, orderType, onPlaceOrder }) {
  const { subtotal, tax, total } = calculateTotals(cart);
  const { user } = useAuth();
  const [name, setName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [address, setAddress] = useState("");
  const [errors, setErrors] = useState({});

  function handleSubmit(event) {
    event.preventDefault();

    // Require customer login
    if (!user) {
      setErrors({
        login: "Please log in before placing your order.",
      });
      return;
    }

    const newErrors = {};
    const digits = phone.replace(/\D/g, "");
    if (digits.length < 10 || digits.length > 15) {
      newErrors.phone = "Enter a valid phone number (10-15 digits).";
    }
    if (orderType === "Delivery" && address.trim().length < 5) {
      newErrors.address = "Please enter a complete delivery address.";
    }
    if (cart.length === 0) {
      newErrors.cart = "Your cart is empty.";
    }
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    const order = {
      customerName: name.trim(),
      phone: phone.trim(),
      orderType: orderType,
      address: orderType === "Delivery" ? address.trim() : "",
      items: cart,
    };

    onPlaceOrder(order);
  }

  return (
    <aside className="card summary-card">
      <h2>Summary</h2>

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
        <strong>${total.toFixed(2)}</strong>
      </div>

      <form onSubmit={handleSubmit} className="summary-form">
        <p className="muted">
          {user
            ? `Ordering as ${user.name}.`
            : (
              <>
                Please <Link to="/login">log in</Link> to place your order.
              </>
            )}
        </p>

        {errors.login && <p role="alert">{errors.login}</p>}

        <input
          type="text"
          placeholder="Full name"
          aria-label="Full name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
        />

        <input
          type="tel"
          placeholder="Phone number"
          aria-label="Phone number"
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          required
        />
        {errors.phone && <p role="alert">{errors.phone}</p>}

        {orderType === "Delivery" && (
          <>
            <input
              type="text"
              placeholder="Delivery address"
              aria-label="Delivery address"
              value={address}
              onChange={(event) => setAddress(event.target.value)}
              required
            />
            {errors.address && <p role="alert">{errors.address}</p>}
          </>
        )}

        {errors.cart && <p role="alert">{errors.cart}</p>}

        <p className="muted">
          {orderType === "Pickup"
            ? "Pay at the counter when you pick up."
            : "Pay when your order is delivered."}
        </p>

        <button
          type="submit"
          className="btn-block"
          disabled={cart.length === 0 || !user}
        >
          Place order
        </button>
      </form>
    </aside>
  );
}

export default Checkout;
