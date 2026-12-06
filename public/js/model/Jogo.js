import { BatalhaInvalidaError, DadosInvalidosError, EquipeNaoEncontradaError, JogadorDerrotadoError, JogadorDuplicadoError, JogadorNaoEncontradoError } from '../errors/Erros.js';
import { Arqueiro } from './Arqueiro.js';
import { Batalha } from './Batalha.js';
import { Boss } from './Boss.js';
import { Curandeiro } from './Curandeiro.js';
import { Equipe } from './Equipe.js';
import { Guerreiro } from './Guerreiro.js';
import { Mago } from './Mago.js';
import { Tanque } from './Tanque.js';
const LIMITE_INTEGRANTES_EQUIPE = 4;
/**
 * Fachada de domínio da aplicação.
 * Gerencia o cadastro de personagens, as equipes e a criação das batalhas.
 */
export class Jogo {
    constructor() {
        this._jogadores = [];
        this._equipes = [];
        this._proximoId = 1;
        this._proximaEquipeId = 1;
    }
    get personagens() {
        return [...this._jogadores];
    }
    get equipes() {
        return [...this._equipes];
    }
    /** Cadastra um personagem já construído, validando o ID duplicado. */
    adicionarJogador(jogador) {
        if (this._jogadores.some((existente) => existente.id === jogador.id)) {
            throw new JogadorDuplicadoError(jogador.id);
        }
        this._jogadores.push(jogador);
        this._proximoId = Math.max(this._proximoId, jogador.id + 1);
        return jogador;
    }
    /** Cria e cadastra um personagem a partir dos dados informados pela interface. */
    cadastrarPersonagem(dados) {
        const id = dados.id ?? this._proximoId;
        if (this._jogadores.some((jogador) => jogador.id === id)) {
            throw new JogadorDuplicadoError(id);
        }
        const jogador = this.fabricarPersonagem(id, dados);
        return this.adicionarJogador(jogador);
    }
    consultarPersonagem(id) {
        const jogador = this._jogadores.find((candidato) => candidato.id === id);
        if (!jogador) {
            throw new JogadorNaoEncontradoError(id);
        }
        return jogador;
    }
    listarPersonagens() {
        return [...this._jogadores];
    }
    excluirPersonagem(id) {
        const jogador = this.consultarPersonagem(id);
        const indice = this._jogadores.indexOf(jogador);
        if (indice < 0) {
            throw new JogadorNaoEncontradoError(id);
        }
        this._jogadores.splice(indice, 1);
        // Remove o personagem das equipes e descarta equipes que ficaram vazias.
        for (const equipe of [...this._equipes]) {
            if (equipe.contem(id)) {
                equipe.remover(id);
            }
        }
        this._equipes = this._equipes.filter((equipe) => !equipe.estaVazia());
    }
    criarEquipe(nome, idsIntegrantes) {
        const nomeNormalizado = nome.trim();
        if (nomeNormalizado.length < 2) {
            throw new DadosInvalidosError('O nome da equipe deve ter pelo menos 2 caracteres.');
        }
        if (idsIntegrantes.length === 0) {
            throw new DadosInvalidosError('Selecione pelo menos um integrante para a equipe.');
        }
        if (idsIntegrantes.length > LIMITE_INTEGRANTES_EQUIPE) {
            throw new DadosInvalidosError(`Uma equipe pode ter no máximo ${LIMITE_INTEGRANTES_EQUIPE} integrantes.`);
        }
        if (new Set(idsIntegrantes).size !== idsIntegrantes.length) {
            throw new JogadorDuplicadoError(idsIntegrantes.find((id, indice) => idsIntegrantes.indexOf(id) !== indice) ?? 'integrante repetido');
        }
        if (this._equipes.some((equipe) => equipe.nome.toLowerCase() === nomeNormalizado.toLowerCase())) {
            throw new DadosInvalidosError('Já existe uma equipe com esse nome.');
        }
        const integrantes = idsIntegrantes.map((id) => this.consultarPersonagem(id));
        const equipe = new Equipe(this._proximaEquipeId, nomeNormalizado, integrantes);
        this._proximaEquipeId += 1;
        this._equipes.push(equipe);
        return equipe;
    }
    consultarEquipe(id) {
        const equipe = this._equipes.find((candidata) => candidata.id === id);
        if (!equipe) {
            throw new EquipeNaoEncontradaError(id);
        }
        return equipe;
    }
    listarEquipes() {
        return [...this._equipes];
    }
    excluirEquipe(id) {
        const equipe = this.consultarEquipe(id);
        const indice = this._equipes.indexOf(equipe);
        if (indice < 0) {
            throw new EquipeNaoEncontradaError(id);
        }
        this._equipes.splice(indice, 1);
    }
    iniciarDuelo(idJogadorA, idJogadorB) {
        if (idJogadorA === idJogadorB) {
            throw new BatalhaInvalidaError('Selecione dois personagens diferentes para o duelo.');
        }
        const jogadorA = this.consultarPersonagem(idJogadorA);
        const jogadorB = this.consultarPersonagem(idJogadorB);
        this.garantirPersonagemVivo(jogadorA);
        this.garantirPersonagemVivo(jogadorB);
        const equipeA = new Equipe(0, jogadorA.nome, [jogadorA.clonar()]);
        const equipeB = new Equipe(1, jogadorB.nome, [jogadorB.clonar()]);
        return new Batalha('duelo', equipeA, equipeB);
    }
    iniciarBatalhaContraBoss(idEquipe) {
        const equipe = this.consultarEquipe(idEquipe);
        if (equipe.estaVazia()) {
            throw new BatalhaInvalidaError('A equipe selecionada não possui integrantes.');
        }
        const equipeClonada = equipe.clonar();
        const equipeDoBoss = new Equipe(0, 'Domínio do Dragão', [Boss.criarParaBatalha()]);
        return new Batalha('contraBoss', equipeClonada, equipeDoBoss);
    }
    iniciarBatalhaEntreEquipes(idEquipeA, idEquipeB) {
        if (idEquipeA === idEquipeB) {
            throw new BatalhaInvalidaError('Selecione duas equipes diferentes para a batalha.');
        }
        const equipeA = this.consultarEquipe(idEquipeA);
        const equipeB = this.consultarEquipe(idEquipeB);
        if (equipeA.estaVazia() || equipeB.estaVazia()) {
            throw new BatalhaInvalidaError('As duas equipes precisam possuir integrantes.');
        }
        return new Batalha('equipes', equipeA.clonar(), equipeB.clonar());
    }
    fabricarPersonagem(id, dados) {
        const vida = dados.vida ?? 100;
        const forca = dados.forcaAtaque ?? this.forcaPadrao(dados.tipo);
        switch (dados.tipo) {
            case 'Guerreiro':
                return new Guerreiro(id, dados.nome, vida, forca, dados.ataqueBonus ?? 5);
            case 'Mago': {
                const mana = dados.mana ?? 100;
                return new Mago(id, dados.nome, vida, forca, mana, mana);
            }
            case 'Arqueiro':
                return new Arqueiro(id, dados.nome, vida, forca, dados.chanceCritico ?? 0.25);
            case 'Curandeiro':
                return new Curandeiro(id, dados.nome, vida, forca, dados.poderCura ?? 35);
            case 'Tanque':
                return new Tanque(id, dados.nome, vida, forca, dados.resistencia ?? 0.35);
            default:
                throw new DadosInvalidosError('Tipo de personagem inválido.');
        }
    }
    forcaPadrao(tipo) {
        const valores = {
            Guerreiro: 18,
            Mago: 16,
            Arqueiro: 17,
            Curandeiro: 12,
            Tanque: 14
        };
        return valores[tipo];
    }
    garantirPersonagemVivo(jogador) {
        if (!jogador.estaVivo()) {
            throw new JogadorDerrotadoError(jogador.nome);
        }
    }
}
