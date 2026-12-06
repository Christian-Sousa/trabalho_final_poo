import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { extname, join, normalize, resolve } from 'node:path';

const raiz = resolve('public');
const porta = Number(process.env.PORT ?? 3000);

const tipos = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.map': 'application/json; charset=utf-8'
};

const servidor = createServer((requisicao, resposta) => {
  const url = new URL(requisicao.url ?? '/', `http://${requisicao.headers.host ?? 'localhost'}`);
  const caminhoRelativo = decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname);
  const caminho = normalize(join(raiz, caminhoRelativo));

  if (!caminho.startsWith(raiz) || !existsSync(caminho) || !statSync(caminho).isFile()) {
    resposta.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    resposta.end('Recurso não encontrado.');
    return;
  }

  resposta.writeHead(200, {
    'Content-Type': tipos[extname(caminho).toLowerCase()] ?? 'application/octet-stream',
    'Cache-Control': 'no-store'
  });
  createReadStream(caminho).pipe(resposta);
});

servidor.listen(porta, () => {
  console.log(`Arena de Batalha disponível em http://localhost:${porta}`);
});
