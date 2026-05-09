import { useEffect, useState, useCallback } from 'react';
import { type Todo, fetchTodos, createTodo, updateTodo, deleteTodo, clearCompleted } from './api';
import TodoInput from './components/TodoInput';
import TodoItem from './components/TodoItem';
import FilterBar, { type Filter } from './components/FilterBar';
import './App.css';

export default function App() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [filter, setFilter] = useState<Filter>('all');
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setTodos(await fetchTodos());
    } catch {
      setError('サーバーに接続できません');
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleAdd = async (text: string) => {
    try {
      const todo = await createTodo(text);
      setTodos(prev => [todo, ...prev]);
    } catch {
      setError('追加に失敗しました');
    }
  };

  const handleToggle = async (id: number) => {
    const todo = todos.find(t => t.id === id);
    if (!todo) return;
    try {
      const updated = await updateTodo(id, { done: !todo.done });
      setTodos(prev => prev.map(t => t.id === id ? updated : t));
    } catch {
      setError('更新に失敗しました');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteTodo(id);
      setTodos(prev => prev.filter(t => t.id !== id));
    } catch {
      setError('削除に失敗しました');
    }
  };

  const handleEdit = async (id: number, text: string) => {
    try {
      const updated = await updateTodo(id, { text });
      setTodos(prev => prev.map(t => t.id === id ? updated : t));
    } catch {
      setError('編集に失敗しました');
    }
  };

  const handleClearCompleted = async () => {
    try {
      await clearCompleted();
      setTodos(prev => prev.filter(t => !t.done));
    } catch {
      setError('削除に失敗しました');
    }
  };

  const filtered = todos.filter(t =>
    filter === 'all'       ? true :
    filter === 'active'    ? !t.done :
                              t.done
  );

  const activeCount    = todos.filter(t => !t.done).length;
  const completedCount = todos.filter(t =>  t.done).length;

  return (
    <div className="app">
      <h1>📝 TODO</h1>

      {error && (
        <div className="error-banner" onClick={() => setError(null)}>{error} ✕</div>
      )}

      <TodoInput onAdd={handleAdd} />
      <FilterBar current={filter} onChange={setFilter} />

      <div className="task-list">
        {filtered.length === 0 ? (
          <div className="empty-state">
            {filter === 'completed' ? '完了済みのタスクはありません' :
             filter === 'active'    ? 'すべてのタスクが完了しています 🎉' :
                                      'タスクを追加してみましょう！'}
          </div>
        ) : (
          filtered.map(todo => (
            <TodoItem
              key={todo.id}
              todo={todo}
              onToggle={handleToggle}
              onDelete={handleDelete}
              onEdit={handleEdit}
            />
          ))
        )}
      </div>

      <div className="footer">
        <span>未完了: {activeCount}件 / 完了: {completedCount}件</span>
        <button
          className="btn-clear"
          onClick={handleClearCompleted}
          disabled={completedCount === 0}
        >
          完了済みを削除
        </button>
      </div>
    </div>
  );
}
