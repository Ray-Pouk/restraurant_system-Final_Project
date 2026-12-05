import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import OrderTracking from "./OrderTracking";

function CustomerAccount() {
  const { user, updateProfile, updatePreferences } = useAuth();

  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [ordersError, setOrdersError] = useState("");

  const [isEditing, setIsEditing] = useState(false);

  const [profile, setProfile] = useState({
    name: user.name || "",
    phone: user.phone || "",
  });

  const [preferences, setPreferences] = useState({
    dietary: user.preferences?.dietary || "None",
    favoriteCategory: user.preferences?.favoriteCategory || "All",
  });

  const [preferencesSaved, setPreferencesSaved] = useState(false);

  // Customers only ever see their own orders
  const myOrders = orders.filter((order) => order.userId === user.id);

  // Load customer orders
  useEffect(() => {
    async function fetchOrders() {
      try {
        const response = await fetch(
          "http://localhost:5000/api/orders/my-orders",
          {
            credentials: "include",
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load orders.");
        }

        // Convert database orders
        const formattedOrders = data.map((order) => ({
          ...order,
          orderNumber: order.order_id,
          userId: order.user_id,
          orderType: order.order_type,
          totalAmount: Number(order.total_amount),
          deliveryAddress: order.delivery_address,
          createdAt: order.created_at,

          items: order.items.map((item) => ({
            ...item,
            id: item.item_id,
            price: Number(item.item_price),
          })),
        }));

        setOrders(formattedOrders);

      } catch (error) {
        setOrdersError(error.message);
      } finally {
        setOrdersLoading(false);
      }
    }

    fetchOrders();
  }, []);

  function handleProfileChange(event) {
    const { name, value } = event.target;
    setProfile((current) => ({ ...current, [name]: value }));
  }

  // Change preferences
  function handlePreferenceChange(event) {
    const { name, value } = event.target;

    setPreferences((current) => ({
      ...current,
      [name]: value,
    }));

    setPreferencesSaved(false);
  }

  // Save preferences
  async function handlePreferencesSubmit(event) {
    event.preventDefault();

    const result = await updatePreferences(preferences);

    if (result) {
      setPreferencesSaved(false);
      alert(result);
      return;
    }

    setPreferencesSaved(true);
  }

  // Save profile
  async function handleProfileSubmit(event) {
    event.preventDefault();

    const result = await updateProfile({
      name: profile.name.trim(),
      phone: profile.phone.trim(),
    });

    if (result) {
      alert(result);
      return;
    }

    setIsEditing(false);
  }

  return (
    <div>
      <h2>Customer Account</h2>

      {isEditing ? (
        <form onSubmit={handleProfileSubmit}>
          <input
            type="text"
            name="name"
            placeholder="Full Name"
            value={profile.name}
            onChange={handleProfileChange}
            required
          />
          <input
            type="tel"
            name="phone"
            placeholder="Phone Number"
            value={profile.phone}
            onChange={handleProfileChange}
          />
          <button type="submit">Save Profile</button>
          <button type="button" onClick={() => setIsEditing(false)}>
            Cancel
          </button>
        </form>
      ) : (
        <div>
          <p>Name: {user.name}</p>
          <p>Email: {user.email}</p>
          <p>Phone: {user.phone || "Not provided"}</p>
          <p>Account type: {user.role}</p>
          <button onClick={() => setIsEditing(true)}>Edit Profile</button>
        </div>
      )}

      <div>
        <h2>My Order History</h2>

        {ordersLoading ? (
          <p>Loading your orders...</p>
        ) : ordersError ? (
          <p>{ordersError}</p>
        ) : myOrders.length > 0 ? (
          myOrders.map((order) => (
            <div key={order.orderNumber} className="card">
              <h3>Order #{order.orderNumber}</h3>

              <h4>Items Ordered:</h4>

              {order.items.map((item) => (
                <p key={item.id}>
                  {item.name} x {item.quantity} - $
                  {(item.price * item.quantity).toFixed(2)}
                </p>
              ))}

              <p>
                <strong>Total (incl. GST): ${order.totalAmount.toFixed(2)}</strong>
              </p>

              <OrderTracking order={order} />
            </div>
          ))
        ) : (
          <p>You haven't placed any orders yet.</p>
        )}
      </div>

      <div>
        <h2>My Preferences</h2>
        <p>These pre-select your filters on the Menu page and guide the AI assistant.</p>

        <form onSubmit={handlePreferencesSubmit}>
          <label>Dietary Requirements:</label>
          <select
            name="dietary"
            value={preferences.dietary}
            onChange={handlePreferenceChange}
          >
            <option value="None">No Restrictions</option>
            <option value="Vegetarian">Vegetarian</option>
            <option value="Vegan">Vegan</option>
            <option value="Gluten-Free">Gluten-Free</option>
          </select>

          <br />

          <label>Favourite Menu Category:</label>
          <select
            name="favoriteCategory"
            value={preferences.favoriteCategory}
            onChange={handlePreferenceChange}
          >
            <option value="All">All Categories</option>
            <option value="Starters">Starters</option>
            <option value="Mains">Mains</option>
            <option value="Desserts">Desserts</option>
            <option value="Beverages">Beverages</option>
          </select>

          <br />

          <button type="submit">Save Preferences</button>
        </form>

        {preferencesSaved && <p role="status">Preferences saved!</p>}
      </div>
    </div>
  );
}

export default CustomerAccount;
