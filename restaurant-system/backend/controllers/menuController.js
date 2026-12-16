
import db from "../config/db.js";

// Get all menu items
export async function getMenu(req, res) {
  try {
    const [items] = await db.query(
      "SELECT * FROM menu_items WHERE is_deleted = 0 ORDER BY item_id ASC"
    );

    res.json(items);
  } catch (error) {
    console.error("Get menu error:", error.message);
    res.status(500).json({ message: "Failed to load menu." });
  }
}

// Get one menu item
export async function getMenuItem(req, res) {
  try {
    const [items] = await db.query(
      "SELECT * FROM menu_items WHERE item_id = ? AND is_deleted = 0",
      [req.params.id]
    );

    if (items.length === 0) {
      return res.status(404).json({ message: "Menu item not found." });
    }

    res.json(items[0]);
  } catch (error) {
    console.error("Get menu item error:", error.message);
    res.status(500).json({ message: "Failed to load menu item." });
  }
}

// Add menu item
export async function createMenuItem(req, res) {
  try {
    const {
      name,
      category,
      description,
      ingredients,
      price,
      dietary_info,
      image_url,
      is_available,
      is_special,
      is_popular,
    } = req.body;

    if (!name || !category || price === undefined || price === "") {
      return res.status(400).json({
        message: "Name, category, and price are required.",
      });
    }

    const itemPrice = Number(price);

    if (!Number.isFinite(itemPrice) || itemPrice < 0) {
      return res.status(400).json({
        message: "Please enter a valid price.",
      });
    }

    const [result] = await db.query(
      `INSERT INTO menu_items
      (name, category, description, ingredients, price,
       dietary_info, image_url, is_available, is_special, is_popular)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        name,
        category,
        description || null,
        ingredients || null,
        itemPrice,
        dietary_info || null,
        image_url || null,
        is_available === undefined ? 1 : Number(is_available),
        Number(Boolean(is_special)),
        Number(Boolean(is_popular)),
      ]
    );

    res.status(201).json({
      message: "Menu item created successfully.",
      itemId: result.insertId,
    });
  } catch (error) {
    console.error("Create menu error:", error.message);
    res.status(500).json({ message: "Failed to create menu item." });
  }
}

// Update menu item
export async function updateMenuItem(req, res) {
  try {
    const allowedFields = [
      "name",
      "category",
      "description",
      "ingredients",
      "price",
      "dietary_info",
      "image_url",
      "is_available",
      "is_special",
      "is_popular",
    ];
    const flagFields = ["is_available", "is_special", "is_popular"];

    const updates = Object.entries(req.body).filter(([key]) =>
      allowedFields.includes(key)
    );

    if (updates.length === 0) {
      return res.status(400).json({
        message: "No valid fields provided.",
      });
    }

    const [existing] = await db.query(
      "SELECT item_id FROM menu_items WHERE item_id = ? AND is_deleted = 0",
      [req.params.id]
    );

    if (existing.length === 0) {
      return res.status(404).json({ message: "Menu item not found." });
    }

    for (const [key, value] of updates) {
      if (key === "price" && (!Number.isFinite(Number(value)) || Number(value) < 0)) {
        return res.status(400).json({ message: "Invalid price." });
      }

      if (flagFields.includes(key) && ![0, 1, true, false].includes(value)) {
        return res.status(400).json({ message: `Invalid value for ${key}.` });
      }
    }

    const fields = updates.map(([key]) => `${key} = ?`).join(", ");
    const values = updates.map(([key, value]) => {
      if (key === "price") return Number(value);
      if (flagFields.includes(key)) return Number(value);
      return value;
    });

    await db.query(
      `UPDATE menu_items SET ${fields} WHERE item_id = ?`,
      [...values, req.params.id]
    );

    res.json({ message: "Menu item updated successfully." });
  } catch (error) {
    console.error("Update menu error:", error.message);
    res.status(500).json({ message: "Failed to update menu item." });
  }
}

// Delete menu item. The row is kept so past orders can still show its name.
export async function deleteMenuItem(req, res) {
  try {
    const [result] = await db.query(
      `UPDATE menu_items SET is_deleted = 1, is_available = 0
       WHERE item_id = ? AND is_deleted = 0`,
      [req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Menu item not found." });
    }

    res.json({ message: "Menu item removed successfully." });
  } catch (error) {
    console.error("Delete menu error:", error.message);
    res.status(500).json({ message: "Failed to remove menu item." });
  }
}
