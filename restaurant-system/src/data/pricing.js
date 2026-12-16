// GST rules shared by the website and the server, so their totals always match
export const GST_RATE = 0.05;

// Work in cents to avoid rounding errors
export function calculateTotals(items) {
  const subtotalCents = items.reduce(
    (sum, item) =>
      sum + Math.round(Number(item.price) * 100) * Number(item.quantity),
    0
  );
  const taxCents = Math.round(subtotalCents * GST_RATE);

  return {
    subtotal: subtotalCents / 100,
    tax: taxCents / 100,
    total: (subtotalCents + taxCents) / 100,
  };
}
