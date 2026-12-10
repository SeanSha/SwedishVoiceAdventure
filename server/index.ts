import { createApp } from './app';

const port = Number(process.env.PORT ?? 8790);
const server = createApp().listen(port, '127.0.0.1', () => {
  console.log(`speech api listening on http://127.0.0.1:${port}`);
});

server.on('error', (error) => {
  console.error(error);
  process.exitCode = 1;
});
