import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
for (const envPath of [
  path.resolve(__dirname, '.env'),
  path.resolve(__dirname, '../.env'),
]) {
  if (fs.existsSync(envPath)) {
    dotenv.config({ path: envPath });
  }
}

const { default: app } = await import('./src/app.js');

const port = Number(process.env.PORT) || 5000;

app.listen(port, () => {
  console.log(`EventHub API listening on port ${port}`);
});

