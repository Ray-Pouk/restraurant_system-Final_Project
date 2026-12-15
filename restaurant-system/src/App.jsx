
import { Routes, Route, Navigate, useNavigate } from "react-router-dom";

// Importing Nav
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import PageLayout from "./components/PageLayout";
import AIAssistant from "./components/AIAssistant";

// Importing Pages
import Home from "./pages/Home";
import MenuPage from "./pages/MenuPage";
import CartPage from "./pages/CartPage";
import ReservationPage from "./pages/ReservationPage";
import ProfilePage from "./pages/ProfilePage";
import OrderConfirmationPage from "./pages/OrderConfirmationPage";
import LoginPage from "./pages/LoginPage";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminPage from "./pages/AdminPage";
import NotFound from "./pages/NotFound";
import useLocalStorage from "./hooks/useLocalStorage";
import { useState } from "react";
import { useRestaurant } from "./context/RestaurantContext";
import { useAuth } from "./context/AuthContext";
import { useNotify } from "./context/NotifyContext";

function App() {
  const { toast } = useNotify();
  // Cart is saved in localStorage so it survives a page refresh
  const [cart, setCart] = useLocalStorage("cart", []);
  const [order, setOrder] = useState(null);
  const [orderHistory, setOrderHistory] = useState([]);
  const navigate = useNavigate();
  const { updateOrderStatus: updateRestaurantOrderStatus } =
  useRestaurant();
  const { user } = useAuth();

  // Add items to cart
  function addToCart(item) {
    toast(`${item.name} added to cart.`, "success");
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


  // Save order in MySQL
  async function placeOrder(newOrder) {
    try {
      // Send order to backend
      const response = await fetch("http://localhost:5000/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          orderType: newOrder.orderType.toLowerCase(),
          deliveryAddress: newOrder.address,
          items: newOrder.items.map((item) => ({
            id: item.id,
            quantity: item.quantity,
          })),
        }),
      });

      const data = await response.json();

      // Check if order was saved
      if (!response.ok) {
        throw new Error(data.message || "Could not save order.");
      }

      // Prepare order confirmation
      const completedOrder = {
        ...newOrder,
        orderNumber: data.orderId,
        status: data.status,
        subtotal: data.subtotal,
        tax: data.tax,
        totalAmount: data.totalAmount,
      };

      setOrder(completedOrder);

      setOrderHistory((currentHistory) => [
        ...currentHistory,
        completedOrder,
      ]);

      // Clear cart after success
      setCart([]);

      navigate("/order-confirmation");

    } catch (error) {
      console.error("Order error:", error);
      toast(error.message, "error");
    }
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
      <Navbar cartCount={totalItems} />

      <Routes>
        <Route path="/" element={<Home onAddToCart={addToCart} />} />

        <Route element={<PageLayout />}>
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

          <Route path="/account" element={<Navigate to="/profile" replace />} />

          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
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

          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>

      <Footer />

      {/* Floating chat, available on every page */}
      <AIAssistant />
    </div>
  );

}

export default App;
