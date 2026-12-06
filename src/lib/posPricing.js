/**
 * POS sale prices are intentionally never inherited from product records.
 * The seller must enter a fresh price for every cart line on every sale.
 */
export function getInitialPosSalePrice() {
  return 0;
}

export function isValidPosSalePrice(price) {
  return Number.isFinite(price) && price > 0;
}
