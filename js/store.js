/**
 * CADENCE — Cart & UI Store (Local Storage Backed)
 */

const STORE_KEY = "cadence_hardware_cart_v1";
const PROMO_CODES = {
  AUDIO10: 0.1,
  STUDIO15: 0.15,
};

function readPersistedCart() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export const state = {
  group: "all",
  search: "",
  sort: "featured",
  cart: readPersistedCart(),
  promoCode: null,
  promoError: "",
  modalSku: null,
  modalTab: "overview",
  modalEdition: null,
  receiptId: null,
};

function saveCart() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state.cart));
  } catch {
    /* ignore storage errors */
  }
}

export function addToCart(unit, edition) {
  const chosenEdition = edition || unit.editions[0]?.label || "Standard";
  const rowId = `${unit.sku}::${chosenEdition}`;
  const found = state.cart.find((item) => item.rowId === rowId);

  if (found) {
    found.qty = Math.min(15, found.qty + 1);
  } else {
    state.cart.push({
      rowId,
      sku: unit.sku,
      name: unit.name,
      price: unit.price,
      image: unit.image,
      edition: chosenEdition,
      qty: 1,
    });
  }

  state.receiptId = null;
  saveCart();
}

export function changeQty(rowId, step) {
  const target = state.cart.find((item) => item.rowId === rowId);
  if (!target) return;
  target.qty += step;
  if (target.qty <= 0) {
    state.cart = state.cart.filter((item) => item.rowId !== rowId);
  } else {
    target.qty = Math.min(15, target.qty);
  }
  saveCart();
}

export function deleteRow(rowId) {
  state.cart = state.cart.filter((item) => item.rowId !== rowId);
  saveCart();
}

export function applyPromo(codeRaw) {
  const normalized = codeRaw.trim().toUpperCase();
  if (!normalized) {
    state.promoCode = null;
    state.promoError = "Enter AUDIO10 for 10% off.";
    return false;
  }
  if (PROMO_CODES[normalized]) {
    state.promoCode = normalized;
    state.promoError = "";
    return true;
  }
  state.promoError = `Unknown code "${normalized}". Try AUDIO10.`;
  return false;
}

export function resetOrder() {
  state.cart = [];
  state.promoCode = null;
  state.promoError = "";
  saveCart();
}

export function computeLedger() {
  const itemCount = state.cart.reduce((acc, item) => acc + item.qty, 0);
  const subtotal = state.cart.reduce((acc, item) => acc + item.price * item.qty, 0);
  const discountRate = state.promoCode ? PROMO_CODES[state.promoCode] || 0 : 0;
  const discount = Math.round(subtotal * discountRate);
  const taxable = Math.max(0, subtotal - discount);
  const tax = Math.round(taxable * 0.08);
  const total = taxable + tax;
  return { itemCount, subtotal, discount, tax, total, discountRate };
}
