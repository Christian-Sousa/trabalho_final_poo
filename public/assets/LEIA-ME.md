# Assets opcionais — Juramento

Todos os arquivos desta pasta são **opcionais**. O jogo foi feito para rodar
sem nenhum deles: o mapa, os personagens, os inimigos e os efeitos sonoros são
desenhados/sintetizados por código. Ao colocar um arquivo no caminho e no
formato abaixo, ele passa a ser usado automaticamente no próximo carregamento.

Não é necessário alterar o TypeScript para trocar a arte: basta substituir o
arquivo mantendo o mesmo nome. Os caminhos ficam centralizados em
`src/data/assets.ts`.

---

## 1. Estrutura de pastas

```
public/assets/
├── sprites/
│   ├── personagens/     → folhas RPG Maker MV (Actor1–3, People1–4, Evil...)
│   └── inimigos/
│       ├── mapa/        → folhas de criaturas no mapa
│       └── batalha/     → PNGs 128×128 (NNN_1.png)
├── retratos/            → bustos usados nas caixas de diálogo
├── tilesets/            → um tileset por tema de mapa e menu
├── batalha/             → trilhas .ogg de combate
├── audio/
│   ├── musicas/         → trilhas .ogg em loop
│   └── sfx/             → efeitos sonoros curtos em .wav
├── Floresta.png         → fundo manual da batalha da floresta
├── Pantano.png          → fundo manual da batalha do pântano
├── Fortaleza.png        → fundo manual da batalha da fortaleza
├── Ruinas.png           → fundo manual das ruínas e do chefe final
└── ui/                  → imagens avulsas de interface (opcional)
```

Formatos recomendados:

| Tipo | Formato | Observação |
| --- | --- | --- |
| Sprites de personagem | PNG com transparência | folha 576×384, 12×8 quadros de 48×48 |
| Sprites de inimigo | PNG com transparência | folha 576×384 em `mapa/`; 128×128 em `batalha/` |
| Retratos | PNG ou JPG | recorte vertical/quadrado; o jogo usa `cover` |
| Tilesets | PNG | 480×256; usado em menus e como fallback |
| Fundos de batalha | PNG ou JPG | na raiz de `assets/`; o jogo usa `cover` |
| Músicas | WAV | loop; uma trilha por área e por combate |
| Efeitos | WAV | menos de 3 segundos |

> **Dica:** se um arquivo de áudio não existir, o `AudioJogo` sintetiza um tema
> ou efeito com Web Audio. Se uma imagem não existir, o renderizador desenha
> a versão procedural em pixel art.

---

## 2. Sprites de personagens

Pasta: `public/assets/sprites/personagens/`

As imagens são folhas no padrão RPG Maker MV: **576×384 px**, com 12 colunas
por 8 linhas de quadros 48×48. Cada personagem ocupa um bloco de **3 colunas ×
4 linhas** e é identificado pelo índice 0..7 (quatro blocos por linha).

O manifesto `SPRITES_MAPA` em `src/data/assets.ts` associa cada classe e NPC ao
arquivo e ao índice corretos. Exemplos:

| Arquivo | Usado por |
| --- | --- |
| `Actor1.png` | Guerreiro, Arqueiro, Paladino, Bárbaro, Nara, Darian |
| `Actor2.png` | Mago, Ninja, Invocador, Soren |
| `Actor3.png` | Rei Aldemar |
| `People1.png` | Protagonista sem classe, Curandeiro, Lia, NPCs |
| `People2.png` | Alquimista, Viajante |
| `People4.png` | Bruxa do Lodo |
| `Evil.png` | Vampiros, Necromante, criaturas e chefes corrompidos |
| `Nature.png`, `Monster.png` | Criaturas de mapa, como o Lenhador Oco e lobos |
| `SF_*.png` | Versões alternativas/espíritos |

Se o arquivo não existir, o renderizador desenha o personagem proceduralmente.

---

## 3. Sprites de inimigos

Pastas:

- `public/assets/sprites/inimigos/mapa/` — folhas 576×384, no mesmo formato dos personagens.
- `public/assets/sprites/inimigos/batalha/` — PNGs **128×128** nomeados `NNN_1.png`
  (`001_1.png` até `031_1.png`).

O manifesto `SPRITES_BATALHA` associa cada tipo de criatura ao código visual de
batalha. Os chefes usam sprites próprios: o Lenhador Oco, a Lamentadora, o
Cavaleiro do Abismo e o Rei Corrompido. A View nunca usa sprites de batalha para
os heróis — apenas o ícone da classe.

Arquivos de mapa reconhecidos: `Monster.png`, `Nature.png`, `Evil.png`,
`$BigMonster2.png` e as folhas `SF_*.png`.

---

## 4. Retratos

Pasta: `public/assets/retratos/`

Usados na caixa de diálogo e nas fichas de personagem. O jogo aplica
`background-size: cover`, então o rosto deve ficar no centro-superior.

Os retratos vêm das mesmas folhas RPG Maker MV, recortados como `Nome-N.png`
(`Actor1-1.png`, `Actor2-1.png`, `People1-1.png`, `Evil-1.png` etc.). O mapa
`RETRATOS` em `src/data/assets.ts` associa cada classe ou personagem ao arquivo
certo; se o retrato não existir, a View usa um ícone da classe.

---

## 5. Tilesets

Pasta: `public/assets/tilesets/`

Arquivos atuais, todos **480×256**:

| Arquivo | Uso |
| --- | --- |
| `exterior.png` | Brumafria e menus |
| `world.png` | Floresta e Pântano |
| `dungeon.png` | Fortaleza, Ruínas e Santuário |
| `interior.png` | Castelo do Rei |

Os tilesets não são usados como chão 32×32. O mapa desenha o piso proceduralmente;
os tilesets servem de arte de fundo para menus e como fallback quando uma área
não tem fundo de batalha próprio.

---

## 6. Fundos de batalha

Pasta: raiz de `public/assets/`

Arquivos atuais:

| Arquivo | Quando aparece |
| --- | --- |
| `Floresta.png` | Batalhas na Floresta dos Sussurros |
| `Pantano.png` | Batalhas no Pântano dos Lamentos |
| `Fortaleza.png` | Batalhas na Fortaleza do Abismo |
| `Ruinas.png` | Ruínas do Castelo Antigo e chefe final |

O fundo é aplicado atrás dos combatentes com `cover` e leve escurecida para
leitura. Se o arquivo não existir, a View usa o tileset do tema como fallback.

---

## 7. Interface

Pasta: `public/assets/ui/`

Reservada para ícones e molduras avulsas. O manifesto expõe
`ASSETS.ui('nome')` → `./assets/ui/nome.png`. O jogo atual não depende de
nenhum arquivo desta pasta; ela existe para expansões futuras.

---

## 8. Músicas

Pastas:

- `public/assets/audio/musicas/` — temas de área, menu e epílogo.
- `public/assets/batalha/` — temas de combate.

Todas em loop, no formato `.ogg`. Arquivos atuais:

| Arquivo | Quando toca |
| --- | --- |
| `menu_inicial.ogg` | Tela inicial, opções e menus |
| `area_brumafria.ogg` | Brumafria e epílogo |
| `area_floresta.ogg` | Floresta dos Sussurros |
| `area_pantano.ogg` | Pântano dos Lamentos |
| `area_fortaleza.ogg` | Fortaleza do Abismo |
| `area_castelo.ogg` | Castelo do Rei |
| `area_ruinas.ogg` | Ruínas do Castelo Antigo |
| `area_santuario.ogg` | Reserva para o santuário |
| `batalha_inimigo.ogg` | Batalhas comuns fora da rota dos guardiões |
| `batalha_floresta.ogg` | Lenhador Oco e batalhas na floresta |
| `batalha_pantano.ogg` | Lamentadora e batalhas no pântano |
| `batalha_fortaleza.ogg` | Cavaleiro do Abismo e batalhas na fortaleza |
| `batalha_final.ogg` | Rei Corrompido e confronto final |

---

## 9. Efeitos sonoros

Pasta: `public/assets/audio/sfx/`

Arquivos curtos no formato `.wav`:

`efeito_ataquefisico.wav`, `efeito_ataquemagico.wav`,
`efeito_ataquearcoeflecha.wav`, `efeito_bauaberto.wav`, `efeito_derrota.wav`,
`efeito_lvlup.wav` e `efeito_vitoria.wav`.

O manifesto mapeia nomes como `ataque`, `magia`, `critico`, `cura`, `item`,
`salvar` e `dialogo` para esses arquivos. Efeitos sem arquivo próprio são
sintetizados pela Web Audio API, sem quebrar o jogo.

---

## 10. Checklist rápido

1. Crie as subpastas se ainda não existirem.
2. Coloque os PNGs com os nomes exatos das tabelas.
3. Coloque os WAVs nas pastas de áudio.
4. Rode `npm start` e recarregue `http://localhost:3000`.
5. Abra o console do navegador: arquivos ausentes são ignorados sem erro fatal.

Para adicionar uma nova criatura, classe ou tema, registre o id no dado
correspondente (`src/data/inimigos.ts`, `src/data/classes.ts`,
`src/data/mapa.ts`) e crie o arquivo com o mesmo nome.
