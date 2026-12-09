import { criarPersonagem } from '../data/classes.js';
import { obterItem } from '../data/itens.js';
import { MAPAS } from '../data/mapa.js';
import { obterMercenario } from '../data/mercenarios.js';
import { DadosInvalidosError, GrupoCheioError, JogadorNaoEncontradoError, SalvamentoInvalidoError } from '../errors/Erros.js';
import { Inventario } from './Inventario.js';
export const LIMITE_GRUPO = 5;
export const VERSAO_SAVE = 3;
export const NOME_JOGO = 'Juramento';
const INVENTARIO_INICIAL = [
    { id: 'erva_curativa', quantidade: 4 },
    { id: 'pao_viagem', quantidade: 2 },
    { id: 'antidoto', quantidade: 1 }
];
/**
 * Estado persistente da campanha: grupo, reserva, inventário, ouro,
 * flags de história, posição no mapa e tempo de jogo.
 *
 * Nenhuma classe aqui conhece DOM ou localStorage; a serialização é
 * feita por métodos puros e o Controller decide quando salvar.
 */
export class Campanha {
    constructor() {
        this._nomeJogo = NOME_JOGO;
        this._versao = VERSAO_SAVE;
        this._criadoEm = Date.now();
        this._salvoEm = 0;
        this._tempoJogo = 0;
        this._ouro = 0;
        this._flags = new Set();
        this._bausAbertos = new Set();
        this._braseiros = new Set();
        this._inventario = new Inventario();
        this._party = [];
        this._reserva = [];
        this._mapaAtual = 'brumafria';
        this._posicaoX = 0;
        this._posicaoY = 0;
        this._direcao = 'cima';
        this._pontoSalvamento = 'Praça de Brumafria';
        this._quantidadeBatalhas = 0;
        this._quantidadeVitorias = 0;
        this._proximoId = 1;
    }
    // ------------------------------ CRIAÇÃO ------------------------------
    static novoJogo(nomeProtagonista = 'Kael') {
        const campanha = new Campanha();
        const nome = nomeProtagonista.trim().length >= 2 ? nomeProtagonista.trim() : 'Kael';
        const kael = criarPersonagem('sem_classe', campanha.proximoId(), nome, 1);
        campanha._party = [kael];
        campanha._inventario = new Inventario(INVENTARIO_INICIAL);
        campanha._ouro = 80;
        const inicio = MAPAS.brumafria?.pontos.inicio ?? { x: 22, y: 20 };
        campanha._mapaAtual = 'brumafria';
        campanha._posicaoX = inicio.x * 32 + 16;
        campanha._posicaoY = inicio.y * 32 + 28;
        campanha._direcao = 'cima';
        return campanha;
    }
    static deDados(dados) {
        if (!dados || dados.versao !== VERSAO_SAVE || !Array.isArray(dados.party)) {
            throw new SalvamentoInvalidoError();
        }
        if (dados.party.length === 0) {
            throw new SalvamentoInvalidoError('O arquivo não contém nenhum integrante no grupo.');
        }
        const campanha = new Campanha();
        campanha._criadoEm = Number.isFinite(dados.criadoEm) ? dados.criadoEm : Date.now();
        campanha._salvoEm = Number.isFinite(dados.salvoEm) ? dados.salvoEm : Date.now();
        campanha._tempoJogo = Math.max(0, dados.tempoJogo);
        campanha._ouro = Math.max(0, Math.floor(dados.ouro));
        campanha._flags = new Set(dados.flags);
        campanha._bausAbertos = new Set(dados.bausAbertos);
        campanha._braseiros = new Set(dados.braseiros);
        campanha._inventario = Inventario.deDados(dados.inventario);
        campanha._mapaAtual = dados.mapa;
        campanha._posicaoX = dados.x;
        campanha._posicaoY = dados.y;
        campanha._direcao = dados.direcao;
        campanha._pontoSalvamento = dados.pontoSalvamento || 'Praça de Brumafria';
        campanha._quantidadeBatalhas = Math.max(0, dados.quantidadeBatalhas);
        campanha._quantidadeVitorias = Math.max(0, dados.quantidadeVitorias);
        let id = 1;
        for (const salvo of dados.party) {
            const personagem = criarPersonagem(salvo.classe, id, salvo.nome, salvo.nivel, salvo.xp);
            personagem.restaurarEstado(salvo);
            campanha._party.push(personagem);
            id += 1;
        }
        for (const salvo of dados.reserva) {
            const personagem = criarPersonagem(salvo.classe, id, salvo.nome, salvo.nivel, salvo.xp);
            personagem.restaurarEstado(salvo);
            campanha._reserva.push(personagem);
            id += 1;
        }
        campanha._proximoId = id;
        return campanha;
    }
    proximoId() {
        const id = this._proximoId;
        this._proximoId += 1;
        return id;
    }
    // ------------------------------ GETTERS ------------------------------
    get nomeJogo() {
        return this._nomeJogo;
    }
    get versao() {
        return this._versao;
    }
    get criadoEm() {
        return this._criadoEm;
    }
    get salvoEm() {
        return this._salvoEm;
    }
    get tempoJogo() {
        return this._tempoJogo;
    }
    get ouro() {
        return this._ouro;
    }
    get inventario() {
        return this._inventario;
    }
    get party() {
        return [...this._party];
    }
    get reserva() {
        return [...this._reserva];
    }
    get todos() {
        return [...this._party, ...this._reserva];
    }
    get mapaAtual() {
        return this._mapaAtual;
    }
    set mapaAtual(id) {
        this._mapaAtual = id;
    }
    get posicaoX() {
        return this._posicaoX;
    }
    set posicaoX(valor) {
        this._posicaoX = valor;
    }
    get posicaoY() {
        return this._posicaoY;
    }
    set posicaoY(valor) {
        this._posicaoY = valor;
    }
    get direcao() {
        return this._direcao;
    }
    set direcao(valor) {
        this._direcao = valor;
    }
    get pontoSalvamento() {
        return this._pontoSalvamento;
    }
    set pontoSalvamento(valor) {
        const limpo = valor.trim();
        if (limpo.length > 0) {
            this._pontoSalvamento = limpo;
        }
    }
    get quantidadeBatalhas() {
        return this._quantidadeBatalhas;
    }
    get quantidadeVitorias() {
        return this._quantidadeVitorias;
    }
    get lider() {
        const lider = this._party[0];
        if (!lider) {
            throw new DadosInvalidosError('A campanha não possui líder.');
        }
        return lider;
    }
    get nivelMedio() {
        const todos = this.todos;
        if (todos.length === 0) {
            return 1;
        }
        const soma = todos.reduce((total, personagem) => total + personagem.nivel, 0);
        return Math.max(1, Math.round(soma / todos.length));
    }
    get flags() {
        return [...this._flags];
    }
    get bausAbertos() {
        return [...this._bausAbertos];
    }
    get braseiros() {
        return [...this._braseiros];
    }
    // ------------------------------ FLAGS ------------------------------
    temFlag(flag) {
        return this._flags.has(flag);
    }
    definirFlag(flag) {
        if (flag.trim().length > 0) {
            this._flags.add(flag.trim());
        }
    }
    removerFlag(flag) {
        this._flags.delete(flag);
    }
    temTodasFlags(flags) {
        return flags.every((flag) => this._flags.has(flag));
    }
    // ------------------------------ GRUPO ------------------------------
    personagem(id) {
        return this.todos.find((personagem) => personagem.id === id) ?? null;
    }
    exigirPersonagem(id) {
        const personagem = this.personagem(id);
        if (!personagem) {
            throw new JogadorNaoEncontradoError(id);
        }
        return personagem;
    }
    adicionarAoGrupo(personagem) {
        if (this._party.some((integrante) => integrante.id === personagem.id)) {
            return;
        }
        if (this._party.length >= LIMITE_GRUPO) {
            throw new GrupoCheioError(LIMITE_GRUPO);
        }
        this._party.push(personagem);
        this._reserva = this._reserva.filter((integrante) => integrante.id !== personagem.id);
    }
    moverParaReserva(id) {
        if (this._party.length <= 1) {
            throw new DadosInvalidosError('O grupo precisa manter pelo menos um integrante ativo.');
        }
        const indice = this._party.findIndex((personagem) => personagem.id === id);
        const personagem = this._party[indice];
        if (indice < 0 || !personagem) {
            throw new JogadorNaoEncontradoError(id);
        }
        this._party.splice(indice, 1);
        this._reserva.push(personagem);
    }
    moverParaGrupo(id) {
        if (this._party.length >= LIMITE_GRUPO) {
            throw new GrupoCheioError(LIMITE_GRUPO);
        }
        const indice = this._reserva.findIndex((personagem) => personagem.id === id);
        const personagem = this._reserva[indice];
        if (indice < 0 || !personagem) {
            throw new JogadorNaoEncontradoError(id);
        }
        this._reserva.splice(indice, 1);
        this._party.push(personagem);
    }
    recrutarCompanheiro(classe, nome, nivel, flag) {
        if (this.todos.some((personagem) => personagem.classeId === classe)) {
            return null;
        }
        const personagem = criarPersonagem(classe, this.proximoId(), nome, Math.max(1, nivel));
        if (this._party.length < LIMITE_GRUPO) {
            this._party.push(personagem);
        }
        else {
            this._reserva.push(personagem);
        }
        this.definirFlag(flag);
        return personagem;
    }
    /**
     * Concede uma classe ao protagonista sem classe, preservando nível, XP,
     * PV/MP e equipamentos. É o juramento feito diante do NPC de classe.
     */
    concederClasse(classe) {
        const lider = this._party[0];
        if (!lider || lider.classeId !== 'sem_classe') {
            return null;
        }
        const dados = lider.paraDados();
        const promovido = criarPersonagem(classe, lider.id, lider.nome, lider.nivel, lider.xp);
        promovido.restaurarEstado({ ...dados, classe });
        this._party[0] = promovido;
        return promovido;
    }
    contratarMercenario(classe) {
        const definicao = obterMercenario(classe);
        if (!definicao) {
            throw new DadosInvalidosError('Mercenário desconhecido.');
        }
        const flag = `mercenario_${classe}`;
        if (this.temFlag(flag)) {
            throw new DadosInvalidosError(`${definicao.nome} já foi contratado.`);
        }
        if (this._ouro < definicao.custo) {
            throw new DadosInvalidosError('Ouro insuficiente para contratar este mercenário.');
        }
        this._ouro -= definicao.custo;
        const personagem = criarPersonagem(classe, this.proximoId(), definicao.nome, this.nivelMedio);
        this._reserva.push(personagem);
        this.definirFlag(flag);
        this.definirFlag('mercenario_contratado');
        return personagem;
    }
    // ------------------------------ ECONOMIA ------------------------------
    adicionarOuro(quantidade) {
        if (Number.isFinite(quantidade) && quantidade > 0) {
            this._ouro = Math.floor(this._ouro + quantidade);
        }
    }
    gastarOuro(quantidade) {
        if (!Number.isFinite(quantidade) || quantidade < 0) {
            throw new DadosInvalidosError('O valor de ouro deve ser não negativo.');
        }
        if (this._ouro < quantidade) {
            throw new DadosInvalidosError('Ouro insuficiente.');
        }
        this._ouro -= Math.floor(quantidade);
    }
    adicionarItem(itemId, quantidade = 1) {
        this._inventario.adicionar(itemId, quantidade);
    }
    removerItem(itemId, quantidade = 1) {
        this._inventario.remover(itemId, quantidade);
    }
    listarInventario() {
        return this._inventario.listar();
    }
    comprar(itemId, quantidade = 1) {
        const item = obterItem(itemId);
        const total = item.preco * Math.max(1, Math.floor(quantidade));
        this.gastarOuro(total);
        this._inventario.adicionar(itemId, quantidade);
    }
    vender(itemId, quantidade = 1) {
        const item = obterItem(itemId);
        if (item.tipo === 'chave') {
            throw new DadosInvalidosError(`${item.nome} é um item-chave e não pode ser vendido.`);
        }
        this._inventario.remover(itemId, quantidade);
        const total = Math.max(1, Math.floor(item.preco * 0.5)) * Math.max(1, Math.floor(quantidade));
        this.adicionarOuro(total);
    }
    usarItemFora(itemId, alvoId) {
        const item = obterItem(itemId);
        const efeito = item.efeito;
        if (!efeito) {
            throw new DadosInvalidosError(`${item.nome} não é um consumível.`);
        }
        if (efeito.dano) {
            throw new DadosInvalidosError(`${item.nome} só pode ser usado em batalha.`);
        }
        const alvo = this.exigirPersonagem(alvoId);
        const partes = [];
        if (efeito.reviver !== undefined) {
            if (alvo.estaVivo()) {
                throw new DadosInvalidosError('O alvo já está vivo.');
            }
            const pv = alvo.reviver(efeito.reviver);
            partes.push(`${alvo.nome} retorna com ${pv} de PV`);
        }
        else {
            if (!alvo.estaVivo()) {
                throw new DadosInvalidosError('Use uma Essência de Alma para reviver um aliado caído.');
            }
            if (efeito.percentualCura !== undefined) {
                const curado = alvo.recuperarVida(alvo.pvMaximo * efeito.percentualCura);
                if (curado > 0) {
                    partes.push(`${alvo.nome} recupera ${curado} de PV`);
                }
            }
            else if (efeito.cura) {
                const curado = alvo.recuperarVida(efeito.cura);
                if (curado > 0) {
                    partes.push(`${alvo.nome} recupera ${curado} de PV`);
                }
            }
            if (efeito.mana) {
                const mana = alvo.recuperarMana(efeito.mana);
                if (mana > 0) {
                    partes.push(`${alvo.nome} recupera ${mana} de mana`);
                }
            }
            if (efeito.limparNegativos) {
                const removidos = alvo.limparEfeitosNegativos();
                if (removidos > 0) {
                    partes.push(`${alvo.nome} foi purificado`);
                }
            }
            if (efeito.aplicar) {
                alvo.aplicarEfeito(efeito.aplicar.id, efeito.aplicar.duracao, efeito.aplicar.potencia ?? 0.3);
                partes.push(`${alvo.nome} recebe ${efeito.aplicar.id.replace(/_/g, ' ')}`);
            }
        }
        if (partes.length === 0) {
            throw new DadosInvalidosError(`${item.nome} não teve efeito.`);
        }
        this._inventario.remover(itemId);
        return {
            mensagem: `Usou ${item.nome}: ${partes.join('; ')}.`,
            alvo: alvo.nome
        };
    }
    equipar(personagemId, itemId) {
        const personagem = this.exigirPersonagem(personagemId);
        const item = obterItem(itemId);
        if (!item.equipamento) {
            throw new DadosInvalidosError(`${item.nome} não é um equipamento.`);
        }
        if (!this._inventario.tem(itemId)) {
            throw new DadosInvalidosError(`O item ${item.nome} não está no inventário.`);
        }
        const anterior = personagem.equipar(itemId);
        this._inventario.remover(itemId);
        if (anterior) {
            this._inventario.adicionar(anterior);
        }
    }
    desequipar(personagemId, slot) {
        const personagem = this.exigirPersonagem(personagemId);
        const anterior = personagem.desequipar(slot);
        if (anterior) {
            this._inventario.adicionar(anterior);
        }
    }
    itensEquipaveis(slot) {
        return this._inventario
            .listar()
            .filter((entrada) => entrada.item.equipamento !== undefined &&
            (slot === undefined || entrada.item.equipamento.slot === slot));
    }
    // --------------------------- PROGRESSÃO/VIDA ---------------------------
    /** Revive automaticamente quem caiu, devolvendo parte dos PV ao fim do combate. */
    reviverAposBatalha() {
        const revividos = [];
        for (const personagem of this.todos) {
            if (!personagem.estaVivo()) {
                personagem.reviver(0.25);
                revividos.push(personagem.nome);
            }
        }
        return revividos;
    }
    limparCondicoes() {
        for (const personagem of this.todos) {
            personagem.limparTodosEfeitos();
        }
    }
    listarChaves() {
        return this._inventario.listar('chave');
    }
    curarGrupo() {
        for (const personagem of this.todos) {
            if (personagem.estaVivo()) {
                personagem.recuperarVida(personagem.pvMaximo);
                personagem.recuperarMana(personagem.manaMaximo);
            }
        }
    }
    adicionarXp(quantidade) {
        const resultados = [];
        for (const personagem of this.todos) {
            const resultado = personagem.adicionarXp(quantidade);
            if (resultado.niveis > 0) {
                resultados.push({
                    personagem: personagem.nome,
                    niveis: resultado.niveis,
                    habilidadesNovas: resultado.habilidadesNovas
                });
            }
        }
        return resultados;
    }
    registrarBatalha(vitoria) {
        this._quantidadeBatalhas += 1;
        if (vitoria) {
            this._quantidadeVitorias += 1;
        }
    }
    avancarTempo(dt) {
        if (Number.isFinite(dt) && dt > 0) {
            this._tempoJogo += dt;
        }
    }
    registrarBauAberto(id) {
        this._bausAbertos.add(id);
    }
    bauAberto(id) {
        return this._bausAbertos.has(id);
    }
    acenderBraseiro(id) {
        this._braseiros.add(id);
    }
    braseiroAceso(id) {
        return this._braseiros.has(id);
    }
    // ------------------------------ SALVAR ------------------------------
    paraDados() {
        return {
            versao: this._versao,
            nomeJogo: this._nomeJogo,
            criadoEm: this._criadoEm,
            salvoEm: Date.now(),
            tempoJogo: Math.floor(this._tempoJogo),
            ouro: Math.floor(this._ouro),
            mapa: this._mapaAtual,
            x: Math.round(this._posicaoX),
            y: Math.round(this._posicaoY),
            direcao: this._direcao,
            party: this._party.map((personagem) => personagem.paraDados()),
            reserva: this._reserva.map((personagem) => personagem.paraDados()),
            inventario: this._inventario.paraDados(),
            flags: this.flags,
            bausAbertos: this.bausAbertos,
            braseiros: this.braseiros,
            pontoSalvamento: this._pontoSalvamento,
            quantidadeBatalhas: this._quantidadeBatalhas,
            quantidadeVitorias: this._quantidadeVitorias
        };
    }
    resumo() {
        return `${this._party.length} herói(s) · ${this._ouro} ouro · ${this._pontoSalvamento}`;
    }
}
