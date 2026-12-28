/**
 * CADENCE — Interaction Wiring & Controller
 */

import { HARDWARE_CATALOG } from "./products.js";
import {
  state,
  addToCart,
  changeQty,
  deleteRow,
  applyPromo,
  resetOrder,
  computeLedger,
} from "./store.js";
import { drawFilterPills, drawGrid, drawModal, drawCartPanel } from "./ui.js";

const el = {
  pills: document.getElementById("filterPills"),
  grid: document.getElementById("hardwareGrid"),
  count: document.getElementById("unitCount"),
  search: document.getElementById("catalogSearch"),
  sort: document.getElementById("catalogSort"),
  cartBadge: document.getElementById("cartPill"),
  scrim: document.getElementById("cadScrim"),
  modal: document.getElementById("specModal"),
  modalSkuLabel: document.getElementById("modalSkuLabel"),
  modalContent: document.getElementById("specModalBody"),
  cartPanel: document.getElementById("cartPanel"),
  cartBody: document.getElementById("cartBody"),
  cartFoot: document.getElementById("cartFoot"),
  mobileSheet: document.getElementById("mobileSheet"),
  toast: document.getElementById("cadToast"),
  dispatchForm: document.getElementById("dispatchForm"),
  dispatchEmail: document.getElementById("dispatchEmail"),
  dispatchMsg: document.getElementById("dispatchMsg"),
};

let toastId = null;

function notify(text) {
  el.toast.textContent = text;
  el.toast.classList.add("show");
  clearTimeout(toastId);
  toastId = setTimeout(() => el.toast.classList.remove("show"), 2400);
}

function getFilteredUnits() {
  const query = state.search.trim().toLowerCase();
  const list = HARDWARE_CATALOG.filter((item) => {
    const matchGroup = state.group === "all" || item.group === state.group;
    const matchQuery =
      !query ||
      item.name.toLowerCase().includes(query) ||
      item.sku.toLowerCase().includes(query) ||
      item.specLine.toLowerCase().includes(query) ||
      item.groupLabel.toLowerCase().includes(query);
    return matchGroup && matchQuery;
  });

  if (state.sort === "price-asc") list.sort((a, b) => a.price - b.price);
  if (state.sort === "price-desc") list.sort((a, b) => b.price - a.price);
  if (state.sort === "name") list.sort((a, b) => a.name.localeCompare(b.name));
  return list;
}

function syncCatalog() {
  drawFilterPills(el.pills, state.group);
  drawGrid(el.grid, el.count, getFilteredUnits());
}

function syncCartBadge(animate = false) {
  const { itemCount } = computeLedger();
  el.cartBadge.textContent = String(itemCount);
  el.cartBadge.classList.toggle("is-active", itemCount > 0);
  if (animate) {
    el.cartBadge.classList.remove("bump");
    void el.cartBadge.offsetWidth;
    el.cartBadge.classList.add("bump");
    setTimeout(() => el.cartBadge.classList.remove("bump"), 280);
  }
}

function syncCartDrawer() {
  const ledger = computeLedger();
  drawCartPanel(
    el.cartBody,
    el.cartFoot,
    state.cart,
    ledger,
    state.promoCode,
    state.promoError,
    state.receiptId
  );
  syncCartBadge();
}

function closeOverlays() {
  el.modal.classList.remove("open");
  el.cartPanel.classList.remove("open");
  el.mobileSheet.classList.remove("open");
  el.scrim.classList.remove("open");
  el.modal.setAttribute("aria-hidden", "true");
  el.cartPanel.setAttribute("aria-hidden", "true");
  document.body.classList.remove("modal-open");
}

function openModal(sku) {
  const unit = HARDWARE_CATALOG.find((item) => item.sku === sku);
  if (!unit) return;
  closeOverlays();
  state.modalSku = unit.sku;
  state.modalTab = "overview";
  state.modalEdition = unit.editions[0]?.label || "Standard";
  el.modalSkuLabel.textContent = `${unit.sku} // SPEC SHEET`;
  drawModal(el.modalContent, unit, state.modalTab, state.modalEdition);
  el.modal.classList.add("open");
  el.modal.setAttribute("aria-hidden", "false");
  el.scrim.classList.add("open");
  document.body.classList.add("modal-open");
}

function openCart() {
  closeOverlays();
  syncCartDrawer();
  el.cartPanel.classList.add("open");
  el.cartPanel.setAttribute("aria-hidden", "false");
  el.scrim.classList.add("open");
  document.body.classList.add("modal-open");
}

function onClick(event) {
  const node = event.target.closest(
    [
      "[data-group]",
      "[data-jump-group]",
      "[data-inspect]",
      "[data-add]",
      "[data-mtab]",
      "[data-edition]",
      "[data-modal-add]",
      "[data-open-cart]",
      "[data-toggle-nav]",
      "[data-close-overlays]",
      "[data-qty-row]",
      "[data-del-row]",
      "[data-apply-promo]",
      "[data-submit-order]",
      "[data-reset-filters]",
    ].join(",")
  );
  if (!node) return;

  if (node.hasAttribute("data-group")) {
    state.group = node.getAttribute("data-group");
    syncCatalog();
    return;
  }

  if (node.hasAttribute("data-jump-group")) {
    state.group = node.getAttribute("data-jump-group");
    syncCatalog();
    closeOverlays();
    document.getElementById("hardware")?.scrollIntoView({ behavior: "smooth" });
    return;
  }

  if (node.hasAttribute("data-reset-filters")) {
    state.group = "all";
    state.search = "";
    state.sort = "featured";
    el.search.value = "";
    el.sort.value = "featured";
    syncCatalog();
    return;
  }

  if (node.hasAttribute("data-inspect")) {
    openModal(node.getAttribute("data-inspect"));
    return;
  }

  if (node.hasAttribute("data-add")) {
    const unit = HARDWARE_CATALOG.find((item) => item.sku === node.getAttribute("data-add"));
    if (!unit) return;
    addToCart(unit, unit.editions[0]?.label);
    syncCartBadge(true);
    notify(`Added ${unit.sku} to crate`);
    return;
  }

  if (node.hasAttribute("data-mtab")) {
    const unit = HARDWARE_CATALOG.find((item) => item.sku === state.modalSku);
    if (!unit) return;
    state.modalTab = node.getAttribute("data-mtab");
    drawModal(el.modalContent, unit, state.modalTab, state.modalEdition);
    return;
  }

  if (node.hasAttribute("data-edition")) {
    const unit = HARDWARE_CATALOG.find((item) => item.sku === state.modalSku);
    if (!unit) return;
    state.modalEdition = node.getAttribute("data-edition");
    drawModal(el.modalContent, unit, state.modalTab, state.modalEdition);
    return;
  }

  if (node.hasAttribute("data-modal-add")) {
    const unit = HARDWARE_CATALOG.find((item) => item.sku === node.getAttribute("data-modal-add"));
    if (!unit) return;
    addToCart(unit, state.modalEdition);
    syncCartBadge(true);
    notify(`Added ${unit.name} (${state.modalEdition})`);
    openCart();
    return;
  }

  if (node.hasAttribute("data-open-cart")) {
    openCart();
    return;
  }

  if (node.hasAttribute("data-toggle-nav")) {
    el.mobileSheet.classList.toggle("open");
    return;
  }

  if (node.hasAttribute("data-close-overlays")) {
    closeOverlays();
    return;
  }

  if (node.hasAttribute("data-qty-row")) {
    changeQty(node.getAttribute("data-qty-row"), Number(node.getAttribute("data-step")));
    syncCartDrawer();
    return;
  }

  if (node.hasAttribute("data-del-row")) {
    deleteRow(node.getAttribute("data-del-row"));
    syncCartDrawer();
    notify("Removed unit from crate");
    return;
  }

  if (node.hasAttribute("data-apply-promo")) {
    const promoInput = document.getElementById("promoField");
    const ok = applyPromo(promoInput ? promoInput.value : "");
    syncCartDrawer();
    if (ok) notify(`Applied code ${state.promoCode}`);
    return;
  }

  if (node.hasAttribute("data-submit-order")) {
    const code = Math.floor(10000 + Math.random() * 90000);
    state.receiptId = `CAD-${code}`;
    resetOrder();
    syncCartDrawer();
    notify(`Demo order ${state.receiptId} queued`);
  }
}

function initReveals() {
  const blocks = document.querySelectorAll(".cad-reveal-block");
  if (!("IntersectionObserver" in window)) {
    blocks.forEach((b) => b.classList.add("in-view"));
    return;
  }
  const io = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  blocks.forEach((b) => io.observe(b));
}

function boot() {
  syncCatalog();
  syncCartBadge();
  initReveals();

  document.addEventListener("click", onClick);
  el.scrim.addEventListener("click", closeOverlays);

  el.search.addEventListener("input", (event) => {
    state.search = event.target.value;
    syncCatalog();
  });

  el.sort.addEventListener("change", (event) => {
    state.sort = event.target.value;
    syncCatalog();
  });

  el.dispatchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const val = el.dispatchEmail.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
      el.dispatchMsg.textContent = "ERROR: Provide a valid email address.";
      el.dispatchMsg.classList.add("err");
      return;
    }
    el.dispatchMsg.classList.remove("err");
    el.dispatchMsg.textContent = "CONFIRMED: Added to batch release telemetry.";
    el.dispatchForm.reset();
    notify("Subscribed to batch alerts");
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeOverlays();
  });
}

boot();
