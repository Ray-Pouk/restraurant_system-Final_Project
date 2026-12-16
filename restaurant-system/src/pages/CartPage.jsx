import { useState } from "react";
import { Link } from "react-router-dom";
import Cart from "../components/Cart";
import Checkout from "../components/Checkout";

const ORDER_TYPES = ["Pickup", "Delivery"];

function CartPage({ cart, onRemove, onUpdateQuantity, onPlaceOrder }) {
  const [orderType, setOrderType] = useState("Pickup");

  return (
    <div>
      <p className="eyebrow">Checkout</p>
      <h1 className="page-title">Your order</h1>

      {cart.length === 0 ? (
        <div className="empty-state">
          <p>Your shopping cart is empty.</p>
          <Link to="/menu" className="link-underline">Browse the menu</Link>
        </div>
      ) : (
        <div className="cart-layout">
          <div>
            <div className="pill-row" role="radiogroup" aria-label="Order type">
              {ORDER_TYPES.map((type) => (
                <button
                  key={type}
                  type="button"
                  role="radio"
                  aria-checked={orderType === type}
                  className={`pill${orderType === type ? " active" : ""}`}
                  onClick={() => setOrderType(type)}
                >
                  {type}
                </button>
              ))}
            </div>

            <Cart
              cart={cart}
              onRemove={onRemove}
              onUpdateQuantity={onUpdateQuantity}
            />

            <Link to="/menu" className="link-underline">Add more dishes</Link>
          </div>

          <Checkout
            cart={cart}
            orderType={orderType}
            onPlaceOrder={onPlaceOrder}
          />
        </div>
      )}
    </div>
  );
}

export default CartPage;
