import {
  copyBackup,
  loadActiveView,
  loadState,
  restoreBackup,
  saveActiveView,
  saveState,
} from "./storage.js";
import {
  applyProgress,
  clearView,
  toggleProgress,
  updateSummary,
} from "./progress.js";

const views = {
  cronograma: {
    label: "Cronograma",
    partial: "partials/cronograma.html",
  },
  rotina: {
    label: "Rotina diária",
    partial: "partials/rotina.html",
  },
};

const app = document.getElementById("app");
const tabs = [...document.querySelectorAll("[data-view]")];

let state = loadState();
let currentView = loadActiveView("cronograma");
const cache = new Map();

boot();

function boot() {
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => render(tab.dataset.view));
  });

  app.addEventListener("change", (event) => {
    const input = event.target.closest("input[data-k]");
    if (!input) return;

    toggleProgress(currentView, state, input);
    state = saveState(state);
    applyProgress(app, currentView, state);
    updateSummary(app, currentView, state);
    setSaveStatus("salvo");
  });

  app.addEventListener("click", async (event) => {
    const actionButton = event.target.closest("[data-action]");
    if (!actionButton) return;

    const action = actionButton.dataset.action;

    if (action === "backup") {
      await handleBackup();
    }

    if (action === "restore") {
      handleRestore();
    }

    if (action === "reset") {
      handleReset();
    }
  });

  window._bk = handleBackup;
  window._rs = handleRestore;

  render(views[currentView] ? currentView : "cronograma");
}

async function render(view) {
  currentView = view;
  saveActiveView(view);
  updateTabs(view);
  app.innerHTML = '<p class="loading">Carregando planejamento...</p>';

  try {
    const html = await loadPartial(views[view].partial);
    app.innerHTML = html;
    applyProgress(app, view, state);
    updateSummary(app, view, state);
    markToday(app);
    app.focus({ preventScroll: true });
  } catch (error) {
    app.innerHTML = `
      <section class="load-error">
        <h2>Não consegui carregar esta tela</h2>
        <p>Abra este projeto por um servidor local para o navegador permitir carregar os arquivos de <code>partials/</code>.</p>
        <p>Exemplo: <code>python -m http.server 5173</code></p>
      </section>
    `;
    console.error(error);
  }
}

async function loadPartial(path) {
  if (cache.has(path)) return cache.get(path);

  const response = await fetch(path);
  if (!response.ok) {
    throw new Error(`Falha ao carregar ${path}`);
  }

  const html = await response.text();
  cache.set(path, html);
  return html;
}

function updateTabs(view) {
  tabs.forEach((tab) => {
    const active = tab.dataset.view === view;
    tab.classList.toggle("active", active);
    tab.setAttribute("aria-selected", String(active));
  });
}

async function handleBackup() {
  try {
    await copyBackup(state);
    setSaveStatus("backup copiado");
  } catch {
    const backup = JSON.stringify(state);
    window.prompt("Copie e guarde este backup:", backup);
  }
}

function handleRestore() {
  const raw = window.prompt("Cole o backup:");
  if (!raw) return;

  try {
    state = restoreBackup(raw);
    applyProgress(app, currentView, state);
    updateSummary(app, currentView, state);
    setSaveStatus("backup restaurado");
  } catch {
    window.alert("Backup inválido.");
  }
}

function handleReset() {
  const ok = window.confirm("Isso apaga as marcações desta tela. Continuar?");
  if (!ok) return;

  clearView(currentView, state);
  state = saveState(state);
  applyProgress(app, currentView, state);
  updateSummary(app, currentView, state);
  setSaveStatus("marcações limpas");
}

function setSaveStatus(message) {
  const status = app.querySelector("[data-save-status]");
  if (!status) return;

  status.textContent = message;
  window.clearTimeout(setSaveStatus.timeout);
  setSaveStatus.timeout = window.setTimeout(() => {
    status.textContent = "";
  }, 1400);
}

function markToday(root) {
  const today = localDateISO();
  const element = root.querySelector(`[data-iso="${today}"]`);
  if (!element) return;

  element.classList.add("hoje");

  const tags = element.querySelector(".tags");
  if (tags && !tags.querySelector(".hj")) {
    tags.insertAdjacentHTML("afterbegin", '<span class="tag hj">hoje</span>');
  }

  window.setTimeout(() => {
    element.scrollIntoView({ block: "center" });
  }, 260);
}

function localDateISO(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
