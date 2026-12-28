/**
 * CADENCE — UI Renderers
 */

import { HARDWARE_GROUPS } from "./products.js";

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export const money = (n) => usd.format(n);

export function drawFilterPills(container, activeKey) {
  container.innerHTML = HARDWARE_GROUPS.map((grp) => {
    const isCurrent = grp.key === activeKey;
    return `
      <button
        type="button"
        class="cad-pill${isCurrent ? " active" : ""}"
        data-group="${grp.key}"
        aria-pressed="${isCurrent ? "true" : "false"}"
      >
        ${grp.label}
      </button>
    `;
  }).join("");
}

export function drawGrid(gridEl, counterEl, units) {
  counterEl.textContent = `${units.length} ${units.length === 1 ? "UNIT" : "UNITS"}`;

  if (units.length === 0) {
    gridEl.innerHTML = `
      <div class="cad-empty-state">
        <p class="cad-mono-tag">NO HARDWARE MATCH</p>
        <h3 class="cad-section-title" style="font-size: 1.5rem;">No instruments match your filter.</h3>
        <button type="button" class="cad-btn cad-btn-ghost" data-reset-filters>
          Reset Filters
        </button>
      </div>
    `;
    return;
  }

  gridEl.innerHTML = units
    .map(
      (u, idx) => `
      <article class="cad-tile" style="animation-delay: ${Math.min(idx * 45, 260)}ms;">
        <div class="cad-tile-visual">
          ${u.flag ? `<span class="cad-tile-flag${u.highlight ? " signal" : ""}">${u.flag}</span>` : ""}
          <img
            src="${u.image}"
            alt="${u.alt}"
            loading="${idx < 4 ? "eager" : "lazy"}"
            width="640"
            height="480"
          />
        </div>
        <div class="cad-tile-body">
          <div class="cad-tile-top">
            <span class="cad-sku">${u.sku}</span>
            <span class="cad-mono-tag">${u.groupLabel}</span>
          </div>
          <button type="button" class="cad-tile-name" data-inspect="${u.sku}">
            ${u.name}
          </button>
          <p class="cad-tile-spec">${u.specLine}</p>
          <div class="cad-tile-foot">
            <span class="cad-price">${money(u.price)}</span>
            <div class="cad-tile-actions">
              <button type="button" class="cad-mini-btn" data-inspect="${u.sku}">
                Specs
              </button>
              <button type="button" class="cad-mini-btn primary" data-add="${u.sku}">
                + Bag
              </button>
            </div>
          </div>
        </div>
      </article>
    `
    )
    .join("");
}

export function drawModal(modalBodyEl, unit, activeTab, chosenEdition) {
  const editionBtns = unit.editions
    .map((ed) => {
      const selected = ed.label === chosenEdition;
      return `
        <button
          type="button"
          class="cad-edition-btn${selected ? " selected" : ""}"
          data-edition="${ed.label}"
          aria-pressed="${selected ? "true" : "false"}"
        >
          <span class="cad-color-chip" style="background:${ed.hex};"></span>
          <span>${ed.label}</span>
        </button>
      `;
    })
    .join("");

  let panelHtml = "";
  if (activeTab === "overview") {
    panelHtml = `<p>${unit.overview}</p>`;
  } else if (activeTab === "specs") {
    panelHtml = `
      <dl class="cad-spec-grid">
        ${Object.entries(unit.specs)
          .map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`)
          .join("")}
      </dl>
    `;
  } else {
    panelHtml = `
      <ul class="cad-box-list">
        ${unit.inBox.map((line) => `<li>${line}</li>`).join("")}
      </ul>
    `;
  }

  modalBodyEl.innerHTML = `
    <div class="cad-modal-media">
      <img src="${unit.image}" alt="${unit.alt}" />
    </div>
    <div class="cad-modal-info">
      <div class="cad-tile-top">
        <span class="cad-sku">${unit.sku} // ${unit.groupLabel.toUpperCase()}</span>
        <span class="cad-price">${money(unit.price)}</span>
      </div>
      <h3 class="cad-modal-title">${unit.name}</h3>

      <div class="cad-modal-tabs" role="tablist" aria-label="Product specification tabs">
        <button type="button" class="cad-mtab${activeTab === "overview" ? " active" : ""}" data-mtab="overview" role="tab" aria-selected="${activeTab === "overview"}">Overview</button>
        <button type="button" class="cad-mtab${activeTab === "specs" ? " active" : ""}" data-mtab="specs" role="tab" aria-selected="${activeTab === "specs"}">Tech Specs</button>
        <button type="button" class="cad-mtab${activeTab === "box" ? " active" : ""}" data-mtab="box" role="tab" aria-selected="${activeTab === "box"}">In the Box</button>
      </div>

      <div class="cad-mtab-panel">
        ${panelHtml}
      </div>

      <div>
        <p class="cad-mono-tag" style="margin-bottom: 0.45rem;">CHASSIS FINISH</p>
        <div class="cad-edition-row">${editionBtns}</div>
      </div>

      <div style="margin-top: auto; padding-top: 0.5rem;">
        <button type="button" class="cad-btn cad-btn-signal" style="width: 100%;" data-modal-add="${unit.sku}">
          Add to Crate &mdash; ${money(unit.price)}
        </button>
      </div>
    </div>
  `;
}

export function drawCartPanel(bodyEl, footEl, cart, ledger, promoCode, promoError, receiptId) {
  if (receiptId) {
    bodyEl.innerHTML = `
      <div style="text-align: center; padding: 2.5rem 0.5rem; display: flex; flex-direction: column; align-items: center; gap: 0.9rem;">
        <span class="cad-tile-flag signal" style="position: static;">DISPATCH QUEUED</span>
        <h3 class="cad-section-title" style="font-size: 1.65rem;">Order Logged</h3>
        <p style="font-family: var(--cad-mono); font-size: 0.8rem; color: var(--cad-fg-dim);">
          REF: <strong style="color: var(--cad-fg);">${receiptId}</strong><br />
          Demo checkout completed with no charge.
        </p>
        <button type="button" class="cad-btn cad-btn-ghost" data-close-overlays>
          Return to Catalog
        </button>
      </div>
    `;
    footEl.innerHTML = "";
    return;
  }

  if (cart.length === 0) {
    bodyEl.innerHTML = `
      <div style="text-align: center; padding: 3rem 0.5rem; display: flex; flex-direction: column; align-items: center; gap: 0.85rem;">
        <p class="cad-mono-tag">CRATE STATUS: EMPTY</p>
        <h3 class="cad-section-title" style="font-size: 1.5rem;">No hardware selected.</h3>
        <p style="font-size: 0.88rem; color: var(--cad-fg-dim);">
          Add studio headphones, field synthesizers, or rotary amps to build your rig.
        </p>
        <button type="button" class="cad-btn cad-btn-signal" data-close-overlays>
          Explore Units
        </button>
      </div>
    `;
    footEl.innerHTML = "";
    return;
  }

  bodyEl.innerHTML = cart
    .map(
      (item) => `
      <article class="cad-cart-item">
        <img src="${item.image}" alt="${item.name}" />
        <div style="display: flex; flex-direction: column; gap: 0.35rem;">
          <div class="cad-tile-top">
            <h4 style="font-family: var(--cad-display); font-size: 0.98rem; font-weight: 600;">${item.name}</h4>
            <span class="cad-price" style="font-size: 0.84rem;">${money(item.price * item.qty)}</span>
          </div>
          <p class="cad-mono-tag">${item.sku} · ${item.edition}</p>
          <div class="cad-tile-top" style="margin-top: auto;">
            <div class="cad-qty-box">
              <button type="button" data-qty-row="${item.rowId}" data-step="-1" aria-label="Decrease quantity">-</button>
              <span>${item.qty}</span>
              <button type="button" data-qty-row="${item.rowId}" data-step="1" aria-label="Increase quantity">+</button>
            </div>
            <button type="button" class="cad-mono-tag" style="text-decoration: underline;" data-del-row="${item.rowId}">
              Remove
            </button>
          </div>
        </div>
      </article>
    `
    )
    .join("");

  footEl.innerHTML = `
    <div class="cad-promo-row">
      <input
        type="text"
        class="cad-input"
        id="promoField"
        placeholder="Promo (try AUDIO10)"
        value="${promoCode || ""}"
        aria-label="Promo code"
      />
      <button type="button" class="cad-btn cad-btn-ghost" data-apply-promo>Apply</button>
    </div>
    ${
      promoError
        ? `<p class="cad-form-msg err" style="margin: 0 0 0.65rem;">${promoError}</p>`
        : promoCode
          ? `<p class="cad-form-msg" style="margin: 0 0 0.65rem;">Code ${promoCode} active (-${Math.round(ledger.discountRate * 100)}%)</p>`
          : ""
    }
    <div class="cad-ledger-line"><span>Subtotal (${ledger.itemCount})</span><span>${money(ledger.subtotal)}</span></div>
    ${
      ledger.discount > 0
        ? `<div class="cad-ledger-line discount"><span>Promo (${promoCode})</span><span>-${money(ledger.discount)}</span></div>`
        : ""
    }
    <div class="cad-ledger-line"><span>Estimated Tax (8%)</span><span>${money(ledger.tax)}</span></div>
    <div class="cad-ledger-line"><span>Insured Freight</span><span>FREE</span></div>
    <div class="cad-ledger-line total"><span>Total Due</span><span>${money(ledger.total)}</span></div>
    <button type="button" class="cad-btn cad-btn-signal" style="width: 100%;" data-submit-order>
      Checkout Demo Order
    </button>
  `;
}
