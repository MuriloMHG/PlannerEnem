const STORAGE_KEY = "planejamento-enem:v1";
const ACTIVE_VIEW_KEY = "planejamento-enem:active-view";

const emptyState = () => ({
  checked: {},
  updatedAt: null,
});

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? { ...emptyState(), ...JSON.parse(raw) } : emptyState();
  } catch {
    return emptyState();
  }
}

export function saveState(state) {
  const next = {
    ...state,
    updatedAt: new Date().toISOString(),
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return next;
}

export function loadActiveView(fallback) {
  return localStorage.getItem(ACTIVE_VIEW_KEY) || fallback;
}

export function saveActiveView(view) {
  localStorage.setItem(ACTIVE_VIEW_KEY, view);
}

export function scopedKey(view, key) {
  return `${view}:${key}`;
}

export async function copyBackup(state) {
  const backup = JSON.stringify(state);

  if (navigator.clipboard) {
    await navigator.clipboard.writeText(backup);
    return;
  }

  window.prompt("Copie e guarde este backup:", backup);
}

export function restoreBackup(raw) {
  const parsed = JSON.parse(raw);

  if (!parsed || typeof parsed !== "object" || !parsed.checked) {
    throw new Error("Backup inválido.");
  }

  return saveState({
    ...emptyState(),
    ...parsed,
  });
}
