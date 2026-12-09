import { obterEncontro } from '../data/encontros.js';
import { obterItem } from '../data/itens.js';
import { TAMANHO_TILE } from './Mapa.js';
/**
 * Base de todas as entidades do mundo.
 * O modelo guarda posição e regra de interação; a View desenha.
 */
export class EntidadeMundo {
    constructor(base) {
        this._animacao = 0;
        this._id = base.id;
        this._mapaId = base.mapa;
        this._x = base.x * TAMANHO_TILE + TAMANHO_TILE / 2;
        this._y = base.y * TAMANHO_TILE + TAMANHO_TILE - 4;
        this._largura = base.largura ?? 24;
        this._altura = base.altura ?? 20;
    }
    get id() {
        return this._id;
    }
    get mapaId() {
        return this._mapaId;
    }
    get x() {
        return this._x;
    }
    set x(valor) {
        this._x = valor;
    }
    get y() {
        return this._y;
    }
    set y(valor) {
        this._y = valor;
    }
    get largura() {
        return this._largura;
    }
    get altura() {
        return this._altura;
    }
    get rotulo() {
        return this._id;
    }
    get solido() {
        return false;
    }
    get visivel() {
        return true;
    }
    get caixa() {
        return {
            x: Math.round(this._x - this._largura / 2),
            y: Math.round(this._y - this._altura),
            largura: this._largura,
            altura: this._altura
        };
    }
    distanciaAte(x, y) {
        const dx = this._x - x;
        const dy = this._y - y;
        return Math.sqrt(dx * dx + dy * dy);
    }
    atualizar(_dt, _contexto) {
        // entidades estáticas não fazem nada
    }
    interagir(_campanha) {
        return null;
    }
    colideComCaixa(caixa) {
        const propria = this.caixa;
        return (propria.x < caixa.x + caixa.largura &&
            propria.x + propria.largura > caixa.x &&
            propria.y < caixa.y + caixa.altura &&
            propria.y + propria.altura > caixa.y);
    }
    sincronizar(_campanha) {
        // usado por chefes e entidades condicionais
    }
}
// ================================= NPC =================================
export class Npc extends EntidadeMundo {
    constructor(spawn) {
        super(spawn);
        this._visivel = true;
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
    get tipo() {
        return 'npc';
    }
    get rotulo() {
        return this._nome;
    }
    get nome() {
        return this._nome;
    }
    get dialogo() {
        return this._dialogo;
    }
    get dialogoRepeticao() {
        return this._dialogoRepeticao;
    }
    get flagRepeticao() {
        return this._flagRepeticao;
    }
    get cor() {
        return this._cor;
    }
    get forma() {
        return this._forma;
    }
    get retrato() {
        return this._retrato;
    }
    get solido() {
        return this._solido;
    }
    get visivel() {
        return this._visivel;
    }
    sincronizar(campanha) {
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
    get lojaId() {
        return this._lojaId;
    }
    interagir(campanha) {
        if (this._flagRepeticao &&
            this._dialogoRepeticao &&
            campanha.temFlag(this._flagRepeticao)) {
            return { tipo: 'dialogo', dialogoId: this._dialogoRepeticao };
        }
        return { tipo: 'dialogo', dialogoId: this._dialogo };
    }
}
// ================================= BAÚ =================================
export class Bau extends EntidadeMundo {
    constructor(spawn) {
        super({ ...spawn, largura: 22, altura: 18 });
        this._itemId = spawn.itemId ?? null;
        this._quantidade = Math.max(1, spawn.quantidade ?? 1);
        this._ouro = Math.max(0, spawn.ouro ?? 0);
        this._descricao = spawn.descricao;
    }
    get tipo() {
        return 'bau';
    }
    get rotulo() {
        return this.aberto ? 'Baú vazio' : 'Baú';
    }
    get descricao() {
        return this._descricao;
    }
    get aberto() {
        return false;
    }
    estaAberto(campanha) {
        return campanha.bauAberto(this.id);
    }
    interagir(campanha) {
        if (campanha.bauAberto(this.id)) {
            return { tipo: 'sistema', mensagem: 'O baú está vazio.' };
        }
        campanha.registrarBauAberto(this.id);
        const partes = [];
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
            mensagem: partes.length > 0
                ? `Você abriu o baú e encontrou ${partes.join(' e ')}.`
                : 'O baú estava vazio.'
        };
    }
}
// =============================== CRISTAL ===============================
export class CristalSalvamento extends EntidadeMundo {
    constructor(spawn) {
        super({ ...spawn, largura: 24, altura: 22 });
        this._nome = spawn.nome;
    }
    get tipo() {
        return 'cristal';
    }
    get rotulo() {
        return this._nome;
    }
    get nome() {
        return this._nome;
    }
    interagir(_campanha) {
        return { tipo: 'cristal' };
    }
}
// =============================== PLACA =================================
export class Placa extends EntidadeMundo {
    constructor(spawn) {
        super({ ...spawn, largura: 20, altura: 16 });
        this._texto = spawn.texto;
    }
    get tipo() {
        return 'placa';
    }
    get rotulo() {
        return 'Placa';
    }
    get texto() {
        return this._texto;
    }
    interagir(_campanha) {
        return { tipo: 'texto', titulo: 'Placa', texto: this._texto };
    }
}
// ============================== BRASEIRO ===============================
export class Braseiro extends EntidadeMundo {
    constructor(spawn) {
        super({ ...spawn, largura: 20, altura: 18 });
        this._dialogoId = spawn.dialogoId;
    }
    get tipo() {
        return 'braseiro';
    }
    get rotulo() {
        return 'Braseiro';
    }
    get dialogoId() {
        return this._dialogoId;
    }
    aceso(campanha) {
        return campanha.braseiroAceso(this.id);
    }
    interagir(campanha) {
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
    constructor(spawn) {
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
    get tipo() {
        return 'portal';
    }
    get rotulo() {
        return this._rotulo;
    }
    get destino() {
        return this._destino;
    }
    get nome() {
        return this._nome;
    }
    get musica() {
        return this._musica;
    }
    interagir(campanha) {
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
    constructor(spawn) {
        super({ ...spawn, largura: 34, altura: 28 });
        this._aberto = false;
        this._nome = spawn.nome;
        this._dialogoBloqueado = spawn.dialogoBloqueado;
        this._dialogoRevelacao = spawn.dialogoRevelacao;
        this._dialogoApos = spawn.dialogoApos;
        this._requisitoFlags = [...spawn.requisitoFlags];
        this._flagRevelacao = spawn.flagRevelacao;
    }
    get tipo() {
        return 'portao';
    }
    get rotulo() {
        return this._nome;
    }
    get solido() {
        return !this._aberto;
    }
    get nome() {
        return this._nome;
    }
    get aberto() {
        return this._aberto;
    }
    sincronizar(campanha) {
        this._aberto = campanha.temFlag(this._flagRevelacao);
    }
    interagir(campanha) {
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
    constructor(spawn) {
        super({ ...spawn, largura: 24, altura: 20 });
        this._cooldown = 0;
        this._derrotado = false;
        this._temporario = true;
        this._respawn = 0;
        this._direcaoX = 0;
        this._direcaoY = 0;
        this._tempoMudanca = 1.5;
        this._encontroId = spawn.encontroId;
        this._raio = spawn.tipo === 'inimigo' ? spawn.raio ?? 190 : 130;
        this._baseX = this.x;
        this._baseY = this.y;
        this._semente = Math.random() * 1000;
    }
    get tipo() {
        return 'inimigo';
    }
    get rotulo() {
        return this.encontro.chefeId ? 'Guardião' : 'Inimigo';
    }
    get encontroId() {
        return this._encontroId;
    }
    get encontro() {
        return obterEncontro(this._encontroId);
    }
    get derrotado() {
        return this._derrotado;
    }
    get visivel() {
        return !this._derrotado;
    }
    get podeIniciarCombate() {
        return !this._derrotado && this._cooldown <= 0;
    }
    armarCooldown(segundos = 2.5) {
        this._cooldown = Math.max(0, segundos);
    }
    marcarDerrotado() {
        this._derrotado = true;
        this._respawn = this._temporario ? 45 : Number.POSITIVE_INFINITY;
    }
    atualizar(dt, contexto) {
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
        }
        else {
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
        const tentar = (x, y) => !contexto.mapa.colidePes(x, y, 18, 12);
        if (tentar(this.x + passoX, this.y)) {
            this.x += passoX;
        }
        if (tentar(this.x, this.y + passoY)) {
            this.y += passoY;
        }
    }
}
export class ChefeMundo extends InimigoMundo {
    constructor(spawn) {
        super(spawn);
        this._entidadeId = spawn.entidadeId;
        this._temporario = false;
    }
    get tipo() {
        return 'chefe';
    }
    get rotulo() {
        return 'Guardião';
    }
    get entidadeId() {
        return this._entidadeId;
    }
    atualizar(dt, _contexto) {
        this._animacao += dt;
    }
    interagir(_campanha) {
        return { tipo: 'chefe', encontroId: this._encontroId, entidadeId: this._entidadeId };
    }
    sincronizar(campanha) {
        const encontro = this.encontro;
        if (encontro.flagVitoria && campanha.temFlag(encontro.flagVitoria)) {
            this._derrotado = true;
        }
    }
}
export function criarEntidade(spawn) {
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
