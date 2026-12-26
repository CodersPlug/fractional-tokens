(() => {
  const STORAGE_KEY = "prototipo-prestamo-aave-v1";
  const BORROW_ID = "up";
  const BORROW_NAME = "uP";
  const BORROW_LONG = "unidad de prototipo";

  const ASSETS = {
    brisas: {
      id: "brisas",
      name: "Brisas de Mar Azul",
      place: "Mar Azul, Buenos Aires",
      note: "Seis aparts. Dato de ficha usado solo como etiqueta de demostración.",
      image: "assets/brisas_conLogo.jpg",
      walletStart: 1,
      unitValue: 80000,
      ltv: 0.5,
      liquidationThreshold: 0.65,
    },
    finca: {
      id: "finca",
      name: "Finca María Cristina",
      place: "Brandsen, Buenos Aires",
      note: "Predio de la ruta 215. Dato de ficha usado solo como etiqueta de demostración.",
      image: "assets/fmc_gral.jpg",
      walletStart: 1,
      unitValue: 150000,
      ltv: 0.45,
      liquidationThreshold: 0.6,
    },
  };

  const ASSUMPTIONS = [
    "La única intención de producto usada aquí es que dueños de propiedades vacacionales obtengan liquidez con sus propiedades como colateral. La mecánica de préstamo no estaba especificada.",
    "Las pantallas siguen el modelo de interacción de Aave: panel, mercados, suministrar, pedir, reembolsar, retirar, factor de salud, LTV y umbral de liquidación. Eso es un supuesto de prototipo.",
    "El rol demostrado es el de dueño que pide liquidez. No se modelan prestamistas, pool ni tesorería.",
    "El colateral de demostración es una unidad de prototipo por complejo, etiquetada como dato de prototipo.",
    "Brisas de Mar Azul y Finca María Cristina son nombres de demostración. Los valores 80.000 uP y 150.000 uP son números inventados del prototipo, no tasaciones.",
    "El activo pedido es uP (unidad de prototipo). No es ARS, USD, USDC ni una oferta viva.",
    "LTV de prototipo: 50% Brisas de Mar Azul, 45% Finca María Cristina. No son parámetros de producto.",
    "Umbral de liquidación de prototipo: 65% Brisas de Mar Azul, 60% Finca María Cristina.",
    "Factor de salud de prototipo: (suma de valor de colateral × umbral de liquidación) / deuda. Por debajo de 1,00 la posición se marca en riesgo. La demo no ejecuta una liquidación.",
    "El prototipo no devenga intereses y no publica una tasa.",
    "Suministrar, pedir, reembolsar y retirar son movimientos locales en el navegador.",
    "Se puede activar o desactivar el uso como colateral. Si hay deuda, no se puede desactivar un colateral que dejaría el factor de salud por debajo de 1.",
    "Retirar está limitado para que el factor de salud no baje de 1,00. Pedir está limitado por el LTV de prototipo.",
    "Hay un control de simulación que baja el valor de colateral para mostrar el factor de salud. No es un precio de mercado.",
    "No hay marketing de rendimiento ni promesa de ganancia.",
    "Banner permanente: prototipo, no es una oferta.",
  ];

  const app = document.getElementById("app");
  const modalRoot = document.getElementById("modal-root");
  const toastEl = document.getElementById("toast");
  const resetBtn = document.getElementById("reset-btn");

  function defaultState() {
    return {
      wallet: { brisas: 1, finca: 1, up: 0 },
      supplied: { brisas: 0, finca: 0 },
      collateralOn: { brisas: true, finca: true },
      borrowed: 0,
      priceFactor: 1,
      history: [],
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      return { ...defaultState(), ...parsed };
    } catch {
      return defaultState();
    }
  }

  let state = loadState();

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function money(n) {
    return `${formatNum(n)} ${BORROW_NAME}`;
  }

  function formatNum(n, digits = 2) {
    return new Intl.NumberFormat("es-AR", { maximumFractionDigits: digits }).format(n);
  }

  function formatUnits(n) {
    return formatNum(n, 4);
  }

  function pct(n) {
    return `${formatNum(n * 100)}%`;
  }

  function assetValue(id) {
    return ASSETS[id].unitValue * state.priceFactor;
  }

  function suppliedValue(id) {
    return state.supplied[id] * assetValue(id);
  }

  function risk(next = state) {
    let collateral = 0;
    let borrowPower = 0;
    let liqPower = 0;
    for (const id of Object.keys(ASSETS)) {
      if (!next.collateralOn[id]) continue;
      const value = next.supplied[id] * ASSETS[id].unitValue * next.priceFactor;
      collateral += value;
      borrowPower += value * ASSETS[id].ltv;
      liqPower += value * ASSETS[id].liquidationThreshold;
    }
    const borrowed = next.borrowed;
    const hf = borrowed <= 0 ? Infinity : liqPower / borrowed;
    const ltvUsed = collateral <= 0 ? 0 : borrowed / collateral;
    const available = Math.max(0, borrowPower - borrowed);
    return { collateral, borrowPower, liqPower, borrowed, hf, ltvUsed, available };
  }

  function hfClass(hf) {
    if (!Number.isFinite(hf) || hf >= 2) return "hf-ok";
    if (hf >= 1.1) return "hf-mid";
    return "hf-bad";
  }

  function hfLabel(hf) {
    if (!Number.isFinite(hf)) return "∞";
    return formatNum(hf);
  }

  function hfHint(hf) {
    if (!Number.isFinite(hf)) return "Sin deuda de prototipo";
    if (hf < 1) return "Por debajo de 1: riesgo de liquidación en el prototipo";
    if (hf < 1.1) return "Cerca del umbral de prototipo";
    return "Por encima de 1: la demo no marca liquidación";
  }

  function toast(msg) {
    toastEl.hidden = false;
    toastEl.textContent = msg;
    clearTimeout(toastEl._t);
    toastEl._t = setTimeout(() => {
      toastEl.hidden = true;
    }, 2600);
  }

  function cloneState() {
    return JSON.parse(JSON.stringify(state));
  }

  function log(action, detail) {
    state.history.unshift({
      at: new Date().toISOString(),
      action,
      detail,
    });
    state.history = state.history.slice(0, 12);
  }

  function parseRoute() {
    const hash = location.hash.replace(/^#/, "") || "/panel";
    const parts = hash.split("/").filter(Boolean);
    return { name: parts[0] || "panel", id: parts[1] || null };
  }

  function setNav(name) {
    document.querySelectorAll("[data-nav]").forEach((a) => {
      const on = a.dataset.nav === name || (name === "activo" && a.dataset.nav === "mercados");
      if (on) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
  }

  function assumptionBanner() {
    return `<div class="alert">Supuesto de prototipo, no decisión de producto. LTV, umbral, valores y el activo uP son números de demostración. <a href="#/supuestos"><u>Ver supuestos</u></a>.</div>`;
  }

  function riskStrip() {
    const r = risk();
    const width = !Number.isFinite(r.hf) ? 100 : Math.max(6, Math.min(100, (r.hf / 3) * 100));
    return `
      <div class="grid stats">
        <article class="card stat">
          <div class="label">Colateral de prototipo</div>
          <div class="value">${money(r.collateral)}</div>
          <div class="hint">Valor de demostración, no tasación</div>
        </article>
        <article class="card stat">
          <div class="label">Deuda en ${BORROW_NAME}</div>
          <div class="value">${money(r.borrowed)}</div>
          <div class="hint">${BORROW_LONG}, no es una oferta</div>
        </article>
        <article class="card stat">
          <div class="label">Factor de salud</div>
          <div class="hf"><div class="hf-num ${hfClass(r.hf)}">${hfLabel(r.hf)}</div></div>
          <div class="bar"><span style="width:${width}%"></span></div>
          <div class="hint">${hfHint(r.hf)}</div>
        </article>
        <article class="card stat">
          <div class="label">LTV usado / poder de préstamo</div>
          <div class="value">${pct(r.ltvUsed)}</div>
          <div class="hint">Disponible para pedir: ${money(r.available)}</div>
        </article>
      </div>
    `;
  }

  function suppliesTable(actions) {
    const rows = Object.values(ASSETS).map((asset) => {
      const supplied = state.supplied[asset.id];
      const wallet = state.wallet[asset.id];
      return `
        <tr>
          <td>
            <div class="asset">
              <img src="${asset.image}" alt="">
              <div>
                <strong>${asset.name}</strong>
                <div class="muted">${asset.place} · dato de prototipo</div>
              </div>
            </div>
          </td>
          <td>${formatUnits(wallet)} u. colateral</td>
          <td>${formatUnits(supplied)} u. · ${money(suppliedValue(asset.id))}</td>
          <td>${state.collateralOn[asset.id] ? "Sí" : "No"}</td>
          <td>${pct(asset.ltv)}</td>
          <td>${pct(asset.liquidationThreshold)}</td>
          <td>
            <div class="btn-row">
              ${actions(asset)}
            </div>
          </td>
        </tr>
      `;
    }).join("");
    return `
      <div class="card">
        <h2>Colateral de demostración</h2>
        <p class="muted">Unidades de prototipo. No son una oferta de las propiedades.</p>
        <table class="table">
          <thead>
            <tr>
              <th>Activo</th>
              <th>En mano</th>
              <th>Suministrado</th>
              <th>Como colateral</th>
              <th>LTV prototipo</th>
              <th>Umbral prototipo</th>
              <th></th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    `;
  }

  function borrowsTable() {
    const r = risk();
    return `
      <div class="card">
        <h2>Préstamo de prototipo</h2>
        <p class="muted">Activo pedido: ${BORROW_NAME} (${BORROW_LONG}). Sin tasa publicada. No es una oferta.</p>
        <table class="table">
          <thead>
            <tr>
              <th>Activo</th>
              <th>Disponible para pedir</th>
              <th>Deuda</th>
              <th>Tasa</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <strong>${BORROW_NAME}</strong>
                <div class="muted">${BORROW_LONG} · prototipo</div>
              </td>
              <td>${money(r.available)}</td>
              <td>${money(state.borrowed)}</td>
              <td>Sin tasa de producto</td>
              <td>
                <div class="btn-row">
                  <a class="btn" href="#/pedir">Pedir</a>
                  <a class="btn-soft" href="#/reembolsar">Reembolsar</a>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    `;
  }

  function renderPanel() {
    app.innerHTML = `
      <p class="kicker">Panel · modelo Aave</p>
      <h1>Liquidez con la propiedad como colateral</h1>
      <p class="lead">El dueño suministra colateral de demostración, pide ${BORROW_NAME}, reembolsa y retira. Los números son supuestos de prototipo.</p>
      ${assumptionBanner()}
      ${risk().hf < 1 ? `<div class="alert bad">Factor de salud por debajo de 1. En esta demo solo se puede suministrar más colateral o reembolsar. No hay liquidación real.</div>` : ""}
      ${riskStrip()}
      <div class="grid" style="margin-top:16px">
        ${suppliesTable((asset) => `
          <a class="btn" href="#/suministrar/${asset.id}">Suministrar</a>
          <a class="btn-soft" href="#/retirar/${asset.id}">Retirar</a>
          <a class="btn-soft" href="#/activo/${asset.id}">Detalle</a>
        `)}
        ${borrowsTable()}
      </div>
    `;
  }

  function renderMarkets() {
    const cards = Object.values(ASSETS).map((asset) => `
      <article class="card">
        <div class="property-hero" style="background-image:url('${asset.image}')">
          <div class="copy">
            <div class="tag">dato de prototipo</div>
            <h2>${asset.name}</h2>
            <div class="muted">${asset.place}</div>
          </div>
        </div>
        <p>${asset.note}</p>
        <p class="muted">Valor de referencia del prototipo: ${money(assetValue(asset.id))} por unidad. LTV ${pct(asset.ltv)}. Umbral ${pct(asset.liquidationThreshold)}.</p>
        <div class="btn-row">
          <a class="btn" href="#/suministrar/${asset.id}">Suministrar</a>
          <a class="btn-soft" href="#/activo/${asset.id}">Detalle</a>
        </div>
      </article>
    `).join("");
    app.innerHTML = `
      <p class="kicker">Mercados</p>
      <h1>Activos de colateral y de préstamo</h1>
      <p class="lead">Como en Aave, primero se ve qué se puede suministrar y qué se puede pedir. Aquí el préstamo es solo ${BORROW_NAME}.</p>
      ${assumptionBanner()}
      <div class="grid cards">${cards}</div>
      <div style="margin-top:16px">${borrowsTable()}</div>
    `;
  }

  function renderAsset(id) {
    const asset = ASSETS[id];
    if (!asset) {
      location.hash = "#/mercados";
      return;
    }
    const r = risk();
    app.innerHTML = `
      <p class="kicker">Detalle de activo</p>
      <h1>${asset.name}</h1>
      <p class="lead">${asset.place}. Ficha de demostración, no oferta.</p>
      ${assumptionBanner()}
      <div class="grid two">
        <article class="card">
          <img src="${asset.image}" alt="${asset.name}" style="border-radius:12px; max-height:280px; width:100%; object-fit:cover;">
          <p>${asset.note}</p>
          <div class="preview">
            <div><span>En mano</span><strong>${formatUnits(state.wallet[id])} u.</strong></div>
            <div><span>Suministrado</span><strong>${formatUnits(state.supplied[id])} u.</strong></div>
            <div><span>Valor de prototipo</span><strong>${money(assetValue(id))} / u.</strong></div>
            <div><span>LTV de prototipo</span><strong>${pct(asset.ltv)}</strong></div>
            <div><span>Umbral de liquidación de prototipo</span><strong>${pct(asset.liquidationThreshold)}</strong></div>
            <div><span>Usado como colateral</span><strong>${state.collateralOn[id] ? "Sí" : "No"}</strong></div>
          </div>
        </article>
        <article class="card">
          <h2>Posición actual</h2>
          <p class="muted">Factor de salud de la cuenta: <strong class="${hfClass(r.hf)}">${hfLabel(r.hf)}</strong></p>
          <div class="form">
            <label>
              Uso como colateral (supuesto de prototipo, gesto Aave)
              <select id="collateral-toggle" data-id="${id}">
                <option value="on" ${state.collateralOn[id] ? "selected" : ""}>Activado</option>
                <option value="off" ${!state.collateralOn[id] ? "selected" : ""}>Desactivado</option>
              </select>
            </label>
            <div class="btn-row">
              <a class="btn" href="#/suministrar/${id}">Suministrar</a>
              <a class="btn-soft" href="#/retirar/${id}">Retirar</a>
              <a class="btn-soft" href="#/pedir">Pedir ${BORROW_NAME}</a>
            </div>
          </div>
        </article>
      </div>
    `;
    const toggle = document.getElementById("collateral-toggle");
    toggle.addEventListener("change", () => {
      const nextOn = toggle.value === "on";
      const trial = cloneState();
      trial.collateralOn[id] = nextOn;
      const after = risk(trial);
      if (state.borrowed > 0 && after.hf < 1) {
        toggle.value = state.collateralOn[id] ? "on" : "off";
        toast("No se puede cambiar el colateral si el factor de salud quedaría bajo 1.");
        return;
      }
      state.collateralOn[id] = nextOn;
      log("colateral", `${asset.name}: ${nextOn ? "activado" : "desactivado"}`);
      saveState();
      render();
    });
  }

  function maxWithdraw(id) {
    if (state.supplied[id] <= 0) return 0;
    if (!state.collateralOn[id] || state.borrowed <= 0) return state.supplied[id];
    let lo = 0;
    let hi = state.supplied[id];
    for (let i = 0; i < 24; i += 1) {
      const mid = (lo + hi) / 2;
      const trial = cloneState();
      trial.supplied[id] -= mid;
      if (risk(trial).hf >= 1) lo = mid;
      else hi = mid;
    }
    return Math.floor(lo * 10000) / 10000;
  }

  function closeModal() {
    modalRoot.innerHTML = "";
  }

  function openAction({ title, kicker, max, unit, confirmLabel, preview, onConfirm, extra }) {
    modalRoot.innerHTML = `
      <div class="modal-backdrop" id="backdrop">
        <div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
          <p class="kicker">${kicker}</p>
          <h2 id="modal-title">${title}</h2>
          <p class="muted">prototipo, no es una oferta. El movimiento queda en este navegador.</p>
          <form class="form" id="action-form" novalidate>
            <label>
              Cantidad
              <input id="amount" type="number" min="0" step="any" value="${max > 0 ? Math.min(max, max >= 1 && unit !== BORROW_NAME ? 1 : max) : 0}">
            </label>
            <label>
              <input id="slider" type="range" min="0" max="100" value="${max > 0 ? 50 : 0}">
            </label>
            <div class="btn-row">
              <button type="button" class="btn-soft" id="max-btn">Máximo (${unit === BORROW_NAME ? formatNum(max) : formatUnits(max)} ${unit})</button>
              <button type="button" class="ghost" id="cancel-btn">Cancelar</button>
            </div>
            ${extra || ""}
            <div class="preview" id="preview"></div>
            <p class="muted" id="form-error" hidden></p>
            <button class="btn" type="submit">${confirmLabel}</button>
          </form>
        </div>
      </div>
    `;
    const amountEl = document.getElementById("amount");
    const slider = document.getElementById("slider");
    const previewEl = document.getElementById("preview");
    const errorEl = document.getElementById("form-error");

    function currentAmount() {
      return Math.max(0, Number(amountEl.value) || 0);
    }

    function refresh() {
      const amount = currentAmount();
      const invalid = amount <= 0 || amount - max > 1e-9;
      previewEl.innerHTML = invalid
        ? `<div><span>Vista previa</span><strong>Ajustá la cantidad para ver el resultado.</strong></div>`
        : preview(amount);
      errorEl.hidden = !invalid;
      errorEl.textContent = amount <= 0 ? "Ingresá una cantidad mayor a 0." : `El máximo de este prototipo es ${unit === BORROW_NAME ? formatNum(max) : formatUnits(max)} ${unit}.`;
    }

    amountEl.addEventListener("input", () => {
      const amount = currentAmount();
      slider.value = max > 0 ? String(Math.round((amount / max) * 100)) : "0";
      refresh();
    });
    slider.addEventListener("input", () => {
      const pct = Number(slider.value);
      const next = max <= 0 ? 0 : pct >= 100 ? max : (pct / 100) * max;
      amountEl.value = String(next);
      refresh();
    });
    document.getElementById("max-btn").addEventListener("click", () => {
      amountEl.value = String(max);
      slider.value = "100";
      refresh();
    });
    document.getElementById("cancel-btn").addEventListener("click", closeModal);
    document.getElementById("backdrop").addEventListener("click", (ev) => {
      if (ev.target.id === "backdrop") closeModal();
    });
    document.getElementById("action-form").addEventListener("submit", (ev) => {
      ev.preventDefault();
      const amount = currentAmount();
      if (amount <= 0 || amount - max > 1e-9) {
        refresh();
        return;
      }
      const result = onConfirm(amount);
      if (result) {
        errorEl.hidden = false;
        errorEl.textContent = result;
        return;
      }
      closeModal();
      saveState();
      render();
    });
    refresh();
    amountEl.focus();
  }

  function renderSupply(id) {
    const asset = ASSETS[id] || ASSETS.brisas;
    const selected = asset.id;
    const max = state.wallet[selected];
    app.innerHTML = `
      <p class="kicker">Suministrar</p>
      <h1>Suministrar colateral</h1>
      <p class="lead">Gesto Aave: elegir activo, cantidad y confirmar. El colateral queda en la posición de prototipo.</p>
      ${assumptionBanner()}
      ${riskStrip()}
      <article class="card">
        <form class="form" id="supply-pick">
          <label>
            Complejo de demostración
            <select id="supply-asset">
              ${Object.values(ASSETS).map((a) => `<option value="${a.id}" ${a.id === selected ? "selected" : ""}>${a.name}</option>`).join("")}
            </select>
          </label>
          <p class="muted">Disponible en mano: ${formatUnits(max)} unidad de colateral de prototipo.</p>
          <button class="btn" type="submit" ${max <= 0 ? "disabled" : ""}>Continuar</button>
        </form>
      </article>
    `;
    document.getElementById("supply-asset").addEventListener("change", (ev) => {
      location.hash = `#/suministrar/${ev.target.value}`;
    });
    document.getElementById("supply-pick").addEventListener("submit", (ev) => {
      ev.preventDefault();
      const chosen = document.getElementById("supply-asset").value;
      startSupply(chosen);
    });
  }

  function startSupply(id) {
    const asset = ASSETS[id];
    const max = state.wallet[id];
    if (max <= 0) {
      toast(`No queda ${asset.name} en mano para suministrar.`);
      return;
    }
    openAction({
      title: `Suministrar ${asset.name}`,
      kicker: "Suministrar colateral",
      max,
      unit: "u. colateral",
      confirmLabel: "Confirmar suministro",
      preview(amount) {
        const trial = cloneState();
        trial.wallet[id] -= amount;
        trial.supplied[id] += amount;
        const after = risk(trial);
        return `
          <div><span>Suministrado después</span><strong>${formatUnits(trial.supplied[id])} u.</strong></div>
          <div><span>Colateral después</span><strong>${money(after.collateral)}</strong></div>
          <div><span>Factor de salud después</span><strong>${hfLabel(after.hf)}</strong></div>
          <div><span>Poder de préstamo después</span><strong>${money(after.borrowPower)}</strong></div>
        `;
      },
      onConfirm(amount) {
        if (amount > state.wallet[id]) return "No hay suficiente colateral en mano.";
        state.wallet[id] -= amount;
        state.supplied[id] += amount;
        log("suministrar", `${formatUnits(amount)} u. de ${asset.name}`);
        toast(`Suministraste ${formatUnits(amount)} u. de ${asset.name}.`);
        return null;
      },
    });
  }

  function renderBorrow() {
    const r = risk();
    app.innerHTML = `
      <p class="kicker">Pedir</p>
      <h1>Pedir ${BORROW_NAME}</h1>
      <p class="lead">El activo de préstamo es una unidad de prototipo. No es una oferta viva ni una moneda real.</p>
      ${assumptionBanner()}
      ${r.collateral <= 0 ? `<div class="alert">Primero suministrá colateral de demostración. En Aave el botón de pedir también queda limitado sin colateral.</div>` : ""}
      ${riskStrip()}
      <article class="card">
        <div class="preview">
          <div><span>Disponible según LTV de prototipo</span><strong>${money(r.available)}</strong></div>
          <div><span>${BORROW_NAME} en mano</span><strong>${money(state.wallet.up)}</strong></div>
          <div><span>Tasa</span><strong>Sin tasa de producto</strong></div>
        </div>
        <div class="btn-row" style="margin-top:14px">
          <button class="btn" id="borrow-btn" type="button" ${r.available <= 0 ? "disabled" : ""}>Pedir ${BORROW_NAME}</button>
          <a class="btn-soft" href="#/suministrar">Suministrar colateral</a>
        </div>
      </article>
    `;
    document.getElementById("borrow-btn").addEventListener("click", () => startBorrow());
  }

  function startBorrow() {
    const max = risk().available;
    if (max <= 0) {
      toast("No hay poder de préstamo disponible en este prototipo.");
      return;
    }
    openAction({
      title: `Pedir ${BORROW_NAME}`,
      kicker: "Pedir prestado",
      max,
      unit: BORROW_NAME,
      confirmLabel: "Confirmar pedido",
      preview(amount) {
        const trial = cloneState();
        trial.borrowed += amount;
        trial.wallet.up += amount;
        const after = risk(trial);
        return `
          <div><span>Deuda después</span><strong>${money(after.borrowed)}</strong></div>
          <div><span>Factor de salud después</span><strong>${hfLabel(after.hf)}</strong></div>
          <div><span>LTV usado después</span><strong>${pct(after.ltvUsed)}</strong></div>
          <div><span>${BORROW_NAME} en mano después</span><strong>${money(trial.wallet.up)}</strong></div>
        `;
      },
      onConfirm(amount) {
        const after = cloneState();
        after.borrowed += amount;
        after.wallet.up += amount;
        if (amount > risk().available + 1e-9) return "Supera el LTV de prototipo.";
        if (risk(after).hf < 1) return "El factor de salud quedaría bajo 1.";
        state.borrowed += amount;
        state.wallet.up += amount;
        log("pedir", `${money(amount)}`);
        toast(`Pediste ${money(amount)}.`);
        return null;
      },
    });
  }

  function renderRepay() {
    const max = Math.min(state.borrowed, state.wallet.up);
    app.innerHTML = `
      <p class="kicker">Reembolsar</p>
      <h1>Reembolsar ${BORROW_NAME}</h1>
      <p class="lead">Se reembolsa con el saldo de prototipo en mano. Esta demo no reembolsa usando el colateral.</p>
      ${assumptionBanner()}
      ${riskStrip()}
      <article class="card">
        <div class="preview">
          <div><span>Deuda</span><strong>${money(state.borrowed)}</strong></div>
          <div><span>${BORROW_NAME} en mano</span><strong>${money(state.wallet.up)}</strong></div>
          <div><span>Máximo reembolsable ahora</span><strong>${money(max)}</strong></div>
        </div>
        ${state.borrowed > 0 && state.wallet.up <= 0 ? `<div class="alert" style="margin-top:12px">No hay ${BORROW_NAME} en mano. En esta demo el saldo pedido permanece en la cuenta; no se movió a otro lado.</div>` : ""}
        <div class="btn-row" style="margin-top:14px">
          <button class="btn" id="repay-btn" type="button" ${max <= 0 ? "disabled" : ""}>Reembolsar</button>
        </div>
      </article>
    `;
    document.getElementById("repay-btn").addEventListener("click", () => startRepay());
  }

  function startRepay() {
    const max = Math.min(state.borrowed, state.wallet.up);
    if (max <= 0) {
      toast(`No hay ${BORROW_NAME} disponible para reembolsar.`);
      return;
    }
    openAction({
      title: `Reembolsar ${BORROW_NAME}`,
      kicker: "Reembolsar",
      max,
      unit: BORROW_NAME,
      confirmLabel: "Confirmar reembolso",
      preview(amount) {
        const trial = cloneState();
        trial.borrowed -= amount;
        trial.wallet.up -= amount;
        const after = risk(trial);
        return `
          <div><span>Deuda después</span><strong>${money(after.borrowed)}</strong></div>
          <div><span>Factor de salud después</span><strong>${hfLabel(after.hf)}</strong></div>
          <div><span>${BORROW_NAME} en mano después</span><strong>${money(trial.wallet.up)}</strong></div>
        `;
      },
      onConfirm(amount) {
        if (amount > state.borrowed || amount > state.wallet.up) return "Cantidad mayor que la deuda o el saldo.";
        state.borrowed -= amount;
        state.wallet.up -= amount;
        log("reembolsar", `${money(amount)}`);
        toast(`Reembolsaste ${money(amount)}.`);
        return null;
      },
    });
  }

  function renderWithdraw(id) {
    const selected = ASSETS[id] ? id : "brisas";
    const max = maxWithdraw(selected);
    app.innerHTML = `
      <p class="kicker">Retirar</p>
      <h1>Retirar colateral</h1>
      <p class="lead">Como en Aave, el retiro se limita si la deuda dejaría el factor de salud por debajo de 1.</p>
      ${assumptionBanner()}
      ${riskStrip()}
      <article class="card">
        <form class="form" id="withdraw-pick">
          <label>
            Complejo de demostración
            <select id="withdraw-asset">
              ${Object.values(ASSETS).map((a) => `<option value="${a.id}" ${a.id === selected ? "selected" : ""}>${a.name}</option>`).join("")}
            </select>
          </label>
          <p class="muted">Suministrado: ${formatUnits(state.supplied[selected])} u. Máximo retirable ahora: ${formatUnits(max)} u.</p>
          <button class="btn" type="submit" ${max <= 0 ? "disabled" : ""}>Continuar</button>
        </form>
      </article>
    `;
    document.getElementById("withdraw-asset").addEventListener("change", (ev) => {
      location.hash = `#/retirar/${ev.target.value}`;
    });
    document.getElementById("withdraw-pick").addEventListener("submit", (ev) => {
      ev.preventDefault();
      startWithdraw(document.getElementById("withdraw-asset").value);
    });
  }

  function startWithdraw(id) {
    const asset = ASSETS[id];
    const max = maxWithdraw(id);
    if (max <= 0) {
      toast(`No se puede retirar ${asset.name} sin romper el límite de prototipo o no hay saldo suministrado.`);
      return;
    }
    openAction({
      title: `Retirar ${asset.name}`,
      kicker: "Retirar colateral",
      max,
      unit: "u. colateral",
      confirmLabel: "Confirmar retiro",
      preview(amount) {
        const trial = cloneState();
        trial.supplied[id] -= amount;
        trial.wallet[id] += amount;
        const after = risk(trial);
        return `
          <div><span>Suministrado después</span><strong>${formatUnits(trial.supplied[id])} u.</strong></div>
          <div><span>Factor de salud después</span><strong>${hfLabel(after.hf)}</strong></div>
          <div><span>Colateral después</span><strong>${money(after.collateral)}</strong></div>
        `;
      },
      onConfirm(amount) {
        if (amount > maxWithdraw(id) + 1e-9) return "El retiro dejaría el factor de salud bajo 1.";
        state.supplied[id] -= amount;
        state.wallet[id] += amount;
        log("retirar", `${formatUnits(amount)} u. de ${asset.name}`);
        toast(`Retiraste ${formatUnits(amount)} u. de ${asset.name}.`);
        return null;
      },
    });
  }

  function renderRisk() {
    const r = risk();
    const rows = Object.values(ASSETS).map((asset) => `
      <tr>
        <td>${asset.name}</td>
        <td>${money(suppliedValue(asset.id))}</td>
        <td>${state.collateralOn[asset.id] ? "Sí" : "No"}</td>
        <td>${pct(asset.ltv)}</td>
        <td>${pct(asset.liquidationThreshold)}</td>
        <td>${money(state.collateralOn[asset.id] ? suppliedValue(asset.id) * asset.liquidationThreshold : 0)}</td>
      </tr>
    `).join("");
    app.innerHTML = `
      <p class="kicker">Riesgo</p>
      <h1>Factor de salud, LTV y umbral</h1>
      <p class="lead">Fórmula de prototipo, copiada del modelo Aave: factor de salud = (colateral × umbral de liquidación) / deuda.</p>
      ${assumptionBanner()}
      ${riskStrip()}
      <div class="grid two">
        <article class="card">
          <h2>Parámetros de prototipo</h2>
          <table class="table">
            <thead>
              <tr>
                <th>Colateral</th>
                <th>Valor suministrado</th>
                <th>Activo</th>
                <th>LTV</th>
                <th>Umbral</th>
                <th>Poder de liquidación</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
          <p class="muted">Poder de préstamo total: ${money(r.borrowPower)}. Poder de liquidación: ${money(r.liqPower)}.</p>
        </article>
        <article class="card">
          <h2>Simulación de valor</h2>
          <p class="muted">Control de prototipo para ver caer el factor de salud. No es un precio de mercado.</p>
          <label>
            Factor de valor de colateral: ${pct(state.priceFactor)}
            <input id="price-factor" type="range" min="40" max="120" value="${Math.round(state.priceFactor * 100)}">
          </label>
          <p class="muted">100% = valor inicial de demostración.</p>
        </article>
      </div>
      <article class="card" style="margin-top:16px">
        <h2>Movimientos de esta sesión</h2>
        ${state.history.length ? `<ul class="list">${state.history.map((h) => `<li><strong>${h.action}</strong> · ${h.detail}</li>`).join("")}</ul>` : `<p class="muted">Todavía no hay movimientos.</p>`}
      </article>
    `;
    document.getElementById("price-factor").addEventListener("input", (ev) => {
      state.priceFactor = Number(ev.target.value) / 100;
      saveState();
      renderRisk();
    });
  }

  function renderAssumptions() {
    app.innerHTML = `
      <p class="kicker">Supuestos</p>
      <h1>Todo esto es prototipo</h1>
      <p class="lead">Nada de esta lista es una decisión de producto ni una opinión legal.</p>
      <article class="card">
        <ol class="list">
          ${ASSUMPTIONS.map((item) => `<li>${item}</li>`).join("")}
        </ol>
      </article>
    `;
  }

  function render() {
    const route = parseRoute();
    setNav(route.name);
    closeModal();
    if (route.name === "panel") renderPanel();
    else if (route.name === "mercados") renderMarkets();
    else if (route.name === "activo") renderAsset(route.id);
    else if (route.name === "suministrar") renderSupply(route.id);
    else if (route.name === "pedir") renderBorrow();
    else if (route.name === "reembolsar") renderRepay();
    else if (route.name === "retirar") renderWithdraw(route.id);
    else if (route.name === "riesgo") renderRisk();
    else if (route.name === "supuestos") renderAssumptions();
    else {
      location.hash = "#/panel";
    }
    app.focus();
    window.scrollTo(0, 0);
  }

  resetBtn.addEventListener("click", () => {
    state = defaultState();
    saveState();
    toast("Prototipo reiniciado.");
    render();
  });

  window.addEventListener("hashchange", render);
  if (!location.hash) location.hash = "#/panel";
  else render();
})();
