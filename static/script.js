const STORAGE_KEY = "mini_tasks_v1";

const els = {
  form: document.getElementById("taskForm"),
  input: document.getElementById("taskInput"),
  list: document.getElementById("taskList"),
  totalCount: document.getElementById("totalCount"),
  doneCount: document.getElementById("doneCount"),
  clearDoneBtn: document.getElementById("clearDoneBtn"),
  clearAllBtn: document.getElementById("clearAllBtn"),
  filterBtns: document.querySelectorAll(".chip[data-filter]")
};

let state = {
  tasks: loadTasks(),
  filter: "all"
};

function uid() {
  return Math.random().toString(16).slice(2) + Date.now().toString(16);
}

function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.tasks));
}

function setFilter(next) {
  state.filter = next;
  els.filterBtns.forEach(btn => {
    btn.classList.toggle("is-active", btn.dataset.filter === next);
  });
  render();
}

function addTask(text) {
  const trimmed = text.trim();
  if (!trimmed) return;

  state.tasks.unshift({
    id: uid(),
    text: trimmed,
    done: false,
    createdAt: Date.now()
  });

  saveTasks();
  render();
}

function toggleDone(id) {
  const t = state.tasks.find(x => x.id === id);
  if (!t) return;
  t.done = !t.done;
  saveTasks();
  render();
}

function removeTask(id) {
  state.tasks = state.tasks.filter(x => x.id !== id);
  saveTasks();
  render();
}

function clearDone() {
  state.tasks = state.tasks.filter(x => !x.done);
  saveTasks();
  render();
}

function clearAll() {
  state.tasks = [];
  saveTasks();
  render();
}

function filteredTasks() {
  if (state.filter === "active") return state.tasks.filter(t => !t.done);
  if (state.filter === "done") return state.tasks.filter(t => t.done);
  return state.tasks;
}

function escapeHtml(str) {
  return str
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function render() {
  const all = state.tasks;
  const done = all.filter(t => t.done).length;

  els.totalCount.textContent = String(all.length);
  els.doneCount.textContent = String(done);

  const list = filteredTasks();

  if (list.length === 0) {
    els.list.innerHTML = `
      <li class="item" style="grid-template-columns: 1fr;">
        <div class="text" style="color: rgba(148,163,184,.9);">
          No tasks here. Add one above ✨
        </div>
      </li>
    `;
    return;
  }

  els.list.innerHTML = list.map(t => `
    <li class="item ${t.done ? "done" : ""}" data-id="${t.id}">
      <div class="check" role="button" tabindex="0" aria-label="Toggle done">
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M20 6L9 17l-5-5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </div>

      <div class="text">${escapeHtml(t.text)}</div>

      <div class="actions">
        <button class="iconBtn" data-action="delete" title="Delete">✕</button>
      </div>
    </li>
  `).join("");
}

// Events
els.form.addEventListener("submit", (e) => {
  e.preventDefault();
  addTask(els.input.value);
  els.input.value = "";
  els.input.focus();
});

els.list.addEventListener("click", (e) => {
  const item = e.target.closest(".item");
  if (!item) return;

  const id = item.dataset.id;
  const isDelete = e.target.closest('[data-action="delete"]');
  const isCheck = e.target.closest(".check");

  if (isDelete) removeTask(id);
  else if (isCheck) toggleDone(id);
});

els.list.addEventListener("keydown", (e) => {
  if (e.key !== "Enter" && e.key !== " ") return;
  const check = e.target.closest(".check");
  if (!check) return;
  const item = e.target.closest(".item");
  if (!item) return;
  e.preventDefault();
  toggleDone(item.dataset.id);
});

els.clearDoneBtn.addEventListener("click", clearDone);
els.clearAllBtn.addEventListener("click", clearAll);

els.filterBtns.forEach(btn => {
  btn.addEventListener("click", () => setFilter(btn.dataset.filter));
});

// Initial render
render();
