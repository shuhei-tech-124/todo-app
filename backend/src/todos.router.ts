import { Router, Request, Response } from 'express';
import db from './db';

const router = Router();

interface Todo {
  id: number;
  text: string;
  done: number;
  created_at: string;
}

// GET /api/todos
router.get('/', (_req: Request, res: Response) => {
  const todos = db.prepare('SELECT * FROM todos ORDER BY id DESC').all() as Todo[];
  res.json(todos.map(t => ({ ...t, done: t.done === 1 })));
});

// POST /api/todos
router.post('/', (req: Request, res: Response) => {
  const { text } = req.body as { text?: string };
  if (!text || !text.trim()) {
    res.status(400).json({ error: 'text is required' });
    return;
  }
  const result = db.prepare('INSERT INTO todos (text) VALUES (?)').run(text.trim());
  const todo = db.prepare('SELECT * FROM todos WHERE id = ?').get(result.lastInsertRowid) as Todo;
  res.status(201).json({ ...todo, done: todo.done === 1 });
});

// PUT /api/todos/:id
router.put('/:id', (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const { text, done } = req.body as { text?: string; done?: boolean };

  const existing = db.prepare('SELECT * FROM todos WHERE id = ?').get(id) as Todo | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Todo not found' });
    return;
  }

  const newText = text !== undefined ? text.trim() : existing.text;
  const newDone = done !== undefined ? (done ? 1 : 0) : existing.done;

  if (!newText) {
    res.status(400).json({ error: 'text cannot be empty' });
    return;
  }

  db.prepare('UPDATE todos SET text = ?, done = ? WHERE id = ?').run(newText, newDone, id);
  const updated = db.prepare('SELECT * FROM todos WHERE id = ?').get(id) as Todo;
  res.json({ ...updated, done: updated.done === 1 });
});

// DELETE /api/todos/completed  (完了済み一括削除)
router.delete('/completed', (_req: Request, res: Response) => {
  const result = db.prepare('DELETE FROM todos WHERE done = 1').run();
  res.json({ deleted: result.changes });
});

// DELETE /api/todos/:id
router.delete('/:id', (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const result = db.prepare('DELETE FROM todos WHERE id = ?').run(id);
  if (result.changes === 0) {
    res.status(404).json({ error: 'Todo not found' });
    return;
  }
  res.status(204).send();
});

export default router;
