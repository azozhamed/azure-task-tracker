const lanes = {
  todo: document.querySelector("#todo"),
  doing: document.querySelector("#doing"),
  done: document.querySelector("#done")
};

const titleInput = document.querySelector("#titleInput");
const descriptionInput = document.querySelector("#descriptionInput");
const statusInput = document.querySelector("#statusInput");
const addButton = document.querySelector("#addButton");
const storageStatus = document.querySelector("#storageStatus");

let tasks = [];

async function api(path, options = {}) {
  const response = await fetch(path, {
    headers: { "Content-Type": "application/json" },
    ...options
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error || "Request failed");
  }

  if (response.status === 204) return null;
  return response.json();
}

function emptyMessage(status) {
  const names = {
    todo: "No tasks waiting.",
    doing: "Nothing in progress.",
    done: "No completed tasks yet."
  };
  return `<div class="empty">${names[status]}</div>`;
}

function render() {
  Object.entries(lanes).forEach(([status, lane]) => {
    const laneTasks = tasks.filter((task) => task.status === status);
    lane.innerHTML = laneTasks.length ? "" : emptyMessage(status);

    laneTasks.forEach((task) => {
      const card = document.createElement("article");
      card.className = "task-card";
      card.dataset.status = task.status;
      card.innerHTML = `
        <h3>${escapeHtml(task.title)}</h3>
        <p>${escapeHtml(task.description || "")}</p>
        <div class="task-actions">
          <select aria-label="Change status">
            <option value="todo">To do</option>
            <option value="doing">Doing</option>
            <option value="done">Done</option>
          </select>
          <button type="button">Delete</button>
        </div>
      `;

      const select = card.querySelector("select");
      select.value = task.status;
      select.addEventListener("change", () => updateTask(task, select.value));

      card.querySelector("button").addEventListener("click", () => deleteTask(task.id));
      lane.append(card);
    });
  });
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

async function loadHealth() {
  try {
    const health = await api("/api/health");
    storageStatus.textContent =
      health.storage === "azure-table-storage"
        ? "Connected to Azure Table Storage"
        : "Running locally with memory storage";
  } catch {
    storageStatus.textContent = "App is running";
  }
}

async function loadTasks() {
  tasks = await api("/api/tasks");
  render();
}

async function addTask() {
  const title = titleInput.value.trim();
  const description = descriptionInput.value.trim();
  const status = statusInput.value;

  if (!title) {
    titleInput.focus();
    return;
  }

  const created = await api("/api/tasks", {
    method: "POST",
    body: JSON.stringify({ title, description, status })
  });

  tasks.push(created);
  titleInput.value = "";
  descriptionInput.value = "";
  statusInput.value = "todo";
  render();
}

async function updateTask(task, status) {
  const updated = await api(`/api/tasks/${task.id}`, {
    method: "PATCH",
    body: JSON.stringify({ ...task, status })
  });

  tasks = tasks.map((item) => (item.id === updated.id ? updated : item));
  render();
}

async function deleteTask(id) {
  await api(`/api/tasks/${id}`, { method: "DELETE" });
  tasks = tasks.filter((task) => task.id !== id);
  render();
}

addButton.addEventListener("click", () => {
  addTask().catch((error) => alert(error.message));
});

titleInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    addTask().catch((error) => alert(error.message));
  }
});

loadHealth();
loadTasks().catch((error) => {
  storageStatus.textContent = error.message;
});
