const STORAGE_KEY = 'qdaily_tasks_v1';

const PRIORITY_META = {
  normal: { label: 'Обычный', badgeClass: 'bg-secondary-subtle text-secondary' },
  high: { label: 'Важный', badgeClass: 'bg-warning-subtle text-warning-emphasis' },
  urgent: { label: 'Срочный', badgeClass: 'bg-danger-subtle text-danger' },
};

// Единый источник правды (State)
let state = {
  tasks: loadTasksFromStorage(),
  filter: 'all', // 'all' | 'active' | 'completed'
};

// DOM-элементы
const taskForm = document.getElementById('taskForm');
const taskInput = document.getElementById('taskInput');
const prioritySelect = document.getElementById('prioritySelect');
const taskList = document.getElementById('taskList');
const emptyState = document.getElementById('emptyState');
const filterGroup = document.getElementById('filterGroup');
const clearCompletedBtn = document.getElementById('clearCompletedBtn');

const totalTasksEl = document.getElementById('total-tasks');
const completedTasksEl = document.getElementById('completed-tasks');
const remainingTasksEl = document.getElementById('remaining-tasks');
const progressPercentEl = document.getElementById('progress-percent');
const progressBarEl = document.getElementById('progress-bar');

function loadTasksFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveTasksToStorage() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.tasks));
  } catch (err) {
    console.error('Ошибка сохранения в localStorage:', err);
  }
}

function generateId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function updateStats() {
  const total = state.tasks.length;
  const completed = state.tasks.filter((t) => t.completed).length;
  const remaining = total - completed;
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

  totalTasksEl.textContent = String(total);
  completedTasksEl.textContent = String(completed);
  remainingTasksEl.textContent = String(remaining);
  progressPercentEl.textContent = `${percent}%`;
  progressBarEl.style.width = `${percent}%`;

  clearCompletedBtn.disabled = completed === 0;
}

function getFilteredTasks() {
  switch (state.filter) {
    case 'active':
      return state.tasks.filter((t) => !t.completed);
    case 'completed':
      return state.tasks.filter((t) => t.completed);
    default:
      return state.tasks;
  }
}

function createTaskElement(task) {
  const li = document.createElement('li');
  li.className = 'list-group-item task-item d-flex justify-content-between align-items-center gap-2 py-2 px-3';
  li.dataset.id = task.id;

  // Левая часть: бейдж приоритета + текст задачи
  const contentWrapper = document.createElement('div');
  contentWrapper.className = 'd-flex align-items-center gap-2 flex-grow-1 overflow-hidden';

  const meta = PRIORITY_META[task.priority] || PRIORITY_META.normal;
  if (task.priority !== 'normal') {
    const badge = document.createElement('span');
    badge.className = `badge rounded-pill priority-badge ${meta.badgeClass}`;
    badge.textContent = meta.label;
    contentWrapper.appendChild(badge);
  }

  const textSpan = document.createElement('span');
  textSpan.className = `task-text ${task.completed ? 'complete' : ''}`;
  textSpan.textContent = task.text; // Безопасная вставка без XSS
  textSpan.title = 'Двойной клик для редактирования';
  contentWrapper.appendChild(textSpan);

  // Правая часть: кнопки действий
  const actionsDiv = document.createElement('div');
  actionsDiv.className = 'd-flex flex-shrink-0';

  const completeBtn = document.createElement('button');
  completeBtn.type = 'button';
  completeBtn.className = `btn btn-sm me-1 complete-btn ${
    task.completed ? 'btn-success' : 'btn-outline-success'
  }`;
  completeBtn.title = task.completed ? 'Вернуть в работу' : 'Отметить выполненной';
  completeBtn.innerHTML = '<i class="bi bi-check-lg"></i>';

  const deleteBtn = document.createElement('button');
  deleteBtn.type = 'button';
  deleteBtn.className = 'btn btn-sm btn-outline-danger delete-btn';
  deleteBtn.title = 'Удалить задачу';
  deleteBtn.innerHTML = '<i class="bi bi-trash"></i>';

  actionsDiv.append(completeBtn, deleteBtn);
  li.append(contentWrapper, actionsDiv);

  return li;
}

function render() {
  updateStats();
  const visibleTasks = getFilteredTasks();

  taskList.innerHTML = '';
  if (visibleTasks.length === 0) {
    emptyState.classList.remove('d-none');
    return;
  }

  emptyState.classList.add('d-none');
  const fragment = document.createDocumentFragment();
  for (const task of visibleTasks) {
    fragment.appendChild(createTaskElement(task));
  }
  taskList.appendChild(fragment);
}

// Добавление задачи
taskForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = taskInput.value.trim();
  if (!text) return;

  state.tasks.unshift({
    id: generateId(),
    text,
    priority: prioritySelect.value,
    completed: false,
    createdAt: Date.now(),
  });

  saveTasksToStorage();
  render();
  taskInput.value = '';
  taskInput.focus();
});

// Делегирование кликов по списку задач (выполнение и удаление)
taskList.addEventListener('click', (e) => {
  const li = e.target.closest('li.task-item');
  if (!li) return;
  const taskId = li.dataset.id;

  if (e.target.closest('.complete-btn')) {
    const task = state.tasks.find((t) => t.id === taskId);
    if (task) {
      task.completed = !task.completed;
      saveTasksToStorage();
      render();
    }
    return;
  }

  if (e.target.closest('.delete-btn')) {
    li.classList.add('task-item--removing');
    setTimeout(() => {
      state.tasks = state.tasks.filter((t) => t.id !== taskId);
      saveTasksToStorage();
      render();
    }, 240);
  }
});

// Редактирование задачи по двойному клику
taskList.addEventListener('dblclick', (e) => {
  const textSpan = e.target.closest('.task-text');
  if (!textSpan) return;

  const li = textSpan.closest('li.task-item');
  const task = state.tasks.find((t) => t.id === li.dataset.id);
  if (!task) return;

  const editInput = document.createElement('input');
  editInput.type = 'text';
  editInput.className = 'form-control form-control-sm';
  editInput.value = task.text;
  editInput.maxLength = 200;

  textSpan.replaceWith(editInput);
  editInput.focus();

  const commitEdit = () => {
    const updatedText = editInput.value.trim();
    if (updatedText) {
      task.text = updatedText;
      saveTasksToStorage();
    }
    render();
  };

  editInput.addEventListener('blur', commitEdit);
  editInput.addEventListener('keydown', (keyEvent) => {
    if (keyEvent.key === 'Enter') {
      editInput.blur();
    } else if (keyEvent.key === 'Escape') {
      render();
    }
  });
});

// Переключение фильтров
filterGroup.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-filter]');
  if (!btn) return;

  state.filter = btn.dataset.filter;
  filterGroup.querySelectorAll('button').forEach((b) => b.classList.remove('active'));
  btn.classList.add('active');
  render();
});

// Массовая очистка выполненных
clearCompletedBtn.addEventListener('click', () => {
  state.tasks = state.tasks.filter((t) => !t.completed);
  saveTasksToStorage();
  render();
});

// Первый рендер при загрузке страницы
render();