/**
 * Cache simples de imagens opcionais.
 *
 * Se o arquivo não existir, `obterImagem` devolve null e o renderizador
 * usa o desenho procedural. Isso permite publicar o jogo antes de a arte
 * final ficar pronta.
 */
const cache = new Map<string, HTMLImageElement>();

export function obterImagem(url: string): HTMLImageElement | null {
  let imagem = cache.get(url);
  if (!imagem) {
    imagem = new Image();
    imagem.decoding = 'async';
    imagem.src = url;
    cache.set(url, imagem);
  }
  return imagem.complete && imagem.naturalWidth > 0 ? imagem : null;
}

export function preCarregar(urls: string[]): void {
  for (const url of urls) {
    obterImagem(url);
  }
}
