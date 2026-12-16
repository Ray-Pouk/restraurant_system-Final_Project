import { useState } from "react";
import ReservationForm from "./ReservationForm";
import { Link } from "react-router-dom";
import { useRestaurant } from "../context/RestaurantContext";
import { useAuth } from "../context/AuthContext";
import { useNotify } from "../context/NotifyContext";

function ReservationList() {
  const { toast, confirm } = useNotify();
  const { reservations, updateReservation, cancelReservation } =
    useRestaurant();
  const { user } = useAuth();
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");

  // Soonest first
  const sorted = reservations
    .filter((r) => r.userId === user?.id)
    .sort((a, b) =>
    `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`)
  );

  if (!user) {
    return (
      <div>
        <h2 className="section-title">My reservations</h2>
        <p>
          <Link to="/login" className="link-underline">Log in</Link> to view, edit or cancel your
          reservations.
        </p>
      </div>
    );
  }

  // The server sets an edited booking back to Pending
  async function handleSave(id, changes) {
    await updateReservation(id, changes);
    setEditingId(null);
  }

  async function handleCancel(id) {
    const ok = await confirm("Cancel this reservation?", {
      confirmLabel: "Cancel reservation",
      danger: true,
    });
    if (!ok) return;

    try {
      setError("");
      await cancelReservation(id);
      toast("Reservation cancelled.", "success");
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <div>
      <h2 className="section-title">My reservations</h2>

      {error && <p role="alert">{error}</p>}

      {sorted.length === 0 ? (
        <div className="empty-state">You don't have any reservations yet.</div>
      ) : (
        sorted.map((reservation) => (
          <div key={reservation.id} className="card">
            {editingId === reservation.id ? (
              <ReservationForm
                initialValues={reservation}
                submitLabel="Save Changes"
                onSubmit={(changes) => handleSave(reservation.id, changes)}
                onCancel={() => setEditingId(null)}
              />
            ) : (
              <>
                <div className="order-card-head">
                  <h3>
                    {reservation.eventType} · {reservation.date} at{" "}
                    {reservation.time}
                  </h3>
                  <span className={`status-badge status-${reservation.status.toLowerCase()}`}>
                    {reservation.status}
                  </span>
                </div>
                <p className="order-meta">
                  {reservation.name} · {reservation.guests}{" "}
                  {reservation.guests === 1 ? "guest" : "guests"}
                  {reservation.tableNumber && reservation.status !== "Cancelled" &&
                    ` · Table ${reservation.tableNumber}`}
                </p>
                {reservation.requirements && (
                  <p className="order-meta">
                    Special requirements: {reservation.requirements}
                  </p>
                )}

                {reservation.status !== "Cancelled" && (
                  <div className="res-card-actions">
                    <button
                      className="btn-sm btn-outline"
                      onClick={() => setEditingId(reservation.id)}
                    >
                      Edit
                    </button>
                    <button
                      className="btn-sm btn-danger"
                      onClick={() => handleCancel(reservation.id)}
                    >
                      Cancel reservation
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        ))
      )}
    </div>
  );
}

export default ReservationList;
