
import { useState } from "react";
import AdminMenu from "../components/admin/AdminMenu";
import AdminOrders from "../components/admin/AdminOrders";
import AdminAnalytics from "../components/admin/AdminAnalytics";
import AdminReservations from "../components/admin/AdminReservations";

function AdminPage() {
  const [tab, setTab] = useState("orders");

  return (
    <div>
      <h1>Admin Dashboard</h1>

      <div className="admin-tabs">
        <button onClick={() => setTab("orders")} disabled={tab === "orders"}>
          Orders
        </button>

        <button
          onClick={() => setTab("reservations")}
          disabled={tab === "reservations"}
        >
          Reservations
        </button>

        <button onClick={() => setTab("menu")} disabled={tab === "menu"}>
          Menu
        </button>

        <button
          onClick={() => setTab("analytics")}
          disabled={tab === "analytics"}
        >
          Analytics
        </button>
      </div>

      {tab === "orders" && <AdminOrders />}
      {tab === "reservations" && <AdminReservations />}
      {tab === "menu" && <AdminMenu />}
      {tab === "analytics" && <AdminAnalytics />}
    </div>
  );
}

export default AdminPage;
