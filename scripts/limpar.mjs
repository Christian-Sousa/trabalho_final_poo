import { rmSync } from 'node:fs';

for (const pasta of ['public/js', 'dist-tests']) {
  rmSync(pasta, { recursive: true, force: true });
}

console.log('Arquivos compilados removidos.');
