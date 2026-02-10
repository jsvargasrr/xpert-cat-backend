import { createApp } from './app';
import { initContainer } from './di/container';
import { env } from './shared/config/env';

async function bootstrap() {
  await initContainer();
  const app = createApp();
  app.listen(env.port, () => {
    console.log(`Server listening on http://localhost:${env.port}`);
    console.log(`API base: http://localhost:${env.port}/api`);
  });
}

bootstrap().catch((err) => {
  console.error('Failed to start:', err);
  process.exit(1);
});
