
import { useState, useEffect } from "react";
import MenuItemForm from "./MenuItemForm";
import { useNotify } from "../../context/NotifyContext";

// Convert database data to React format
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

function AdminMenu() {
  const { toast, confirm } = useNotify();
  const [menu, setMenu] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load menu from MySQL
  async function fetchMenu() {
    try {
      const response = await fetch("http://localhost:5000/api/menu");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load menu.");
      }

      // Sold-out items stay listed so they can be made available again
      setMenu(data.map(formatMenuItem));
      setError("");
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchMenu();
  }, []);

  // Convert form data for MySQL
  function prepareMenuData(item) {
    return {
      name: item.name,
      category: item.category,
      description: item.description,
      ingredients: item.ingredients,
      price: item.price,
      dietary_info: item.dietary.join(","),
      is_special: item.isSpecial ? 1 : 0,
      is_popular: item.popular ? 1 : 0,
      image_url: item.imageUrl ? item.imageUrl.trim() : null,
    };
  }

  // Add menu item
  async function handleAdd(item) {
    const response = await fetch("http://localhost:5000/api/menu", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(prepareMenuData(item)),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to add menu item.");
    }

    await fetchMenu();
  }

  // Update menu item
  async function handleUpdate(id, changes) {
    const response = await fetch(`http://localhost:5000/api/menu/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(prepareMenuData(changes)),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to update menu item.");
    }

    setEditingId(null);
    await fetchMenu();
  }

  // Run a button action and show a message if it fails
  async function runAction(action, item) {
    try {
      await action(item);
    } catch (actionError) {
      toast(actionError.message, "error");
    }
  }

  // Change item availability
  async function handleAvailability(item) {
    const response = await fetch(
      `http://localhost:5000/api/menu/${item.id}`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          is_available: item.available ? 0 : 1,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to update availability.");
    }

    await fetchMenu();
  }

  // Delete menu item
  async function handleDelete(item) {
    const ok = await confirm(`Permanently delete "${item.name}" from the menu?`, {
      confirmLabel: "Delete",
      danger: true,
    });
    if (!ok) return;

    const response = await fetch(
      `http://localhost:5000/api/menu/${item.id}`,
      {
        method: "DELETE",
        credentials: "include",
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to remove menu item.");
    }

    await fetchMenu();
  }

  const CATEGORY_FILTERS = ["All", "Starters", "Mains", "Desserts", "Beverages"];
  const visibleMenu = menu.filter(
    (item) => categoryFilter === "All" || item.category === categoryFilter
  );

  // Display menu management
  return (
    <div>
      <h2 className="section-title">Manage menu</h2>
      <p className="section-sub">
        Add dishes on the left. Changes show in the list as you make them.
      </p>

      <div className="menu-admin-layout">
        <div className="card add-item-card">
          <h3>Add new item</h3>
          <MenuItemForm submitLabel="Add Item" onSubmit={handleAdd} />
        </div>

        <div>
          <h3>Current menu ({menu.length} items)</h3>

          <div className="pill-row">
            {CATEGORY_FILTERS.map((name) => (
              <button
                key={name}
                type="button"
                className={`pill pill-sm${categoryFilter === name ? " active" : ""}`}
                onClick={() => setCategoryFilter(name)}
              >
                {name}
              </button>
            ))}
          </div>

          {loading ? (
            <p>Loading menu...</p>
          ) : error ? (
            <p role="alert">{error}</p>
          ) : visibleMenu.length === 0 ? (
            <p className="empty-state">No menu items found.</p>
          ) : (
            <div className="menu-list">
              {visibleMenu.map((item) =>
                editingId === item.id ? (
                  <div key={item.id} className="card">
                    <MenuItemForm
                      initialValues={item}
                      submitLabel="Save Changes"
                      onSubmit={(changes) => handleUpdate(item.id, changes)}
                      onCancel={() => setEditingId(null)}
                    />
                  </div>
                ) : (
                  <div
                    key={item.id}
                    className={`menu-row${item.available ? "" : " sold-out"}`}
                  >
                    <div className="menu-row-main">
                      <h4>
                        {item.name}
                        <span className="menu-row-cat">{item.category}</span>
                      </h4>

                      <div className="badges">
                        {!item.available && (
                          <span className="badge badge-soldout">Sold out</span>
                        )}
                        {item.isSpecial && (
                          <span className="badge badge-special">Today's special</span>
                        )}
                        {item.popular && (
                          <span className="badge badge-popular">Popular</span>
                        )}
                        {item.dietary.map((d) => (
                          <span
                            key={d}
                            className={`badge badge-${d.toLowerCase()}`}
                          >
                            {d}
                          </span>
                        ))}
                      </div>
                    </div>

                    <strong className="menu-row-price">
                      ${item.price.toFixed(2)}
                    </strong>

                    <div className="menu-row-actions">
                      <button
                        className="btn-sm btn-outline"
                        onClick={() => runAction(handleAvailability, item)}
                      >
                        {item.available ? "Mark sold out" : "Mark available"}
                      </button>
                      <button
                        className="btn-sm btn-outline"
                        onClick={() => setEditingId(item.id)}
                      >
                        Edit
                      </button>
                      <button
                        className="btn-sm btn-danger"
                        onClick={() => runAction(handleDelete, item)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                )
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default AdminMenu;
