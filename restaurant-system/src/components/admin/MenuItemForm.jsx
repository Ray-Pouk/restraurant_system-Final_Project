import { useState } from "react";

const CATEGORIES = ["Starters", "Mains", "Desserts", "Beverages"];
const DIETARY_OPTIONS = ["Vegetarian", "Vegan", "Gluten-Free"];

// Add or edit a menu item (admin).
function MenuItemForm({ initialValues, submitLabel, onSubmit, onCancel }) {
  const [form, setForm] = useState({
    name: initialValues?.name ?? "",
    category: initialValues?.category ?? "Mains",
    description: initialValues?.description ?? "",
    ingredients: initialValues?.ingredients ?? "",
    price: initialValues?.price ?? "",
    dietary: initialValues?.dietary ?? [],
    isSpecial: initialValues?.isSpecial ?? false,
    popular: initialValues?.popular ?? false,
    imageUrl: initialValues?.imageUrl ?? "",
  });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleChange(event) {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  function toggleDietary(option) {
    setForm((current) => ({
      ...current,
      dietary: current.dietary.includes(option)
        ? current.dietary.filter((d) => d !== option)
        : [...current.dietary, option],
    }));
  }

  // Submit menu item
  async function handleSubmit(event) {
    event.preventDefault();

    const price = Number(form.price);

    if (!form.name.trim()) {
      return setError("Name is required.");
    }

    if (!Number.isFinite(price) || price <= 0) {
      return setError("Price must be greater than 0.");
    }

    setError("");
    setIsSubmitting(true);

    try {
      await onSubmit({
        ...form,
        name: form.name.trim(),
        description: form.description.trim(),
        ingredients: form.ingredients.trim(),
        price: Math.round(price * 100) / 100,
      });

      // Reset form after success
      if (!initialValues) {
        setForm({
          name: "",
          category: "Mains",
          description: "",
          ingredients: "",
          price: "",
          dietary: [],
          isSpecial: false,
          popular: false,
          imageUrl: "",
        });
      }
    } catch (error) {
      setError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="menu-form" onSubmit={handleSubmit}>
      <label className="field">
        <span className="field-label">Item name</span>
        <input
          type="text"
          name="name"
          placeholder="e.g. Bruschetta"
          value={form.name}
          onChange={handleChange}
          required
        />
      </label>

      <div className="field-row">
        <label className="field">
          <span className="field-label">Category</span>
          <select name="category" value={form.category} onChange={handleChange}>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span className="field-label">Price</span>
          <input
            type="number"
            name="price"
            step="0.01"
            min="0.01"
            placeholder="0.00"
            value={form.price}
            onChange={handleChange}
            required
          />
        </label>
      </div>

      <label className="field">
        <span className="field-label">Description</span>
        <input
          type="text"
          name="description"
          placeholder="One line for the menu"
          value={form.description}
          onChange={handleChange}
          required
        />
      </label>

      <label className="field">
        <span className="field-label">Ingredients</span>
        <input
          type="text"
          name="ingredients"
          placeholder="Comma separated"
          value={form.ingredients}
          onChange={handleChange}
          required
        />
      </label>

      <label className="field">
        <span className="field-label">Photo URL or path</span>
        <input
          type="text"
          name="imageUrl"
          placeholder="/images/pasta.webp"
          value={form.imageUrl}
          onChange={handleChange}
        />
      </label>

      {form.imageUrl && (
        <img
          className="image-preview"
          src={form.imageUrl}
          alt="Preview"
          onError={(e) => (e.currentTarget.style.display = "none")}
          onLoad={(e) => (e.currentTarget.style.display = "block")}
        />
      )}

      <div className="field">
        <span className="field-label">Tags</span>
        <div className="tag-row">
          {DIETARY_OPTIONS.map((option) => (
            <label key={option} className="tag-check">
              <input
                type="checkbox"
                checked={form.dietary.includes(option)}
                onChange={() => toggleDietary(option)}
              />
              {option}
            </label>
          ))}
          <label className="tag-check">
            <input
              type="checkbox"
              name="isSpecial"
              checked={form.isSpecial}
              onChange={handleChange}
            />
            Today's special
          </label>
          <label className="tag-check">
            <input
              type="checkbox"
              name="popular"
              checked={form.popular}
              onChange={handleChange}
            />
            Popular
          </label>
        </div>
      </div>

      {error && <p role="alert">{error}</p>}

      <div className="form-actions">
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Saving..." : submitLabel}
        </button>
        {onCancel && (
          <button type="button" className="btn-outline" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

export default MenuItemForm;
