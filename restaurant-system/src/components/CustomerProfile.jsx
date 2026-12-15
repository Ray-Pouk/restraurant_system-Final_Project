import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import FeedbackForm from "./FeedbackForm";
import { useNotify } from "../context/NotifyContext";

function CustomerProfile() {
  const { toast } = useNotify();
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

  // Save preferences
  async function handlePreferencesSubmit(event) {
    event.preventDefault();

    const result = await updatePreferences(preferences);

    if (result) {
      setPreferencesSaved(false);
      toast(result, "error");
      return;
    }

    setPreferencesSaved(true);
    toast("Preferences saved.", "success");
  }

  // Save profile
  async function handleProfileSubmit(event) {
    event.preventDefault();

    const result = await updateProfile({
      name: profile.name.trim(),
      phone: profile.phone.trim(),
    });

    if (result) {
      toast(result, "error");
      return;
    }

    setIsEditing(false);
    toast("Profile updated.", "success");
  }

  const initials = (user.name || user.email || "?")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

  const DIETARY = [
    ["None", "No restrictions"],
    ["Vegetarian", "Vegetarian"],
    ["Vegan", "Vegan"],
    ["Gluten-Free", "Gluten-free"],
  ];
  const CATEGORIES = [
    ["All", "All categories"],
    ["Starters", "Starters"],
    ["Mains", "Mains"],
    ["Desserts", "Desserts"],
    ["Beverages", "Drinks"],
  ];

  function choose(name, value) {
    setPreferences((current) => ({ ...current, [name]: value }));
    setPreferencesSaved(false);
  }

  // Newest order is the one feedback is asked about
  const latestOrder = [...myOrders].sort(
    (a, b) => b.orderNumber - a.orderNumber
  )[0];

  return (
    <div className="profile-layout">
      <div className="profile-side">
      <aside className="card profile-card">
        <div className="profile-head">
          <div className="avatar" aria-hidden="true">{initials}</div>
          <div>
            <h2>{user.name}</h2>
            <span className="status-badge status-confirmed cap">{user.role}</span>
          </div>
        </div>

        {isEditing ? (
          <form onSubmit={handleProfileSubmit} className="profile-form">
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
            <button type="submit" className="btn-block">Save profile</button>
            <button
              type="button"
              className="btn-outline btn-block"
              onClick={() => setIsEditing(false)}
            >
              Cancel
            </button>
          </form>
        ) : (
          <>
            <dl className="profile-fields">
              <dt>Email</dt>
              <dd>{user.email}</dd>
              <dt>Phone</dt>
              <dd>{user.phone || "Not provided"}</dd>
              <dt>Account type</dt>
              <dd className="cap">{user.role}</dd>
            </dl>
            <button className="btn-block" onClick={() => setIsEditing(true)}>
              Edit profile
            </button>
          </>
        )}
      </aside>

      <section>
        <h2 className="section-title">My preferences</h2>
        <form className="card profile-panel" onSubmit={handlePreferencesSubmit}>
          <p className="muted">
            These pre-select your filters on the Menu page and guide the AI assistant.
          </p>

          <p className="field-label">Dietary requirements</p>
          <div className="pill-row">
            {DIETARY.map(([value, label]) => (
              <button
                key={value}
                type="button"
                className={`pill${preferences.dietary === value ? " active" : ""}`}
                onClick={() => choose("dietary", value)}
              >
                {label}
              </button>
            ))}
          </div>

          <p className="field-label">Favourite menu category</p>
          <div className="pill-row">
            {CATEGORIES.map(([value, label]) => (
              <button
                key={value}
                type="button"
                className={`pill${preferences.favoriteCategory === value ? " active" : ""}`}
                onClick={() => choose("favoriteCategory", value)}
              >
                {label}
              </button>
            ))}
          </div>

          <button type="submit">Save preferences</button>
          {preferencesSaved && <span role="status" className="saved-note">Preferences saved!</span>}
        </form>
      </section>
      </div>

      <div className="profile-main">
        <section>
          <h2 className="section-title">Order history</h2>

          {ordersLoading ? (
            <div className="profile-orders" aria-busy="true">
              <div className="skeleton-card" />
              <div className="skeleton-card" />
            </div>
          ) : ordersError ? (
            <p role="alert">{ordersError}</p>
          ) : myOrders.length > 0 ? (
            <div className="profile-orders">
              {myOrders.map((order) => (
                <div key={order.orderNumber} className="card order-card">
                  <div className="order-card-head">
                    <h3>Order #{order.orderNumber}</h3>
                    <span className={`status-badge status-${String(order.status).toLowerCase()}`}>
                      {order.status}
                    </span>
                  </div>

                  <div className="order-items">
                    {order.items.map((item) => (
                      <div key={item.id} className="order-line">
                        <span>{item.quantity} × {item.name}</span>
                        <span>${(item.price * item.quantity).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>

                  <div className="order-total">
                    <span className="muted">Total (incl. GST)</span>
                    <strong>${order.totalAmount.toFixed(2)}</strong>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">You haven't placed any orders yet.</div>
          )}
        </section>

        {latestOrder && (
          <section>
            <h2 className="section-title">Share your feedback</h2>
            <div className="card profile-panel">
              <FeedbackForm key={latestOrder.orderNumber} order={latestOrder} />
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

export default CustomerProfile;
