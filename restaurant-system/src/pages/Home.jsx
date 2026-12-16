import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import MenuItem from "../components/MenuItem";
import { restaurantInfo } from "../data/restaurantInfo";

// Convert a database row to the shape MenuItem expects
function formatMenuItem(item) {
  return {
    id: item.item_id,
    name: item.name,
    category: item.category,
    description: item.description || "",
    ingredients: item.ingredients || "",
    price: Number(item.price),
    dietary: item.dietary_info
      ? item.dietary_info.split(",").map((value) => value.trim())
      : [],
    available: Boolean(item.is_available),
    isSpecial: Boolean(item.is_special),
    popular: Boolean(item.is_popular),
    imageUrl: item.image_url || "",
  };
}

function Home({ onAddToCart }) {
  const [menu, setMenu] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadMenu() {
      try {
        const response = await fetch("http://localhost:5000/api/menu");
        const data = await response.json();
        if (response.ok) setMenu(data.map(formatMenuItem));
      } catch (error) {
        console.error("Home menu error:", error);
      } finally {
        setLoading(false);
      }
    }
    loadMenu();
  }, []);

  const available = menu.filter((item) => item.available);
  const specials = available.filter((item) => item.isSpecial);
  const popular = available.filter((item) => item.popular && !item.isSpecial);

  function renderSection(title, items) {
    if (items.length === 0) return null;
    return (
      <section className="home-section">
        <h2>{title}</h2>
        <div className="menu-grid">
          {items.map((item) => (
            <MenuItem key={item.id} item={item} onAddToCart={onAddToCart} />
          ))}
        </div>
      </section>
    );
  }

  return (
    <div>
      <section
        className="home-hero"
        style={{ backgroundImage: `url(${restaurantInfo.heroImage})` }}
      >
        <div className="home-hero-overlay">
          <h1>{restaurantInfo.name}</h1>
          <p>{restaurantInfo.tagline}</p>
          <div>
            <Link to="/menu">
              <button>View Our Menu</button>
            </Link>
            <Link to="/reservations">
              <button className="button-light">Book a Table</button>
            </Link>
          </div>
        </div>
      </section>

      <div className="home-content">
        {loading && (
          <div className="skeleton-grid" aria-busy="true" aria-label="Loading our menu">
            {Array.from({ length: 3 }, (_, i) => (
              <div key={i} className="skeleton-card" />
            ))}
          </div>
        )}
        {renderSection("⭐ Today's Specials", specials)}
        {renderSection("🔥 Popular Dishes", popular)}

        <section className="home-section home-info">
          <div className="card">
            <h3>Opening Hours</h3>
            {restaurantInfo.hours.map((h) => (
              <p key={h.days}>
                <strong>{h.days}</strong>
                <br />
                {h.time}
              </p>
            ))}
          </div>
          <div className="card">
            <h3>Visit Us</h3>
            <p>{restaurantInfo.address}</p>
            <p>{restaurantInfo.phone}</p>
          </div>
        </section>
      </div>
    </div>
  );
}

export default Home;
