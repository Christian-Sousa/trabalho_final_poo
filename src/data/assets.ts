/**
 * Manifesto de assets externos.
 *
 * Tudo aqui é OPCIONAL: se o arquivo não existir, o jogo usa desenho
 * procedural no canvas e silêncio nos áudios. Basta colocar os arquivos
 * nos caminhos abaixo para que sejam carregados automaticamente.
 *
 * Imagens: PNG com transparência. Sprites 32×32 ou 64×64.
 * Músicas: OGG/MP3 em loop.
 * Efeitos: OGG/MP3 curtos.
 */
export const ASSETS = {
  spritesPersonagem: (classe: string) => `./assets/sprites/personagens/${classe}.png`,
  spritesInimigo: (forma: string) => `./assets/sprites/inimigos/${forma}.png`,
  retrato: (id: string) => `./assets/retratos/${id}.png`,
  tileset: (tema: string) => `./assets/tilesets/${tema}.png`,
  fundoBatalha: (tema: string) => `./assets/batalha/${tema}.png`,
  ui: (nome: string) => `./assets/ui/${nome}.png`,
  musica: (tema: string) => `./assets/audio/musicas/${tema}.ogg`,
  efeito: (nome: string) => `./assets/audio/sfx/${nome}.ogg`
} as const;

export const MUSICAS = [
  'titulo',
  'mundo',
  'vila',
  'floresta',
  'pantano',
  'fortaleza',
  'castelo',
  'ruinas',
  'santuario',
  'batalha',
  'chefe',
  'final',
  'vitoria'
] as const;

export type NomeMusica = (typeof MUSICAS)[number];

export const EFEITOS_SONOROS = [
  'confirmar',
  'cancelar',
  'ataque',
  'critico',
  'cura',
  'magia',
  'item',
  'erro',
  'passo',
  'vitoria',
  'derrota',
  'levelup',
  'salvar',
  'bau',
  'dialogo'
] as const;

export type NomeEfeitoSonoro = (typeof EFEITOS_SONOROS)[number];

export function musicaDoTema(tema: string): NomeMusica {
  const conhecidas: Record<string, NomeMusica> = {
    vila: 'vila',
    floresta: 'floresta',
    pantano: 'pantano',
    fortaleza: 'fortaleza',
    castelo: 'castelo',
    ruinas: 'ruinas',
    santuario: 'santuario',
    mundo: 'mundo',
    batalha: 'batalha',
    chefe: 'chefe',
    final: 'final',
    titulo: 'titulo',
    vitoria: 'vitoria'
  };
  return conhecidas[tema] ?? 'mundo';
}
