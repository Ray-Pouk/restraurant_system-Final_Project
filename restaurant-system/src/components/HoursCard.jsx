import { restaurantInfo } from "../data/restaurantInfo";

// Dark card with opening hours and contact details.
function HoursCard() {
  return (
    <aside className="hours-card">
      <h2>Hours</h2>

      {restaurantInfo.hours.map((h) => (
        <p key={h.days} className="hours-row">
          <span>{h.days}</span>
          <span>{h.time}</span>
        </p>
      ))}

      <hr />

      <p className="hours-contact">{restaurantInfo.address}</p>
      <p className="hours-contact">{restaurantInfo.phone}</p>
    </aside>
  );
}

export default HoursCard;
