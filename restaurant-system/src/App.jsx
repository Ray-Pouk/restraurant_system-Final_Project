
import { useState } from "react";
import { Routes, Route, useNavigate } from "react-router-dom";

// Importing Nav
import Navbar from "./components/Navbar";

// Importing Pages
import Home from "./pages/Home";
import MenuPage from "./pages/MenuPage";
import CartPage from "./pages/CartPage";
import ReservationPage from "./pages/ReservationPage";
import AccountPage from "./pages/AccountPage";
import OrderConfirmationPage from "./pages/OrderConfirmationPage";
import LoginPage from "./pages/LoginPage";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminPage from "./pages/AdminPage";
import { useRestaurant } from "./context/RestaurantContext";
import { useAuth } from "./context/AuthContext";

function App() {
  const [cart, setCart] = useState([]);
  const [order, setOrder] = useState(null);
  const [orderHistory, setOrderHistory] = useState([]);
  const navigate = useNavigate();
  const { addOrder, updateOrderStatus: updateRestaurantOrderStatus } =
    useRestaurant();
  const { user } = useAuth();

  // Add items to cart
  function addToCart(item) {
    setCart((currentCart) => {
      const existingItem = currentCart.find(
        (cartItem) => cartItem.id === item.id
      );

      // If the item already exists in the cart, increase its quantity
      if (existingItem) {
        return currentCart.map((cartItem) =>
          cartItem.id === item.id
            ? { ...cartItem, quantity: cartItem.quantity + 1 }
            : cartItem
        );
      }

      return [...currentCart, { ...item, quantity: 1 }];
    });
  }

  // Remove an item from cart
  function removeFromCart(itemId) {
    setCart((currentCart) =>
      currentCart.filter((item) => item.id !== itemId)
    );
  }

  // Increase or decrease quantity
  function updateQuantity(itemId, amount) {
    setCart((currentCart) =>
      currentCart
        .map((item) =>
          item.id === itemId
            ? { ...item, quantity: item.quantity + amount }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }

  // Place an order
  function placeOrder(newOrder) {
    const completedOrder = addOrder({
      ...newOrder,

      // Save customer information
      userId: user?.id || null,
      customerName: user?.name || newOrder.customerName,
    });

    // Update order state and history
    setOrder(completedOrder);
    setOrderHistory((currentHistory) => [
      ...currentHistory,
      completedOrder,
    ]);

    setCart([]);
  }

  // Update order status
  function updateOrderStatus(newStatus) {
    if (!order) return;

    // Update shared order data
    updateRestaurantOrderStatus(order.orderNumber, newStatus);

    // Update confirmation page
    setOrder((currentOrder) => ({
      ...currentOrder,
      status: newStatus,
    }));
  }

  // Calculate total number of items
  const totalItems = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  // Render the application
  return (
    <div>
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />

        <Route
          path="/login"
          element={<LoginPage />}
        />

        <Route
          path="/menu"
          element={<MenuPage onAddToCart={addToCart} />}
        />

        <Route
          path="/cart"
          element={
            <CartPage
              cart={cart}
              totalItems={totalItems}
              onRemove={removeFromCart}
              onUpdateQuantity={updateQuantity}
              onPlaceOrder={placeOrder}
            />
          }
        />

        <Route
          path="/reservations"
          element={<ReservationPage />}
        />

        <Route
          path="/account"
          element={
            <ProtectedRoute>
              <AccountPage orders={orderHistory} />
            </ProtectedRoute>
          }
        />

        <Route
          path="/order-confirmation"
          element={
            <OrderConfirmationPage
              order={order}
              onNewOrder={() => {
                setOrder(null);
                navigate("/menu");
              }}
              onUpdateStatus={updateOrderStatus}
            />
          }
        />

        <Route
          path="/admin"
          element={
            <ProtectedRoute adminOnly>
              <AdminPage />
            </ProtectedRoute>
          }
        />
      </Routes>
    </div>
  );

}

export default App;
