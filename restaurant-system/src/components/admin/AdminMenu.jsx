
import { useState, useEffect } from "react";
import MenuItemForm from "./MenuItemForm";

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
  const [menu, setMenu] = useState([]);
  const [editingId, setEditingId] = useState(null);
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
      alert(actionError.message);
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
    if (!window.confirm(`Permanently delete "${item.name}" from the menu?`)) {
      return;
    }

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

  // Display menu management
  return (
    <div>
      <h2>Manage Menu</h2>

      <h3>Add New Item</h3>

      <MenuItemForm
        submitLabel="Add Item"
        onSubmit={handleAdd}
      />

      <h3>Current Menu ({menu.length} items)</h3>

      {loading ? (
        <p>Loading menu...</p>
      ) : error ? (
        <p>{error}</p>
      ) : menu.length === 0 ? (
        <p>No menu items found.</p>
      ) : (
        menu.map((item) => (
          <div key={item.id} className="card">
            {editingId === item.id ? (
              <MenuItemForm
                initialValues={item}
                submitLabel="Save Changes"
                onSubmit={(changes) =>
                  handleUpdate(item.id, changes)
                }
                onCancel={() => setEditingId(null)}
              />
            ) : (
              <>
                <h4>
                  {item.name} - ${item.price.toFixed(2)} ({item.category})
                </h4>

                <p>{item.description}</p>

                {item.dietary.length > 0 && (
                  <p>Dietary: {item.dietary.join(", ")}</p>
                )}

                <p>
                  Availability:{" "}
                  <strong>
                    {item.available ? "Available" : "Sold out"}
                  </strong>
                </p>

                <button onClick={() => runAction(handleAvailability, item)}>
                  {item.available ? "Mark Sold Out" : "Mark Available"}
                </button>

                <button onClick={() => setEditingId(item.id)}>
                  Edit
                </button>

                <button onClick={() => runAction(handleDelete, item)}>
                  Delete
                </button>
              </>
            )}

            <hr />
          </div>
        ))
      )}
    </div>
  );
}

export default AdminMenu;
