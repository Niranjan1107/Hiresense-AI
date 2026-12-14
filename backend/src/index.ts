import { createApiApp } from './app.ts';
import { initDatabase } from './utils/db.ts';

async function bootstrap() {
  await initDatabase();
  const app = createApiApp();
  const PORT = Number(process.env.PORT) || 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`HireSense API server running on http://0.0.0.0:${PORT}`);
  });
}

bootstrap();
