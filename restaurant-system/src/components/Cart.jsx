
import { calculateTotals } from "../data/pricing";

function Cart({ cart, totalItems, onRemove, onUpdateQuantity }) {
  const { subtotal, tax, total } = calculateTotals(cart);

  return (
    <div>
      <h2>Shopping Cart ({totalItems})</h2>

      {cart.length === 0 ? (
        <p>Your shopping cart is empty.</p>
      ) : (
        <>
          {cart.map((item) => (
            <div key={item.id} className="card">
              <h3>{item.name}</h3>

              <p>Price: ${item.price.toFixed(2)}</p>

              <p>
                Quantity: {item.quantity}
              </p>

              <p>
                Item Total: $
                {(item.price * item.quantity).toFixed(2)}
              </p>

              {/* Quantity Controls */}
              <button
                onClick={() => onUpdateQuantity(item.id, -1)}
              >
                -
              </button>

              <span> {item.quantity} </span>

              <button
                onClick={() => onUpdateQuantity(item.id, 1)}
              >
                +
              </button>

              {/* Remove Item */}
              <button
                onClick={() => onRemove(item.id)}
              >
                Remove
              </button>

              <hr />
            </div>
          ))}

          <p>Subtotal: ${subtotal.toFixed(2)}</p>
          <p>GST (5%): ${tax.toFixed(2)}</p>
          <h3>Total: ${total.toFixed(2)}</h3>
        </>
      )}
    </div>
  );
}

export default Cart;
