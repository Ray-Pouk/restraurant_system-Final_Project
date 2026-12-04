
import { useEffect, useState } from "react";
import { ORDER_STATUSES } from "../../data/orderStatuses";

function AdminOrders() {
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
      alert(error.message);
    }
  }

  // Filter orders by status
  const visible = orders.filter(
    (order) => filter === "All" || order.status === filter
  );

  return (
    <div>
      <h2>Manage Orders</h2>

      <label>Show: </label>
      <select
        value={filter}
        onChange={(event) => setFilter(event.target.value)}
      >
        <option value="All">All orders</option>
        {ORDER_STATUSES.map((status) => (
          <option key={status} value={status}>
            {status}
          </option>
        ))}
        <option value="Cancelled">Cancelled</option>
      </select>

      {loading ? (
        <p>Loading orders...</p>
      ) : error ? (
        <p>{error}</p>
      ) : visible.length === 0 ? (
        <p>No orders to show.</p>
      ) : (
        visible.map((order) => {
          const subtotal = (order.items || []).reduce(
            (total, item) =>
              total +
              Number(item.item_price) * Number(item.quantity),
            0
          );

          return (
            <div key={order.order_id} className="card">
              <h3>Order #{order.order_id}</h3>

              <p>
                {order.customer_name || "Customer"} -{" "}
                {order.customer_phone || "No phone"} -{" "}
                {order.order_type}
              </p>

              <p>
                {order.user_id ? "Account order" : "Guest order"}
              </p>

              {order.order_type === "delivery" && (
                <p>Address: {order.delivery_address}</p>
              )}

              {(order.items || []).map((item) => (
                <p key={item.item_id}>
                  {item.name} x {item.quantity}
                </p>
              ))}

              <p>
                Total (incl. GST): $
                {Number(order.total_amount).toFixed(2)}
              </p>

              <label>Status: </label>
              <select
                value={order.status}
                onChange={(event) =>
                  handleStatusChange(
                    order.order_id,
                    event.target.value
                  )
                }
              >
                {[...ORDER_STATUSES, "Cancelled"].map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>

              <hr />
            </div>
          );
        })
      )}
    </div>
  );
}

export default AdminOrders;
