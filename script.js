const todayLabel = document.getElementById("todayLabel");
const todayContent = document.getElementById("todayContent");
const machineStatus = document.getElementById("machineStatus");
const changeStatus = document.getElementById("changeStatus");
const scheduleList = document.getElementById("scheduleList");
const flavorForm = document.getElementById("flavorForm");
const dateInput = document.getElementById("dateInput");
const flavorOneSelect = document.getElementById("flavorOneSelect");
const flavorTwoSelect = document.getElementById("flavorTwoSelect");
const changeFlavorOneSelect = document.getElementById("changeFlavorOneSelect");
const changeFlavorTwoSelect = document.getElementById("changeFlavorTwoSelect");
const changeDateInput = document.getElementById("changeDateInput");
const mixPreview = document.getElementById("mixPreview");
const saveMessage = document.getElementById("saveMessage");
const resetTodayButton = document.getElementById("resetTodayButton");
const clearAllButton = document.getElementById("clearAllButton");
const authForm = document.getElementById("authForm");
const emailInput = document.getElementById("emailInput");
const passwordInput = document.getElementById("passwordInput");
const authMessage = document.getElementById("authMessage");
const adminPanel = document.getElementById("adminPanel");
const authPanel = document.getElementById("authPanel");
const logoutButton = document.getElementById("logoutButton");
const adminStatus = document.getElementById("adminStatus");
const adminSection = document.getElementById("adminSection");
const toggleAdminLink = document.getElementById("toggleAdminLink");
const themeToggle = document.getElementById("themeToggle");
const flavorCatalog = document.getElementById("flavorCatalog");

const SUPABASE_URL = window.APP_CONFIG?.supabaseUrl ?? "";
const SUPABASE_ANON_KEY = window.APP_CONFIG?.supabaseAnonKey ?? "";
const TABLE_NAME = window.APP_CONFIG?.scheduleTable ?? "ice_cream_schedule";
const themeStorageKey = "iceTheme";

const flavorCatalogEntries = [
  { name: "Vanille", color: "#f5e1a4" },
  { name: "Vanillepudding", color: "#e9c980" },
  { name: "Schoko", color: "#6a3a24" },
  { name: "Nougat", color: "#9a684e" },
  { name: "Himbeere", color: "#d9396b" },
  { name: "Erdbeere", color: "#f0627d" },
  { name: "Waldmeister", color: "#64b86d" },
  { name: "Kiwi", color: "#89c94a" },
  { name: "Waldfrucht", color: "#7f3f98" },
  { name: "Blaubeere", color: "#4666c5" },
  { name: "Banane", color: "#f4db57" },
  { name: "Joghurt", color: "#f6f1ea" },
  { name: "Zitrone", color: "#f4de43" },
  { name: "Pink Grapefruit", color: "#ff6f8c" },
  { name: "Kirsche", color: "#b91d47" },
  { name: "Blutorange-Tropic", color: "#ef6a32" },
  { name: "Mango", color: "#ffb338" },
  { name: "Birne", color: "#bfd76b" },
  { name: "Pfirsich-Aprikose", color: "#f6a36e" },
  { name: "Maracuja-Pfirsich", color: "#f59a3f" },
  { name: "Granatapfel", color: "#b11d4a" },
  { name: "Pistazie", color: "#9ebf6b" },
  { name: "Popcorn", color: "#f2c765" },
  { name: "Ananas", color: "#f2d84d" },
  { name: "Kokos", color: "#f3eee7" },
  { name: "Johannisbeere", color: "#8d1848" },
  { name: "Holunderblüte", color: "#d8d0a7" },
  { name: "Blue Marshmallow", color: "#5fa5ff" }
];

const flavorMap = new Map(flavorCatalogEntries.map((entry) => [entry.name, entry.color]));

const formatter = new Intl.DateTimeFormat("de-DE", {
  weekday: "long",
  day: "2-digit",
  month: "long",
  year: "numeric"
});

let authToken = localStorage.getItem("iceAdminToken") ?? "";
let authEmail = localStorage.getItem("iceAdminEmail") ?? "";
let scheduleEntries = [];
let adminVisible = false;
let activeTheme = localStorage.getItem(themeStorageKey) ?? "plum";

function getTodayKey() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDate(dateKey) {
  return formatter.format(new Date(`${dateKey}T12:00:00`));
}

function formatChangeDate(dateValue) {
  if (!dateValue) {
    return "";
  }

  const date = new Date(`${dateValue}T12:00:00`);

  if (Number.isNaN(date.getTime())) {
    return dateValue;
  }

  return new Intl.DateTimeFormat("de-DE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric"
  }).format(date);
}

function getChangeFlavorList(entry) {
  if (!entry?.change_to_flavor) {
    return [];
  }

  return entry.change_to_flavor
    .split("||")
    .map((item) => item.trim())
    .filter(Boolean);
}

function formatChangeFlavorText(entry) {
  const flavors = getChangeFlavorList(entry);
  return flavors.join(" und ");
}

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function isConfigured() {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
}

function setSaveMessage(text) {
  saveMessage.textContent = text;
}

function setAuthMessage(text) {
  authMessage.textContent = text;
}

function getFlavorColor(flavor) {
  return flavorMap.get(flavor) ?? "#d86ab0";
}

function withAlpha(hexColor, alpha) {
  return `${hexColor}${alpha}`;
}

function getFlavorUiStyle(flavor) {
  const color = getFlavorColor(flavor);
  const lightFlavor = isLightFlavor(flavor);
  const contrastText = lightFlavor ? "#35112d" : "#ffffff";

  return {
    tileBorder: activeTheme === "plum" ? withAlpha(color, "CC") : withAlpha(color, "99"),
    tileBackground: activeTheme === "plum" ? withAlpha(color, "CC") : withAlpha(color, "B8"),
    tileText: contrastText,
    chipBackground: `linear-gradient(180deg, ${withAlpha(color, "33")}, ${withAlpha(color, "20")})`,
    chipColor: color,
    noteBackground: lightFlavor ? "rgba(53, 17, 45, 0.12)" : "rgba(255, 255, 255, 0.2)",
    noteColor: contrastText,
    catalogBackground: `linear-gradient(180deg, ${withAlpha(color, "2B")}, ${withAlpha(color, "16")})`,
    catalogText: "#35112d"
  };
}

function isLightFlavor(flavor) {
  const color = getFlavorColor(flavor).replace("#", "");
  const red = Number.parseInt(color.slice(0, 2), 16);
  const green = Number.parseInt(color.slice(2, 4), 16);
  const blue = Number.parseInt(color.slice(4, 6), 16);
  const luminance = (0.2126 * red + 0.7152 * green + 0.0722 * blue) / 255;
  return luminance > 0.72;
}

function renderFlavorSelects() {
  if (!flavorOneSelect || !flavorTwoSelect) {
    return;
  }

  const options = [
    '<option value="">Bitte auswählen</option>',
    ...flavorCatalogEntries.map((entry) => `<option value="${entry.name}">${entry.name}</option>`)
  ].join("");

  flavorOneSelect.innerHTML = options;
  flavorTwoSelect.innerHTML = options;
  changeFlavorOneSelect.innerHTML = `<option value="">Keine Auswahl</option>${flavorCatalogEntries.map((entry) => `<option value="${entry.name}">${entry.name}</option>`).join("")}`;
  changeFlavorTwoSelect.innerHTML = `<option value="">Keine Auswahl</option>${flavorCatalogEntries.map((entry) => `<option value="${entry.name}">${entry.name}</option>`).join("")}`;
  renderMixPreview();
}

function renderCatalog() {
  if (!flavorCatalog) {
    return;
  }

  flavorCatalog.innerHTML = flavorCatalogEntries.map((entry) => `
    <article class="catalog-item" style="background:${getFlavorUiStyle(entry.name).catalogBackground}; --catalog-text:${getFlavorUiStyle(entry.name).catalogText}; border-color:${getFlavorColor(entry.name)}99;">
      <span class="catalog-dot" style="color: ${entry.color}"></span>
      <span class="catalog-name">${escapeHtml(entry.name)}</span>
    </article>
  `).join("");
}

function renderMixPreview() {
  if (!mixPreview || !flavorOneSelect || !flavorTwoSelect) {
    return;
  }

  const selected = [flavorOneSelect.value, flavorTwoSelect.value].filter(Boolean);

  if (!selected.length) {
    mixPreview.innerHTML = `
      <p class="mix-preview-label">Tagesmischung</p>
      <div class="mix-preview-row">
        <span class="mix-chip">Noch keine Sorten gewählt</span>
      </div>
    `;
    return;
  }

  mixPreview.innerHTML = `
    <p class="mix-preview-label">Tagesmischung</p>
    <div class="mix-preview-row">
      ${selected.map((flavor) => `
        <span class="mix-chip ${isLightFlavor(flavor) && activeTheme !== "plum" ? "is-light-flavor" : ""}" style="background:${getFlavorUiStyle(flavor).chipBackground}; color:${getFlavorUiStyle(flavor).chipColor}; border-color:${getFlavorColor(flavor)}">
          <span class="mix-dot"></span>
          ${escapeHtml(flavor)}
        </span>
      `).join("")}
    </div>
  `;
}

function applyTheme() {
  if (!themeToggle) {
    document.documentElement.setAttribute("data-theme", activeTheme === "plum" ? "plum" : "light");
    const themeMeta = document.querySelector('meta[name="theme-color"]');

    if (themeMeta) {
      themeMeta.setAttribute("content", activeTheme === "plum" ? "#992572" : "#fbf3f9");
    }
    return;
  }

  document.documentElement.setAttribute("data-theme", activeTheme === "plum" ? "plum" : "light");
  themeToggle.checked = activeTheme === "plum";
  const themeMeta = document.querySelector('meta[name="theme-color"]');

  if (themeMeta) {
    themeMeta.setAttribute("content", activeTheme === "plum" ? "#992572" : "#fbf3f9");
  }
}

function getAuthHeaders(token = authToken) {
  const headers = {
    apikey: SUPABASE_ANON_KEY,
    "Content-Type": "application/json"
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return headers;
}

async function supabaseRequest(path, options = {}) {
  const response = await fetch(`${SUPABASE_URL}${path}`, {
    ...options,
    headers: {
      ...getAuthHeaders(options.useAuth === false ? "" : options.token),
      ...(options.headers ?? {})
    }
  });

  if (!response.ok) {
    const errorBody = await response.text();
    if (errorBody.includes("JWT expired")) {
      authToken = "";
      authEmail = "";
      localStorage.removeItem("iceAdminToken");
      localStorage.removeItem("iceAdminEmail");
      renderAdminState();
      setAuthMessage("Sitzung abgelaufen. Bitte erneut einloggen.");
    }
    throw new Error(errorBody || "Anfrage fehlgeschlagen.");
  }

  if (response.status === 204) {
    return null;
  }

  const responseText = await response.text();

  if (!responseText.trim()) {
    return null;
  }

  return JSON.parse(responseText);
}

async function fetchSchedule() {
  if (!isConfigured()) {
    renderMissingConfig();
    return;
  }

  try {
    const rows = await supabaseRequest(
      `/rest/v1/${TABLE_NAME}?select=*&order=date.asc`,
      { useAuth: false }
    );

    scheduleEntries = rows.map((entry) => ({
      date: entry.date,
      flavors: Array.isArray(entry.flavors) ? entry.flavors : [],
      is_open: entry.is_open ?? true,
      change_to_flavor: entry.change_to_flavor ?? null,
      change_time: entry.change_time ?? null
    }));
    render();
  } catch (error) {
    renderErrorState("Die Daten konnten nicht geladen werden.");
    console.error(error);
  }
}

function renderToday() {
  if (!todayLabel || !todayContent || !machineStatus || !changeStatus) {
    return;
  }

  const todayKey = getTodayKey();
  const todayEntry = scheduleEntries.find((entry) => entry.date === todayKey);
  const flavors = todayEntry?.flavors ?? [];
  const isOpen = todayEntry?.is_open ?? true;
  const changeFlavor = formatChangeFlavorText(todayEntry);
  const changeDate = todayEntry?.change_time ?? "";

  todayLabel.textContent = formatDate(todayKey);
  machineStatus.textContent = isOpen ? "Gerade geöffnet" : "Gerade geschlossen";
  machineStatus.className = `machine-status ${isOpen ? "is-open" : "is-closed"}`;

  if (changeFlavor && changeDate) {
    changeStatus.hidden = false;
    changeStatus.textContent = `voraussichtlich ab ${formatChangeDate(changeDate)} ${changeFlavor}`;
  } else if (changeFlavor) {
    changeStatus.hidden = false;
    changeStatus.textContent = `voraussichtlich später ${changeFlavor}`;
  } else {
    changeStatus.hidden = true;
    changeStatus.textContent = "";
  }

  if (!isOpen) {
    todayContent.innerHTML = `
      <div class="empty-state">
        <p>Die Softeismaschine ist heute geschlossen.</p>
      </div>
    `;
    return;
  }

  if (!flavors.length) {
    todayContent.innerHTML = `
      <div class="empty-state">
        <p>Für heute sind noch keine Sorten eingetragen.</p>
      </div>
    `;
    return;
  }

  todayContent.innerHTML = `
    <div class="today-stage">
      <span class="mix-banner">Heutige Mischung</span>
      <div class="flavor-grid">
      ${flavors.map((flavor, index) => `
        <article class="flavor-tile ${isLightFlavor(flavor) ? "is-light-flavor" : ""}" style="border-color:${getFlavorUiStyle(flavor).tileBorder}; --tile-bg:${getFlavorUiStyle(flavor).tileBackground}; --tile-text:${getFlavorUiStyle(flavor).tileText}; animation: revealUp 620ms ease ${index * 120}ms both;">
          <span class="flavor-number">Sorte ${index + 1}</span>
          <strong class="flavor-name">${escapeHtml(flavor)}</strong>
          <span class="flavor-note" style="background:${getFlavorUiStyle(flavor).noteBackground}; color:${getFlavorUiStyle(flavor).noteColor}; border-color:${getFlavorUiStyle(flavor).noteColor}33">Heute frisch in der Maschine</span>
        </article>
      `).join("")}
      </div>
    </div>
  `;
}

function renderScheduleList() {
  if (!scheduleList) {
    return;
  }

  if (!scheduleEntries.length) {
    scheduleList.innerHTML = `
      <div class="empty-state">
        <p>Noch keine Tage gespeichert.</p>
      </div>
    `;
    return;
  }

  scheduleList.innerHTML = scheduleEntries.map((entry) => `
    <article class="saved-item">
      <h4>${formatDate(entry.date)}</h4>
      <div class="saved-flavors">
        ${entry.flavors.map((flavor) => `
          <span class="mix-chip ${isLightFlavor(flavor) && activeTheme !== "plum" ? "is-light-flavor" : ""}" style="background:${getFlavorUiStyle(flavor).chipBackground}; color:${getFlavorUiStyle(flavor).chipColor}; border-color:${getFlavorColor(flavor)}">
            <span class="mix-dot"></span>
            ${escapeHtml(flavor)}
          </span>
        `).join("")}
      </div>
      <p>${entry.is_open === false ? "Softeismaschine geschlossen" : "Softeismaschine geöffnet"}</p>
      ${entry.change_to_flavor ? `<p>Wechsel${entry.change_time ? ` am ${escapeHtml(formatChangeDate(entry.change_time))}` : ""} zu ${escapeHtml(formatChangeFlavorText(entry))}</p>` : ""}
      <div class="saved-actions">
        <button type="button" class="ghost-button" data-edit-date="${entry.date}">Bearbeiten</button>
        <button type="button" data-delete-date="${entry.date}">Löschen</button>
      </div>
    </article>
  `).join("");
}

function renderAdminState() {
  if (!authPanel || !adminPanel || !logoutButton || !adminStatus) {
    return;
  }

  const loggedIn = Boolean(authToken);

  authPanel.hidden = loggedIn;
  adminPanel.hidden = !loggedIn;
  logoutButton.hidden = !loggedIn;
  adminStatus.textContent = loggedIn
    ? `Angemeldet als ${authEmail}`
    : "Nicht angemeldet";
}

function renderAdminVisibility() {
  if (!adminSection || !toggleAdminLink) {
    return;
  }

  adminSection.classList.toggle("is-open", adminVisible);
  toggleAdminLink.setAttribute("aria-expanded", String(adminVisible));
  toggleAdminLink.textContent = adminVisible ? "Verwaltung schließen" : "Verwaltung öffnen";
}

function renderMissingConfig() {
  if (todayLabel && todayContent) {
    todayLabel.textContent = formatDate(getTodayKey());
    todayContent.innerHTML = `
      <div class="empty-state">
        <p>Es fehlt noch die Verbindung zur zentralen Datenbank. Trage deine Projektwerte in <code>config.js</code> ein.</p>
      </div>
    `;
  }
  if (scheduleList) {
    scheduleList.innerHTML = `
      <div class="empty-state">
        <p>Nach dem Verbinden erscheinen hier die gespeicherten Tage.</p>
      </div>
    `;
  }
  renderAdminState();
}

function renderErrorState(message) {
  if (todayLabel && todayContent) {
    todayLabel.textContent = formatDate(getTodayKey());
    todayContent.innerHTML = `
      <div class="empty-state">
        <p>${escapeHtml(message)}</p>
      </div>
    `;
  }
  if (scheduleList) {
    scheduleList.innerHTML = `
      <div class="empty-state">
        <p>${escapeHtml(message)}</p>
      </div>
    `;
  }
}

function render() {
  renderToday();
  renderScheduleList();
  renderAdminState();
  renderMixPreview();
}

function populateForm(dateKey, flavors) {
  if (!dateInput || !flavorOneSelect || !flavorTwoSelect || !flavorForm) {
    return;
  }

  const entry = scheduleEntries.find((item) => item.date === dateKey);
  dateInput.value = dateKey;
  flavorOneSelect.value = flavors[0] ?? "";
  flavorTwoSelect.value = flavors[1] ?? "";
  const statusValue = entry?.is_open === false ? "closed" : "open";
  const statusInput = flavorForm.elements.namedItem("machineStatus");

  if (statusInput instanceof RadioNodeList) {
    statusInput.value = statusValue;
  }

  const changeFlavors = getChangeFlavorList(entry);
  changeFlavorOneSelect.value = changeFlavors[0] ?? "";
  changeFlavorTwoSelect.value = changeFlavors[1] ?? "";
  changeDateInput.value = entry?.change_time ?? "";

  renderMixPreview();
  flavorOneSelect.focus();
}

function resetFormToToday() {
  if (!dateInput || !flavorOneSelect || !flavorTwoSelect || !flavorForm) {
    return;
  }

  dateInput.value = getTodayKey();
  const todayEntry = scheduleEntries.find((entry) => entry.date === dateInput.value);
  flavorOneSelect.value = todayEntry?.flavors?.[0] ?? "";
  flavorTwoSelect.value = todayEntry?.flavors?.[1] ?? "";
  const statusInput = flavorForm.elements.namedItem("machineStatus");

  if (statusInput instanceof RadioNodeList) {
    statusInput.value = todayEntry?.is_open === false ? "closed" : "open";
  }

  const changeFlavors = getChangeFlavorList(todayEntry);
  changeFlavorOneSelect.value = changeFlavors[0] ?? "";
  changeFlavorTwoSelect.value = changeFlavors[1] ?? "";
  changeDateInput.value = todayEntry?.change_time ?? "";

  renderMixPreview();
}

async function handleAuthSubmit(event) {
  event.preventDefault();

  if (!isConfigured()) {
    setAuthMessage("Zuerst die Supabase-Konfiguration eintragen.");
    return;
  }

  setAuthMessage("Anmeldung läuft...");

  try {
    const data = await supabaseRequest("/auth/v1/token?grant_type=password", {
      method: "POST",
      body: JSON.stringify({
        email: emailInput.value.trim(),
        password: passwordInput.value
      })
    });

    authToken = data.access_token;
    authEmail = emailInput.value.trim();
    localStorage.setItem("iceAdminToken", authToken);
    localStorage.setItem("iceAdminEmail", authEmail);
    passwordInput.value = "";
    setAuthMessage("");
    renderAdminState();
  } catch (error) {
    console.error(error);
    setAuthMessage("Login fehlgeschlagen. Bitte E-Mail und Passwort prüfen.");
  }
}

function logout() {
  authToken = "";
  authEmail = "";
  localStorage.removeItem("iceAdminToken");
  localStorage.removeItem("iceAdminEmail");
  renderAdminState();
  setAuthMessage("Abgemeldet.");
}

async function upsertScheduleEntry(dateKey, flavors, isOpen, changeFlavor, changeDate) {
  await supabaseRequest(`/rest/v1/${TABLE_NAME}`, {
    method: "POST",
    headers: {
      Prefer: "resolution=merge-duplicates,return=minimal"
    },
    body: JSON.stringify([{
      date: dateKey,
      flavors,
      is_open: isOpen,
      change_to_flavor: changeFlavor || null,
      change_time: changeDate || null
    }])
  });
}

async function deleteScheduleEntry(dateKey) {
  await supabaseRequest(`/rest/v1/${TABLE_NAME}?date=eq.${dateKey}`, {
    method: "DELETE"
  });
}

async function handleFormSubmit(event) {
  event.preventDefault();

  const dateKey = dateInput.value;
  const flavors = [flavorOneSelect.value, flavorTwoSelect.value].filter(Boolean);
  const statusInput = flavorForm.elements.namedItem("machineStatus");
  const isOpen = !(statusInput instanceof RadioNodeList) || statusInput.value === "open";
  const changeFlavorValues = [changeFlavorOneSelect.value, changeFlavorTwoSelect.value].filter(Boolean);
  const changeFlavor = changeFlavorValues.join("||");
  const changeDate = changeDateInput.value;

  if (!dateKey || flavors.length !== 2) {
    setSaveMessage("Bitte genau zwei Sorten auswählen.");
    return;
  }

  if (flavors[0] === flavors[1]) {
    setSaveMessage("Bitte zwei unterschiedliche Sorten auswählen.");
    return;
  }

  if (changeFlavorValues.length === 2 && changeFlavorValues[0] === changeFlavorValues[1]) {
    setSaveMessage("Bitte für den Wechsel zwei unterschiedliche Sorten auswählen.");
    return;
  }

  try {
    await upsertScheduleEntry(dateKey, flavors, isOpen, changeFlavor, changeDate);
    setSaveMessage(`Gespeichert: ${flavors[0]} und ${flavors[1]} für ${formatDate(dateKey)}.`);
    await fetchSchedule();
  } catch (error) {
    console.error(error);
    setSaveMessage("Speichern fehlgeschlagen. Prüfe Login und Datenbankrechte.");
  }
}

async function handleScheduleClick(event) {
  const editButton = event.target.closest("[data-edit-date]");
  const deleteButton = event.target.closest("[data-delete-date]");

  if (editButton) {
    const dateKey = editButton.dataset.editDate;
    const entry = scheduleEntries.find((item) => item.date === dateKey);

    if (entry) {
      populateForm(dateKey, entry.flavors);
      setSaveMessage(`Bearbeite ${formatDate(dateKey)}.`);
    }
  }

  if (deleteButton) {
    const dateKey = deleteButton.dataset.deleteDate;

    try {
      await deleteScheduleEntry(dateKey);
      setSaveMessage(`Gelöscht: ${formatDate(dateKey)}.`);
      await fetchSchedule();
    } catch (error) {
      console.error(error);
      setSaveMessage("Löschen fehlgeschlagen. Prüfe Login und Datenbankrechte.");
    }
  }
}

async function handleClearAll() {
  if (!scheduleEntries.length) {
    setSaveMessage("Es gibt keine Einträge zum Löschen.");
    return;
  }

  try {
    await Promise.all(scheduleEntries.map((entry) => deleteScheduleEntry(entry.date)));
    setSaveMessage("Alle gespeicherten Einträge wurden gelöscht.");
    flavorForm.reset();
    resetFormToToday();
    await fetchSchedule();
  } catch (error) {
    console.error(error);
    setSaveMessage("Nicht alle Einträge konnten gelöscht werden.");
  }
}

if (authForm) authForm.addEventListener("submit", handleAuthSubmit);
if (logoutButton) logoutButton.addEventListener("click", logout);
if (flavorForm) flavorForm.addEventListener("submit", handleFormSubmit);
if (scheduleList) {
  scheduleList.addEventListener("click", (event) => {
    handleScheduleClick(event);
  });
}
if (flavorOneSelect) flavorOneSelect.addEventListener("change", renderMixPreview);
if (flavorTwoSelect) flavorTwoSelect.addEventListener("change", renderMixPreview);
if (resetTodayButton) {
  resetTodayButton.addEventListener("click", () => {
    resetFormToToday();
    setSaveMessage("Formular auf heute gesetzt.");
  });
}
if (clearAllButton) clearAllButton.addEventListener("click", handleClearAll);
if (toggleAdminLink && adminSection) {
  toggleAdminLink.addEventListener("click", () => {
    adminVisible = !adminVisible;
    renderAdminVisibility();
  });
}
if (themeToggle) {
  themeToggle.addEventListener("change", () => {
    activeTheme = themeToggle.checked ? "plum" : "light";
    localStorage.setItem(themeStorageKey, activeTheme);
    applyTheme();
  });
}

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js").catch((error) => {
      console.error("Service Worker konnte nicht registriert werden.", error);
    });
  });
}

renderFlavorSelects();
renderCatalog();
resetFormToToday();
renderAdminState();
renderAdminVisibility();
applyTheme();
fetchSchedule();
