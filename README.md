# Juramento

RPG de turnos feito em **TypeScript**, **HTML5** e **CSS3**, sem frameworks e sem bibliotecas de jogo. O projeto é a evolução do trabalho de **Programação Orientada a Objetos**: mantém a base de personagens e batalhas, mas a transforma em uma campanha completa com exploração, grupo de cinco heróis, três modos de combate, economia, salvamento e final narrativo.

> “O juramento foi quebrado. Três guardiões despertaram. Quando o último cair, não haverá mais nada entre nós e aquilo que dorme sob a terra.”
>
> — o Viajante Encourado

## Integrantes do Projeto e respectivos Usuários do Github
| Integrante | GitHub |
| :---: | :---: |
| Christian Sousa | Christian-Sousa |
| João Henrique Moraes | joaohenriqueoldm-hub |
| João Victor Frota | macdeftski |
| Symon Silva | symon0750 | 

---

## A história

Heindar vive sob um céu eternamente encoberto. Vozes estranhas sobem de poços e cavernas, e criaturas corrompidas deixaram de temer a luz. O rei enviou cavaleiros para investigar; nenhum voltou.

O protagonista é um jovem aventureiro de **Brumafria**. Há noventa e três dias o sol não nasce sobre Heindar, e a vila vive sob uma noite eterna. O Mestre Aldemar o recebe na praça e o faz escolher seu destino antes de partir.

A jornada percorre seis áreas separadas, ligadas por portais:

| Região | Papel |
| --- | --- |
| **Brumafria** | Ponto de partida, lojas, interações com os NPCs locais |
| **Floresta dos Sussurros** | Primeiro guardião: O Lenhador Oco |
| **Pântano dos Lamentos** | Segundo guardião: A Lamentadora |
| **Fortaleza do Abismo** | Terceiro guardião: O Cavaleiro do Abismo |
| **Castelo do Rei** | Audiências, biblioteca e confronto final com o Rei Corrompido |
| **Ruínas do Castelo Antigo** | Tabletes, o portão antigo e a revelação sobre o selo antigo |

O grupo cresce ao longo da campanha até **cinco integrantes ativos**, com heróis reservas disponíveis para troca.

O mundo é dividido em seis mapas separados — Brumafria, Floresta, Pântano, Fortaleza, Castelo do Rei e Ruínas — ligados por portais e barreiras naturais.

## Requisitos Exigidos

### Encapsulamento

- Atributos internos com prefixo `_` em `Jogador`, `Batalha`, `Campanha`, `Mundo`, `EntidadeMundo`, `Inventario` e demais classes.
- Acesso por getters/setters validados, sem expor coleções mutáveis.
- Regras de negócio isoladas no Model; a View apenas renderiza DTOs.

### Herança e `super`

- `Jogador` → **5 classes**: `Guerreiro`, `Mago`, `Arqueiro`, `Curandeiro` e `Paladino`
- `Jogador` → `Inimigo` → `Chefe`.
- `Jogador` → `Invocacao` → `LoboEspiritual`.
- `EntidadeMundo` → `Npc`, `Bau`, `CristalSalvamento`, `Portal`, `Portao`, `Braseiro`, `InimigoMundo` e `ChefeMundo`.
- Construtores e métodos das subclasses chamam `super` antes de especializar o comportamento.

### Polimorfismo e sobrescrita

- `atacar`, `receberDano`, `usarHabilidade`, `calcularDanoFisicoBruto`, `calcularDanoHabilidade`, `clonar`, `get habilidades` e `decidirAcao`.
- `Chefe` sobrescreve `fase`, `habilidades`, `decidirAcao` e o cálculo de dano.
- Cada entidade do mundo sobrescreve `interagir`, `sincronizar`, `visivel` e `rotulo`.

### Classes novas

Além da classe-base, foram criadas 5 especializações de personagem, o chefe com duas fases, entidades de mundo, inventário, campanha, mapas, persistência, áudio e toda a camada de dados.

### Exceções próprias

`ErroDeJogo` é a raiz. Entre as subclasses estão `JogadorDuplicadoError`, `JogadorNaoEncontradoError`, `JogadorDerrotadoError`, `EnergiaInsuficienteError`, `BatalhaInvalidaError`, `HabilidadeInvalidaError`, `AlvoInvalidoError`, `DadosInvalidosError`, `ItemInsuficienteError`, `SalvamentoInvalidoError` e `GrupoCheioError`.

### Separação entre regra e interface

| Camada | Diretório | Responsabilidade |
| --- | --- | --- |
| Model | `src/model` | Regras de combate, personagens, campanha, mapa, mundo e entidades |
| View | `src/view` | Canvas, telas, diálogos, batalha, menu e loja |
| Controller | `src/controller` | Fluxo do jogo, seleção de telas e tratamento de exceções |
| Data | `src/data` | Catálogos declarativos de classes, itens, inimigos, mapas, história e assets |
| Core | `src/core` | RNG determinístico, persistência, áudio e utilidades |

---

## Tecnologias

- **TypeScript 5.9** com `strict`, `noUncheckedIndexedAccess`, `noImplicitOverride`, `noImplicitReturns` e `noFallthroughCasesInSwitch`.
- **HTML5** semântico e **CSS3** responsivo.
- **Canvas 2D** para o mapa, com arte procedural em pixel art e suporte a sprites opcionais.
- **Web Audio API** para síntese de temas e efeitos quando os arquivos de áudio não existem.
- **localStorage** para os três slots de salvamento, com fallback em memória.
- **Node.js** apenas para compilar e servir arquivos estáticos.
- Nenhum framework de UI e nenhuma dependência de runtime.

---

## Como executar

Pré-requisito: **Node.js 18 ou superior**.

```bash
# 1. Instalar a dependência de desenvolvimento
npm install

# 2. Compilar o TypeScript
npm run build

# 3. Iniciar o servidor local (compila e serve)
npm start
```

Abra:

```text
http://localhost:3000
```

Para configurar o projeto em outro computador a partir de um ZIP, siga o guia passo a passo em [`COMO-EXECUTAR.md`](COMO-EXECUTAR.md).

Outros comandos:

```bash
npm run serve   # serve public/ já compilado
npm run watch   # recompila ao salvar
npm test        # compila e executa a suíte de testes
npm run clean   # remove public/js e dist-tests
```

> Não abra `public/index.html` diretamente pelo sistema de arquivos: os módulos ES precisam ser servidos por HTTP.

---

## Controles

| Ação | Tecla / mouse |
| --- | --- |
| Andar | `W` `A` `S` `D` ou setas |
| Correr | `Shift` |
| Interagir / avançar diálogo | `E`, `Espaço` ou `Enter` |
| Abrir/fechar menu | `Esc` ou `M` |
| Escolher ação de batalha | mouse |
| Fechar sobreposições | `Esc` |

O menu superior direito também abre o painel do grupo. Todos os botões de ação aceitam mouse ou toque.

---

## O mundo

O mundo é dividido em **seis mapas separados**, cada um com sua trilha, paleta e fundo de batalha próprio. Brumafria é o centro; a Floresta dos Sussurros, o Pântano dos Lamentos e a Fortaleza do Abismo formam a rota dos guardiões; o Castelo do Rei e as Ruínas do Castelo Antigo completam a campanha.

Recursos do mapa:

- **Inimigos visíveis** que perseguem o jogador e iniciam batalha por contato.
- **Chefes** acionados por interação, com diálogo antes e depois.
- **Baús** com itens e ouro, abertos uma única vez.
- **Cristais de memória** que curam o grupo e abrem os três slots de salvamento.
- **NPCs** com diálogos condicionais por flags de história; recrutáveis somem do mapa.
- **Portais** entre as áreas, alguns bloqueados por itens-chave e eventos.
- **Barreiras naturais**: árvore caída, incêndio e muro do castelo antigo.

A arte do mapa é procedural por padrão. Para usar tilesets e sprites próprios, veja [`public/assets/LEIA-ME.md`](public/assets/LEIA-ME.md).

---

## Personagens e classes

O protagonista **Kael** começa **sem classe** e recebe a classe escolhida ao conversar com Mestre Aldric em Brumafria. Lia, Nara, Soren e Darian entram conforme a história. As demais classes podem ser contratadas como mercenárias na vila e trocadas no menu.

| Classe | Arquivo | Especialidade | Exemplo de habilidade |
| --- | --- | --- | --- |
| Guerreiro | `Guerreiro.ts` | Linha de frente, dano físico consistente | Golpe Brutal |
| Mago | `Mago.ts` | Dano mágico em área e controle | Bola de Fogo / Lança de Gelo |
| Arqueiro | `Arqueiro.ts` | Críticos e ataques múltiplos | Flecha Certeira / Tiro Duplo |
| Curandeiro | `Curandeiro.ts` | Cura, regeneração e purificação | Cura Sagrada / Bênção |
| Paladino | `Paladino.ts` | Defesa e escudos sagrados | Escudo Sagrado |

Todas as classes herdam de `Jogador`, sobrescrevem ganchos de combate e declaram seu próprio catálogo de habilidades. A lista completa de números fica em `src/data/estatisticas.ts`.

---

## Atributos

| Atributo | Efeito |
| --- | --- |
| **PV** | Vida. Ao chegar a zero, o personagem cai. |
| **ATAQUE** | Somado ao poder da arma no dano físico e nas habilidades. |
| **MANA** | Recurso gasto por habilidades. |
| **VELOCIDADE** | Define a ordem de resolução das ações na rodada. |
| **DEFESA** | Reduz o dano recebido (físico e mágico). |
| **SORTE** | Aumenta a chance de crítico. |

Atributos finais = base da classe + crescimento por nível + bônus de equipamentos + modificadores de efeitos. O cálculo é encapsulado em `Jogador.atributos`, com getters para cada valor derivado.

## Atributos Base das Classes

| Tipo Personagem | PV Máximo | Ataque | Mana Máxima | Velocidade | Defesa | Sorte |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| Guerreiro | 145 | 14 | 24 | 9 | 10 | 6 |
| Mago | 85 | 12 | 70 | 10 | 5 | 7 |
| Arqueiro | 105 | 13 | 36 | 14 | 6 | 12 |
| Curandeiro | 100 | 9 | 66 | 10 | 6 | 9 |
| Paladino | 170 | 13 | 42 | 7 | 15 | 5 |

## Crescimento Por Nível dos Atributos das Classes

| Tipo Personagem | PV Máximo | Ataque | Mana Máxima | Velocidade | Defesa | Sorte |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| Guerreiro | +16 | +2.2 | +2 | +1 | +1.6 | +0.4 |
| Mago | +9 | +1.6 | +12 | +1.1 | +0.8 | +0.6 |
| Arqueiro | +11 | +2 | +3 | +1.6 | +1 | +1.1 |
| Curandeiro | +11 | +1.2 | +11 | +1 | +1 | +0.8 |
| Paladino | +18 | +1.8 | +4 | +0.7 | +2 | +0.4 |

---

## Funcionalidades implementadas

### Exploração

- Movimento com WASD/setas, corrida com Shift e interação com E/Espaço.
- Câmera com suavização, clima, iluminação e ordenação de profundidade.
- Inimigos visíveis que perseguem o jogador e iniciam batalha por contato.
- Baús de uso único, NPCs condicionais, portais, cristais e barreiras de progressão.
- Botão de grupo no HUD e menu em tela cheia com abas de itens, equipamentos, itens-chave e opções.

### Combate

- Declaração de ações da esquerda para a direita, uma por herói vivo.
- Resolução ordenada por **VELOCIDADE**, com atualização entre ações.
- Três modos: **duelo**, **equipes** e **contra o chefe**.
- Ataque, habilidades, itens, defesa, fuga e automação da declaração.
- Efeitos positivos e negativos: queimadura, veneno, congelamento, atordoamento, regeneração, escudo, buffs e debuffs.
- Chefes com duas fases, transição de PV e habilidades exclusivas.
- Combos assinatura quando duas habilidades compatíveis são declaradas na mesma rodada.

### Progressão e economia

- XP, level up, restauração de PV/mana e desbloqueio de habilidades por nível.
- Ouro, compra, venda, baús e recompensas de batalha.
- Inventário compartilhado, equipamentos por slot e restrição por classe.
- Grupo ativo de até cinco heróis e reserva para os demais.
- Recrutamento narrativo e contratação de mercenários.

### Persistência e apresentação

- Três slots de salvamento em `localStorage`, com fallback em memória.
- Salvamento apenas em cristais de memória, que também curam o grupo.
- Tela de título, prólogo, diálogos com escolhas, batalha, menu, loja, recrutamento, save, game over e final.
- Arte procedural em canvas e áudio sintetizado por Web Audio.
- Assets externos opcionais documentados em `public/assets/LEIA-ME.md`.

---

## Diferenciais Criativos

 - Produção da história e trilha sonora completamente autoral;
 - Geração procedural do mapa;
 - Capacidade de movimentação do personagem pelo mapa do jogo,



## Batalhas

O fluxo é por rodadas:

1. **Declaração:** o jogador escolhe uma ação para cada herói vivo, da esquerda para a direita. Pode atacar, usar habilidade, usar item ou defender.
2. **Preparação:** a IA declara as ações dos inimigos e das invocações. Combos assinatura são detectados.
3. **Resolução:** a fila é ordenada por **VELOCIDADE** e uma ação é executada por vez, permitindo que a interface atualize entre golpes.
4. **Fim da rodada:** efeitos de início/fim de turno são processados e a próxima rodada começa.
5. **Resultado:** vitória, fuga ou derrota, com XP, ouro, itens e level up.

Três modos são usados pelo jogo:

| Modo | Uso |
| --- | --- |
| **Duelo** | possibilidade de duelo contra o Boss Final: exatamente um herói contra um adversário. |
| **Equipes** | Encontros comuns em equipe: até cinco heróis contra grupos de criaturas. |
| **Contra o chefe** | Guardiões e o Rei Corrompido: um adversário especial com duas fases. |

Chefes mudam de fase ao cruzar um limiar de PV, ganham habilidades novas e anunciam a transição no histórico.

---

## Combos

Quando dois heróis declaram habilidades compatíveis na mesma rodada, as duas ações se fundem em um **combo assinatura**. Os combos estão em `src/data/combos.ts`

São elas:

- **Chama do Aço** — Golpe Brutal + Bola de Fogo.
- **Presa Partida** — Flecha Certeira + Investida.
- **Bênção do Juramento** — Cura Sagrada + Escudo Sagrado.
- **Tempestade de Vidro** — Chuva de flechas + Lança de Gelo.

Cada combo tem multiplicador, alvo e possível efeito (queimadura, sangramento, congelamento etc.).

---

## Itens, equipamentos e economia

- Consumíveis: ervas, poções, éter, antídoto, essência de alma, elixir e bombas.
- Armas, armaduras e acessórios com bônus de atributos e restrição por classe.
- Lojas na vila com compra e venda.
- Ouro ganho em batalhas, baús e missões.
- Inventário compartilhado pelo grupo; equipar move o item do inventário para o herói e desequipar devolve.

O catálogo completo fica em `src/data/itens.ts`; as lojas em `src/data/lojas.ts`.

---

## Salvamento

O jogo possui **três slots**. Só é possível salvar ao interagir com um **Cristal de Memória**, que também cura PV e mana do grupo.

Cada save registra:

- posição, mapa e direção;
- grupo e reserva (classe, nome, nível, XP, PV, mana, equipamento);
- inventário, ouro e flags de história;
- baús abertos;
- ponto de salvamento, tempo de jogo e estatísticas de batalha.

A persistência fica em `src/core/Armazenamento.ts`, com validação de versão (`VERSAO_SAVE = 3`) e fallback em memória quando o navegador bloqueia `localStorage`.

---

## Recursos audiovisuais

Todos os assets externos são **opcionais**:

- **Imagens:** sprites de heróis e inimigos, retratos, tilesets e fundos de batalha. Sem elas, o canvas desenha pixel art procedural.
- **Músicas e efeitos:** músicas em `.ogg` (`public/assets/audio/musicas` e `public/assets/batalha`) e efeitos em `.wav` (`public/assets/audio/sfx`). Sem eles, o `AudioJogo` sintetiza temas e efeitos com Web Audio.

O manifesto de caminhos fica em `src/data/assets.ts`. O guia completo, com nomes exatos de arquivos, formatos e dimensões, está em [`public/assets/LEIA-ME.md`](public/assets/LEIA-ME.md).

Para trocar a arte sem tocar no código:

1. coloque o PNG/WAV no caminho indicado;
2. mantenha o mesmo nome;
3. recarregue o jogo.

---

## Arquitetura MVC e POO

| Camada | Diretório | Responsabilidade |
| --- | --- | --- |
| **Model** | `src/model` | Regras de domínio: personagens, classes, itens, batalha, campanha, mapa, mundo e entidades. Não conhece DOM. |
| **View** | `src/view` | Renderiza título, mundo, diálogos, batalha, menu, loja, slots e telas de fim. Emite eventos e recebe DTOs. |
| **Controller** | `src/controller` | Orquestra o fluxo, interpreta resultados, escolhe telas e transforma exceções em avisos. |
| **Data** | `src/data` | Catálogos declarativos: classes, itens, inimigos, encontros, mapas, lojas, missões, combos, história e assets. |
| **Core** | `src/core` | Infraestrutura pura: RNG determinístico, persistência, áudio e utilidades. |

Requisitos do trabalho atendidos:

- **Encapsulamento:** atributos internos com prefixo `_`, getters/setters e validação nas classes de domínio.
- **Herança:** `Jogador` → 11 classes de personagem; `Inimigo` → `Chefe`; `Invocacao` → `LoboEspiritual`; `EntidadeMundo` → NPC, baú, cristal, portal, portão, braseiro, inimigo e chefe.
- **Polimorfismo e sobrescrita:** `atacar`, `receberDano`, `usarHabilidade`, `calcularDanoHabilidade`, `clonar`, `get habilidades`, `interagir` e `sincronizar`.
- **`super`:** construtores e métodos das subclasses reutilizam a base antes de especializar.
- **Separação entre regra e interface:** o Model não manipula HTML; a View não calcula dano.
- **Exceções próprias:** `ErroDeJogo` e subclasses como `EnergiaInsuficienteError`, `AlvoInvalidoError`, `GrupoCheioError` e `SalvamentoInvalidoError`.
- **Testes automatizados:** 32 cenários em `tests/testes.ts`, sem dependências externas.

---

## Diagrama de classes

```mermaid
classDiagram
    class Jogador {
        -_id: number
        -_nome: string
        -_classeId: ClasseId
        -_base: Atributos
        -_crescimento: Atributos
        -_nivel: number
        -_xp: number
        -_pv: number
        -_mana: number
        -_equipamento: Record
        -_efeitos: InstanciaEfeito[]
        +atacar(alvo, contexto) ResultadoAcao
        +receberDano(dano, tipo, rng) ResultadoDano
        +usarHabilidade(id, contexto) ResultadoAcao[]
        +equipar(itemId) string|null
        +adicionarXp(qtd) ResultadoXp
        #calcularDanoFisicoBruto(rng) number
        #calcularDanoHabilidade(habilidade, rng) number
        +get habilidades() DefinicaoHabilidade[]
        +paraDados() DadosPersonagemSalvo
        +restaurarEstado(dados) void
    }

    class Guerreiro
    class Mago
    class Arqueiro
    class Curandeiro
    class Paladino

    Jogador <|-- Guerreiro
    Jogador <|-- Mago
    Jogador <|-- Arqueiro
    Jogador <|-- Curandeiro
    Jogador <|-- Paladino

    class Inimigo {
        -_estrategia: EstrategiaIA
        +decidirAcao(contexto) AcaoDeclarada
        +get recompensa()
    }
    class Chefe {
        -_habilidadesFase2
        -_limiarFase
        +get fase() number
        +decidirAcao(contexto) AcaoDeclarada
    }
    Inimigo <|-- Chefe
    Jogador <|-- Inimigo

    class Batalha {
        -_modo: ModoBatalha
        -_aliados: Jogador[]
        -_inimigos: Jogador[]
        -_fase
        -_rodada: number
        -_declaracoes: Map
        -_fila: EntradaFila[]
        +declararAtaque(atorId, alvoId)
        +declararHabilidade(atorId, id, alvoId)
        +declararItem(atorId, itemId, alvoId)
        +declararDefesa(atorId)
        +declararAuto()
        +prepararRodada()
        +executarProximaAcao() RegistroBatalha[]
        +tentarFugir() ResultadoFuga
        +get resultado() ResultadoBatalha|null
    }

    class Inventario {
        -_itens: Map
        +adicionar(itemId, qtd)
        +remover(itemId, qtd)
        +listar(tipo) EntradaInventario[]
        +paraDados() DadosItemSalvo[]
    }

    class Campanha {
        -_party: Jogador[]
        -_reserva: Jogador[]
        -_inventario: Inventario
        -_ouro: number
        -_flags: Set
        -_mapaAtual: string
        +recrutarCompanheiro(classe, nome, nivel, flag)
        +contratarMercenario(classe)
        +adicionarXp(qtd) ResultadoXp[]
        +comprar(itemId)
        +vender(itemId)
        +equipar(id, itemId)
        +paraDados() DadosCampanhaSalvo
        +static deDados(dados) Campanha
    }

    class Mundo {
        -_mapas: Map
        -_entidades: Map
        -_mapaAtualId: string
        +mudarMapa(id) boolean
        +sincronizar(campanha)
        +atualizar(dt, campanha)
        +entidadeInteragivel(x, y, raio)
        +inimigoEmContato(caixa)
        +marcarInimigoDerrotado(id)
    }

    class EntidadeMundo {
        <<abstract>>
        #_x: number
        #_y: number
        #_animacao: number
        +get tipo() TipoEntidade
        +interagir(campanha) ResultadoInteracao|null
        +sincronizar(campanha)
        +colideComCaixa(caixa) boolean
    }
    class Npc
    class Bau
    class CristalSalvamento
    class Portal
    class Portao
    class InimigoMundo
    class ChefeMundo

    EntidadeMundo <|-- Npc
    EntidadeMundo <|-- Bau
    EntidadeMundo <|-- CristalSalvamento
    EntidadeMundo <|-- Portal
    EntidadeMundo <|-- Portao
    EntidadeMundo <|-- InimigoMundo
    InimigoMundo <|-- ChefeMundo

    Campanha *-- Inventario
    Campanha *-- Jogador
    Batalha *-- Jogador
    Batalha *-- Inventario
    Mundo *-- EntidadeMundo
    ChefeMundo --> Chefe
```
---

## Estrutura do projeto

```text
Projeto Padrão/
├── public/
│   ├── assets/
│   │   ├── LEIA-ME.md          ← guia de arte e áudio
│   │   └── crest.svg
│   ├── index.html
│   ├── styles.css
│   └── js/                     ← gerado por npm run build
├── scripts/
│   ├── limpar.mjs
│   └── servidor.mjs
├── src/
│   ├── controller/
│   │   └── JogoController.ts
│   ├── core/
│   │   ├── Armazenamento.ts
│   │   ├── Audio.ts
│   │   ├── Rng.ts
│   │   └── Util.ts
│   ├── data/
│   │   ├── assets.ts
│   │   ├── classes.ts
│   │   ├── combos.ts
│   │   ├── encontros.ts
│   │   ├── estatisticas.ts
│   │   ├── historia.ts
│   │   ├── inimigos.ts
│   │   ├── itens.ts
│   │   ├── lojas.ts
│   │   ├── mapa.ts
│   │   ├── mercenarios.ts
│   │   ├── missoes.ts
│   │   ├── mundo.ts
│   │   └── tiles.ts
│   ├── errors/
│   │   └── Erros.ts
│   ├── model/
│   │   ├── Arqueiro.ts
│   │   ├── Batalha.ts
│   │   ├── Campanha.ts
│   │   ├── Chefe.ts
│   │   ├── Curandeiro.ts
│   │   ├── Entidade.ts
│   │   ├── Guerreiro.ts
│   │   ├── Inimigo.ts
│   │   ├── Inventario.ts
│   │   ├── Jogador.ts
│   │   ├── Mago.ts
│   │   ├── Mapa.ts
│   │   ├── Mundo.ts
│   │   ├── Paladino.ts
│   │   └── tipos.ts
│   ├── view/
│   │   ├── AssetsVisuais.ts
│   │   ├── JogoView.ts
│   │   └── RenderizadorMundo.ts
│   └── main.ts
├── tests/
│   └── testes.ts
├── package.json
├── README.md
├── tsconfig.json
└── tsconfig.test.json
```

A pasta `public/js` é gerada automaticamente e não deve ser editada à mão.

---

## Testes

```bash
npm test
```

A suíte não usa bibliotecas externas. O harness próprio compila `src` + `tests`, executa no Node e imprime o resultado.

Cenários cobertos (32 testes):

#### Exceções de domínio e validação

1. Nome curto e ID inválido lançam `DadosInvalidosError`.
2. Mana insuficiente impede a habilidade e não consome recurso.
3. Ataque contra aliado é rejeitado pela batalha.
4. Personagem derrotado não pode agir.
5. Herói caído revive automaticamente ao fim da batalha.

#### As onze classes e o polimorfismo

6. As onze classes do PDF são criadas com habilidades próprias.
7. Curandeiro cura aliado e respeita a vida máxima.
8. Guerreiro causa mais dano físico que a base (override).

#### Batalha: declaração, velocidade, itens e vitória

9. Ações são declaradas da esquerda para a direita.
10. A fila de resolução é ordenada por VELOCIDADE.
11. Vitória encerra a batalha e contabiliza recompensas.
12. Item de cura é consumido e restaura PV em batalha.
13. Combo assinatura funde duas ações em uma entrada especial.
14. Chefe tem duas fases e ganha uma habilidade nova na fase 2.

#### Grupo, XP, economia e equipamento

15. Grupo aceita até cinco heróis e a reserva recebe o excedente.
16. O protagonista começa sem classe e recebe a classe do juramento.
17. Recrutar a mesma classe duas vezes não duplica o herói.
18. XP acumula e eleva o nível do grupo.
19. Compra e venda atualizam ouro e inventário.
20. Equipar e desequipar movimenta o item entre herói e inventário.
21. Usar consumível fora de batalha cura e consome o item.

#### Persistência e mundo

22. Salvar e carregar preserva grupo, ouro, flags e posição.
23. Salvamento incompatível ou vazio é rejeitado.
24. Armazenamento salva, lista e apaga um slot.
25. Baú entrega itens uma única vez e registra a abertura.
26. Portão do Castelo Antigo exige a chave e depois libera a passagem.
27. Mundo entrega encontros completos e localiza entidades interativas.
28. O roteiro cobre todos os diálogos usados pelo mundo.
29. Todos os portais apontam para mapas e itens-chave existentes.
30. Ninguém nasce preso: o destino de cada portal é livre e fora de NPCs.
31. O tapete do castelo é caminhável da porta até o trono.
32. O progresso exige os três guardiões e os três fragmentos.

Resultado esperado: **32/32 testes aprovados**.

---

## Publicação 

Lick da publicação: `https://github.com/Christian-Sousa/trabalho_final_poo`

# Créditos

| Integrante | Responsabilidades no Projeto |
| :--- | :--- |
| **Christian Sousa** | Criação de personagens, batalhas e itens |
| **João Victor Frota** | Design do mapa e dos personagens; construção de narrativa, missões, diálogos e trilha sonora; 
| **João Henrique Moraes** | Integração de classes e estruturas à interface web; Realização de testes |
| **Symon Silva** | Desenvolvimento e adaptação da Interface Web |

## Utilização de IA

### Symon Silva
| Item | Prompt Utilizado | Auxílio da IA e Validação |
| :--- | :--- | :--- |
| **1. Reorganização das informações do jogo** | *"Analise a interface do jogo e reorganize a apresentação das informações para que a maior parte delas fique concentrada na aba de menu. Preserve a organização visual e o funcionamento das funcionalidades existentes."* | A IA auxiliou na reorganização da interface, concentrando as informações do jogo no menu. A validação foi realizada no navegador, verificando a disposição das informações e o acesso às funcionalidades. |
| **2. Correção da resolução da tela do jogo** | *"Analise o dimensionamento da área de jogo na interface web e corrija sua resolução para que a exibição no navegador ocorra adequadamente, evitando problemas de dimensionamento e elementos cortados."* | A IA auxiliou na correção da exibição da tela do jogo no navegador. A validação foi realizada verificando o dimensionamento da área de jogo e a apresentação dos elementos durante a execução. |

### João Henrique Moraes

| Item | Prompt Utilizado | Auxílio da IA e Validação |
| :--- | :--- | :--- |
| **1. Estruturação do arquivo README** | *"Analise a estrutura do projeto e sugira uma organização para o arquivo README.md, incluindo apresentação do jogo, objetivos, funcionalidades, tecnologias utilizadas, instruções de instalação e execução e informações relevantes para os usuários."* | A IA auxiliou na elaboração e organização do arquivo README, sugerindo seções importantes para documentar o projeto. A validação foi realizada verificando se as informações apresentadas correspondiam às funcionalidades, tecnologias e características reais do jogo. |
| **2. Identificação dos tipos de testes** | *"Analise as funcionalidades do jogo e apresente os principais tipos de testes que podem ser realizados, explicando como aplicá-los para verificar o funcionamento correto do sistema e identificar possíveis erros."* | A IA auxiliou na identificação dos tipos de testes aplicáveis ao jogo, como testes unitários, de integração e funcionais. A validação foi realizada analisando os testes sugeridos e verificando sua aplicação nas funcionalidades existentes, identificando possíveis falhas e comportamentos inesperados. |

### João Victor Frota 

| Item | Prompt Utilizado | Auxílio da IA e Validação |
| :--- | :--- | :--- |
| **1. Implementação das músicas e efeitos sonoros** | *"Analise o código de assets.ts na pasta src do projeto e implemente a exportação dos arquivos .ogg (referentes às músicas de fundo do jogo) e os arquivos .wav (referentes aos efeitos sonoros) da pasta assets para os arquivos necessários, em destaque mapa.ts, inimigo.ts, encontros.ts e mundo.ts"* | A IA integrou os arquivos sonoros produzidos à mão no Bosca Ceoil ao código, de forma a viabilizar o funcionamento pleno da interface e garantir que os sons e músicas tocassem nos locais certos. |
| **2. Implementação de pixel arts para os fundos das batalhas** | *"Analise a estrutura atual do projeto, tendo em vista os novos arquivos .PNG adicionados na raiz da pasta assets que se referem aos fundos das batalhas e implemente no código as funções necessárias para garantir que os fundos apareçam nas batalhas específicas, levando em conta o nome de cada (ex: pântano.png, floresta.png)"* | A IA implementou os fundos de batalha produzidos à mão no Piskel e ligou cada um à sua respectiva área e encontros no jogo. |

### Christian Sousa

| Item | Prompt Utilizado | Auxílio da IA e Validação |
| :--- | :--- | :--- |
| **1. Criação das classes e evolução dos personagens** |*"Analise os arquivos src/model/Jogador.ts, src/model/tipos.ts, src/data/classes.ts e src/data/estatisticas.ts e implemente a criação das 5 classes jogáveis, com atributos base, crescimento por nível, desbloqueio de habilidades por nível e a fábrica criarPersonagem, garantindo herança, encapsulamento e polimorfismo."*| A IA estruturou a classe base Jogador (atributos, PV/mana, cálculo de dano, uso de habilidades/itens e progressão por XP) e as subclasses de cada classe em src/model/, com catálogos próprios de habilidades e sobrescritas de comportamento. Em src/data/estatisticas.ts foram definidos os atributos iniciais e o crescimento por nível, e em src/data/classes.ts foi centralizada a criação/equipamento inicial dos personagens para integração com a campanha. |
| **2. Implementação do sistema de batalhas** | *"Analise src/model/Batalha.ts, src/model/Inimigo.ts, src/model/Chefe.ts, src/model/Invocacao.ts, src/data/inimigos.ts, src/data/encontros.ts e src/data/combos.ts e implemente o sistema de batalha por turnos, incluindo declaração de ações, ordem por velocidade, resolução de ataques/habilidades/itens/defesa, combos assinatura, fases de chefe, fuga e cálculo de recompensas (XP, ouro e drops)."* | A IA implementou o fluxo completo de combate em Batalha.ts (declaração, fila por velocidade e resolução por rodada) e conectou os encontros de src/data/encontros.ts aos inimigos/chefes definidos em src/data/inimigos.ts. Também foram integrados os comportamentos de IA dos inimigos, as invocações, as duas fases dos chefes e os combos de src/data/combos.ts, garantindo que cada batalha retornasse resultado e recompensas para a campanha. |
