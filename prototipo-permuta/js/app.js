(function () {
  "use strict";

  const STORAGE_KEY = "fractional-permuta-prototipo-v1";
  const SESSION_KEY = "fractional-permuta-sesion-v1";

  const PROPERTIES = {
    brisas: {
      id: "brisas",
      name: "Brisas de Mar Azul",
      place: "Mar Azul, Buenos Aires",
      image: "assets/brisas_conLogo.jpg",
    },
    finca: {
      id: "finca",
      name: "Finca María Cristina",
      place: "Brandsen, Buenos Aires",
      image: "assets/fmc_gral.jpg",
    },
  };

  const SEASONS = {
    baja: { id: "baja", label: "Baja", tokenId: 1, lowUnits: 1 },
    media: { id: "media", label: "Media", tokenId: 2, lowUnits: 2 },
    alta: { id: "alta", label: "Alta", tokenId: 3, lowUnits: 3 },
  };

  const SEASON_WINDOWS = {
    baja: [{ start: "2027-04-01", end: "2027-06-30" }],
    media: [
      { start: "2027-03-01", end: "2027-03-31" },
      { start: "2027-09-01", end: "2027-11-30" },
    ],
    alta: [
      { start: "2026-12-15", end: "2027-02-28" },
      { start: "2027-07-01", end: "2027-07-31" },
    ],
  };

  const DEMO_MEMBERS = [
    {
      email: "ana.rios@club.demo",
      name: "Ana Ríos",
      arrears: false,
    },
    {
      email: "bruno.paz@club.demo",
      name: "Bruno Paz",
      arrears: false,
    },
    {
      email: "clara.mendez@club.demo",
      name: "Clara Méndez",
      arrears: true,
    },
    {
      email: "diego.sosa@club.demo",
      name: "Diego Sosa",
      arrears: false,
    },
  ];

  function todayISO() {
    const now = new Date();
    const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
    return local.toISOString().slice(0, 10);
  }

  function addDays(iso, days) {
    const d = new Date(iso + "T12:00:00");
    d.setDate(d.getDate() + days);
    return d.toISOString().slice(0, 10);
  }

  function daysUntil(iso) {
    const a = new Date(todayISO() + "T12:00:00");
    const b = new Date(iso + "T12:00:00");
    return Math.round((b - a) / 86400000);
  }

  function formatDate(iso) {
    const [y, m, d] = iso.split("-");
    return d + "/" + m + "/" + y;
  }

  function uid(prefix) {
    return prefix + "-" + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
  }

  function lowUnits(season, nights) {
    return SEASONS[season].lowUnits * Number(nights);
  }

  function equivalent(giveSeason, giveNights, wantSeason, wantNights) {
    if (giveSeason === wantSeason) {
      return Number(giveNights) === Number(wantNights) && Number(giveNights) > 0;
    }
    return (
      Number(giveNights) > 0 &&
      Number(wantNights) > 0 &&
      lowUnits(giveSeason, giveNights) === lowUnits(wantSeason, wantNights)
    );
  }

  function parityHint(giveSeason, giveNights, wantSeason) {
    if (!giveSeason || !wantSeason || !giveNights) return "";
    if (giveSeason === wantSeason) {
      return "Misma temporada: permuta 1:1. Pedí exactamente " + giveNights + " noches " + SEASONS[wantSeason].label + ".";
    }
    const units = lowUnits(giveSeason, giveNights);
    const per = SEASONS[wantSeason].lowUnits;
    if (units % per !== 0) {
      return "Con la tabla de ejemplo, " + giveNights + " noches " + SEASONS[giveSeason].label +
        " no cierran un número entero de noches " + SEASONS[wantSeason].label + ".";
    }
    return "Tabla de ejemplo (no es regla confirmada): " + giveNights + " " + SEASONS[giveSeason].label +
      " equivalen a " + (units / per) + " " + SEASONS[wantSeason].label + ".";
  }

  function seedState() {
    const seeded = {
      members: {
        "ana.rios@club.demo": {
          email: "ana.rios@club.demo",
          name: "Ana Ríos",
          arrears: false,
          holdings: [
            lot("brisas", "alta", 4, "2027-02-28"),
            lot("brisas", "baja", 6, "2027-06-30"),
            lot("finca", "media", 2, "2027-11-30"),
          ],
        },
        "bruno.paz@club.demo": {
          email: "bruno.paz@club.demo",
          name: "Bruno Paz",
          arrears: false,
          holdings: [
            lot("finca", "alta", 3, "2027-07-31"),
            lot("brisas", "media", 3, "2027-11-30"),
            lot("finca", "baja", 4, "2027-06-30"),
          ],
        },
        "clara.mendez@club.demo": {
          email: "clara.mendez@club.demo",
          name: "Clara Méndez",
          arrears: true,
          holdings: [
            lot("brisas", "baja", 5, "2027-06-30"),
            lot("finca", "media", 2, "2027-11-30"),
          ],
        },
        "diego.sosa@club.demo": {
          email: "diego.sosa@club.demo",
          name: "Diego Sosa",
          arrears: false,
          holdings: [
            lot("brisas", "media", 2, "2027-03-31"),
            lot("finca", "baja", 6, "2027-06-30"),
            lot("brisas", "alta", 2, "2027-02-28"),
          ],
        },
      },
      offers: [
        {
          id: "oferta-abierta-diego",
          from: "diego.sosa@club.demo",
          to: null,
          give: { property: "finca", season: "baja", nights: 2 },
          want: { property: "brisas", season: "baja", nights: 2 },
          status: "open",
          createdAt: todayISO(),
          note: "Cambio 1:1 de temporada baja, otro complejo.",
        },
        {
          id: "oferta-dirigida-bruno",
          from: "bruno.paz@club.demo",
          to: "ana.rios@club.demo",
          give: { property: "brisas", season: "media", nights: 1 },
          want: { property: "brisas", season: "baja", nights: 2 },
          status: "open",
          createdAt: todayISO(),
          note: "Propuesta dirigida. Tabla de ejemplo: 2 Baja = 1 Media.",
        },
      ],
      bookings: [],
      activity: [
        {
          at: todayISO(),
          text: "Inventario de prototipo cargado. Brisas de Mar Azul y Finca María Cristina son datos de demostración.",
        },
      ],
    };
    lockNights(seeded.members["diego.sosa@club.demo"], "finca", "baja", 2);
    lockNights(seeded.members["bruno.paz@club.demo"], "brisas", "media", 1);
    return seeded;
  }

  function lot(property, season, nights, expiry) {
    return { id: uid("lote"), property, season, nights, locked: 0, expiry };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (err) {
      /* ignore */
    }
    const seeded = seedState();
    saveState(seeded);
    return seeded;
  }

  function saveState(state) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function sessionEmail() {
    return sessionStorage.getItem(SESSION_KEY);
  }

  function setSession(email) {
    if (email) sessionStorage.setItem(SESSION_KEY, email);
    else sessionStorage.removeItem(SESSION_KEY);
  }

  function memberOf(state, email) {
    return state.members[email];
  }

  function available(holding) {
    return holding.nights - holding.locked;
  }

  function findHolding(member, property, season) {
    return member.holdings.find(function (h) {
      return h.property === property && h.season === season && daysUntil(h.expiry) >= 0;
    });
  }

  function lockNights(member, property, season, nights) {
    const holding = findHolding(member, property, season);
    if (!holding || available(holding) < nights) return false;
    holding.locked += nights;
    return true;
  }

  function unlockNights(member, property, season, nights) {
    const holding = member.holdings.find(function (h) {
      return h.property === property && h.season === season;
    });
    if (!holding) return;
    holding.locked = Math.max(0, holding.locked - nights);
  }

  function takeLocked(member, property, season, nights) {
    const holding = member.holdings.find(function (h) {
      return h.property === property && h.season === season;
    });
    if (!holding || holding.locked < nights || holding.nights < nights) return false;
    holding.locked -= nights;
    holding.nights -= nights;
    return true;
  }

  function takeAvailable(member, property, season, nights) {
    const holding = findHolding(member, property, season);
    if (!holding || available(holding) < nights) return false;
    holding.nights -= nights;
    return true;
  }

  function creditNights(member, property, season, nights, expiry) {
    const existing = member.holdings.find(function (h) {
      return h.property === property && h.season === season && h.expiry === expiry;
    });
    if (existing) existing.nights += nights;
    else member.holdings.push(lot(property, season, nights, expiry));
  }

  function holdingExpiry(member, property, season) {
    const holding = findHolding(member, property, season);
    return holding ? holding.expiry : null;
  }

  function seasonLabel(id) {
    return SEASONS[id] ? SEASONS[id].label : id;
  }

  function propertyName(id) {
    return PROPERTIES[id] ? PROPERTIES[id].name : id;
  }

  function describeLot(lotLike) {
    return lotLike.nights + " noche" + (lotLike.nights === 1 ? "" : "s") + " " +
      seasonLabel(lotLike.season) + " en " + propertyName(lotLike.property);
  }

  function expiryText(iso) {
    const days = daysUntil(iso);
    if (days < 0) return "Vencidas el " + formatDate(iso);
    if (days === 0) return "Vencen hoy · " + formatDate(iso);
    if (days === 1) return "Vence mañana · " + formatDate(iso);
    return "Vencen en " + days + " días · " + formatDate(iso);
  }

  function toast(message) {
    const el = document.getElementById("toast");
    el.hidden = false;
    el.textContent = message;
    clearTimeout(toast._t);
    toast._t = setTimeout(function () {
      el.hidden = true;
    }, 3200);
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function parseRoute() {
    const hash = location.hash.replace(/^#/, "") || "/";
    const parts = hash.split("/").filter(Boolean);
    return { name: parts[0] || "login", id: parts[1] || null };
  }

  function go(path) {
    location.hash = path;
  }

  function requireMember(state) {
    const email = sessionEmail();
    if (!email || !state.members[email]) {
      go("/");
      return null;
    }
    return state.members[email];
  }

  function renderChrome(state) {
    const email = sessionEmail();
    const nav = document.getElementById("main-nav");
    const session = document.getElementById("session-box");
    const label = document.getElementById("session-label");
    if (email && state.members[email]) {
      nav.hidden = false;
      session.hidden = false;
      const m = state.members[email];
      label.textContent = m.name + (m.arrears ? " · mora" : "");
    } else {
      nav.hidden = true;
      session.hidden = true;
    }
    const route = parseRoute();
    nav.querySelectorAll("a").forEach(function (a) {
      if (a.dataset.nav === route.name) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
  }

  function renderLogin(root) {
    root.innerHTML =
      '<p class="kicker">Ingreso de socio</p>' +
      "<h1>Entrá con tu correo</h1>" +
      '<p class="lead">La billetera queda embebida. No hay frase semilla ni pago de gas. El prototipo simula ese ingreso: escribí un correo de demostración y continuá.</p>' +
      '<div class="grid-2">' +
      '<section class="panel">' +
      "<h2>Correo</h2>" +
      '<form id="login-form">' +
      '<label for="email">Correo del socio</label>' +
      '<input id="email" name="email" type="email" required placeholder="ana.rios@club.demo" autocomplete="username">' +
      '<div class="actions"><button class="btn" type="submit">Entrar</button>' +
      '<button class="btn secondary" type="button" id="reset-demo">Reiniciar demo</button></div>' +
      "</form>" +
      '<p class="small muted">Cuentas de prototipo. Clara Méndez está en mora para mostrar el bloqueo.</p>' +
      '<div class="demo-accounts">' +
      DEMO_MEMBERS.map(function (m) {
        return '<button type="button" data-email="' + m.email + '"><strong>' + escapeHtml(m.name) +
          "</strong><br><span class=\"small muted\">" + m.email + (m.arrears ? " · mora de expensas" : "") +
          "</span></button>";
      }).join("") +
      "</div></section>" +
      '<section class="panel alt">' +
      "<h2>Qué hace este club</h2>" +
      "<p>Permuta de noches por noches. Unidades ERC-1155 de temporada: Baja, Media y Alta. Una oferta se acepta entera o no ocurre nada.</p>" +
      "<p>Después de la permuta, el socio usa <strong>Usar / Reservar</strong> para quemar noches y trabar fechas. El prototipo no llama a Pxsol ni cierra Booking o Airbnb: simula esa reserva.</p>" +
      '<div class="hero-mini">' +
      "<figure><img src=\"assets/banner_brisas.jpg\" alt=\"Brisas de Mar Azul, dato de prototipo\"><figcaption>Brisas de Mar Azul · dato de prototipo</figcaption></figure>" +
      "<figure><img src=\"assets/FMC_chacra.jpg\" alt=\"Finca María Cristina, dato de prototipo\"><figcaption>Finca María Cristina · dato de prototipo</figcaption></figure>" +
      "</div>" +
      '<p class="small muted"><a href="#/supuestos">Ver supuestos etiquetados</a></p>' +
      "</section></div>";

    root.querySelector("#login-form").addEventListener("submit", function (ev) {
      ev.preventDefault();
      const email = root.querySelector("#email").value.trim().toLowerCase();
      login(email);
    });
    root.querySelectorAll("[data-email]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        login(btn.dataset.email);
      });
    });
    root.querySelector("#reset-demo").addEventListener("click", function () {
      localStorage.removeItem(STORAGE_KEY);
      sessionStorage.removeItem(SESSION_KEY);
      toast("Demo reiniciada.");
      render();
    });
  }

  function login(email) {
    const state = loadState();
    if (!state.members[email]) {
      toast("Ese correo no está en el club de prototipo.");
      return;
    }
    setSession(email);
    go("/club");
  }

  function arrearsNotice(member) {
    if (!member.arrears) return "";
    return '<div class="notice danger">Hay mora de expensas. La permuta y el uso de noches quedan bloqueados hasta regularizar. En este prototipo la mora es un dato de demostración.</div>';
  }

  function renderClub(root, state, member) {
    const holdings = member.holdings.filter(function (h) {
      return h.nights > 0;
    });
    const mine = state.offers.filter(function (o) {
      return o.status === "open" && (o.from === member.email || o.to === member.email);
    });
    root.innerHTML =
      '<p class="kicker">Panel del socio</p>' +
      "<h1>Hola, " + escapeHtml(member.name) + "</h1>" +
      '<p class="lead">Tus noches de uso, el tiempo que falta para el vencimiento y las acciones del club. El gas y la firma quedan ocultos.</p>' +
      arrearsNotice(member) +
      '<div class="actions">' +
      '<a class="btn" href="#/proponer">Proponer intercambio</a>' +
      '<a class="btn secondary" href="#/tablero">Aceptar intercambio</a>' +
      '<a class="btn secondary" href="#/reservar">Usar / Reservar</a>' +
      "</div>" +
      "<h2>Mis noches</h2>" +
      (holdings.length
        ? '<div class="grid-3">' + holdings.map(holdingCard).join("") + "</div>"
        : '<p class="notice">No te quedan noches disponibles.</p>') +
      "<h2>Ofertas que te involucran</h2>" +
      (mine.length
        ? mine.map(function (o) { return offerCard(state, o, member); }).join("")
        : '<p class="muted">No hay ofertas abiertas a tu nombre.</p>') +
      "<h2>Actividad del club</h2>" +
      "<ul>" + state.activity.slice(-6).reverse().map(function (a) {
        return "<li class=\"small\">" + escapeHtml(a.text) + "</li>";
      }).join("") + "</ul>" +
      switcherHtml();

    bindOfferActions(root, state, member);
    bindSwitcher(root);
  }

  function holdingCard(h) {
    const free = available(h);
    return '<article class="holding">' +
      "<header><span class=\"chip " + h.season + "\">" + seasonLabel(h.season) +
      " · ERC-1155 id " + SEASONS[h.season].tokenId + "</span>" +
      '<span class="small muted">' + escapeHtml(propertyName(h.property)) + "</span></header>" +
      '<p class="nights">' + free + " libres</p>" +
      '<p class="small muted">' + h.nights + " en total" + (h.locked ? " · " + h.locked + " trabadas en una oferta" : "") + "</p>" +
      '<p class="expiry">' + expiryText(h.expiry) + "</p>" +
      '<p class="small muted">Dato de prototipo</p>' +
      "</article>";
  }

  function offerCard(state, offer, member) {
    const from = state.members[offer.from];
    const directed = offer.to ? "Dirigida a " + state.members[offer.to].name : "Tablero abierto del club";
    const canAccept = offer.status === "open" && offer.from !== member.email && (!offer.to || offer.to === member.email);
    const canCancel = offer.status === "open" && offer.from === member.email;
    return '<article class="offer">' +
      '<p class="small muted">' + escapeHtml(directed) + " · " + escapeHtml(from.name) + "</p>" +
      '<p class="swap-line">Da ' + escapeHtml(describeLot(offer.give)) + "</p>" +
      '<p class="swap-line">Pide ' + escapeHtml(describeLot(offer.want)) + "</p>" +
      (offer.note ? '<p class="small">' + escapeHtml(offer.note) + "</p>" : "") +
      '<div class="actions">' +
      (canAccept ? '<a class="btn" href="#/aceptar/' + offer.id + '">Aceptar intercambio</a>' : "") +
      (canCancel ? '<button class="btn ghost" type="button" data-cancel="' + offer.id + '">Cancelar oferta</button>' : "") +
      (offer.to && offer.from === member.email
        ? '<button class="btn secondary" type="button" data-copy="' + offer.id + '">Copiar enlace dirigido</button>'
        : "") +
      "</div></article>";
  }

  function switcherHtml() {
    return '<section class="panel alt" style="margin-top:28px">' +
      "<h2>Cambiar socio (solo demo)</h2>" +
      '<p class="small muted">Sirve para proponer con una cuenta y aceptar con la otra, sin un segundo dispositivo.</p>' +
      '<div class="demo-accounts">' +
      DEMO_MEMBERS.map(function (m) {
        return '<button type="button" data-switch="' + m.email + '">Entrar como ' + escapeHtml(m.name) + "</button>";
      }).join("") +
      "</div></section>";
  }

  function bindSwitcher(root) {
    root.querySelectorAll("[data-switch]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        setSession(btn.dataset.switch);
        go("/club");
        render();
      });
    });
  }

  function bindOfferActions(root, state, member) {
    root.querySelectorAll("[data-cancel]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        cancelOffer(btn.dataset.cancel);
      });
    });
    root.querySelectorAll("[data-copy]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const url = location.origin + location.pathname + "#/aceptar/" + btn.dataset.copy;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(url).then(function () {
            toast("Enlace dirigido copiado.");
          }).catch(function () {
            toast(url);
          });
        } else {
          toast(url);
        }
      });
    });
  }

  function cancelOffer(id) {
    const state = loadState();
    const member = requireMember(state);
    if (!member) return;
    const offer = state.offers.find(function (o) { return o.id === id; });
    if (!offer || offer.status !== "open" || offer.from !== member.email) {
      toast("No se puede cancelar esa oferta.");
      return;
    }
    unlockNights(member, offer.give.property, offer.give.season, offer.give.nights);
    offer.status = "cancelled";
    state.activity.push({ at: todayISO(), text: member.name + " canceló una oferta. Las noches volvieron a quedar libres." });
    saveState(state);
    toast("Oferta cancelada. Nada se permutó.");
    render();
  }

  function holdingOptions(member, selectedProperty, selectedSeason) {
    return member.holdings.filter(function (h) {
      return available(h) > 0 && daysUntil(h.expiry) >= 0;
    }).map(function (h) {
      const value = h.property + "|" + h.season;
      const selected = h.property === selectedProperty && h.season === selectedSeason ? " selected" : "";
      return '<option value="' + value + '"' + selected + ">" +
        available(h) + " libres · " + seasonLabel(h.season) + " · " + propertyName(h.property) +
        " · vence " + formatDate(h.expiry) + "</option>";
    }).join("");
  }

  function renderPropose(root, state, member) {
    const blocked = member.arrears;
    root.innerHTML =
      '<p class="kicker">Permuta</p>' +
      "<h1>Proponer intercambio</h1>" +
      '<p class="lead">Ofrecé noches y pedí noches. Misma temporada: 1:1. Cruce de temporada: solo con la tabla de ejemplo etiquetada.</p>' +
      arrearsNotice(member) +
      '<form id="propose-form" class="panel">' +
      '<div class="field-row">' +
      "<div><label for=\"give-lot\">Noches que das</label><select id=\"give-lot\" " + (blocked ? "disabled" : "") + ">" +
      holdingOptions(member) + "</select></div>" +
      "<div><label for=\"give-nights\">Cantidad</label><input id=\"give-nights\" type=\"number\" min=\"1\" value=\"2\" " + (blocked ? "disabled" : "") + "></div>" +
      "</div>" +
      '<div class="field-row">' +
      "<div><label for=\"want-property\">Complejo que pedís</label><select id=\"want-property\" " + (blocked ? "disabled" : "") + ">" +
      Object.keys(PROPERTIES).map(function (id) {
        return '<option value="' + id + '">' + PROPERTIES[id].name + " · dato de prototipo</option>";
      }).join("") + "</select></div>" +
      "<div><label for=\"want-season\">Temporada que pedís</label><select id=\"want-season\" " + (blocked ? "disabled" : "") + ">" +
      Object.keys(SEASONS).map(function (id) {
        return '<option value="' + id + '">' + SEASONS[id].label + "</option>";
      }).join("") + "</select></div>" +
      "</div>" +
      '<label for="want-nights">Noches que pedís</label>' +
      '<input id="want-nights" type="number" min="1" value="2" ' + (blocked ? "disabled" : "") + ">" +
      '<p class="notice" id="parity-hint"></p>' +
      "<label>Destino de la oferta</label>" +
      '<div class="choice">' +
      '<label class="card-choice"><input type="radio" name="destino" value="abierta" checked ' + (blocked ? "disabled" : "") + "> Tablero abierto del club</label>" +
      '<label class="card-choice"><input type="radio" name="destino" value="dirigida" ' + (blocked ? "disabled" : "") + "> Propuesta dirigida a un socio</label>" +
      "</div>" +
      '<div id="dirigida-box" hidden>' +
      '<label for="to-email">Correo del socio</label>' +
      '<select id="to-email" ' + (blocked ? "disabled" : "") + ">" +
      DEMO_MEMBERS.filter(function (m) { return m.email !== member.email; }).map(function (m) {
        return '<option value="' + m.email + '">' + m.name + " · " + m.email + "</option>";
      }).join("") + "</select></div>" +
      '<label for="note">Nota (opcional)</label>' +
      '<input id="note" maxlength="140" placeholder="Ejemplo: cambio de fechas dentro de la misma temporada" ' + (blocked ? "disabled" : "") + ">" +
      '<div class="actions"><button class="btn" type="submit" ' + (blocked ? "disabled" : "") + ">Publicar oferta</button>" +
      '<a class="btn ghost" href="#/club">Volver</a></div>' +
      '<p class="small muted">Al publicar, tus noches quedan trabadas. Si nadie acepta, podés cancelar. La aceptación es atómica: o cambian de titular las dos puntas, o no ocurre nada.</p>' +
      "</form>";

    const form = root.querySelector("#propose-form");
    function syncHint() {
      const give = form.querySelector("#give-lot").value.split("|");
      const hint = parityHint(give[1], form.querySelector("#give-nights").value, form.querySelector("#want-season").value);
      form.querySelector("#parity-hint").textContent = hint || "Elegí cantidades para ver la equivalencia.";
      if (give[1] === form.querySelector("#want-season").value) {
        form.querySelector("#want-nights").value = form.querySelector("#give-nights").value;
      } else {
        const units = lowUnits(give[1], form.querySelector("#give-nights").value);
        const per = SEASONS[form.querySelector("#want-season").value].lowUnits;
        if (units % per === 0) form.querySelector("#want-nights").value = String(units / per);
      }
    }
    form.querySelector("#give-lot").addEventListener("change", syncHint);
    form.querySelector("#give-nights").addEventListener("input", syncHint);
    form.querySelector("#want-season").addEventListener("change", syncHint);
    form.querySelectorAll('input[name="destino"]').forEach(function (radio) {
      radio.addEventListener("change", function () {
        form.querySelector("#dirigida-box").hidden = form.querySelector('input[name="destino"]:checked').value !== "dirigida";
      });
    });
    syncHint();

    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      submitPropose(form);
    });
  }

  function submitPropose(form) {
    const state = loadState();
    const member = requireMember(state);
    if (!member) return;
    if (member.arrears) {
      toast("La mora bloquea la permuta.");
      return;
    }
    const giveParts = form.querySelector("#give-lot").value.split("|");
    const give = {
      property: giveParts[0],
      season: giveParts[1],
      nights: Number(form.querySelector("#give-nights").value),
    };
    const want = {
      property: form.querySelector("#want-property").value,
      season: form.querySelector("#want-season").value,
      nights: Number(form.querySelector("#want-nights").value),
    };
    if (!equivalent(give.season, give.nights, want.season, want.nights)) {
      toast("Las cantidades no cierran la permuta 1:1 ni la tabla de ejemplo.");
      return;
    }
    const holding = findHolding(member, give.property, give.season);
    if (!holding || available(holding) < give.nights) {
      toast("No tenés esas noches libres.");
      return;
    }
    const destino = form.querySelector('input[name="destino"]:checked').value;
    const to = destino === "dirigida" ? form.querySelector("#to-email").value : null;
    if (to && state.members[to] && state.members[to].arrears) {
      toast("Ese socio está en mora. La oferta dirigida no se publica.");
      return;
    }
    if (!lockNights(member, give.property, give.season, give.nights)) {
      toast("No se pudieron trabar las noches.");
      return;
    }
    const offer = {
      id: uid("oferta"),
      from: member.email,
      to: to,
      give: give,
      want: want,
      status: "open",
      createdAt: todayISO(),
      note: form.querySelector("#note").value.trim(),
    };
    state.offers.unshift(offer);
    state.activity.push({
      at: todayISO(),
      text: member.name + " propuso: da " + describeLot(give) + " y pide " + describeLot(want) +
        (to ? " (dirigida a " + state.members[to].name + ")" : " (tablero abierto)"),
    });
    saveState(state);
    toast("Oferta publicada. Tus noches quedaron trabadas.");
    go(to ? "/club" : "/tablero");
  }

  function visibleOffers(state, member) {
    return state.offers.filter(function (o) {
      if (o.status !== "open") return false;
      if (o.from === member.email) return true;
      if (!o.to) return true;
      return o.to === member.email;
    });
  }

  function renderBoard(root, state, member) {
    const offers = visibleOffers(state, member);
    root.innerHTML =
      '<p class="kicker">Club</p>' +
      "<h1>Tablero de permutas</h1>" +
      '<p class="lead">Ofertas abiertas y propuestas dirigidas a vos. Aceptar ejecuta el intercambio entero o deja todo como estaba. El club permuta noches por noches.</p>' +
      arrearsNotice(member) +
      (offers.length
        ? offers.map(function (o) { return offerCard(state, o, member); }).join("")
        : '<p class="notice">No hay ofertas visibles para vos.</p>') +
      '<div class="actions"><a class="btn" href="#/proponer">Proponer intercambio</a></div>' +
      switcherHtml();
    bindOfferActions(root, state, member);
    bindSwitcher(root);
  }

  function renderAccept(root, state, member, offerId) {
    const offer = state.offers.find(function (o) { return o.id === offerId; });
    if (!offer) {
      root.innerHTML = '<p class="notice danger">Esa oferta no existe.</p><p><a href="#/tablero">Volver al tablero</a></p>';
      return;
    }
    const from = state.members[offer.from];
    const reasons = acceptBlockers(state, member, offer);
    root.innerHTML =
      '<p class="kicker">Aceptación atómica</p>' +
      "<h1>Aceptar intercambio</h1>" +
      '<ol class="steps"><li>Oferta</li><li class="current">Revisión</li><li>Canje o nada</li></ol>' +
      '<section class="panel">' +
      "<p><strong>" + escapeHtml(from.name) + "</strong> da " + escapeHtml(describeLot(offer.give)) + "</p>" +
      "<p>A cambio pide " + escapeHtml(describeLot(offer.want)) + "</p>" +
      "<p class=\"small muted\">" + (offer.to ? "Propuesta dirigida." : "Publicada en el tablero abierto.") + "</p>" +
      (offer.note ? "<p>" + escapeHtml(offer.note) + "</p>" : "") +
      "</section>" +
      (reasons.length
        ? '<div class="notice danger">' + reasons.map(escapeHtml).join("<br>") + "</div>"
        : '<div class="notice ok">Las dos puntas están en regla. Si aceptás, las noches cambian de titular en el mismo instante.</div>') +
      '<div class="actions">' +
      '<button class="btn" type="button" id="confirm-accept" ' + (reasons.length ? "disabled" : "") + ">Aceptar intercambio</button>" +
      '<a class="btn ghost" href="#/tablero">Volver</a></div>' +
      '<p class="small muted">El prototipo no muestra firma ni gas. En el piloto, la billetera embebida firmaría detrás de este botón.</p>';

    const btn = root.querySelector("#confirm-accept");
    if (btn) {
      btn.addEventListener("click", function () {
        executeAccept(offer.id);
      });
    }
  }

  function acceptBlockers(state, member, offer) {
    const reasons = [];
    if (offer.status !== "open") reasons.push("La oferta ya no está abierta. No ocurre nada.");
    if (offer.from === member.email) reasons.push("No podés aceptar tu propia oferta.");
    if (offer.to && offer.to !== member.email) reasons.push("Esta propuesta está dirigida a otro socio.");
    if (member.arrears) reasons.push("Tu mora de expensas bloquea la permuta.");
    const from = state.members[offer.from];
    if (from.arrears) reasons.push("Quien ofreció está en mora. La permuta no se ejecuta.");
    const fromHolding = from.holdings.find(function (h) {
      return h.property === offer.give.property && h.season === offer.give.season;
    });
    if (!fromHolding || fromHolding.locked < offer.give.nights) {
      reasons.push("Las noches ofrecidas ya no están trabadas. No ocurre nada.");
    }
    const wantHolding = findHolding(member, offer.want.property, offer.want.season);
    if (!wantHolding || available(wantHolding) < offer.want.nights) {
      reasons.push("No tenés libres las noches pedidas: " + describeLot(offer.want) + ".");
    }
    if (!equivalent(offer.give.season, offer.give.nights, offer.want.season, offer.want.nights)) {
      reasons.push("La equivalencia ya no cierra.");
    }
    return reasons;
  }

  function executeAccept(offerId) {
    const state = loadState();
    const member = requireMember(state);
    if (!member) return;
    const offer = state.offers.find(function (o) { return o.id === offerId; });
    if (!offer) {
      toast("La oferta no existe. No ocurre nada.");
      return;
    }
    const reasons = acceptBlockers(state, member, offer);
    if (reasons.length) {
      toast("No se ejecutó el intercambio.");
      render();
      return;
    }
    const from = state.members[offer.from];
    const giveExpiry = holdingExpiry(from, offer.give.property, offer.give.season) ||
      (from.holdings.find(function (h) { return h.property === offer.give.property && h.season === offer.give.season; }) || {}).expiry;
    const wantExpiry = holdingExpiry(member, offer.want.property, offer.want.season);

    const snapshot = JSON.stringify(state);
    const okGive = takeLocked(from, offer.give.property, offer.give.season, offer.give.nights);
    const okWant = takeAvailable(member, offer.want.property, offer.want.season, offer.want.nights);
    if (!okGive || !okWant) {
      const restored = JSON.parse(snapshot);
      saveState(restored);
      toast("Falló una punta. No ocurrió nada.");
      render();
      return;
    }
    creditNights(member, offer.give.property, offer.give.season, offer.give.nights, giveExpiry);
    creditNights(from, offer.want.property, offer.want.season, offer.want.nights, wantExpiry);
    offer.status = "accepted";
    offer.acceptedBy = member.email;
    offer.acceptedAt = todayISO();
    state.activity.push({
      at: todayISO(),
      text: "SwapExecuted: " + member.name + " aceptó la oferta de " + from.name +
        ". " + describeLot(offer.give) + " ↔ " + describeLot(offer.want) + ".",
    });
    saveState(state);
    go("/confirmado/" + offer.id);
  }

  function renderConfirmed(root, state, member, offerId) {
    const offer = state.offers.find(function (o) { return o.id === offerId; });
    if (!offer || offer.status !== "accepted") {
      root.innerHTML = '<p class="notice">No hay un canje confirmado para mostrar.</p>';
      return;
    }
    root.innerHTML =
      '<p class="kicker">SwapExecuted</p>' +
      "<h1>Intercambio hecho</h1>" +
      '<div class="notice ok">Las dos puntas cambiaron de titular en el mismo instante. Si una punta hubiera fallado, no se habría movido nada.</div>' +
      '<section class="panel">' +
      "<p>" + escapeHtml(state.members[offer.from].name) + " entregó " + escapeHtml(describeLot(offer.give)) + "</p>" +
      "<p>" + escapeHtml(state.members[offer.acceptedBy].name) + " entregó " + escapeHtml(describeLot(offer.want)) + "</p>" +
      "</section>" +
      '<div class="actions">' +
      '<a class="btn" href="#/reservar">Usar / Reservar</a>' +
      '<a class="btn secondary" href="#/club">Ver mis noches</a></div>';
  }

  function datesFor(property, season, bookings) {
    const taken = {};
    bookings.forEach(function (b) {
      if (b.property !== property) return;
      let cursor = b.checkIn;
      for (let i = 0; i < b.nights; i += 1) {
        taken[cursor] = true;
        cursor = addDays(cursor, 1);
      }
    });
    const dates = [];
    SEASON_WINDOWS[season].forEach(function (win) {
      let cursor = win.start;
      while (cursor <= win.end) {
        if (cursor >= todayISO()) {
          dates.push({ iso: cursor, taken: !!taken[cursor] });
        }
        cursor = addDays(cursor, 1);
      }
    });
    return dates;
  }

  function renderReserve(root, state, member) {
    const usable = member.holdings.filter(function (h) {
      return available(h) > 0 && daysUntil(h.expiry) >= 0;
    });
    root.innerHTML =
      '<p class="kicker">Uso</p>' +
      "<h1>Usar / Reservar</h1>" +
      '<p class="lead">Elegí noches, identificá a quien se hospeda y confirmá. El prototipo quema las noches y anota una reserva local. No hay llamada real a Pxsol, Booking ni Airbnb.</p>' +
      arrearsNotice(member) +
      (usable.length
        ? '<form id="reserve-form" class="grid-2">' +
          '<section class="panel">' +
          '<label for="use-lot">Noches a usar</label>' +
          '<select id="use-lot">' + holdingOptions(member) + "</select>" +
          '<label for="use-nights">Cantidad de noches</label>' +
          '<input id="use-nights" type="number" min="1" value="2">' +
          '<label for="guest-name">Nombre de quien se hospeda</label>' +
          '<input id="guest-name" required value="' + escapeHtml(member.name) + '">' +
          '<label for="guest-id">DNI o pasaporte</label>' +
          '<input id="guest-id" required placeholder="Documento de check-in">' +
          '<p class="small muted">Supuesto del prototipo: la identidad se pide al reservar, no en cada permuta.</p>' +
          '<div class="actions"><button class="btn" type="submit" ' + (member.arrears ? "disabled" : "") + ">Confirmar reserva</button></div>" +
          "</section>" +
          '<section class="panel alt">' +
          "<h2>Fecha de ingreso</h2>" +
          '<p class="small muted" id="cal-help">Las fechas ocupadas del prototipo aparecen bloqueadas.</p>' +
          '<div class="calendar" id="calendar"></div>' +
          '<input type="hidden" id="check-in">' +
          "</section></form>"
        : '<p class="notice">No tenés noches libres para usar.</p>') +
      "<h2>Reservas de este prototipo</h2>" +
      renderBookings(state, member);

    if (!usable.length) return;
    const form = root.querySelector("#reserve-form");
    function paintCalendar() {
      const parts = form.querySelector("#use-lot").value.split("|");
      const dates = datesFor(parts[0], parts[1], state.bookings);
      const cal = form.querySelector("#calendar");
      const picked = form.querySelector("#check-in").value;
      cal.innerHTML = dates.slice(0, 28).map(function (d) {
        return '<button type="button" data-date="' + d.iso + '" class="' +
          (d.taken ? "taken" : "") + (picked === d.iso ? " picked" : "") + '" ' +
          (d.taken || member.arrears ? "disabled" : "") + ">" + d.iso.slice(8) + "/" + d.iso.slice(5, 7) + "</button>";
      }).join("");
      cal.querySelectorAll("[data-date]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          form.querySelector("#check-in").value = btn.dataset.date;
          paintCalendar();
        });
      });
    }
    form.querySelector("#use-lot").addEventListener("change", function () {
      form.querySelector("#check-in").value = "";
      paintCalendar();
    });
    paintCalendar();
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      submitReserve(form);
    });
  }

  function renderBookings(state, member) {
    const rows = state.bookings.filter(function (b) { return b.email === member.email; });
    if (!rows.length) return '<p class="muted">Todavía no hay reservas.</p>';
    return "<table><thead><tr><th>Reserva</th><th>Estadía</th><th>Huésped</th></tr></thead><tbody>" +
      rows.map(function (b) {
        return "<tr><td>" + escapeHtml(b.id) + "</td><td>" + b.nights + " noches " + seasonLabel(b.season) +
          " · " + escapeHtml(propertyName(b.property)) + "<br><span class=\"small muted\">Ingreso " +
          formatDate(b.checkIn) + "</span></td><td>" + escapeHtml(b.guestName) + "</td></tr>";
      }).join("") + "</tbody></table>";
  }

  function rangeFree(property, checkIn, nights, bookings) {
    let cursor = checkIn;
    const taken = {};
    bookings.forEach(function (b) {
      if (b.property !== property) return;
      let c = b.checkIn;
      for (let i = 0; i < b.nights; i += 1) {
        taken[c] = true;
        c = addDays(c, 1);
      }
    });
    for (let i = 0; i < nights; i += 1) {
      if (taken[cursor]) return false;
      cursor = addDays(cursor, 1);
    }
    return true;
  }

  function dateInSeason(season, iso) {
    return SEASON_WINDOWS[season].some(function (win) {
      return iso >= win.start && iso <= win.end;
    });
  }

  function submitReserve(form) {
    const state = loadState();
    const member = requireMember(state);
    if (!member) return;
    if (member.arrears) {
      toast("La mora bloquea el uso de noches.");
      return;
    }
    const parts = form.querySelector("#use-lot").value.split("|");
    const property = parts[0];
    const season = parts[1];
    const nights = Number(form.querySelector("#use-nights").value);
    const checkIn = form.querySelector("#check-in").value;
    const guestName = form.querySelector("#guest-name").value.trim();
    const guestId = form.querySelector("#guest-id").value.trim();
    if (!checkIn) {
      toast("Elegí una fecha de ingreso.");
      return;
    }
    if (!guestName || !guestId) {
      toast("Completá nombre y documento de quien se hospeda.");
      return;
    }
    const lastNight = addDays(checkIn, nights - 1);
    if (!dateInSeason(season, checkIn) || !dateInSeason(season, lastNight)) {
      toast("Esas fechas no caen en la temporada de las noches.");
      return;
    }
    const holding = findHolding(member, property, season);
    if (holding && lastNight > holding.expiry) {
      toast("La estadía no puede pasar el vencimiento de esas noches.");
      return;
    }
    if (!holding || available(holding) < nights) {
      toast("No tenés esas noches libres.");
      return;
    }
    if (daysUntil(holding.expiry) < 0) {
      toast("Esas noches ya vencieron.");
      return;
    }
    if (!rangeFree(property, checkIn, nights, state.bookings)) {
      toast("Esas fechas ya están tomadas en el prototipo.");
      return;
    }
    holding.nights -= nights;
    const booking = {
      id: "PX-DEMO-" + Math.floor(1000 + Math.random() * 9000),
      email: member.email,
      property: property,
      season: season,
      nights: nights,
      checkIn: checkIn,
      guestName: guestName,
      guestId: guestId,
    };
    state.bookings.push(booking);
    state.activity.push({
      at: todayISO(),
      text: "StayRedeemed simulado: " + member.name + " usó " + nights + " noches " +
        seasonLabel(season) + " en " + propertyName(property) + ". Reserva " + booking.id + ".",
    });
    saveState(state);
    toast("Reserva " + booking.id + " confirmada en el prototipo.");
    render();
  }

  function renderAssumptions(root) {
    root.innerHTML =
      '<p class="kicker">Prototipo</p>' +
      "<h1>Supuestos etiquetados</h1>" +
      '<p class="lead">Estos puntos no están cerrados como reglas del club. El prototipo los muestra para poder clickear el flujo. No es una opinión legal.</p>' +
      '<section class="panel">' +
      "<ul>" +
      "<li>Una unidad ERC-1155 equivale a una noche de temporada. El PDF también habla de semanas; acá se usa noche.</li>" +
      "<li>Misma temporada: permuta 1:1, aunque cambie el complejo. El token fungible no guarda una fecha concreta; la fecha aparece recién al reservar.</li>" +
      "<li>Cruce de temporada, solo como ejemplo y no como regla confirmada: 2 Baja = 1 Media; 3 Baja = 1 Alta. El prototipo admite múltiplos enteros de esa tabla.</li>" +
      "<li>Se permite cruzar Brisas de Mar Azul y Finca María Cristina en esta demo. El PDF deja el cruce de predios para cuando el club escale.</li>" +
      "<li>La mora bloquea proponer, aceptar y reservar. La identidad con DNI o pasaporte se pide al reservar.</li>" +
      "<li>Al publicar una oferta, las noches ofrecidas quedan trabadas. Cancelar las libera. Aceptar es atómico.</li>" +
      "<li>Ventanas de temporada y vencimientos son de demostración: Alta hasta el 28/02/2027 o el 31/07/2027 según el lote; Media hasta el 31/03/2027 o el 30/11/2027; Baja hasta el 30/06/2027.</li>" +
      "<li>El inventario y los socios son datos de prototipo. Brisas de Mar Azul y Finca María Cristina se usan solo como nombres de demostración.</li>" +
      "<li>Pxsol, Booking.com y Airbnb no están conectados. La reserva genera un identificador local PX-DEMO.</li>" +
      "<li>RCI e Interval International quedan fuera. Este prototipo no afirma integración con ellos.</li>" +
      "<li>No hay USDC, precios, libro de órdenes, gráficos, ROI ni renta.</li>" +
      "<li>Base Sepolia, paymaster y contrato real no corren en este prototipo: el ingreso por correo y el gas oculto están simulados.</li>" +
      "<li>No hay regalía sobre la permuta de noches por noches.</li>" +
      "</ul></section>" +
      '<div class="actions"><a class="btn" href="#/">Ir al ingreso</a></div>';
  }

  function render() {
    const state = loadState();
    const root = document.getElementById("app");
    const route = parseRoute();
    renderChrome(state);

    if (route.name === "supuestos") {
      renderAssumptions(root);
      return;
    }
    if (!sessionEmail() || route.name === "login" || route.name === "") {
      if (route.name !== "login" && route.name !== "" && route.name !== "supuestos" && !sessionEmail()) {
        renderLogin(root);
        return;
      }
      if (!sessionEmail()) {
        renderLogin(root);
        return;
      }
    }

    const member = requireMember(state);
    if (!member) {
      renderLogin(root);
      return;
    }

    if (route.name === "club") renderClub(root, state, member);
    else if (route.name === "proponer") renderPropose(root, state, member);
    else if (route.name === "tablero") renderBoard(root, state, member);
    else if (route.name === "aceptar") renderAccept(root, state, member, route.id);
    else if (route.name === "confirmado") renderConfirmed(root, state, member, route.id);
    else if (route.name === "reservar") renderReserve(root, state, member);
    else renderClub(root, state, member);
  }

  document.getElementById("logout-btn").addEventListener("click", function () {
    setSession(null);
    go("/");
    render();
  });
  document.getElementById("logo-link").addEventListener("click", function (ev) {
    ev.preventDefault();
    go(sessionEmail() ? "/club" : "/");
  });
  window.addEventListener("hashchange", render);

  if (!location.hash) location.hash = "#/";
  render();
})();
