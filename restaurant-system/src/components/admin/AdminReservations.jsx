import { useState } from "react";
import { useRestaurant } from "../../context/RestaurantContext";
import { useNotify } from "../../context/NotifyContext";


// "2026-12-09" -> "Wed, Dec 9"
function formatDate(value) {
  const date = new Date(`${String(value).slice(0, 10)}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-CA", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

// "14:30" -> "2:30 pm"
function formatTime(value) {
  const [h, m] = String(value).split(":");
  const hour = Number(h);
  if (Number.isNaN(hour)) return value;
  const suffix = hour >= 12 ? "pm" : "am";
  return `${hour % 12 || 12}:${m} ${suffix}`;
}

function AdminReservations() {
  const { toast, confirm } = useNotify();
  const { reservations, confirmReservation, cancelReservation } =
    useRestaurant();
  const [filter, setFilter] = useState("All");
  const [error, setError] = useState("");

  async function runAction(action, id) {
    try {
      setError("");
      await action(id);
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  const sorted = [...reservations].sort((a, b) =>
    `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`)
  );
  const visible = sorted.filter((r) => filter === "All" || r.status === filter);

  const countFor = (status) =>
    status === "All"
      ? reservations.length
      : reservations.filter((r) => r.status === status).length;

  const pending = countFor("Pending");
  const approved = countFor("Confirmed");
  const guestsBooked = reservations
    .filter((r) => r.status !== "Cancelled")
    .reduce((total, r) => total + Number(r.guests || 0), 0);

  // "Approved" is what the restaurant calls a Confirmed booking
  const statusLabel = (status) => (status === "Confirmed" ? "Approved" : status);

  return (
    <div>
      <div className="section-header">
        <div>
          <h2 className="section-title">Manage reservations and events</h2>
          <p className="section-sub">
            Approve or cancel bookings as they come in.
          </p>
        </div>

        <div className="pill-row">
          {["All", "Pending", "Confirmed", "Cancelled"].map((status) => (
            <button
              key={status}
              type="button"
              className={`pill pill-sm${filter === status ? " active" : ""}`}
              onClick={() => setFilter(status)}
            >
              {status === "All" ? "All" : statusLabel(status)} ({countFor(status)})
            </button>
          ))}
        </div>
      </div>

      <div className="stat-grid stat-grid-3">
        <div className="card stat-card">
          <p className="stat-label">Awaiting approval</p>
          <p className="stat-value">{pending}</p>
        </div>
        <div className="card stat-card">
          <p className="stat-label">Approved</p>
          <p className="stat-value">{approved}</p>
        </div>
        <div className="card stat-card">
          <p className="stat-label">Guests booked</p>
          <p className="stat-value">{guestsBooked}</p>
        </div>
      </div>

      {error && <p role="alert">{error}</p>}

      {visible.length === 0 ? (
        <p className="empty-state">No reservations to show.</p>
      ) : (
        <div className="table-card">
          <table className="data-table">
            <thead>
              <tr>
                <th>When</th>
                <th>Guest</th>
                <th>Party</th>
                <th>Table</th>
                <th>Type</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((r) => (
                <tr key={r.id}>
                  <td>
                    <strong>{formatDate(r.date)}</strong>
                    <br />
                    <span className="muted">{formatTime(r.time)}</span>
                  </td>
                  <td>
                    {r.name}
                    {r.requirements && (
                      <div className="muted small">{r.requirements}</div>
                    )}
                  </td>
                  <td>
                    {r.guests} guest{r.guests === 1 ? "" : "s"}
                  </td>
                  <td>{r.tableNumber ? `Table ${r.tableNumber}` : "—"}</td>
                  <td>{r.eventType}</td>
                  <td>
                    <span className={`status-badge status-${r.status.toLowerCase()}`}>
                      {statusLabel(r.status)}
                    </span>
                  </td>
                  <td>
                    {r.status === "Pending" && (
                      <button
                        className="btn-sm"
                        onClick={() => runAction(confirmReservation, r.id)}
                      >
                        Approve
                      </button>
                    )}
                    {r.status !== "Cancelled" ? (
                      <button
                        className="btn-sm btn-danger"
                        onClick={async () => {
                          const ok = await confirm("Cancel this booking?", {
                            confirmLabel: "Cancel booking",
                            danger: true,
                          });
                          if (ok) runAction(cancelReservation, r.id);
                        }}
                      >
                        Cancel booking
                      </button>
                    ) : (
                      <span className="muted">No actions</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default AdminReservations;
