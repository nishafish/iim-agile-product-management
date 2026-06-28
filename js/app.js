const STORAGE_KEY = "task-manager-tasks";

const addForm = document.getElementById("add-form");
const taskInput = document.getElementById("task-input");
const taskList = document.getElementById("task-list");
const emptyState = document.getElementById("empty-state");
const toolbar = document.getElementById("toolbar");
const footer = document.getElementById("footer");
const taskCount = document.getElementById("task-count");
const clearCompletedBtn = document.getElementById("clear-completed");
const filterButtons = document.querySelectorAll(".filter");

let tasks = loadTasks();
let currentFilter = "all";

function loadTasks() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function createId() {
  return crypto.randomUUID();
}

function getVisibleTasks() {
  if (currentFilter === "active") {
    return tasks.filter((task) => !task.completed);
  }
  if (currentFilter === "completed") {
    return tasks.filter((task) => task.completed);
  }
  return tasks;
}

function updateTaskCount() {
  const activeCount = tasks.filter((task) => !task.completed).length;
  taskCount.textContent =
    activeCount === 1 ? "1 task remaining" : `${activeCount} tasks remaining`;
}

function setFilter(filter) {
  currentFilter = filter;

  filterButtons.forEach((button) => {
    const isActive = button.dataset.filter === filter;
    button.classList.toggle("filter--active", isActive);
    button.setAttribute("aria-selected", String(isActive));
  });

  render();
}

function addTask(text) {
  const trimmed = text.trim();
  if (!trimmed) return;

  tasks.unshift({
    id: createId(),
    text: trimmed,
    completed: false,
    createdAt: Date.now(),
  });

  saveTasks();
  taskInput.value = "";
  render();
}

function toggleTask(id) {
  tasks = tasks.map((task) =>
    task.id === id ? { ...task, completed: !task.completed } : task
  );
  saveTasks();
  render();
}

function deleteTask(id) {
  tasks = tasks.filter((task) => task.id !== id);
  saveTasks();
  render();
}

function clearCompleted() {
  tasks = tasks.filter((task) => !task.completed);
  saveTasks();
  render();
}

function createTaskElement(task) {
  const item = document.createElement("li");
  item.className = `task${task.completed ? " task--completed" : ""}`;
  item.dataset.id = task.id;

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.className = "task__checkbox";
  checkbox.checked = task.completed;
  checkbox.setAttribute("aria-label", `Mark "${task.text}" as complete`);
  checkbox.addEventListener("change", () => toggleTask(task.id));

  const text = document.createElement("span");
  text.className = "task__text";
  text.textContent = task.text;

  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.className = "task__delete";
  deleteButton.setAttribute("aria-label", `Delete "${task.text}"`);
  deleteButton.textContent = "×";
  deleteButton.addEventListener("click", () => deleteTask(task.id));

  item.append(checkbox, text, deleteButton);
  return item;
}

function render() {
  const visibleTasks = getVisibleTasks();
  const hasTasks = tasks.length > 0;
  const hasCompleted = tasks.some((task) => task.completed);

  taskList.innerHTML = "";
  visibleTasks.forEach((task) => {
    taskList.appendChild(createTaskElement(task));
  });

  emptyState.hidden = hasTasks;
  toolbar.hidden = !hasTasks;
  footer.hidden = !hasTasks;
  clearCompletedBtn.hidden = !hasCompleted;

  if (hasTasks) {
    updateTaskCount();
  }
}

addForm.addEventListener("submit", (event) => {
  event.preventDefault();
  addTask(taskInput.value);
  taskInput.focus();
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => setFilter(button.dataset.filter));
});

clearCompletedBtn.addEventListener("click", clearCompleted);

render();
taskInput.focus();
