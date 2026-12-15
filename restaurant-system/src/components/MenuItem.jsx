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
      <div className="badges">
        {item.isSpecial && <span className="badge badge-special">⭐ Today's Special</span>}
        {item.popular && <span className="badge badge-popular">🔥 Popular</span>}
        {item.dietary.map((d) => (
          <span key={d} className={`badge badge-diet badge-${d.toLowerCase()}`}>
            {d}
          </span>
        ))}
      </div>

      <h3>{item.name}</h3>

      <p className="card-description">{item.description}</p>

      {item.ingredients && (
        <p className="card-ingredients">{item.ingredients}</p>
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
