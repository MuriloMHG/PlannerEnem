import { scopedKey } from "./storage.js";

export function applyProgress(root, view, state) {
  root.querySelectorAll("input[data-k]").forEach((input) => {
    const key = scopedKey(view, input.dataset.k);
    const checked = Boolean(state.checked[key]);
    input.checked = checked;
    toggleRow(input, checked);
  });
}

export function toggleProgress(view, state, input) {
  const key = scopedKey(view, input.dataset.k);

  if (input.checked) {
    state.checked[key] = true;
  } else {
    delete state.checked[key];
  }

  toggleRow(input, input.checked);
}

export function clearView(view, state) {
  const prefix = `${view}:`;

  for (const key of Object.keys(state.checked)) {
    if (key.startsWith(prefix)) {
      delete state.checked[key];
    }
  }
}

export function updateSummary(root, view, state) {
  const total = root.querySelectorAll("input[data-k]").length;
  const checked = [...root.querySelectorAll("input[data-k]")].filter((input) => {
    return Boolean(state.checked[scopedKey(view, input.dataset.k)]);
  }).length;

  const label = document.getElementById("progressLabel");
  const bar = document.getElementById("progressBar");
  const percent = total ? Math.round((checked / total) * 100) : 0;

  label.textContent = `${checked}/${total} marcados`;
  bar.style.width = `${percent}%`;
}

function toggleRow(input, checked) {
  const row = input.closest(".blk,.hab,.slot");
  if (row) {
    row.classList.toggle("done", checked);
  }
}
