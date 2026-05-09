import express from 'express';
import cors from 'cors';
import path from 'path';
import todosRouter from './todos.router';

const app = express();
const PORT = process.env.PORT ?? 3001;
const FRONTEND_DIST = path.join(__dirname, '..', '..', 'frontend', 'dist');

app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

app.use('/api/todos', todosRouter);

// フロントエンドのビルド成果物を配信
app.use(express.static(FRONTEND_DIST));
app.get('*', (_req, res) => {
  res.sendFile(path.join(FRONTEND_DIST, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`App running at http://localhost:${PORT}`);
});
