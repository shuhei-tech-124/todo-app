import { useState, useRef, type KeyboardEvent } from 'react';
import { type Todo } from '../api';

interface Props {
  todo: Todo;
  onToggle: (id: number) => void;
  onDelete: (id: number) => void;
  onEdit: (id: number, text: string) => void;
}

export default function TodoItem({ todo, onToggle, onDelete, onEdit }: Props) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(todo.text);
  const inputRef = useRef<HTMLInputElement>(null);

  const startEdit = () => {
    setDraft(todo.text);
    setEditing(true);
    setTimeout(() => inputRef.current?.focus(), 0);
  };

  const commitEdit = () => {
    const trimmed = draft.trim();
    if (trimmed && trimmed !== todo.text) onEdit(todo.id, trimmed);
    else if (!trimmed) onDelete(todo.id);
    setEditing(false);
  };

  const handleKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') commitEdit();
    if (e.key === 'Escape') { setEditing(false); setDraft(todo.text); }
  };

  return (
    <div className={`task-item${todo.done ? ' done' : ''}`}>
      <div className="task-check" onClick={() => onToggle(todo.id)} />
      {editing ? (
        <input
          ref={inputRef}
          className="task-edit-input"
          value={draft}
          onChange={e => setDraft(e.target.value)}
          onBlur={commitEdit}
          onKeyDown={handleKey}
          maxLength={200}
        />
      ) : (
        <span className="task-text" onDoubleClick={startEdit}>{todo.text}</span>
      )}
      <button className="btn-delete" onClick={() => onDelete(todo.id)} title="削除">✕</button>
    </div>
  );
}
