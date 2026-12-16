
import { useEffect, useState } from "react";
import { ORDER_STATUSES } from "../../data/orderStatuses";
import { useNotify } from "../../context/NotifyContext";

function AdminOrders() {
  const { toast } = useNotify();
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load all database orders
  useEffect(() => {
    async function fetchOrders() {
      try {
        const response = await fetch(
          "http://localhost:5000/api/orders/admin",
          { credentials: "include" }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load orders.");
        }

        setOrders(data);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    }

    fetchOrders();
  }, []);

  // Save status to MySQL
  async function handleStatusChange(orderId, status) {
    try {
      const response = await fetch(
        `http://localhost:5000/api/orders/${orderId}/status`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ status }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update status.");
      }

      setOrders((current) =>
        current.map((order) =>
          order.order_id === orderId
            ? { ...order, status }
            : order
        )
      );
    } catch (error) {
      toast(error.message, "error");
    }
  }

  const allStatuses = [...ORDER_STATUSES, "Cancelled"];

  // How many orders are in each status (for the filter pills)
  function countFor(status) {
    return status === "All"
      ? orders.length
      : orders.filter((order) => order.status === status).length;
  }

  // Filter orders by status
  const visible = orders.filter(
    (order) => filter === "All" || order.status === filter
  );

  return (
    <div>
      <div className="section-header">
        <div>
          <h2 className="section-title">Manage orders</h2>
          <p className="section-sub">
            Move each order through the kitchen. Totals include GST.
          </p>
        </div>

        <div className="pill-row">
          {["All", ...allStatuses].map((status) => (
            <button
              key={status}
              type="button"
              className={`pill pill-sm${filter === status ? " active" : ""}`}
              onClick={() => setFilter(status)}
            >
              {status} ({countFor(status)})
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <p>Loading orders...</p>
      ) : error ? (
        <p role="alert">{error}</p>
      ) : visible.length === 0 ? (
        <p className="empty-state">No orders to show.</p>
      ) : (
        <div className="order-grid">
          {visible.map((order) => (
            <div key={order.order_id} className="card order-card">
              <div className="order-card-head">
                <h3>Order #{order.order_id}</h3>
                <span className={`status-badge status-${order.status.toLowerCase()}`}>
                  {order.status}
                </span>
              </div>

              <p className="order-meta">
                {order.customer_name || "Customer"} ·{" "}
                <span className="cap">{order.order_type}</span>
                {order.customer_phone ? ` · ${order.customer_phone}` : ""}
              </p>

              <p className="order-meta">
                {order.user_id ? "Account order" : "Guest order"}
                {order.order_type === "delivery" && order.delivery_address
                  ? ` · ${order.delivery_address}`
                  : ""}
              </p>

              <div className="order-items">
                {(order.items || []).map((item) => (
                  <div key={item.item_id} className="order-line">
                    <span>
                      {item.quantity} × {item.name}
                    </span>
                    <span className="muted">
                      ${(Number(item.item_price) * Number(item.quantity)).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="order-total">
                <span className="muted">Total (incl. GST)</span>
                <strong>${Number(order.total_amount).toFixed(2)}</strong>
              </div>

              <p className="field-label">Update status</p>
              <div className="pill-row">
                {allStatuses.map((status) => (
                  <button
                    key={status}
                    type="button"
                    className={`pill pill-sm${order.status === status ? " active" : ""}`}
                    onClick={() => handleStatusChange(order.order_id, status)}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default AdminOrders;
