import { useState } from "react";
import { Link } from "react-router-dom";
import ReservationForm from "./ReservationForm";
import ReservationList from "./ReservationList";
import { useRestaurant } from "../context/RestaurantContext";
import { useAuth } from "../context/AuthContext";

function Reservation() {
  const { addReservation } = useRestaurant();
  const { user } = useAuth();
  const [confirmation, setConfirmation] = useState(null);

  async function handleBook(data) {
    setConfirmation(null);
    const saved = await addReservation(data);
    setConfirmation(saved);
  }

  return (
    <div className="res-stack">
      <div className="card res-card">
        {user ? (
          <ReservationForm submitLabel="Confirm reservation" onSubmit={handleBook} />
        ) : (
          <p>
            <Link to="/login" className="link-underline">Log in</Link> to book a table.
          </p>
        )}
      </div>

      {user && confirmation?.userId === user.id && (
        <div role="status" className="card res-received">
          <h3>Reservation received!</h3>
          <p>
            Thank you, {confirmation.name}. Your {confirmation.eventType}{" "}
            reservation for {confirmation.guests} on {confirmation.date} at{" "}
            {confirmation.time} has been received. The restaurant will
            approve it shortly.
          </p>
          <button type="button" className="btn-outline" onClick={() => setConfirmation(null)}>Dismiss</button>
        </div>
      )}

      <ReservationList />
    </div>
  );
}

export default Reservation;
