
import { useState, useEffect } from "react";
import MenuItem from "./MenuItem";
import SearchFilter from "./SearchFilter";
import { useAuth } from "../context/AuthContext";

function Menu({ onAddToCart }) {
  const { user } = useAuth();
  const prefs = user?.preferences;

  // Search and filter states
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(
    prefs?.favoriteCategory ?? "All"
  );
  const [dietary, setDietary] = useState(
    prefs && prefs.dietary !== "None" ? prefs.dietary : "All"
  );
  const [price, setPrice] = useState("All");

  // Store database menu
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load menu from MySQL
  useEffect(() => {
    async function fetchMenu() {
      try {
        const response = await fetch(
          "http://localhost:5000/api/menu"
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load menu.");
        }

        // Match database data to React format
        const formattedMenu = data.map((item) => ({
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
        }));

        setMenuItems(formattedMenu);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    }

    fetchMenu();
  }, []);

  // Filter menu items
  const filteredItems = menuItems.filter((item) => {
    const matchesSearch = item.name
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      category === "All" || item.category === category;

    const matchesDietary =
      dietary === "All" || item.dietary.includes(dietary);

    const matchesPrice =
      price === "All" ||
      (price === "Under10" && item.price < 10) ||
      (price === "10to20" &&
        item.price >= 10 &&
        item.price <= 20) ||
      (price === "Over20" && item.price > 20);

    return (
      item.available &&
      matchesSearch &&
      matchesCategory &&
      matchesDietary &&
      matchesPrice
    );
  });

  // Display menu
  return (
    <div>
      {loading ? (
        <div className="skeleton-grid" aria-busy="true" aria-label="Loading menu">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="skeleton-card" />
          ))}
        </div>
      ) : error ? (
        <p>{error}</p>
      ) : (
        <>
          <SearchFilter
            search={search}
            setSearch={setSearch}
            category={category}
            setCategory={setCategory}
            dietary={dietary}
            setDietary={setDietary}
            price={price}
            setPrice={setPrice}
          />

          {filteredItems.length > 0 ? (
            <div className="menu-grid">
              {filteredItems.map((item) => (
                <MenuItem
                  key={item.id}
                  item={item}
                  onAddToCart={onAddToCart}
                />
              ))}
            </div>
          ) : (
            <p>No menu items found.</p>
          )}
        </>
      )}
    </div>
  );
}

export default Menu;
