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
    <div>
      <h2>Book a Table</h2>

      {user ? (
        <ReservationForm submitLabel="Reserve Table" onSubmit={handleBook} />
      ) : (
        <p>
          <Link to="/login">Log in</Link> to book a table.
        </p>
      )}

      {user && confirmation?.userId === user.id && (
        <div role="status">
          <h3>Reservation Received!</h3>
          <p>
            Thank you, {confirmation.name}. Your {confirmation.eventType}{" "}
            reservation for {confirmation.guests} on {confirmation.date} at{" "}
            {confirmation.time} has been received. The restaurant will
            approve it shortly.
          </p>
          <button onClick={() => setConfirmation(null)}>Dismiss</button>
        </div>
      )}

      <ReservationList />
    </div>
  );
}

export default Reservation;
