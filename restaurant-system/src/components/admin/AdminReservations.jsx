import { useState } from "react";
import { useRestaurant } from "../../context/RestaurantContext";

function AdminReservations() {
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

  const visible = [...reservations]
    .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`))
    .filter((r) => filter === "All" || r.status === filter);

  return (
    <div>
      <h2>Manage Reservations & Events</h2>

      <label>Show: </label>
      <select value={filter} onChange={(event) => setFilter(event.target.value)}>
        <option value="All">All</option>
        <option value="Pending">Pending</option>
        <option value="Confirmed">Confirmed</option>
        <option value="Cancelled">Cancelled</option>
      </select>

      {error && <p role="alert">{error}</p>}

      {visible.length === 0 ? (
        <p>No reservations to show.</p>
      ) : (
        visible.map((r) => (
          <div key={r.id} className="card">
            <h3>
              {r.eventType} - {r.date} at {r.time}
            </h3>
            <p>
              {r.name} - {r.guests} guest{r.guests === 1 ? "" : "s"}
              {r.tableNumber ? ` - Table ${r.tableNumber}` : ""}
            </p>
            {r.requirements && <p>Special requirements: {r.requirements}</p>}
            <p>
              Status: <strong>{r.status}</strong>
            </p>

            {r.status === "Pending" && (
              <button
                onClick={() => runAction(confirmReservation, r.id)}
              >
                Approve
              </button>
            )}
            {r.status !== "Cancelled" && (
              <button
                onClick={() => {
                  if (window.confirm("Cancel this booking?")) {
                    runAction(cancelReservation, r.id);
                  }
                }}
              >
                Cancel Booking
              </button>
            )}
            <hr />
          </div>
        ))
      )}
    </div>
  );
}

export default AdminReservations;
