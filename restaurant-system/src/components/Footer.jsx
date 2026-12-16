import { restaurantInfo } from "../data/restaurantInfo";

const YEAR = new Date().getFullYear();

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div>
          <h3>{restaurantInfo.name}</h3>
          <p>{restaurantInfo.tagline}</p>
        </div>

        <div>
          <h4>Opening Hours</h4>
          {restaurantInfo.hours.map((h) => (
            <p key={h.days}>
              {h.days}: {h.time}
            </p>
          ))}
        </div>

        <div>
          <h4>Find Us</h4>
          <p>{restaurantInfo.address}</p>
          <p>{restaurantInfo.phone}</p>
        </div>
      </div>

      <p className="footer-copy">
        © {YEAR} {restaurantInfo.name}
      </p>
    </footer>
  );
}

export default Footer;
