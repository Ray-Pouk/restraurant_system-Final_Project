import { useState } from "react";
import AdminMenu from "../components/admin/AdminMenu";
import AdminOrders from "../components/admin/AdminOrders";
import AdminAnalytics from "../components/admin/AdminAnalytics";
import AdminReservations from "../components/admin/AdminReservations";

const TABS = [
  { id: "orders", label: "Orders" },
  { id: "reservations", label: "Reservations" },
  { id: "menu", label: "Menu" },
  { id: "analytics", label: "Analytics" },
];

function AdminPage() {
  const [tab, setTab] = useState("orders");

  return (
    <div>
      <p className="eyebrow">Restaurant Admin</p>
      <h1 className="page-title">Admin Dashboard</h1>

      <div className="pill-row" role="tablist" aria-label="Admin sections">
        {TABS.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            className={`pill${tab === id ? " active" : ""}`}
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "orders" && <AdminOrders />}
      {tab === "reservations" && <AdminReservations />}
      {tab === "menu" && <AdminMenu />}
      {tab === "analytics" && <AdminAnalytics />}
    </div>
  );
}

export default AdminPage;
