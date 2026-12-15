const CATEGORIES = ["All", "Starters", "Mains", "Desserts", "Beverages"];

function SearchFilter({
  search,
  setSearch,
  category,
  setCategory,
  dietary,
  setDietary,
  price,
  setPrice,
}) {
  return (
    <div>
      {/* Category tabs */}
      <div className="category-tabs" role="tablist" aria-label="Menu categories">
        {CATEGORIES.map((name) => (
          <button
            key={name}
            type="button"
            role="tab"
            aria-selected={category === name}
            className={`category-tab${category === name ? " active" : ""}`}
            onClick={() => setCategory(name)}
          >
            {name}
          </button>
        ))}
      </div>

      <div className="filters">

      {/* Search */}
      <input
        type="text"
        placeholder="Search menu..."
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />

      {/* Dietary Filter */}
      <select
        value={dietary}
        onChange={(event) => setDietary(event.target.value)}
      >
        <option value="All">All Dietary Options</option>
        <option value="Vegetarian">Vegetarian</option>
        <option value="Vegan">Vegan</option>
        <option value="Gluten-Free">Gluten-Free</option>
      </select>

       
{/* Price Filter */}
<select
  value={price}
  onChange={(event) => setPrice(event.target.value)}
>
  <option value="All">All Prices</option>
  <option value="Under10">Under $10</option>
  <option value="10to20">$10 - $20</option>
  <option value="Over20">Over $20</option>
</select>

      </div>
    </div>
  );
}

export default SearchFilter;