import { useState } from "react";

function MenuItem({ item, onAddToCart }) {
  const [imageFailed, setImageFailed] = useState(false);
  const showImage = item.imageUrl && !imageFailed;

  return (
    <div className="card">
      {showImage ? (
        <img
          className="card-image"
          src={item.imageUrl}
          alt={item.name}
          loading="lazy"
          onError={() => setImageFailed(true)}
        />
      ) : (
        <div className="card-image card-image-placeholder" aria-hidden="true">
          🍽️
        </div>
      )}
      <h3>
        {item.name}
        {item.isSpecial && " ⭐ Today's Special"}
        {item.popular && " 🔥 Popular"}
      </h3>

      <p>Category: {item.category}</p>

      <p>{item.description}</p>

      <p>Ingredients: {item.ingredients}</p>

      {item.dietary.length > 0 && (
        <p>Dietary: {item.dietary.join(", ")}</p>
      )}

      <div className="card-footer">
        <p className="price">${item.price.toFixed(2)}</p>

        <button onClick={() => onAddToCart(item)}>
          Add to Cart
        </button>
      </div>
    </div>
  );
}

export default MenuItem;
