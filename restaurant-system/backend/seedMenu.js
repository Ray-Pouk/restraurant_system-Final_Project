import db from "./config/db.js";
import { initialMenu } from "../src/data/menuData.js";

// Load the sample dishes into an empty menu table
async function seedMenu() {
    try {
        const [rows] = await db.query("SELECT COUNT(*) AS total FROM menu_items");

        if (rows[0].total > 0) {
            console.log("The menu already has items. Nothing was added.");
            return;
        }

        await db.query(
            `INSERT INTO menu_items
             (name, category, description, ingredients, price,
              dietary_info, is_available, is_special, is_popular)
             VALUES ?`,
            [initialMenu.map((item) => [
                item.name,
                item.category,
                item.description,
                item.ingredients,
                item.price,
                item.dietary.join(","),
                Number(item.available),
                Number(item.isSpecial),
                Number(item.popular),
            ])]
        );

        console.log(`Added ${initialMenu.length} menu items.`);
    } catch (error) {
        console.error("Seed error:", error.message);
        process.exitCode = 1;
    } finally {
        await db.end();
    }
}

seedMenu();
