import { obterEncontro } from '../data/encontros.js';
import type {
  SpawnBau,
  SpawnBraseiro,
  SpawnChefe,
  SpawnCristal,
  SpawnEntidade,
  SpawnInimigo,
  SpawnNpc,
  SpawnPlaca,
  SpawnPortal,
  SpawnPortao
} from '../data/mundo.js';
import { obterItem } from '../data/itens.js';
import type { Campanha } from './Campanha.js';
import { TAMANHO_TILE, type Caixa, type Mapa } from './Mapa.js';
import type { EncontroBatalha, ResultadoInteracao, TipoEntidade } from './tipos.js';

export interface ContextoMundo {
  jogadorX: number;
  jogadorY: number;
  mapa: Mapa;
}

interface BaseEntidade {
  id: string;
  mapa: string;
  x: number;
  y: number;
  largura?: number;
  altura?: number;
}

/**
 * Base de todas as entidades do mundo.
 * O modelo guarda posição e regra de interação; a View desenha.
 */
export abstract class EntidadeMundo {
  private _id: string;
  private _mapaId: string;
  private _x: number;
  private _y: number;
  private _largura: number;
  private _altura: number;
  protected _animacao = 0;

  constructor(base: BaseEntidade) {
    this._id = base.id;
    this._mapaId = base.mapa;
    this._x = base.x * TAMANHO_TILE + TAMANHO_TILE / 2;
    this._y = base.y * TAMANHO_TILE + TAMANHO_TILE - 4;
    this._largura = base.largura ?? 24;
    this._altura = base.altura ?? 20;
  }

  abstract get tipo(): TipoEntidade;

  get id(): string {
    return this._id;
  }

  get mapaId(): string {
    return this._mapaId;
  }

  get x(): number {
    return this._x;
  }

  set x(valor: number) {
    this._x = valor;
  }

  get y(): number {
    return this._y;
  }

  set y(valor: number) {
    this._y = valor;
  }

  get largura(): number {
    return this._largura;
  }

  get altura(): number {
    return this._altura;
  }

  get rotulo(): string {
    return this._id;
  }

  get solido(): boolean {
    return false;
  }

  get visivel(): boolean {
    return true;
  }

  get caixa(): Caixa {
    return {
      x: Math.round(this._x - this._largura / 2),
      y: Math.round(this._y - this._altura),
      largura: this._largura,
      altura: this._altura
    };
  }

  distanciaAte(x: number, y: number): number {
    const dx = this._x - x;
    const dy = this._y - y;
    return Math.sqrt(dx * dx + dy * dy);
  }

  atualizar(_dt: number, _contexto: ContextoMundo): void {
    // entidades estáticas não fazem nada
  }

  interagir(_campanha: Campanha): ResultadoInteracao | null {
    return null;
  }

  colideComCaixa(caixa: Caixa): boolean {
    const propria = this.caixa;
    return (
      propria.x < caixa.x + caixa.largura &&
      propria.x + propria.largura > caixa.x &&
      propria.y < caixa.y + caixa.altura &&
      propria.y + propria.altura > caixa.y
    );
  }

  sincronizar(_campanha: Campanha): void {
    // usado por chefes e entidades condicionais
  }
}

// ================================= NPC =================================

export class Npc extends EntidadeMundo {
  private _nome: string;
  private _dialogo: string;
  private _dialogoRepeticao: string | null;
  private _flagRepeticao: string | null;
  private _desapareceFlag: string | null;
  private _apareceFlag: string | null;
  private _cor: string;
  private _forma: string;
  private _retrato: string | null;
  private _solido: boolean;
  private _lojaId: string | null;
  private _visivel = true;

  constructor(spawn: SpawnNpc) {
    super(spawn);
    this._nome = spawn.nome;
    this._dialogo = spawn.dialogo;
    this._dialogoRepeticao = spawn.dialogoRepeticao ?? null;
    this._flagRepeticao = spawn.flagRepeticao ?? null;
    this._desapareceFlag = spawn.desapareceFlag ?? null;
    this._apareceFlag = spawn.apareceFlag ?? null;
    this._cor = spawn.cor;
    this._forma = spawn.forma;
    this._retrato = spawn.retrato ?? null;
    this._solido = spawn.solido ?? false;
    this._lojaId = spawn.lojaId ?? null;
  }

  override get tipo(): TipoEntidade {
    return 'npc';
  }

  override get rotulo(): string {
    return this._nome;
  }

  get nome(): string {
    return this._nome;
  }

  get dialogo(): string {
    return this._dialogo;
  }

  get dialogoRepeticao(): string | null {
    return this._dialogoRepeticao;
  }

  get flagRepeticao(): string | null {
    return this._flagRepeticao;
  }

  get cor(): string {
    return this._cor;
  }

  get forma(): string {
    return this._forma;
  }

  get retrato(): string | null {
    return this._retrato;
  }

  override get solido(): boolean {
    return this._solido;
  }

  override get visivel(): boolean {
    return this._visivel;
  }

  override sincronizar(campanha: Campanha): void {
    if (this._desapareceFlag && campanha.temFlag(this._desapareceFlag)) {
      this._visivel = false;
      return;
    }
    if (this._apareceFlag) {
      this._visivel = campanha.temFlag(this._apareceFlag);
      return;
    }
    this._visivel = true;
  }

  get lojaId(): string | null {
    return this._lojaId;
  }

  override interagir(campanha: Campanha): ResultadoInteracao {
    if (
      this._flagRepeticao &&
      this._dialogoRepeticao &&
      campanha.temFlag(this._flagRepeticao)
    ) {
      return { tipo: 'dialogo', dialogoId: this._dialogoRepeticao };
    }
    return { tipo: 'dialogo', dialogoId: this._dialogo };
  }
}

// ================================= BAÚ =================================

export class Bau extends EntidadeMundo {
  private _itemId: string | null;
  private _quantidade: number;
  private _ouro: number;
  private _descricao: string;

  constructor(spawn: SpawnBau) {
    super({ ...spawn, largura: 22, altura: 18 });
    this._itemId = spawn.itemId ?? null;
    this._quantidade = Math.max(1, spawn.quantidade ?? 1);
    this._ouro = Math.max(0, spawn.ouro ?? 0);
    this._descricao = spawn.descricao;
  }

  override get tipo(): TipoEntidade {
    return 'bau';
  }

  override get rotulo(): string {
    return this.aberto ? 'Baú vazio' : 'Baú';
  }

  get descricao(): string {
    return this._descricao;
  }

  get aberto(): boolean {
    return false;
  }

  estaAberto(campanha: Campanha): boolean {
    return campanha.bauAberto(this.id);
  }

  override interagir(campanha: Campanha): ResultadoInteracao {
    if (campanha.bauAberto(this.id)) {
      return { tipo: 'sistema', mensagem: 'O baú está vazio.' };
    }

    campanha.registrarBauAberto(this.id);
    const partes: string[] = [];
    if (this._itemId) {
      campanha.adicionarItem(this._itemId, this._quantidade);
      partes.push(`${this._quantidade}× ${obterItem(this._itemId).nome}`);
    }
    if (this._ouro > 0) {
      campanha.adicionarOuro(this._ouro);
      partes.push(`${this._ouro} de ouro`);
    }

    return {
      tipo: 'bau',
      mensagem:
        partes.length > 0
          ? `Você abriu o baú e encontrou ${partes.join(' e ')}.`
          : 'O baú estava vazio.'
    };
  }
}

// =============================== CRISTAL ===============================

export class CristalSalvamento extends EntidadeMundo {
  private _nome: string;

  constructor(spawn: SpawnCristal) {
    super({ ...spawn, largura: 24, altura: 22 });
    this._nome = spawn.nome;
  }

  override get tipo(): TipoEntidade {
    return 'cristal';
  }

  override get rotulo(): string {
    return this._nome;
  }

  get nome(): string {
    return this._nome;
  }

  override interagir(_campanha: Campanha): ResultadoInteracao {
    return { tipo: 'cristal' };
  }
}

// =============================== PLACA =================================

export class Placa extends EntidadeMundo {
  private _texto: string;

  constructor(spawn: SpawnPlaca) {
    super({ ...spawn, largura: 20, altura: 16 });
    this._texto = spawn.texto;
  }

  override get tipo(): TipoEntidade {
    return 'placa';
  }

  override get rotulo(): string {
    return 'Placa';
  }

  get texto(): string {
    return this._texto;
  }

  override interagir(_campanha: Campanha): ResultadoInteracao {
    return { tipo: 'texto', titulo: 'Placa', texto: this._texto };
  }
}

// ============================== BRASEIRO ===============================

export class Braseiro extends EntidadeMundo {
  private _dialogoId: string;

  constructor(spawn: SpawnBraseiro) {
    super({ ...spawn, largura: 20, altura: 18 });
    this._dialogoId = spawn.dialogoId;
  }

  override get tipo(): TipoEntidade {
    return 'braseiro';
  }

  override get rotulo(): string {
    return 'Braseiro';
  }

  get dialogoId(): string {
    return this._dialogoId;
  }

  aceso(campanha: Campanha): boolean {
    return campanha.braseiroAceso(this.id);
  }

  override interagir(campanha: Campanha): ResultadoInteracao {
    const novo = !campanha.braseiroAceso(this.id);
    if (novo) {
      campanha.acenderBraseiro(this.id);
    }
    return {
      tipo: 'braseiro',
      mensagem: novo
        ? 'A brasa antiga se acende. Uma memória atravessa o tempo.'
        : 'A brasa ainda queima, silenciosa.',
      dialogoId: this._dialogoId
    };
  }
}

// ================================ PORTAL ================================

export class Portal extends EntidadeMundo {
  private _destino: string;
  private _destinoX: number;
  private _destinoY: number;
  private _nome: string;
  private _musica: string;
  private _rotulo: string;
  private _condicaoFlag: string | null;
  private _dialogoBloqueado: string | null;

  constructor(spawn: SpawnPortal) {
    super({ ...spawn, largura: 26, altura: 20 });
    this._destino = spawn.destino;
    this._destinoX = spawn.destinoX;
    this._destinoY = spawn.destinoY;
    this._nome = spawn.nome;
    this._musica = spawn.musica;
    this._rotulo = spawn.rotulo;
    this._condicaoFlag = spawn.condicaoFlag ?? null;
    this._dialogoBloqueado = spawn.dialogoBloqueado ?? null;
  }

  override get tipo(): TipoEntidade {
    return 'portal';
  }

  override get rotulo(): string {
    return this._rotulo;
  }

  get destino(): string {
    return this._destino;
  }

  get nome(): string {
    return this._nome;
  }

  get musica(): string {
    return this._musica;
  }

  override interagir(campanha: Campanha): ResultadoInteracao {
    if (this._condicaoFlag && !campanha.temFlag(this._condicaoFlag)) {
      if (this._dialogoBloqueado) {
        return { tipo: 'dialogo', dialogoId: this._dialogoBloqueado };
      }
      return { tipo: 'sistema', mensagem: 'O caminho está selado.' };
    }
    return {
      tipo: 'portal',
      mapaId: this._destino,
      x: this._destinoX,
      y: this._destinoY,
      nome: this._nome,
      musica: this._musica
    };
  }
}

// ================================ PORTÃO ================================

export class Portao extends EntidadeMundo {
  private _nome: string;
  private _dialogoBloqueado: string;
  private _dialogoRevelacao: string;
  private _dialogoApos: string;
  private _requisitoFlags: string[];
  private _flagRevelacao: string;
  private _aberto = false;

  constructor(spawn: SpawnPortao) {
    super({ ...spawn, largura: 34, altura: 28 });
    this._nome = spawn.nome;
    this._dialogoBloqueado = spawn.dialogoBloqueado;
    this._dialogoRevelacao = spawn.dialogoRevelacao;
    this._dialogoApos = spawn.dialogoApos;
    this._requisitoFlags = [...spawn.requisitoFlags];
    this._flagRevelacao = spawn.flagRevelacao;
  }

  override get tipo(): TipoEntidade {
    return 'portao';
  }

  override get rotulo(): string {
    return this._nome;
  }

  override get solido(): boolean {
    return !this._aberto;
  }

  get nome(): string {
    return this._nome;
  }

  get aberto(): boolean {
    return this._aberto;
  }

  override sincronizar(campanha: Campanha): void {
    this._aberto = campanha.temFlag(this._flagRevelacao);
  }

  override interagir(campanha: Campanha): ResultadoInteracao {
    if (campanha.temFlag(this._flagRevelacao)) {
      return { tipo: 'dialogo', dialogoId: this._dialogoApos };
    }
    if (campanha.temTodasFlags(this._requisitoFlags)) {
      return { tipo: 'dialogo', dialogoId: this._dialogoRevelacao };
    }
    return { tipo: 'dialogo', dialogoId: this._dialogoBloqueado };
  }
}

// =============================== INIMIGO ================================

const VELOCIDADE_PERSEGUICAO = 62;
const VELOCIDADE_VAGAR = 30;

export class InimigoMundo extends EntidadeMundo {
  protected _encontroId: string;
  protected _raio: number;
  protected _cooldown = 0;
  protected _derrotado = false;
  protected _temporario = true;
  protected _respawn = 0;
  protected _baseX: number;
  protected _baseY: number;
  protected _direcaoX = 0;
  protected _direcaoY = 0;
  protected _tempoMudanca = 1.5;
  protected _semente: number;

  constructor(spawn: SpawnInimigo | SpawnChefe) {
    super({ ...spawn, largura: 24, altura: 20 });
    this._encontroId = spawn.encontroId;
    this._raio = spawn.tipo === 'inimigo' ? spawn.raio ?? 190 : 130;
    this._baseX = this.x;
    this._baseY = this.y;
    this._semente = Math.random() * 1000;
  }

  override get tipo(): TipoEntidade {
    return 'inimigo';
  }

  override get rotulo(): string {
    return this.encontro.chefeId ? 'Guardião' : 'Inimigo';
  }

  get encontroId(): string {
    return this._encontroId;
  }

  get encontro(): EncontroBatalha {
    return obterEncontro(this._encontroId);
  }

  get derrotado(): boolean {
    return this._derrotado;
  }

  override get visivel(): boolean {
    return !this._derrotado;
  }

  get podeIniciarCombate(): boolean {
    return !this._derrotado && this._cooldown <= 0;
  }

  armarCooldown(segundos = 2.5): void {
    this._cooldown = Math.max(0, segundos);
  }

  marcarDerrotado(): void {
    this._derrotado = true;
    this._respawn = this._temporario ? 45 : Number.POSITIVE_INFINITY;
  }

  override atualizar(dt: number, contexto: ContextoMundo): void {
    this._animacao += dt;

    if (this._derrotado) {
      if (this._temporario) {
        this._respawn -= dt;
        if (this._respawn <= 0) {
          this._derrotado = false;
          this.x = this._baseX;
          this.y = this._baseY;
          this._cooldown = 2;
        }
      }
      return;
    }

    if (this._cooldown > 0) {
      this._cooldown = Math.max(0, this._cooldown - dt);
    }

    const distancia = this.distanciaAte(contexto.jogadorX, contexto.jogadorY);
    let alvoX = this._baseX;
    let alvoY = this._baseY;
    let velocidade = VELOCIDADE_VAGAR;

    if (distancia < this._raio && distancia > 34) {
      alvoX = contexto.jogadorX;
      alvoY = contexto.jogadorY;
      velocidade = VELOCIDADE_PERSEGUICAO;
    } else {
      this._tempoMudanca -= dt;
      if (this._tempoMudanca <= 0) {
        this._tempoMudanca = 1.5 + Math.random() * 2.5;
        const angulo = this._semente + Math.random() * Math.PI * 2;
        this._direcaoX = Math.cos(angulo);
        this._direcaoY = Math.sin(angulo) * 0.6;
      }
      alvoX = this._baseX + this._direcaoX * 52;
      alvoY = this._baseY + this._direcaoY * 40;
    }

    const dx = alvoX - this.x;
    const dy = alvoY - this.y;
    const comprimento = Math.hypot(dx, dy) || 1;
    const passoX = (dx / comprimento) * velocidade * dt;
    const passoY = (dy / comprimento) * velocidade * dt;

    const tentar = (x: number, y: number): boolean =>
      !contexto.mapa.colidePes(x, y, 18, 12);

    if (tentar(this.x + passoX, this.y)) {
      this.x += passoX;
    }
    if (tentar(this.x, this.y + passoY)) {
      this.y += passoY;
    }
  }
}

export class ChefeMundo extends InimigoMundo {
  private _entidadeId: string;

  constructor(spawn: SpawnChefe) {
    super(spawn);
    this._entidadeId = spawn.entidadeId;
    this._temporario = false;
  }

  override get tipo(): TipoEntidade {
    return 'chefe';
  }

  override get rotulo(): string {
    return 'Guardião';
  }

  get entidadeId(): string {
    return this._entidadeId;
  }

  override atualizar(dt: number, _contexto: ContextoMundo): void {
    this._animacao += dt;
  }

  override interagir(_campanha: Campanha): ResultadoInteracao {
    return { tipo: 'chefe', encontroId: this._encontroId, entidadeId: this._entidadeId };
  }

  override sincronizar(campanha: Campanha): void {
    const encontro = this.encontro;
    if (encontro.flagVitoria && campanha.temFlag(encontro.flagVitoria)) {
      this._derrotado = true;
    }
  }
}

export function criarEntidade(spawn: SpawnEntidade): EntidadeMundo {
  switch (spawn.tipo) {
    case 'npc':
      return new Npc(spawn);
    case 'bau':
      return new Bau(spawn);
    case 'cristal':
      return new CristalSalvamento(spawn);
    case 'inimigo':
      return new InimigoMundo(spawn);
    case 'chefe':
      return new ChefeMundo(spawn);
    case 'portal':
      return new Portal(spawn);
    case 'placa':
      return new Placa(spawn);
    case 'braseiro':
      return new Braseiro(spawn);
    case 'portao':
      return new Portao(spawn);
  }
}
