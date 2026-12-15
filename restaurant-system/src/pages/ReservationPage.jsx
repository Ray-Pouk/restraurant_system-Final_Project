import Reservation from "../components/Reservation";
import HoursCard from "../components/HoursCard";

function ReservationPage() {
  return (
    <div className="reservation-layout">
      <div>
        <h1>Make a Reservation</h1>

        <p>
          Book a table with us and let us know
          about your special occasion.
        </p>

        <Reservation />
      </div>

      <HoursCard />
    </div>
  );
}

export default ReservationPage;
