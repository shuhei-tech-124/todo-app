/** @typedef {{ id: number, text: string, done: boolean }} Task */

const STORAGE_KEY = 'todos';

// ---------- State ----------
/** @type {Task[]} */
let tasks = loadTasks();
let filter = 'all';

// ---------- Persistence ----------
function loadTasks() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

// ---------- Mutations ----------
function addTask(text) {
  text = text.trim();
  if (!text) return false;
  tasks.unshift({ id: Date.now(), text, done: false });
  saveTasks();
  render();
  return true;
}

function toggleTask(id) {
  const task = tasks.find(t => t.id === id);
  if (!task) return;
  task.done = !task.done;
  saveTasks();
  render();
}

function deleteTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  saveTasks();
  render();
}

function updateTaskText(id, text) {
  text = text.trim();
  if (!text) { deleteTask(id); return; }
  const task = tasks.find(t => t.id === id);
  if (task && task.text !== text) {
    task.text = text;
    saveTasks();
  }
}

function clearCompleted() {
  tasks = tasks.filter(t => !t.done);
  saveTasks();
  render();
}

// ---------- Rendering ----------
function escHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function emptyMessage() {
  if (filter === 'completed') return '完了済みのタスクはありません';
  if (filter === 'active')    return 'すべてのタスクが完了しています 🎉';
  return 'タスクを追加してみましょう！';
}

function render() {
  const filtered = tasks.filter(t => {
    if (filter === 'active')    return !t.done;
    if (filter === 'completed') return  t.done;
    return true;
  });

  const list = document.getElementById('task-list');

  if (filtered.length === 0) {
    list.innerHTML = `<div class="empty-state">${emptyMessage()}</div>`;
  } else {
    list.innerHTML = filtered.map(t => `
      <div class="task-item${t.done ? ' done' : ''}" data-id="${t.id}">
        <div class="task-check" data-action="toggle"></div>
        <span class="task-text" contenteditable="true" spellcheck="false"
              data-action="text">${escHtml(t.text)}</span>
        <button class="btn-delete" data-action="delete" title="削除">✕</button>
      </div>
    `).join('');
  }

  const activeCount    = tasks.filter(t => !t.done).length;
  const completedCount = tasks.filter(t =>  t.done).length;
  document.getElementById('count-label').textContent =
    `未完了: ${activeCount}件 / 完了: ${completedCount}件`;

  document.getElementById('btn-clear').disabled = completedCount === 0;
}

// ---------- Event listeners ----------

// タスク追加
document.getElementById('btn-add').addEventListener('click', () => {
  const input = document.getElementById('new-task');
  if (addTask(input.value)) input.value = '';
  input.focus();
});

document.getElementById('new-task').addEventListener('keydown', e => {
  if (e.key === 'Enter') document.getElementById('btn-add').click();
});

// タスク操作（委譲）
document.getElementById('task-list').addEventListener('click', e => {
  const item = e.target.closest('.task-item');
  if (!item) return;
  const id     = Number(item.dataset.id);
  const action = e.target.closest('[data-action]')?.dataset.action;
  if (action === 'toggle') toggleTask(id);
  if (action === 'delete') deleteTask(id);
});

// インライン編集：フォーカスアウトで保存
document.getElementById('task-list').addEventListener('blur', e => {
  if (e.target.dataset.action !== 'text') return;
  const item = e.target.closest('.task-item');
  if (item) updateTaskText(Number(item.dataset.id), e.target.textContent);
}, true);

// インライン編集：Enterで確定
document.getElementById('task-list').addEventListener('keydown', e => {
  if (e.target.dataset.action === 'text' && e.key === 'Enter') {
    e.preventDefault();
    e.target.blur();
  }
});

// フィルター切り替え
document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    filter = btn.dataset.filter;
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    render();
  });
});

// 完了済みを一括削除
document.getElementById('btn-clear').addEventListener('click', clearCompleted);

// ---------- Init ----------
render();
