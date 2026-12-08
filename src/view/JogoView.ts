import { formatarData, formatarOuro, formatarTempo, nomeCurto } from '../core/Util.js';
import { ASSETS } from '../data/assets.js';
import { CLASSES } from '../data/classes.js';
import { COMBOS } from '../data/combos.js';
import { obterItem } from '../data/itens.js';
import { MISSOES } from '../data/missoes.js';
import type { EntradaOrdem } from '../model/Batalha.js';
import type { EntidadeMundo } from '../model/Entidade.js';
import type {
  AcaoDisponivel,
  ClasseId,
  DefinicaoHabilidade,
  Direcao,
  MetaSalvamento,
  ModoBatalha,
  ResultadoBatalha,
  SlotEquipamento,
  TemaMapa
} from '../model/tipos.js';
import {
  ALTURA_CENA,
  LARGURA_CENA,
  RenderizadorMundo,
  type EstadoRenderizador
} from './RenderizadorMundo.js';
import { obterImagem } from './AssetsVisuais.js';

export type AbaMenu = 'grupo' | 'inventario' | 'equipamento' | 'missoes' | 'codice' | 'config';
export type TipoTela = 'titulo' | 'mundo' | 'batalha' | 'final';

export type ComandoBatalha =
  | { tipo: 'atacar'; alvoId: number }
  | { tipo: 'habilidade'; habilidadeId: string; alvoId?: number }
  | { tipo: 'item'; itemId: string; alvoId?: number }
  | { tipo: 'defender' }
  | { tipo: 'auto' }
  | { tipo: 'voltar' }
  | { tipo: 'fugir' }
  | { tipo: 'avancar' }
  | { tipo: 'continuar' };

export interface CallbacksJogo {
  novoJogo(nome: string): void;
  continuar(): void;
  abrirSlots(modo: 'salvar' | 'carregar'): void;
  fecharSlots(): void;
  salvarSlot(slot: number): void;
  carregarSlot(slot: number): void;
  apagarSlot(slot: number): void;
  interagir(): void;
  abrirMenu(): void;
  fecharMenu(): void;
  trocarAbaMenu(aba: AbaMenu): void;
  usarItem(itemId: string, alvoId: number): void;
  equipar(personagemId: number, itemId: string): void;
  desequipar(personagemId: number, slot: SlotEquipamento): void;
  moverGrupo(id: number, paraGrupo: boolean): void;
  comprar(itemId: string): void;
  vender(itemId: string): void;
  trocarAbaLoja(aba: 'comprar' | 'vender'): void;
  fecharLoja(): void;
  contratar(classe: ClasseId): void;
  fecharRecrutamento(): void;
  batalha(comando: ComandoBatalha): void;
  avancarDialogo(): void;
  escolherDialogo(indice: number): void;
  fecharTexto(): void;
  alternarSom(): void;
  renascer(): void;
  voltarTitulo(): void;
  desbloquearAudio(): void;
}

export interface CombatenteView {
  id: number;
  nome: string;
  classe: string;
  classeId: ClasseId;
  cor: string;
  icone: string;
  nivel: number;
  pv: number;
  pvMaximo: number;
  mana: number;
  manaMaximo: number;
  velocidade: number;
  vivo: boolean;
  invocacao: boolean;
  chefe: boolean;
  fase?: number;
  efeitos: Array<{ nome: string; icone: string; duracao: number }>;
}

export interface ItemBatalhaView {
  id: string;
  nome: string;
  descricao: string;
  icone: string;
  quantidade: number;
  alvo: 'inimigo' | 'aliado' | 'aliadoCaido';
}

export interface DeclaracaoView {
  ator: string;
  acao: string;
  icone: string;
}

export interface RecompensaView {
  xp: number;
  ouro: number;
  itens: Array<{ nome: string; quantidade: number; icone: string }>;
  niveis: string[];
}

export interface EstadoBatalhaView {
  modo: ModoBatalha;
  nomeLocal: string;
  tema: TemaMapa;
  rodada: number;
  fase: 'selecao' | 'resolucao' | 'finalizada';
  aliados: CombatenteView[];
  inimigos: CombatenteView[];
  atorAtual: CombatenteView | null;
  acoes: AcaoDisponivel[];
  itens: ItemBatalhaView[];
  ordem: EntradaOrdem[];
  declaracoes: DeclaracaoView[];
  historico: string[];
  podeFugir: boolean;
  resultado: ResultadoBatalha | null;
  recompensa: RecompensaView | null;
}

export interface ResumoHeroiView {
  id: number;
  nome: string;
  classe: string;
  classeId: ClasseId;
  cor: string;
  icone: string;
  nivel: number;
  pv: number;
  pvMaximo: number;
  mana: number;
  manaMaximo: number;
  vivo: boolean;
}

export interface EstadoMundoView extends EstadoRenderizador {
  objetivo: string;
  ouro: number;
  tempoJogo: number;
  regiao: string;
  prompt: string | null;
  party: ResumoHeroiView[];
}

export interface FichaView {
  id: number;
  nome: string;
  classe: string;
  classeId: ClasseId;
  cor: string;
  icone: string;
  nivel: number;
  xp: number;
  xpProximo: number;
  pv: number;
  pvMaximo: number;
  mana: number;
  manaMaximo: number;
  ataque: number;
  defesa: number;
  velocidade: number;
  sorte: number;
  vivo: boolean;
  equipamento: Record<SlotEquipamento, string | null>;
  habilidades: DefinicaoHabilidade[];
  efeitos: Array<{ nome: string; icone: string; duracao: number }>;
  noGrupo: boolean;
}

export interface ItemInventarioView {
  id: string;
  nome: string;
  descricao: string;
  icone: string;
  tipo: string;
  preco: number;
  quantidade: number;
  raridade: string;
  equipavel: boolean;
}

export interface MissaoView {
  titulo: string;
  descricao: string;
  objetivo: string;
  recompensa: string;
  principal: boolean;
  concluida: boolean;
}

export interface EstadoMenuView {
  aba: AbaMenu;
  ouro: number;
  tempoJogo: number;
  local: string;
  party: FichaView[];
  reserva: FichaView[];
  inventario: ItemInventarioView[];
  missoes: MissaoView[];
  mutado: boolean;
}

export interface ItemLojaView {
  id: string;
  nome: string;
  descricao: string;
  icone: string;
  preco: number;
  raridade: string;
  tipo: string;
  quantidade: number;
}

export interface EstadoLojaView {
  id: string;
  nome: string;
  descricao: string;
  ouro: number;
  aba: 'comprar' | 'vender';
  itens: ItemLojaView[];
}

export interface MercenarioView {
  classe: ClasseId;
  nome: string;
  titulo: string;
  descricao: string;
  custo: number;
  icone: string;
  cor: string;
  contratado: boolean;
}

export interface EstadoRecrutamentoView {
  ouro: number;
  nivelMedio: number;
  mercenarios: MercenarioView[];
}

export interface EstatisticasView {
  tempoJogo: number;
  batalhas: number;
  vitorias: number;
  nivelMedio: number;
  ouro: number;
  herois: string[];
  guardioes: number;
}

type Sopreposicao =
  | 'dialogo'
  | 'texto'
  | 'menu'
  | 'loja'
  | 'recrutamento'
  | 'slots'
  | 'ajuda'
  | 'gameover'
  | null;

interface PendenteBatalha {
  tipo: 'ataque' | 'habilidade' | 'item';
  id: string;
  nome: string;
  alvo: 'inimigo' | 'aliado' | 'aliadoCaido';
}

interface PendenteMenu {
  tipo: 'item' | 'equipamento';
  id: string;
}

const RARIDADES: Record<string, string> = {
  comum: 'Comum',
  incomum: 'Incomum',
  raro: 'Raro',
  lendario: 'Lendário'
};

const RETRATOS_ESPECIAIS: Record<string, { nome: string; cor: string; icone: string }> = {
  npc: { nome: 'Habitante de Heindar', cor: '#8a7a60', icone: '◈' },
  rei: { nome: 'Rei Aldric IV', cor: '#b08a3e', icone: '♛' },
  lich: { nome: 'Malachar', cor: '#5b4d78', icone: '☠' },
  viajante: { nome: 'Viajante Encourado', cor: '#806343', icone: '☖' }
};

function escapar(texto: string): string {
  return texto
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function barra(valor: number, maximo: number, classe: string): string {
  const percentual = maximo <= 0 ? 0 : Math.max(0, Math.min(100, (valor / maximo) * 100));
  return `<span class="barra ${classe}"><span class="barra-preenchida" style="width:${percentual.toFixed(1)}%"></span></span>`;
}

function infoClasse(classeId: ClasseId): { nome: string; cor: string; icone: string } {
  const info = CLASSES[classeId];
  return { nome: info.nome, cor: info.cor, icone: info.icone };
}

function nomeItem(id: string | null): string {
  if (!id) {
    return '—';
  }
  try {
    return obterItem(id).nome;
  } catch {
    return id;
  }
}

function dadosSalvamento(meta: MetaSalvamento): string {
  if (!meta.existe) {
    return 'Espaço vazio';
  }
  const partes = [
    `Nv. ${meta.nivelMedio ?? 1}`,
    formatarTempo(meta.tempoJogo ?? 0),
    formatarData(meta.salvoEm ?? 0)
  ];
  return partes.join(' · ');
}

export class JogoView {
  private readonly _raiz: HTMLElement;
  private readonly _callbacks: CallbacksJogo;
  private readonly _avisos: HTMLElement;
  private readonly _overlayRoot: HTMLElement;
  private _tela: TipoTela = 'titulo';
  private _overlay: Sopreposicao = null;
  private _teclas = new Set<string>();
  private _renderizador: RenderizadorMundo | null = null;
  private _canvas: HTMLCanvasElement | null = null;
  private _estadoMundo: EstadoMundoView | null = null;
  private _estadoBatalha: EstadoBatalhaView | null = null;
  private _estadoMenu: EstadoMenuView | null = null;
  private _estadoLoja: EstadoLojaView | null = null;
  private _estadoRecrutamento: EstadoRecrutamentoView | null = null;
  private _slotsModo: 'salvar' | 'carregar' = 'carregar';
  private _slotsMetas: MetaSalvamento[] = [];
  private _batalhaPendente: PendenteBatalha | null = null;
  private _menuPendente: PendenteMenu | null = null;
  private _ultimoTempo = 0;
  private _andando = false;
  private _tempoTotal = 0;
  private _timerPasso = 0;
  private _dialogoTemEscolhas = false;

  constructor(callbacks: CallbacksJogo) {
    const raiz = document.getElementById('app');
    if (!raiz) {
      throw new Error('O elemento #app não foi encontrado.');
    }
    this._raiz = raiz;
    this._callbacks = callbacks;

    this._avisos = document.createElement('div');
    this._avisos.className = 'avisos';
    document.body.appendChild(this._avisos);

    this._overlayRoot = document.createElement('div');
    this._overlayRoot.className = 'sobreposicoes';
    document.body.appendChild(this._overlayRoot);

    window.addEventListener('keydown', (evento) => this._teclaPressionada(evento));
    window.addEventListener('keyup', (evento) => this._teclaLiberada(evento));
    window.addEventListener('blur', () => this._teclas.clear());
    document.body.addEventListener('click', (evento) => this._tratarClique(evento));
    document.body.addEventListener('submit', (evento) => this._tratarEnvio(evento));
    document.addEventListener('pointerdown', () => this._callbacks.desbloquearAudio(), { passive: true });
  }

  get tela(): TipoTela {
    return this._tela;
  }

  get overlay(): Sopreposicao {
    return this._overlay;
  }

  get teclas(): Set<string> {
    return this._teclas;
  }

  get andando(): boolean {
    return this._andando;
  }

  // ================================ TÍTULO ================================

  mostrarTitulo(metas: MetaSalvamento[], mutado: boolean): void {
    this._tela = 'titulo';
    this._overlay = null;
    this._renderizador = null;
    this._canvas = null;
    this._estadoMundo = null;
    this._teclas.clear();

    const temSave = metas.some((meta) => meta.existe);
    const ultimo = [...metas].filter((meta) => meta.existe).sort((a, b) => (b.salvoEm ?? 0) - (a.salvoEm ?? 0))[0];

    this._raiz.className = 'app app-titulo';
    this._raiz.innerHTML = `
      <section class="tela-titulo">
        <div class="ceu-title" aria-hidden="true">
          <span class="titulo-lua"></span>
          <span class="titulo-raio r1"></span>
          <span class="titulo-raio r2"></span>
          <span class="titulo-raio r3"></span>
        </div>
        <div class="titulo-silhueta" aria-hidden="true">
          <span class="torre"></span><span class="torre t2"></span><span class="torre t3"></span>
          <span class="arco"></span>
        </div>
        <div class="titulo-conteudo">
          <p class="sobretitulo">As Crônicas de Heindar</p>
          <h1 class="titulo-jogo">O Juramento<br><span>Quebrado</span></h1>
          <p class="titulo-frase">“Quando o último guardião cair, não haverá mais nada entre nós e aquilo que dorme sob a terra.”</p>

          <form class="titulo-form" data-form="novo-jogo">
            <label for="nome-heroi">Nome do aventureiro</label>
            <div class="titulo-form-linha">
              <input id="nome-heroi" name="nome" maxlength="18" value="Kael" autocomplete="off" spellcheck="false">
              <button class="botao botao-principal" type="submit">Iniciar Jornada</button>
            </div>
          </form>

          <div class="titulo-menu">
            ${
              temSave
                ? `<button class="botao botao-menu" data-cmd="continuar">Continuar${ultimo?.area ? ` <small>${escapar(ultimo.area)}</small>` : ''}</button>`
                : `<button class="botao botao-menu" disabled>Continuar <small>sem registros</small></button>`
            }
            <button class="botao botao-menu" data-cmd="abrir-slots-carregar">Carregar Jogo</button>
            <button class="botao botao-menu" data-cmd="abrir-ajuda">Como Jogar</button>
          </div>

          <div class="titulo-rodape">
            <span>${mutado ? '♪ Som desativado' : '♪ Som ativado'}</span>
            <span>WASD para andar · E para interagir · Esc para o menu</span>
          </div>
        </div>
      </section>
    `;

    if (this._overlay === null) {
      this._overlay = null;
    }
  }

  // ================================= MUNDO =================================

  mostrarMundo(estado: EstadoMundoView): void {
    this._tela = 'mundo';
    this._overlay = null;
    this._estadoMundo = estado;
    this._teclas.clear();
    this._andando = false;
    this._tempoTotal = 0;

    this._raiz.className = 'app app-mundo';
    this._raiz.innerHTML = `
      <section class="tela-mundo">
        <canvas id="canvas-mundo" class="canvas-mundo" width="${LARGURA_CENA}" height="${ALTURA_CENA}" aria-label="Mapa do reino de Heindar"></canvas>

        <div class="hud-topo">
          <button class="botao-hud botao-menu-hud" data-cmd="abrir-menu" type="button">
            <span class="menu-icone">☰</span>
            <span>Menu</span>
            <kbd>Esc</kbd>
          </button>
          <div class="hud-local">
            <span class="hud-regiao" id="hud-regiao">${escapar(estado.regiao)}</span>
            <strong id="hud-mapa">${escapar(estado.mapa.nome)}</strong>
          </div>
          <div class="hud-recursos">
            <span class="hud-ouro" id="hud-ouro">${formatarOuro(estado.ouro)}</span>
            <span class="hud-tempo" id="hud-tempo">${formatarTempo(estado.tempoJogo)}</span>
          </div>
        </div>

        <div class="hud-grupo" id="hud-grupo"></div>

        <div class="hud-objetivo">
          <span class="hud-objetivo-rotulo">Juramento</span>
          <span id="hud-objetivo">${escapar(estado.objetivo)}</span>
        </div>

        <div class="hud-prompt" id="hud-prompt" hidden></div>

        <div class="hud-dica">
          <span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> andar</span>
          <span><kbd>Shift</kbd> correr</span>
          <span><kbd>E</kbd> interagir</span>
        </div>
      </section>
    `;

    const canvas = this._raiz.querySelector<HTMLCanvasElement>('#canvas-mundo');
    if (canvas) {
      this._canvas = canvas;
      this._renderizador = new RenderizadorMundo(canvas);
    }

    this._ultimoTempo = performance.now();
    this.atualizarMundo(estado);
  }

  atualizarMundo(estado: EstadoMundoView): void {
    this._estadoMundo = estado;
    const agora = performance.now();
    const delta = Math.min(0.05, Math.max(0, (agora - this._ultimoTempo) / 1000));
    this._ultimoTempo = agora;
    this._tempoTotal += delta;
    if (estado.andando) {
      this._timerPasso += delta;
    }

    const regiao = this._raiz.querySelector<HTMLElement>('#hud-regiao');
    if (regiao) {
      regiao.textContent = estado.regiao;
    }
    const mapa = this._raiz.querySelector<HTMLElement>('#hud-mapa');
    if (mapa) {
      mapa.textContent = estado.mapa.nome;
    }
    const ouro = this._raiz.querySelector<HTMLElement>('#hud-ouro');
    if (ouro) {
      ouro.textContent = formatarOuro(estado.ouro);
    }
    const tempo = this._raiz.querySelector<HTMLElement>('#hud-tempo');
    if (tempo) {
      tempo.textContent = formatarTempo(estado.tempoJogo);
    }
    const objetivo = this._raiz.querySelector<HTMLElement>('#hud-objetivo');
    if (objetivo) {
      objetivo.textContent = estado.objetivo;
    }
    const prompt = this._raiz.querySelector<HTMLElement>('#hud-prompt');
    if (prompt) {
      prompt.hidden = !estado.prompt;
      prompt.textContent = estado.prompt ?? '';
    }

    const grupo = this._raiz.querySelector<HTMLElement>('#hud-grupo');
    if (grupo) {
      const assinatura = estado.party.map((heroi) => `${heroi.id}:${heroi.nivel}`).join('|');
      if (grupo.dataset.assinatura !== assinatura) {
        grupo.dataset.assinatura = assinatura;
        grupo.innerHTML = estado.party
          .map((heroi) => {
            const info = infoClasse(heroi.classeId);
            return `
              <article class="hud-heroi ${heroi.vivo ? '' : 'caido'}" style="--cor-classe:${info.cor}">
                <span class="hud-heroi-icone">${info.icone}</span>
                <span class="hud-heroi-dados">
                  <strong>${escapar(nomeCurto(heroi.nome, 13))}</strong>
                  <small>Nv. ${heroi.nivel} · ${info.nome}</small>
                  ${barra(heroi.pv, heroi.pvMaximo, 'barra-pv')}
                </span>
              </article>
            `;
          })
          .join('');
      }

      for (const heroi of estado.party) {
        const preenchida = grupo.querySelector<HTMLElement>(`#pv-hud-${heroi.id} .barra-preenchida`);
        if (preenchida) {
          const percentual = heroi.pvMaximo <= 0 ? 0 : (heroi.pv / heroi.pvMaximo) * 100;
          preenchida.style.width = `${Math.max(0, Math.min(100, percentual)).toFixed(1)}%`;
        }
      }
    }

    if (this._renderizador) {
      this._renderizador.desenhar({
        ...estado,
        andando: estado.andando,
        tempo: this._tempoTotal
      });
    }
  }

  // ================================ DIÁLOGO ================================

  mostrarDialogo(
    orador: string | undefined,
    texto: string,
    retrato: ClasseId | 'npc' | 'rei' | 'lich' | 'viajante' | undefined,
    escolhas: Array<{ texto: string }> | undefined,
    indice: number,
    total: number
  ): void {
    this._overlay = 'dialogo';
    const retratoInfo = this._dadosRetrato(retrato, orador);
    const temEscolhas = escolhas !== undefined && escolhas.length > 0;
    this._dialogoTemEscolhas = temEscolhas;

    const escolhasHtml = temEscolhas
      ? escolhas
          .map(
            (escolha, i) =>
              `<button class="botao botao-escolha" data-cmd="dialogo-escolha:${i}">${escapar(escolha.texto)}</button>`
          )
          .join('')
      : `<button class="botao botao-continuar" data-cmd="dialogo-avancar">Continuar <span>▸</span></button>`;

    this._montarSobreposicao(`
      <div class="dialogo-caixa ${temEscolhas ? 'com-escolhas' : ''}">
        <div class="dialogo-retrato" style="--cor-retrato:${retratoInfo.cor}">
          ${
            retratoInfo.url
              ? `<span class="dialogo-retrato-imagem" style="background-image:url('${retratoInfo.url}')"></span>`
              : `<span class="dialogo-retrato-simbolo">${retratoInfo.icone}</span>`
          }
        </div>
        <div class="dialogo-conteudo">
          <div class="dialogo-cabecalho">
            <span class="dialogo-orador">${escapar(orador ?? 'Heindar')}</span>
            <span class="dialogo-contador">${indice + 1} / ${total}</span>
          </div>
          <p class="dialogo-texto">${escapar(texto)}</p>
          <div class="dialogo-acoes">${escolhasHtml}</div>
        </div>
      </div>
    `, 'sobreposicao-dialogo');
  }

  private _dadosRetrato(
    retrato: ClasseId | 'npc' | 'rei' | 'lich' | 'viajante' | undefined,
    orador?: string
  ): { url: string | null; cor: string; icone: string; nome: string } {
    if (!retrato) {
      return { url: null, cor: '#8a7a60', icone: '◈', nome: orador ?? 'Heindar' };
    }
    const especial = RETRATOS_ESPECIAIS[retrato];
    if (especial) {
      return {
        url: obterImagem(ASSETS.retrato(retrato)) ? ASSETS.retrato(retrato) : null,
        cor: especial.cor,
        icone: especial.icone,
        nome: especial.nome
      };
    }
    const info = CLASSES[retrato as ClasseId];
    const url = ASSETS.retrato(retrato);
    return {
      url: obterImagem(url) ? url : null,
      cor: info.cor,
      icone: info.icone,
      nome: info.nome
    };
  }

  // ================================= TEXTO =================================

  mostrarTexto(titulo: string, texto: string): void {
    this._overlay = 'texto';
    this._montarSobreposicao(`
      <div class="painel painel-texto">
        <span class="painel-sobretitulo">Achado no caminho</span>
        <h2>${escapar(titulo)}</h2>
        <p>${escapar(texto)}</p>
        <div class="painel-acoes-fim">
          <button class="botao botao-principal" data-cmd="fechar-texto">Fechar</button>
        </div>
      </div>
    `, 'sobreposicao-texto');
  }

  // ================================ BATALHA ================================

  mostrarBatalha(estado: EstadoBatalhaView): void {
    this._tela = 'batalha';
    this._overlay = null;
    this._estadoBatalha = estado;
    this._batalhaPendente = null;
    this._teclas.clear();
    this._raiz.className = 'app app-batalha';
    this._renderBatalha();
  }

  atualizarBatalha(estado: EstadoBatalhaView): void {
    this._estadoBatalha = estado;
    this._renderBatalha();
  }

  private _renderBatalha(): void {
    const estado = this._estadoBatalha;
    if (!estado) {
      return;
    }

    const pendente = this._batalhaPendente;
    const alvoInimigo = pendente?.alvo === 'inimigo';
    const alvoAliado = pendente?.alvo === 'aliado' || pendente?.alvo === 'aliadoCaido';
    const resultado = estado.resultado;
    const ator = estado.atorAtual;
    const faseSelecao = estado.fase === 'selecao' && !resultado;

    const cartaoInimigo = (inimigo: CombatenteView): string => {
      const selecionavel = alvoInimigo && inimigo.vivo;
      return `
        <article class="combatente combatente-inimigo ${inimigo.vivo ? '' : 'derrotado'} ${selecionavel ? 'alvo-selecionavel' : ''}" style="--cor-classe:${inimigo.cor}"
          ${selecionavel ? `data-cmd="batalha-alvo:${inimigo.id}"` : ''}>
          <div class="combatente-topo">
            <span class="combatente-icone">${inimigo.icone}</span>
            <span class="combatente-nome">${escapar(inimigo.nome)}</span>
            <span class="combatente-nivel">Nv.${inimigo.nivel}</span>
          </div>
          <div class="combatente-tipo">${escapar(inimigo.classe)}${inimigo.fase === 2 ? ' · Fase 2' : ''}</div>
          ${barra(inimigo.pv, inimigo.pvMaximo, 'barra-pv')}
          <div class="combatente-recursos">
            <span>${inimigo.pv}/${inimigo.pvMaximo} PV</span>
            <span>Vel. ${inimigo.velocidade}</span>
          </div>
          <div class="combatente-efeitos">${this._efeitosHtml(inimigo)}</div>
        </article>
      `;
    };

    const cartaoAliado = (aliado: CombatenteView): string => {
      const ativo = ator?.id === aliado.id;
      const alvoValido =
        alvoAliado && (pendente?.alvo === 'aliado' ? aliado.vivo : !aliado.vivo);
      return `
        <article class="combatente combatente-aliado ${aliado.vivo ? '' : 'derrotado'} ${ativo ? 'em-acao' : ''} ${alvoValido ? 'alvo-selecionavel' : ''}" style="--cor-classe:${aliado.cor}"
          ${alvoValido ? `data-cmd="batalha-alvo:${aliado.id}"` : ''}>
          <div class="combatente-topo">
            <span class="combatente-icone">${aliado.icone}</span>
            <span class="combatente-nome">${escapar(nomeCurto(aliado.nome, 17))}</span>
            <span class="combatente-nivel">Nv.${aliado.nivel}</span>
          </div>
          ${barra(aliado.pv, aliado.pvMaximo, 'barra-pv')}
          ${barra(aliado.mana, aliado.manaMaximo, 'barra-mana')}
          <div class="combatente-recursos">
            <span>${aliado.pv}/${aliado.pvMaximo} PV</span>
            <span>${aliado.mana}/${aliado.manaMaximo} MP</span>
          </div>
          <div class="combatente-efeitos">${this._efeitosHtml(aliado)}</div>
        </article>
      `;
    };

    const acoesHtml = estado.acoes.length
      ? estado.acoes
          .map((acao) => {
            const ativa = pendente?.id === acao.id && pendente.tipo === 'habilidade';
            return `
              <button class="acao ${ativa ? 'selecionada' : ''}" data-cmd="batalha-acao:${acao.id}" ${acao.disponivel ? '' : 'disabled'}>
                <span class="acao-icone">${acao.icone}</span>
                <span class="acao-dados">
                  <strong>${escapar(acao.nome)}</strong>
                  <small>${escapar(acao.descricao)}</small>
                </span>
                <span class="acao-custo">${acao.custo > 0 ? `${acao.custo} MP` : '—'}</span>
              </button>
            `;
          })
          .join('')
      : '';

    const itensHtml = estado.itens.length
      ? estado.itens
          .map(
            (item) => `
              <button class="item-batalha" data-cmd="batalha-item:${item.id}" title="${escapar(item.descricao)}">
                <span>${item.icone}</span>
                <strong>${escapar(item.nome)}</strong>
                <small>×${item.quantidade}</small>
              </button>
            `
          )
          .join('')
      : '<p class="vazio">Sem consumíveis na mochila.</p>';

    const ordemHtml = estado.ordem.length
      ? estado.ordem
          .map(
            (entrada) =>
              `<li class="${entrada.tipo === 'combo' ? 'combo' : ''}"><span>${entrada.icone}</span><strong>${escapar(entrada.nomes.join(' + '))}</strong><small>Vel. ${entrada.velocidade.toFixed(1)}</small></li>`
          )
          .join('')
      : '<li class="ordem-vazia">A ordem será definida quando todas as ações forem declaradas.</li>';

    const declaracoesHtml = estado.declaracoes.length
      ? estado.declaracoes
          .map((declaracao) => `<span class="declaracao"><b>${declaracao.icone}</b> ${escapar(declaracao.ator)} · ${escapar(declaracao.acao)}</span>`)
          .join('')
      : '<span class="vazio">Nenhuma ação declarada.</span>';

    const logHtml = estado.historico.length
      ? estado.historico
          .slice(-7)
          .map((linha) => `<p>${escapar(linha)}</p>`)
          .join('')
      : '<p class="vazio">O silêncio antes do aço.</p>';

    const pendenteHtml = pendente
      ? `<div class="alvo-aviso"><span>Escolha o alvo de <strong>${escapar(pendente.nome)}</strong></span><button class="botao botao-mini" data-cmd="batalha-cancelar-alvo">Cancelar</button></div>`
      : '';

    const resultadoHtml = resultado
      ? `
        <div class="resultado-cortina">
          <div class="resultado-caixa ${resultado.vitoria ? 'vitoria' : resultado.fugiu ? 'fuga' : 'derrota'}">
            <span class="resultado-simbolo">${resultado.vitoria ? '✦' : resultado.fugiu ? '➶' : '☠'}</span>
            <h2>${resultado.vitoria ? 'Vitória' : resultado.fugiu ? 'Fuga' : 'O grupo caiu'}</h2>
            <p>${resultado.vitoria ? 'O caminho está livre. Por enquanto.' : resultado.fugiu ? 'Vocês escaparam — desta vez.' : 'A escuridão cobra seu preço. Mas o juramento ainda respira.'}</p>
            ${
              resultado.vitoria && estado.recompensa
                ? `
                  <div class="resultado-recompensas">
                    <span><b>+${estado.recompensa.xp}</b> XP</span>
                    <span><b>+${estado.recompensa.ouro}</b> ouro</span>
                    ${
                      estado.recompensa.itens.length
                        ? `<span>${estado.recompensa.itens.map((item) => `${item.icone} ${escapar(item.nome)} ×${item.quantidade}`).join(', ')}</span>`
                        : ''
                    }
                  </div>
                  ${
                    estado.recompensa.niveis.length
                      ? `<div class="resultado-niveis">${estado.recompensa.niveis.map((nivel) => `<span>${escapar(nivel)}</span>`).join('')}</div>`
                      : ''
                  }
                `
                : ''
            }
            <div class="resultado-rodape">
              <span>${resultado.rodadaFinal} rodada(s) · ${escapar(resultado.nomeLocal)}</span>
              <button class="botao botao-principal" data-cmd="batalha-continuar">Continuar</button>
            </div>
          </div>
        </div>
      `
      : '';

    this._raiz.innerHTML = `
      <section class="tela-batalha" data-tema="${estado.tema}">
        <div class="cenario-batalha" style="--imagem-batalha:url('${ASSETS.fundoBatalha(estado.tema)}')" aria-hidden="true"></div>

        <header class="batalha-cabecalho">
          <div>
            <span class="sobretitulo">${this._nomeModo(estado.modo)}</span>
            <h2>${escapar(estado.nomeLocal)}</h2>
          </div>
          <div class="batalha-rodada">
            <span>Rodada</span>
            <strong>${estado.rodada}</strong>
          </div>
        </header>

        <div class="campo-batalha">
          <div class="linha-inimigos">
            ${estado.inimigos.map(cartaoInimigo).join('')}
          </div>

          <div class="linha-aliados">
            ${estado.aliados.map(cartaoAliado).join('')}
          </div>
        </div>

        <aside class="painel-batalha">
          <div class="painel-batalha-topo">
            <div class="ator-atual">
              ${
                ator
                  ? `<span class="ator-icone" style="--cor-classe:${ator.cor}">${ator.icone}</span>
                     <span><small>Declarando agora</small><strong>${escapar(ator.nome)}</strong></span>`
                  : `<span class="ator-icone">✦</span><span><small>${estado.fase === 'resolucao' ? 'Resolvendo' : 'Aguardando'}</small><strong>${estado.fase === 'resolucao' ? 'A ordem da velocidade' : 'Todos prontos'}</strong></span>`
              }
            </div>
            <span class="fase-etiqueta">${faseSelecao ? 'Declaração' : estado.fase === 'resolucao' ? 'Resolução' : 'Fim'}</span>
          </div>

          ${pendenteHtml}

          <div class="painel-secao">
            <h3>Ações</h3>
            <div class="lista-acoes">${acoesHtml || '<p class="vazio">Aguardando a resolução das ações.</p>'}</div>
          </div>

          <div class="painel-secao painel-itens">
            <h3>Mochila de batalha</h3>
            <div class="lista-itens-batalha">${itensHtml}</div>
          </div>

          <div class="painel-secao painel-ordem">
            <h3>Ordem por velocidade</h3>
            <ol class="lista-ordem">${ordemHtml}</ol>
            <div class="declaracoes">${declaracoesHtml}</div>
          </div>

          <div class="painel-secao painel-log">
            <h3>Crônica da batalha</h3>
            <div class="log-batalha">${logHtml}</div>
          </div>

          <div class="batalha-controles">
            <button class="botao botao-mini" data-cmd="batalha-auto" ${faseSelecao ? '' : 'disabled'}>Auto</button>
            <button class="botao botao-mini" data-cmd="batalha-voltar" ${faseSelecao ? '' : 'disabled'}>Voltar</button>
            <button class="botao botao-mini" data-cmd="batalha-fugir" ${faseSelecao && estado.podeFugir ? '' : 'disabled'}>Fugir</button>
            <button class="botao botao-principal botao-avancar" data-cmd="batalha-avancar" ${estado.fase === 'resolucao' ? '' : 'disabled'}>Próxima ação</button>
          </div>
        </aside>

        ${resultadoHtml}
      </section>
    `;
  }

  private _efeitosHtml(combatente: CombatenteView): string {
    if (combatente.efeitos.length === 0) {
      return '';
    }
    return combatente.efeitos
      .map(
        (efeito) =>
          `<span class="efeito-icone" title="${escapar(efeito.nome)} · ${efeito.duracao} turno(s)">${efeito.icone}<small>${efeito.duracao}</small></span>`
      )
      .join('');
  }

  private _nomeModo(modo: ModoBatalha): string {
    if (modo === 'duelo') {
      return 'Duelo';
    }
    if (modo === 'contraChefe') {
      return 'Contra o Guardião';
    }
    return 'Combate em equipe';
  }

  // ================================= SLOTS =================================

  mostrarSlots(modo: 'salvar' | 'carregar', metas: MetaSalvamento[], titulo: string): void {
    this._slotsModo = modo;
    this._slotsMetas = metas;
    this._overlay = 'slots';

    const cartoes = metas
      .map((meta) => {
        const acoes: string[] = [];
        if (meta.existe) {
          acoes.push(
            `<button class="botao botao-mini" data-cmd="carregar:${meta.slot}">Carregar</button>`
          );
          acoes.push(
            `<button class="botao botao-mini botao-perigo" data-cmd="apagar:${meta.slot}">Apagar</button>`
          );
        }
        if (modo === 'salvar') {
          acoes.unshift(
            `<button class="botao botao-principal botao-mini" data-cmd="salvar:${meta.slot}">${meta.existe ? 'Substituir' : 'Salvar aqui'}</button>`
          );
        }

        return `
          <article class="cartao-slot ${meta.existe ? 'ocupado' : 'vazio'}">
            <div class="slot-numero">${meta.slot}</div>
            <div class="slot-dados">
              <strong>${meta.existe ? escapar(meta.area ?? 'Heindar') : 'Espaço vazio'}</strong>
              <span>${meta.existe ? dadosSalvamento(meta) : 'Nenhuma memória guardada neste cristal.'}</span>
              ${meta.existe ? `<small>${escapar(meta.nomeJogo ?? 'O Juramento Quebrado')}</small>` : ''}
            </div>
            <div class="slot-acoes">${acoes.join('')}</div>
          </article>
        `;
      })
      .join('');

    this._montarSobreposicao(`
      <div class="painel painel-slots">
        <div class="painel-cabecalho">
          <div>
            <span class="painel-sobretitulo">Cristal de memória</span>
            <h2>${escapar(titulo)}</h2>
          </div>
          <button class="botao-fechar" data-cmd="fechar-slots" aria-label="Fechar">×</button>
        </div>
        <p class="painel-descricao">${modo === 'salvar' ? 'A luz do cristal guarda o grupo, a posição e tudo o que vocês carregam.' : 'Escolha uma memória para voltar ao ponto em que o juramento ainda era uma promessa.'}</p>
        <div class="lista-slots">${cartoes}</div>
        <div class="painel-acoes-fim">
          <button class="botao" data-cmd="fechar-slots">Voltar</button>
        </div>
      </div>
    `, 'sobreposicao-slots');
  }

  // ================================= LOJA =================================

  mostrarLoja(estado: EstadoLojaView): void {
    this._estadoLoja = estado;
    this._overlay = 'loja';

    const itensHtml = estado.itens.length
      ? estado.itens
          .map((item) => {
            const podeComprar = estado.aba === 'comprar' && estado.ouro >= item.preco;
            const acao =
              estado.aba === 'comprar'
                ? `<button class="botao botao-mini" data-cmd="comprar:${item.id}" ${podeComprar ? '' : 'disabled'}>Comprar · ${item.preco}</button>`
                : `<button class="botao botao-mini" data-cmd="vender:${item.id}">Vender · ${Math.max(1, Math.floor(item.preco * 0.5))}</button>`;
            return `
              <article class="linha-item raridade-${item.raridade}">
                <span class="linha-item-icone">${item.icone}</span>
                <div class="linha-item-dados">
                  <strong>${escapar(item.nome)}</strong>
                  <span>${escapar(item.descricao)}</span>
                  <small>${RARIDADES[item.raridade] ?? item.raridade} · ${escapar(item.tipo)}${estado.aba === 'vender' ? ` · possuí ${item.quantidade}` : ''}</small>
                </div>
                <div class="linha-item-acao">${acao}</div>
              </article>
            `;
          })
          .join('')
      : '<p class="vazio">Nada para mostrar aqui.</p>';

    this._montarSobreposicao(`
      <div class="painel painel-loja">
        <div class="painel-cabecalho">
          <div>
            <span class="painel-sobretitulo">Comércio de Heindar</span>
            <h2>${escapar(estado.nome)}</h2>
            <p class="painel-descricao">${escapar(estado.descricao)}</p>
          </div>
          <div class="loja-ouro">
            <span>Seu ouro</span>
            <strong>${formatarOuro(estado.ouro)}</strong>
          </div>
          <button class="botao-fechar" data-cmd="fechar-loja" aria-label="Fechar">×</button>
        </div>

        <div class="abas">
          <button class="aba ${estado.aba === 'comprar' ? 'ativa' : ''}" data-cmd="loja-aba:comprar">Comprar</button>
          <button class="aba ${estado.aba === 'vender' ? 'ativa' : ''}" data-cmd="loja-aba:vender">Vender</button>
        </div>

        <div class="lista-loja">${itensHtml}</div>

        <div class="painel-acoes-fim">
          <span class="dica">Os itens comprados vão direto para a mochila compartilhada.</span>
          <button class="botao" data-cmd="fechar-loja">Sair da loja</button>
        </div>
      </div>
    `, 'sobreposicao-loja');
  }

  // ============================== RECRUTAMENTO ==============================

  mostrarRecrutamento(estado: EstadoRecrutamentoView): void {
    this._estadoRecrutamento = estado;
    this._overlay = 'recrutamento';

    const cartoes = estado.mercenarios
      .map((mercador) => {
        const podeContratar = !mercador.contratado && estado.ouro >= mercador.custo;
        return `
          <article class="cartao-mercenario ${mercador.contratado ? 'contratado' : ''}" style="--cor-classe:${mercador.cor}">
            <span class="mercenario-icone">${mercador.icone}</span>
            <div class="mercenario-dados">
              <span class="mercenario-classe">${escapar(CLASSES[mercador.classe].nome)}</span>
              <h3>${escapar(mercador.nome)}</h3>
              <small>${escapar(mercador.titulo)}</small>
              <p>${escapar(mercador.descricao)}</p>
            </div>
            <div class="mercenario-acao">
              <strong>${mercador.contratado ? 'Já contratado' : formatarOuro(mercador.custo)}</strong>
              <button class="botao botao-mini" data-cmd="recrutar:${mercador.classe}" ${podeContratar ? '' : 'disabled'}>
                ${mercador.contratado ? 'No grupo' : 'Contratar'}
              </button>
            </div>
          </article>
        `;
      })
      .join('');

    this._montarSobreposicao(`
      <div class="painel painel-recrutamento">
        <div class="painel-cabecalho">
          <div>
            <span class="painel-sobretitulo">Praça de Brumafria</span>
            <h2>Recrutadora Vhal</h2>
            <p class="painel-descricao">“A morte paga mal, mas paga adiantado.” Heróis contratados entram na reserva e podem ser chamados no menu do grupo.</p>
          </div>
          <div class="loja-ouro">
            <span>Seu ouro</span>
            <strong>${formatarOuro(estado.ouro)}</strong>
          </div>
          <button class="botao-fechar" data-cmd="fechar-recrutamento" aria-label="Fechar">×</button>
        </div>
        <p class="nota-recrutamento">Nível dos contratados: <strong>${estado.nivelMedio}</strong> · Grupo ativo: até 5 heróis.</p>
        <div class="lista-mercenarios">${cartoes}</div>
        <div class="painel-acoes-fim">
          <button class="botao" data-cmd="fechar-recrutamento">Voltar</button>
        </div>
      </div>
    `, 'sobreposicao-recrutamento');
  }

  // ================================= MENU =================================

  mostrarMenu(estado: EstadoMenuView): void {
    this._estadoMenu = estado;
    this._overlay = 'menu';

    const abas: Array<{ id: AbaMenu; nome: string; icone: string }> = [
      { id: 'grupo', nome: 'Grupo', icone: '⚔' },
      { id: 'inventario', nome: 'Mochila', icone: '🎒' },
      { id: 'equipamento', nome: 'Equipamento', icone: '🛡' },
      { id: 'missoes', nome: 'Juramentos', icone: '✦' },
      { id: 'codice', nome: 'Códice', icone: '📖' },
      { id: 'config', nome: 'Ajustes', icone: '⚙' }
    ];

    this._montarSobreposicao(`
      <div class="painel painel-menu">
        <div class="painel-cabecalho menu-cabecalho">
          <div>
            <span class="painel-sobretitulo">${escapar(estado.local)}</span>
            <h2>Diário do Juramento</h2>
          </div>
          <div class="menu-recursos">
            <span>${formatarOuro(estado.ouro)}</span>
            <span>${formatarTempo(estado.tempoJogo)}</span>
          </div>
          <button class="botao-fechar" data-cmd="fechar-menu" aria-label="Fechar">×</button>
        </div>

        <nav class="abas abas-menu">
          ${abas
            .map(
              (aba) =>
                `<button class="aba ${estado.aba === aba.id ? 'ativa' : ''}" data-cmd="aba:${aba.id}"><span>${aba.icone}</span>${aba.nome}</button>`
            )
            .join('')}
        </nav>

        <div class="menu-conteudo">
          ${this._conteudoMenu(estado)}
        </div>

        <div class="painel-acoes-fim menu-rodape">
          <span class="dica">Salvar só é possível em cristais de memória espalhados por Heindar.</span>
          <button class="botao" data-cmd="fechar-menu">Continuar jornada</button>
        </div>
      </div>
    `, 'sobreposicao-menu');
  }

  private _conteudoMenu(estado: EstadoMenuView): string {
    switch (estado.aba) {
      case 'grupo':
        return this._menuGrupo(estado);
      case 'inventario':
        return this._menuInventario(estado);
      case 'equipamento':
        return this._menuEquipamento(estado);
      case 'missoes':
        return this._menuMissoes(estado);
      case 'codice':
        return this._menuCodice();
      case 'config':
        return this._menuConfig(estado);
    }
  }

  private _menuGrupo(estado: EstadoMenuView): string {
    const cartao = (ficha: FichaView): string => {
      const info = infoClasse(ficha.classeId);
      return `
        <article class="ficha-heroi ${ficha.vivo ? '' : 'caido'}" style="--cor-classe:${info.cor}">
          <div class="ficha-topo">
            <span class="ficha-icone">${info.icone}</span>
            <div>
              <h3>${escapar(ficha.nome)}</h3>
              <span>${info.nome} · Nv. ${ficha.nivel}</span>
            </div>
            <span class="ficha-xp">${ficha.xp}/${ficha.xpProximo} XP</span>
          </div>
          <div class="ficha-barras">
            <div><span>PV</span>${barra(ficha.pv, ficha.pvMaximo, 'barra-pv')}<b>${ficha.pv}/${ficha.pvMaximo}</b></div>
            <div><span>MP</span>${barra(ficha.mana, ficha.manaMaximo, 'barra-mana')}<b>${ficha.mana}/${ficha.manaMaximo}</b></div>
          </div>
          <div class="ficha-atributos">
            <span><small>ATAQUE</small><b>${ficha.ataque}</b></span>
            <span><small>DEFESA</small><b>${ficha.defesa}</b></span>
            <span><small>VELOCIDADE</small><b>${ficha.velocidade}</b></span>
            <span><small>SORTE</small><b>${ficha.sorte}</b></span>
          </div>
          <div class="ficha-equipamento">
            ${(['arma', 'armadura', 'acessorio'] as SlotEquipamento[])
              .map(
                (slot) => `
                  <span>
                    <small>${slot}</small>
                    <b>${escapar(nomeItem(ficha.equipamento[slot]))}</b>
                    ${ficha.equipamento[slot] ? `<button class="botao-x" data-cmd="desequipar:${ficha.id}:${slot}" title="Desequipar">×</button>` : ''}
                  </span>
                `
              )
              .join('')}
          </div>
          <div class="ficha-habilidades">
            ${ficha.habilidades
              .map(
                (habilidade) =>
                  `<span title="${escapar(habilidade.descricao)}">${habilidade.icone} ${escapar(habilidade.nome)} <small>${habilidade.custo} MP</small></span>`
              )
              .join('')}
          </div>
          ${
            ficha.efeitos.length
              ? `<div class="ficha-efeitos">${ficha.efeitos.map((efeito) => `<span>${efeito.icone} ${escapar(efeito.nome)} (${efeito.duracao})</span>`).join('')}</div>`
              : ''
          }
          <div class="ficha-acoes">
            ${
              ficha.noGrupo
                ? `<button class="botao botao-mini" data-cmd="mover:${ficha.id}:0" ${estado.party.length <= 1 ? 'disabled' : ''}>Enviar para reserva</button>`
                : `<button class="botao botao-mini" data-cmd="mover:${ficha.id}:1" ${estado.party.length >= 5 ? 'disabled' : ''}>Chamar para o grupo</button>`
            }
          </div>
        </article>
      `;
    };

    return `
      <div class="menu-secao-cabecalho">
        <h3>Grupo ativo <small>${estado.party.length}/5</small></h3>
        <p>A ordem da esquerda para a direita é a ordem de declaração no combate.</p>
      </div>
      <div class="grade-fichas">${estado.party.map(cartao).join('')}</div>

      <div class="menu-secao-cabecalho">
        <h3>Reserva <small>${estado.reserva.length}</small></h3>
        <p>Heróis na reserva recebem XP, mas não entram nas batalhas.</p>
      </div>
      ${
        estado.reserva.length
          ? `<div class="grade-fichas">${estado.reserva.map(cartao).join('')}</div>`
          : '<p class="vazio">Nenhum herói aguardando na reserva.</p>'
      }
    `;
  }

  private _menuInventario(estado: EstadoMenuView): string {
    const pendente = this._menuPendente?.tipo === 'item' ? this._menuPendente : null;
    const alvos = pendente ? this._alvosDoItem(pendente.id, estado) : '';
    const itens = estado.inventario.length
      ? estado.inventario
          .map((item) => {
            const consumivel = item.tipo === 'consumivel';
            return `
              <article class="linha-item raridade-${item.raridade}">
                <span class="linha-item-icone">${item.icone}</span>
                <div class="linha-item-dados">
                  <strong>${escapar(item.nome)} <small>×${item.quantidade}</small></strong>
                  <span>${escapar(item.descricao)}</span>
                  <small>${RARIDADES[item.raridade] ?? item.raridade} · ${escapar(item.tipo)}</small>
                </div>
                <div class="linha-item-acao">
                  ${consumivel ? `<button class="botao botao-mini" data-cmd="menu-item-usar:${item.id}">Usar</button>` : ''}
                  ${item.equipavel ? `<button class="botao botao-mini" data-cmd="menu-equipar:${item.id}">Equipar</button>` : ''}
                </div>
              </article>
            `;
          })
          .join('')
      : '<p class="vazio">A mochila está vazia.</p>';

    return `
      ${alvos}
      <div class="menu-secao-cabecalho">
        <h3>Mochila compartilhada</h3>
        <p>Consumíveis curam, restauram mana ou revivem aliados. Equipamentos precisam ser equipados em um herói.</p>
      </div>
      <div class="lista-inventario">${itens}</div>
    `;
  }

  private _menuEquipamento(estado: EstadoMenuView): string {
    const pendente = this._menuPendente?.tipo === 'equipamento' ? this._menuPendente : null;
    const alvos = pendente ? this._alvosDoEquipamento(pendente.id, estado) : '';
    const equipamentos = estado.inventario.filter((item) => item.equipavel);

    const lista = equipamentos.length
      ? equipamentos
          .map(
            (item) => `
              <article class="linha-item raridade-${item.raridade}">
                <span class="linha-item-icone">${item.icone}</span>
                <div class="linha-item-dados">
                  <strong>${escapar(item.nome)} <small>×${item.quantidade}</small></strong>
                  <span>${escapar(item.descricao)}</span>
                  <small>${RARIDADES[item.raridade] ?? item.raridade} · ${escapar(item.tipo)}</small>
                </div>
                <div class="linha-item-acao">
                  <button class="botao botao-mini" data-cmd="menu-equipar:${item.id}">Equipar</button>
                </div>
              </article>
            `
          )
          .join('')
      : '<p class="vazio">Nenhum equipamento disponível na mochila.</p>';

    const resumo = [...estado.party, ...estado.reserva]
      .map(
        (ficha) => `
          <article class="resumo-equipamento" style="--cor-classe:${ficha.cor}">
            <strong>${ficha.icone} ${escapar(ficha.nome)}</strong>
            <span>${escapar(ficha.classe)} · Nv. ${ficha.nivel}</span>
            <div>
              <small>Arma</small><b>${escapar(nomeItem(ficha.equipamento.arma))}</b>
              <small>Armadura</small><b>${escapar(nomeItem(ficha.equipamento.armadura))}</b>
              <small>Acessório</small><b>${escapar(nomeItem(ficha.equipamento.acessorio))}</b>
            </div>
          </article>
        `
      )
      .join('');

    return `
      ${alvos}
      <div class="menu-secao-cabecalho">
        <h3>Equipamentos na mochila</h3>
        <p>Equipar troca o item atual automaticamente, devolvendo-o à mochila.</p>
      </div>
      <div class="lista-inventario">${lista}</div>
      <div class="menu-secao-cabecalho"><h3>Equipamento atual</h3></div>
      <div class="grade-equipamentos">${resumo}</div>
    `;
  }

  private _menuMissoes(estado: EstadoMenuView): string {
    return `
      <div class="menu-secao-cabecalho">
        <h3>Juramentos</h3>
        <p>As missões principais conduzem ao santuário. As secundárias fortalecem o grupo.</p>
      </div>
      <div class="lista-missoes">
        ${estado.missoes
          .map(
            (missao) => `
              <article class="cartao-missao ${missao.concluida ? 'concluida' : ''} ${missao.principal ? 'principal' : ''}">
                <div class="missao-marca">${missao.concluida ? '✓' : missao.principal ? '✦' : '◇'}</div>
                <div class="missao-dados">
                  <span>${missao.principal ? 'Juramento principal' : 'Encargo secundário'}</span>
                  <h3>${escapar(missao.titulo)}</h3>
                  <p>${escapar(missao.descricao)}</p>
                  <small><b>Objetivo:</b> ${escapar(missao.objetivo)}</small>
                  <small><b>Recompensa:</b> ${escapar(missao.recompensa)}</small>
                </div>
              </article>
            `
          )
          .join('')}
      </div>
    `;
  }

  private _menuCodice(): string {
    const classes = Object.values(CLASSES)
      .map(
        (classe) => `
          <article class="cartao-classe" style="--cor-classe:${classe.cor}">
            <span class="classe-icone">${classe.icone}</span>
            <div>
              <h3>${classe.nome}</h3>
              <small>${classe.papel}</small>
              <p>${classe.descricao}</p>
            </div>
          </article>
        `
      )
      .join('');

    const combos = COMBOS.map(
      (combo) => `
        <article class="cartao-combo">
          <span class="combo-icone">${combo.icone}</span>
          <div>
            <h3>${escapar(combo.nome)}</h3>
            <p>${escapar(combo.descricao)}</p>
            <small>${combo.requisitos
              .map((requisito) => `${CLASSES[requisito.classe].nome} · ${escapar(requisito.habilidadeId.replace(/_/g, ' '))}`)
              .join(' + ')}</small>
          </div>
        </article>
      `
    ).join('');

    return `
      <div class="codice-intro">
        <p>Heindar já teve um sol. Hoje tem três guardiões, três fragmentos e uma promessa quebrada. O Códice registra o que o grupo aprende pelo caminho.</p>
      </div>
      <div class="menu-secao-cabecalho"><h3>As onze classes</h3></div>
      <div class="grade-classes">${classes}</div>
      <div class="menu-secao-cabecalho">
        <h3>Combos assinatura</h3>
        <p>Declare as duas habilidades na mesma rodada. O combo substitui as duas ações por um golpe único.</p>
      </div>
      <div class="lista-combos">${combos}</div>
    `;
  }

  private _menuConfig(estado: EstadoMenuView): string {
    return `
      <div class="config-grade">
        <section class="config-bloco">
          <h3>Som</h3>
          <p>Trilha e efeitos são sintetizados quando os arquivos de áudio ainda não existem.</p>
          <button class="botao" data-cmd="config-som">${estado.mutado ? '🔇 Ativar som' : '🔊 Desativar som'}</button>
        </section>
        <section class="config-bloco">
          <h3>Controles</h3>
          <dl class="tabela-controles">
            <dt><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd></dt><dd>Andar pelo mapa</dd>
            <dt><kbd>Shift</kbd></dt><dd>Correr</dd>
            <dt><kbd>E</kbd> / <kbd>Espaço</kbd></dt><dd>Interagir e avançar diálogos</dd>
            <dt><kbd>Esc</kbd> / <kbd>M</kbd></dt><dd>Abrir e fechar o menu</dd>
            <dt>Mouse</dt><dd>Selecionar ações, alvos, itens e escolhas</dd>
          </dl>
        </section>
        <section class="config-bloco">
          <h3>Jornada</h3>
          <p>Tempo: ${formatarTempo(estado.tempoJogo)}<br>Ouro: ${formatarOuro(estado.ouro)}</p>
          <button class="botao botao-perigo" data-cmd="config-titulo">Voltar ao título</button>
          <small>Salve em um cristal antes de sair.</small>
        </section>
      </div>
    `;
  }

  private _alvosDoItem(itemId: string, estado: EstadoMenuView): string {
    const definicao = obterItem(itemId);
    const reviver = definicao.efeito?.reviver !== undefined;
    const todos = [...estado.party, ...estado.reserva].filter((ficha) => (reviver ? !ficha.vivo : ficha.vivo));
    return `
      <div class="seletor-alvo-menu">
        <div>
          <strong>${definicao.icone} ${escapar(definicao.nome)}</strong>
          <span>${reviver ? 'Escolha um aliado caído.' : 'Escolha quem recebe o efeito.'}</span>
        </div>
        <div class="botoes-alvo">
          ${todos
            .map(
              (ficha) =>
                `<button class="botao botao-mini" data-cmd="menu-item-alvo:${itemId}:${ficha.id}">${escapar(ficha.nome)}${ficha.noGrupo ? '' : ' (reserva)'}</button>`
            )
            .join('') || '<span class="vazio">Nenhum alvo válido.</span>'}
          <button class="botao botao-mini botao-perigo" data-cmd="menu-item-cancelar">Cancelar</button>
        </div>
      </div>
    `;
  }

  private _alvosDoEquipamento(itemId: string, estado: EstadoMenuView): string {
    const definicao = obterItem(itemId);
    const classes = definicao.equipamento?.classes;
    const todos = [...estado.party, ...estado.reserva].filter(
      (ficha) => !classes || classes.includes(ficha.classeId)
    );
    return `
      <div class="seletor-alvo-menu">
        <div>
          <strong>${definicao.icone} ${escapar(definicao.nome)}</strong>
          <span>Escolha quem vai equipar. O item atual volta para a mochila.</span>
        </div>
        <div class="botoes-alvo">
          ${todos
            .map(
              (ficha) =>
                `<button class="botao botao-mini" data-cmd="menu-equipar-alvo:${itemId}:${ficha.id}">${escapar(ficha.nome)}${ficha.noGrupo ? '' : ' (reserva)'}</button>`
            )
            .join('') || '<span class="vazio">Nenhum herói compatível.</span>'}
          <button class="botao botao-mini botao-perigo" data-cmd="menu-equipar-cancelar">Cancelar</button>
        </div>
      </div>
    `;
  }

  // ============================== FIM DE JOGO ==============================

  mostrarGameOver(estatisticas: EstatisticasView): void {
    this._tela = 'final';
    this._overlay = 'gameover';
    this._teclas.clear();
    this._raiz.className = 'app app-final';
    this._raiz.innerHTML = `
      <section class="tela-final tela-derrota">
        <div class="final-estrelas" aria-hidden="true"></div>
        <div class="final-conteudo">
          <span class="final-simbolo">☠</span>
          <p class="sobretitulo">O juramento vacila</p>
          <h1>A noite cobra seu preço</h1>
          <p class="final-texto">O grupo caiu. Mas Heindar ainda respira — e o cristal de Brumafria ainda guarda uma última lembrança. Desperte na praça e tente outra vez.</p>
          <div class="final-estatisticas">
            <span><small>Tempo</small><b>${formatarTempo(estatisticas.tempoJogo)}</b></span>
            <span><small>Batalhas</small><b>${estatisticas.batalhas}</b></span>
            <span><small>Vitórias</small><b>${estatisticas.vitorias}</b></span>
            <span><small>Nível médio</small><b>${estatisticas.nivelMedio}</b></span>
          </div>
          <button class="botao botao-principal" data-cmd="renascer">Despertar em Brumafria</button>
          <button class="botao" data-cmd="final-titulo">Voltar ao título</button>
        </div>
      </section>
    `;
  }

  mostrarFinal(estatisticas: EstatisticasView): void {
    this._tela = 'final';
    this._overlay = null;
    this._teclas.clear();
    this._raiz.className = 'app app-final';
    this._raiz.innerHTML = `
      <section class="tela-final tela-vitoria">
        <div class="final-estrelas" aria-hidden="true"></div>
        <div class="final-sol" aria-hidden="true"></div>
        <div class="final-conteudo">
          <p class="sobretitulo">O primeiro amanhecer</p>
          <h1>O Juramento<br><span>Restaurado</span></h1>
          <p class="final-texto">O céu demora a lembrar como amanhecer, mas lembra. Brumafria inteira sai para a rua. Ninguém fala. Todos choram. A noite eterna termina — não com uma coroa, mas com cinco pessoas cansadas voltando para casa.</p>

          <div class="final-guardioes">
            ${['Lenhador Oco', 'Dama do Lamento', 'Cavaleiro do Abismo']
              .map((nome) => `<span class="${estatisticas.guardioes > 0 ? 'aceso' : ''}">${estatisticas.guardioes > 0 ? '✦' : '◇'} ${nome}</span>`)
              .join('')}
          </div>

          <div class="final-estatisticas">
            <span><small>Tempo de jornada</small><b>${formatarTempo(estatisticas.tempoJogo)}</b></span>
            <span><small>Batalhas</small><b>${estatisticas.batalhas}</b></span>
            <span><small>Vitórias</small><b>${estatisticas.vitorias}</b></span>
            <span><small>Nível médio</small><b>${estatisticas.nivelMedio}</b></span>
            <span><small>Ouro restante</small><b>${formatarOuro(estatisticas.ouro)}</b></span>
            <span><small>Guardiões</small><b>${estatisticas.guardioes}/3</b></span>
          </div>
          <p class="final-herois">${estatisticas.herois.map(escapar).join(' · ')}</p>
          <button class="botao botao-principal" data-cmd="final-titulo">Voltar ao título</button>
        </div>
      </section>
    `;
  }

  // ================================ AJUDA ================================

  mostrarAjuda(): void {
    this._overlay = 'ajuda';
    this._montarSobreposicao(`
      <div class="painel painel-ajuda">
        <div class="painel-cabecalho">
          <div>
            <span class="painel-sobretitulo">Guia do aventureiro</span>
            <h2>Como Jogar</h2>
          </div>
          <button class="botao-fechar" data-cmd="fechar-ajuda" aria-label="Fechar">×</button>
        </div>
        <div class="ajuda-grade">
          <section>
            <h3>Exploração</h3>
            <p>Use <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> para andar e <kbd>Shift</kbd> para correr. Aproxime-se de pessoas, baús, placas, cristais e guardiões e pressione <kbd>E</kbd> ou <kbd>Espaço</kbd>.</p>
            <p>Os inimigos circulam pelo mapa. Encostar em um deles inicia uma batalha. Guardiões precisam ser provocados.</p>
          </section>
          <section>
            <h3>Batalha</h3>
            <p>O grupo declara ações da esquerda para a direita. Depois, tudo é resolvido pela <b>VELOCIDADE</b>: quanto maior, mais cedo o personagem age.</p>
            <p><b>ATAQUE</b> soma ao poder da arma. <b>DEFESA</b> reduz dano. <b>MANA</b> alimenta habilidades. <b>SORTE</b> aumenta críticos.</p>
          </section>
          <section>
            <h3>Combos</h3>
            <p>Se dois heróis declararem as habilidades certas na mesma rodada, o combo substitui as duas ações por um golpe único. Veja a lista no Códice do menu.</p>
          </section>
          <section>
            <h3>Progresso</h3>
            <p>Elimine os três guardiões — floresta, pântano e fortaleza —, abra o portão do castelo e desça ao santuário. Salve nos cristais; eles também curam o grupo.</p>
          </section>
        </div>
        <div class="painel-acoes-fim">
          <button class="botao botao-principal" data-cmd="fechar-ajuda">Entendi</button>
        </div>
      </div>
    `, 'sobreposicao-ajuda');
  }

  // ================================ AVISOS ================================

  avisar(mensagem: string, tipo: 'info' | 'erro' | 'sucesso' = 'info'): void {
    const aviso = document.createElement('div');
    aviso.className = `aviso aviso-${tipo}`;
    aviso.textContent = mensagem;
    this._avisos.appendChild(aviso);
    window.setTimeout(() => {
      aviso.classList.add('saindo');
      window.setTimeout(() => aviso.remove(), 320);
    }, 3200);
  }

  fecharSobreposicao(): void {
    this._fecharOverlay();
  }

  private _montarSobreposicao(html: string, classe: string): void {
    this._overlayRoot.innerHTML = `<div class="sobreposicao ${classe}">${html}</div>`;
  }

  private _fecharOverlay(): void {
    this._overlayRoot.innerHTML = '';
    this._overlay = null;
    this._menuPendente = null;
    this._batalhaPendente = null;
    this._teclas.clear();
    this._andando = false;
  }

  // ================================ ENTRADA ================================

  private _teclaPressionada(evento: KeyboardEvent): void {
    const code = evento.code;
    if (
      code === 'ArrowUp' ||
      code === 'ArrowDown' ||
      code === 'ArrowLeft' ||
      code === 'ArrowRight' ||
      code === 'Space'
    ) {
      evento.preventDefault();
    }

    const repetido = this._teclas.has(code) || evento.repeat;
    this._teclas.add(code);
    this._atualizarAndando();

    if (repetido) {
      return;
    }

    if (code === 'Escape' || code === 'KeyM') {
      if (this._overlay === 'menu') {
        this._callbacks.fecharMenu();
        return;
      }
      if (this._overlay === 'loja') {
        this._callbacks.fecharLoja();
        return;
      }
      if (this._overlay === 'recrutamento') {
        this._callbacks.fecharRecrutamento();
        return;
      }
      if (this._overlay === 'slots' || this._overlay === 'ajuda') {
        this._fecharOverlay();
        return;
      }
      if (this._overlay === null && this._tela === 'mundo') {
        this._callbacks.abrirMenu();
        return;
      }
      return;
    }

    if (code === 'KeyE' || code === 'Space' || code === 'Enter') {
      if (this._overlay === 'dialogo') {
        if (!this._dialogoTemEscolhas) {
          this._callbacks.avancarDialogo();
        }
        return;
      }
      if (this._overlay === 'texto') {
        this._callbacks.fecharTexto();
        return;
      }
      if (this._overlay !== null) {
        return;
      }
      if (this._tela === 'mundo') {
        this._callbacks.interagir();
        return;
      }
      if (this._tela === 'batalha' && this._estadoBatalha?.fase === 'resolucao') {
        this._callbacks.batalha({ tipo: 'avancar' });
      }
    }
  }

  private _teclaLiberada(evento: KeyboardEvent): void {
    this._teclas.delete(evento.code);
    this._atualizarAndando();
  }

  private _atualizarAndando(): void {
    this._andando =
      this._teclas.has('KeyW') ||
      this._teclas.has('KeyA') ||
      this._teclas.has('KeyS') ||
      this._teclas.has('KeyD') ||
      this._teclas.has('ArrowUp') ||
      this._teclas.has('ArrowDown') ||
      this._teclas.has('ArrowLeft') ||
      this._teclas.has('ArrowRight');
  }

  private _tratarEnvio(evento: Event): void {
    const formulario = evento.target;
    if (!(formulario instanceof HTMLFormElement)) {
      return;
    }
    if (formulario.dataset.form !== 'novo-jogo') {
      return;
    }
    evento.preventDefault();
    const dados = new FormData(formulario);
    const nome = String(dados.get('nome') ?? '').trim();
    this._callbacks.novoJogo(nome.length >= 2 ? nome : 'Kael');
  }

  private _tratarClique(evento: MouseEvent): void {
    const elemento = evento.target;
    if (!(elemento instanceof Element)) {
      return;
    }
    const botao = elemento.closest<HTMLElement>('[data-cmd]');
    if (!botao || botao.hasAttribute('disabled')) {
      return;
    }
    const comando = botao.dataset.cmd ?? '';
    const [nome, ...partes] = comando.split(':');

    switch (nome) {
      case 'continuar':
        this._callbacks.continuar();
        return;
      case 'abrir-slots-carregar':
        this._callbacks.abrirSlots('carregar');
        return;
      case 'abrir-ajuda':
        this.mostrarAjuda();
        return;
      case 'fechar-ajuda':
        this._fecharOverlay();
        return;
      case 'dialogo-avancar':
        this._callbacks.avancarDialogo();
        return;
      case 'dialogo-escolha':
        this._callbacks.escolherDialogo(Number(partes[0] ?? 0));
        return;
      case 'fechar-texto':
        this._callbacks.fecharTexto();
        return;
      case 'fechar-slots':
        this._callbacks.fecharSlots();
        return;
      case 'salvar':
        this._callbacks.salvarSlot(Number(partes[0] ?? 1));
        return;
      case 'carregar':
        this._callbacks.carregarSlot(Number(partes[0] ?? 1));
        return;
      case 'apagar':
        this._callbacks.apagarSlot(Number(partes[0] ?? 1));
        return;
      case 'abrir-menu':
        this._callbacks.abrirMenu();
        return;
      case 'fechar-menu':
        this._callbacks.fecharMenu();
        return;
      case 'aba':
        this._callbacks.trocarAbaMenu((partes[0] ?? 'grupo') as AbaMenu);
        return;
      case 'menu-item-usar':
        this._menuPendente = { tipo: 'item', id: partes[0] ?? '' };
        if (this._estadoMenu) {
          this.mostrarMenu(this._estadoMenu);
        }
        return;
      case 'menu-item-alvo':
        this._callbacks.usarItem(partes[0] ?? '', Number(partes[1] ?? 0));
        this._menuPendente = null;
        return;
      case 'menu-item-cancelar':
        this._menuPendente = null;
        if (this._estadoMenu) {
          this.mostrarMenu(this._estadoMenu);
        }
        return;
      case 'menu-equipar':
        this._menuPendente = { tipo: 'equipamento', id: partes[0] ?? '' };
        if (this._estadoMenu) {
          this.mostrarMenu(this._estadoMenu);
        }
        return;
      case 'menu-equipar-alvo':
        this._callbacks.equipar(Number(partes[1] ?? 0), partes[0] ?? '');
        this._menuPendente = null;
        return;
      case 'menu-equipar-cancelar':
        this._menuPendente = null;
        if (this._estadoMenu) {
          this.mostrarMenu(this._estadoMenu);
        }
        return;
      case 'desequipar':
        this._callbacks.desequipar(Number(partes[0] ?? 0), (partes[1] ?? 'arma') as SlotEquipamento);
        return;
      case 'mover':
        this._callbacks.moverGrupo(Number(partes[0] ?? 0), partes[1] === '1');
        return;
      case 'config-som':
        this._callbacks.alternarSom();
        return;
      case 'config-titulo':
        this._callbacks.voltarTitulo();
        return;
      case 'comprar':
        this._callbacks.comprar(partes[0] ?? '');
        return;
      case 'vender':
        this._callbacks.vender(partes[0] ?? '');
        return;
      case 'loja-aba':
        this._callbacks.trocarAbaLoja(partes[0] === 'vender' ? 'vender' : 'comprar');
        return;
      case 'fechar-loja':
        this._callbacks.fecharLoja();
        return;
      case 'recrutar':
        this._callbacks.contratar((partes[0] ?? 'vampiro') as ClasseId);
        return;
      case 'fechar-recrutamento':
        this._callbacks.fecharRecrutamento();
        return;
      case 'batalha-acao':
        this._cliqueAcaoBatalha(partes[0] ?? '');
        return;
      case 'batalha-item':
        this._cliqueItemBatalha(partes[0] ?? '');
        return;
      case 'batalha-alvo':
        this._cliqueAlvoBatalha(Number(partes[0] ?? 0));
        return;
      case 'batalha-cancelar-alvo':
        this._batalhaPendente = null;
        this._renderBatalha();
        return;
      case 'batalha-auto':
        this._callbacks.batalha({ tipo: 'auto' });
        return;
      case 'batalha-voltar':
        this._callbacks.batalha({ tipo: 'voltar' });
        return;
      case 'batalha-fugir':
        this._callbacks.batalha({ tipo: 'fugir' });
        return;
      case 'batalha-avancar':
        this._callbacks.batalha({ tipo: 'avancar' });
        return;
      case 'batalha-continuar':
        this._callbacks.batalha({ tipo: 'continuar' });
        return;
      case 'renascer':
        this._callbacks.renascer();
        return;
      case 'final-titulo':
        this._callbacks.voltarTitulo();
        return;
      default:
        return;
    }
  }

  private _cliqueAcaoBatalha(acaoId: string): void {
    const estado = this._estadoBatalha;
    if (!estado) {
      return;
    }
    const acao = estado.acoes.find((candidata) => candidata.id === acaoId);
    if (!acao || !acao.disponivel) {
      return;
    }

    if (acao.tipo === 'defender') {
      this._callbacks.batalha({ tipo: 'defender' });
      return;
    }
    if (acao.tipo === 'ataque') {
      this._batalhaPendente = { tipo: 'ataque', id: 'ataque', nome: acao.nome, alvo: 'inimigo' };
      this._renderBatalha();
      return;
    }

    if (acao.alvo === 'proprio' || !this._alvoNecessario(acao.alvo)) {
      this._callbacks.batalha({ tipo: 'habilidade', habilidadeId: acao.id });
      return;
    }

    this._batalhaPendente = {
      tipo: 'habilidade',
      id: acao.id,
      nome: acao.nome,
      alvo: acao.alvo === 'inimigo' || acao.alvo === 'todosInimigos'
        ? 'inimigo'
        : acao.alvo === 'aliadoCaido'
          ? 'aliadoCaido'
          : 'aliado'
    };
    this._renderBatalha();
  }

  private _cliqueItemBatalha(itemId: string): void {
    const estado = this._estadoBatalha;
    const item = estado?.itens.find((candidato) => candidato.id === itemId);
    if (!item) {
      return;
    }
    if (item.alvo === 'inimigo') {
      this._batalhaPendente = { tipo: 'item', id: item.id, nome: item.nome, alvo: 'inimigo' };
      this._renderBatalha();
      return;
    }
    this._batalhaPendente = {
      tipo: 'item',
      id: item.id,
      nome: item.nome,
      alvo: item.alvo === 'aliadoCaido' ? 'aliadoCaido' : 'aliado'
    };
    this._renderBatalha();
  }

  private _cliqueAlvoBatalha(alvoId: number): void {
    const pendente = this._batalhaPendente;
    if (!pendente) {
      return;
    }
    this._batalhaPendente = null;

    if (pendente.tipo === 'ataque') {
      this._callbacks.batalha({ tipo: 'atacar', alvoId });
      return;
    }
    if (pendente.tipo === 'habilidade') {
      this._callbacks.batalha({ tipo: 'habilidade', habilidadeId: pendente.id, alvoId });
      return;
    }
    this._callbacks.batalha({ tipo: 'item', itemId: pendente.id, alvoId });
  }

  private _alvoNecessario(alvo: string): boolean {
    return alvo === 'inimigo' || alvo === 'aliado' || alvo === 'aliadoCaido';
  }
}
