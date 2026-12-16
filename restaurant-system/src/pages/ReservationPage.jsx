import Reservation from "../components/Reservation";
import HoursCard from "../components/HoursCard";
import { restaurantInfo } from "../data/restaurantInfo";

function ReservationPage() {
  return (
    <div className="reservation-layout">
      <div>
        <p className="eyebrow">Reservations</p>
        <h1 className="page-title">Reserve a table</h1>
        <p className="page-subtitle">
          Book a table and tell us about your occasion. For parties larger
          than 20, please call {restaurantInfo.phone}.
        </p>

        <Reservation />
      </div>

      <HoursCard />
    </div>
  );
}

export default ReservationPage;
