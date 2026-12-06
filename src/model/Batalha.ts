import {
  AlvoInvalidoError,
  BatalhaInvalidaError,
  HabilidadeInvalidaError,
  JogadorDerrotadoError,
  JogadorNaoEncontradoError
} from '../errors/Erros.js';
import type { Equipe } from './Equipe.js';
import type { Jogador } from './Jogador.js';
import type {
  AcaoDisponivel,
  ContextoHabilidade,
  ModoBatalha,
  RegistroBatalha,
  ResultadoAcao,
  ResultadoBatalha
} from './tipos.js';

type IndiceEquipe = 0 | 1;

interface DecisaoIA {
  acaoId: string;
  alvoId?: number;
}

/**
 * Centraliza as regras comuns aos três modos de combate.
 *
 * A batalha é orientada a eventos: cada chamada a executarAcao() ou
 * executarAcaoIA() resolve exatamente uma ação. Não existe loop que
 * executa a batalha inteira de uma vez.
 */
export class Batalha {
  static readonly PONTOS_ACAO_POR_TURNO = 3;

  private _modo: ModoBatalha;
  private _equipes: [Equipe, Equipe];
  private _rodada = 1;
  private _equipeAtual: IndiceEquipe = 0;
  private _pontosAcaoRestantes = Batalha.PONTOS_ACAO_POR_TURNO;
  private _ativa = true;
  private _vencedor: Equipe | null = null;
  private _historico: RegistroBatalha[] = [];
  private _indiceAtorIA = 0;

  constructor(modo: ModoBatalha, equipeJogador: Equipe, equipeAdversaria: Equipe) {
    this.validarEquipes(modo, equipeJogador, equipeAdversaria);
    this._modo = modo;
    this._equipes = [equipeJogador, equipeAdversaria];
  }

  get modo(): ModoBatalha {
    return this._modo;
  }

  get rodada(): number {
    return this._rodada;
  }

  get pontosAcaoRestantes(): number {
    return this._pontosAcaoRestantes;
  }

  get pontosAcaoMaximos(): number {
    return Batalha.PONTOS_ACAO_POR_TURNO;
  }

  get ativa(): boolean {
    return this._ativa;
  }

  get equipeJogador(): Equipe {
    return this._equipes[0];
  }

  get equipeAdversaria(): Equipe {
    return this._equipes[1];
  }

  get equipeAtual(): Equipe {
    return this._equipes[this._equipeAtual];
  }

  get vencedor(): Equipe | null {
    return this._vencedor;
  }

  get turnoDoJogador(): boolean {
    return this._ativa && this._equipeAtual === 0;
  }

  get turnoDaIA(): boolean {
    return this._ativa && this._equipeAtual === 1;
  }

  get historico(): RegistroBatalha[] {
    return [...this._historico];
  }

  get personagemAtivo(): Jogador | null {
    return this.equipeAtual.integrantesVivos()[0] ?? null;
  }

  get resultado(): ResultadoBatalha | null {
    if (this._ativa || !this._vencedor) {
      return null;
    }

    const derrotado = this._equipes[0] === this._vencedor ? this._equipes[1] : this._equipes[0];

    return {
      vencedor: this._vencedor.nome,
      derrotado: derrotado.nome,
      rodadas: this._rodada,
      historico: this.historico
    };
  }

  /** Lista as ações do atacante selecionado, incluindo disponibilidade de recurso. */
  acoesDisponiveis(atorId: number): AcaoDisponivel[] {
    if (!this._ativa) {
      return [];
    }

    const ator = this.localizarJogador(this._equipes[0], atorId, true);

    return [
      {
        id: 'ataque',
        nome: 'Ataque',
        descricao: `Causa ${ator.forcaAtaque} de dano ao alvo.`,
        custo: 0,
        tipo: 'ataque',
        alvo: 'inimigo',
        disponivel: true
      },
      ...ator.habilidades.map<AcaoDisponivel>((habilidade) => ({
        id: habilidade.id,
        nome: habilidade.nome,
        descricao: habilidade.descricao,
        custo: habilidade.custo,
        tipo: 'habilidade',
        alvo: habilidade.alvo,
        disponivel: ator.recursoAtual >= habilidade.custo
      }))
    ];
  }

  /** Retorna os alvos válidos para a ação escolhida, conforme a regra da habilidade. */
  obterAlvosDisponiveis(atorId: number, acaoId: string): Jogador[] {
    const ator = this.localizarJogador(this._equipes[0], atorId, true);

    if (acaoId === 'ataque') {
      return this._equipes[1].integrantesVivos();
    }

    const habilidade = ator.habilidades.find((candidata) => candidata.id === acaoId);

    if (!habilidade) {
      throw new HabilidadeInvalidaError(acaoId);
    }

    switch (habilidade.alvo) {
      case 'proprio':
        return [ator];
      case 'aliado':
        return this._equipes[0].integrantesVivos();
      case 'inimigo':
      case 'todosInimigos':
        return this._equipes[1].integrantesVivos();
    }
  }

  /** Executa uma ação do jogador. Cada chamada consome no máximo um ponto de ação. */
  executarAcao(atorId: number, acaoId: string, alvoId?: number): ResultadoAcao[] {
    this.garantirTurnoDoJogador();
    const ator = this.localizarJogador(this._equipes[0], atorId, true);

    return this.executarAcaoInterna(0, ator, acaoId, alvoId);
  }

  /** Encerra antecipadamente o turno do jogador. */
  passarVez(): void {
    if (!this._ativa) {
      throw new BatalhaInvalidaError('A batalha já foi encerrada.');
    }

    if (this._equipeAtual !== 0) {
      throw new BatalhaInvalidaError('Não é possível encerrar o turno do adversário.');
    }

    this.trocarTurno();
  }

  /**
   * Executa exatamente uma ação da IA. Retorna null quando não há ação
   * possível ou quando o turno já não pertence à IA.
   */
  executarAcaoIA(): ResultadoAcao[] | null {
    if (!this._ativa || this._equipeAtual !== 1) {
      return null;
    }

    const equipeIA = this._equipes[1];
    const vivos = equipeIA.integrantesVivos();

    if (vivos.length === 0) {
      this.verificarFim();
      return null;
    }

    if (this._pontosAcaoRestantes <= 0) {
      this.trocarTurno();
      return null;
    }

    const ator = vivos[this._indiceAtorIA % vivos.length];

    if (!ator) {
      this.verificarFim();
      return null;
    }

    this._indiceAtorIA += 1;
    const decisao = this.decidirAcaoIA(ator);

    return this.executarAcaoInterna(1, ator, decisao.acaoId, decisao.alvoId);
  }

  /**
   * Atalho para testes: resolve o turno inteiro da IA (até 3 ações).
   * A interface não usa este método, pois prefere uma ação por vez.
   */
  executarTurnoInimigoCompleto(): ResultadoAcao[] {
    const resultados: ResultadoAcao[] = [];

    for (
      let acao = 0;
      acao < Batalha.PONTOS_ACAO_POR_TURNO && this._ativa && this._equipeAtual === 1;
      acao += 1
    ) {
      const resultado = this.executarAcaoIA();

      if (!resultado) {
        break;
      }

      resultados.push(...resultado);
    }

    return resultados;
  }

  private executarAcaoInterna(
    indiceEquipe: IndiceEquipe,
    ator: Jogador,
    acaoId: string,
    alvoId?: number
  ): ResultadoAcao[] {
    if (!this._ativa) {
      throw new BatalhaInvalidaError('A batalha já foi encerrada.');
    }

    if (this._pontosAcaoRestantes <= 0) {
      throw new BatalhaInvalidaError('Não há pontos de ação disponíveis neste turno.');
    }

    if (!ator.estaVivo()) {
      throw new JogadorDerrotadoError(ator.nome);
    }

    const resultados = this.resolverResultados(indiceEquipe, ator, acaoId, alvoId);

    if (resultados.length === 0) {
      throw new BatalhaInvalidaError('A ação não atingiu nenhum alvo válido.');
    }

    this.registrarResultados(resultados);
    this._pontosAcaoRestantes -= 1;
    this.verificarFim();

    if (this._ativa && this._pontosAcaoRestantes === 0) {
      this.trocarTurno();
    }

    return resultados;
  }

  private resolverResultados(
    indiceEquipe: IndiceEquipe,
    ator: Jogador,
    acaoId: string,
    alvoId?: number
  ): ResultadoAcao[] {
    const indiceAdversario: IndiceEquipe = indiceEquipe === 0 ? 1 : 0;
    const equipeDoAtor = this._equipes[indiceEquipe];
    const equipeAdversaria = this._equipes[indiceAdversario];
    const aliados = equipeDoAtor.integrantesVivos();
    const inimigos = equipeAdversaria.integrantesVivos();

    if (acaoId === 'ataque') {
      if (alvoId === undefined) {
        throw new AlvoInvalidoError('Selecione o adversário que será atacado.');
      }

      const alvo = this.localizarJogador(equipeAdversaria, alvoId, true);
      return [ator.atacar(alvo)];
    }

    const habilidade = ator.habilidades.find((candidata) => candidata.id === acaoId);

    if (!habilidade) {
      throw new HabilidadeInvalidaError(acaoId);
    }

    const contexto: ContextoHabilidade = { aliados, inimigos };

    switch (habilidade.alvo) {
      case 'proprio':
        contexto.alvo = ator;
        break;
      case 'aliado': {
        if (alvoId === undefined) {
          throw new AlvoInvalidoError('Selecione o aliado que receberá a habilidade.');
        }
        contexto.alvo = this.localizarJogador(equipeDoAtor, alvoId, true);
        break;
      }
      case 'inimigo': {
        if (alvoId === undefined) {
          throw new AlvoInvalidoError('Selecione o adversário que receberá a habilidade.');
        }
        contexto.alvo = this.localizarJogador(equipeAdversaria, alvoId, true);
        break;
      }
      case 'todosInimigos':
        break;
    }

    return ator.usarHabilidade(acaoId, contexto);
  }

  private decidirAcaoIA(ator: Jogador): DecisaoIA {
    const aliados = this._equipes[1].integrantesVivos();
    const inimigos = this._equipes[0].integrantesVivos();

    if (inimigos.length === 0) {
      this.verificarFim();
      return { acaoId: 'ataque' };
    }

    const habilidadeCura = ator.habilidades.find(
      (habilidade) =>
        habilidade.alvo === 'aliado' && ator.recursoAtual >= habilidade.custo
    );

    if (habilidadeCura) {
      const aliadoFerido = [...aliados]
        .filter((aliado) => aliado.vida < aliado.vidaMaxima)
        .sort(
          (a, b) =>
            a.vida / a.vidaMaxima - b.vida / b.vidaMaxima
        )[0];

      if (aliadoFerido) {
        return { acaoId: habilidadeCura.id, alvoId: aliadoFerido.id };
      }
    }

    const habilidadesOfensivas = ator.habilidades.filter(
      (habilidade) =>
        (habilidade.alvo === 'inimigo' || habilidade.alvo === 'todosInimigos') &&
        ator.recursoAtual >= habilidade.custo
    );

    const alvoMaisFraco = [...inimigos].sort((a, b) => a.vida - b.vida)[0];

    const habilidadeOfensiva = habilidadesOfensivas[0];

    if (habilidadeOfensiva && alvoMaisFraco) {
      return {
        acaoId: habilidadeOfensiva.id,
        ...(habilidadeOfensiva.alvo === 'inimigo'
          ? { alvoId: alvoMaisFraco.id }
          : {})
      };
    }

    const habilidadePropria = ator.habilidades.find(
      (habilidade) =>
        habilidade.alvo === 'proprio' && ator.recursoAtual < ator.recursoMaximo * 0.5
    );

    if (habilidadePropria) {
      return { acaoId: habilidadePropria.id };
    }

    if (!alvoMaisFraco) {
      this.verificarFim();
      return { acaoId: 'ataque' };
    }

    return { acaoId: 'ataque', alvoId: alvoMaisFraco.id };
  }

  private garantirTurnoDoJogador(): void {
    if (!this._ativa) {
      throw new BatalhaInvalidaError('A batalha já foi encerrada.');
    }

    if (this._equipeAtual !== 0) {
      throw new BatalhaInvalidaError('Aguarde o turno do adversário terminar.');
    }

    if (this._pontosAcaoRestantes <= 0) {
      throw new BatalhaInvalidaError('Não há pontos de ação disponíveis neste turno.');
    }
  }

  private localizarJogador(equipe: Equipe, id: number, exigirVivo: boolean): Jogador {
    const jogador = equipe.consultar(id);

    if (!jogador) {
      throw new JogadorNaoEncontradoError(id);
    }

    if (exigirVivo && !jogador.estaVivo()) {
      throw new JogadorDerrotadoError(jogador.nome);
    }

    return jogador;
  }

  private trocarTurno(): void {
    this._equipeAtual = this._equipeAtual === 0 ? 1 : 0;
    this._pontosAcaoRestantes = Batalha.PONTOS_ACAO_POR_TURNO;

    if (this._equipeAtual === 1) {
      this._indiceAtorIA = 0;
    } else {
      this._rodada += 1;
    }
  }

  private registrarResultados(resultados: ResultadoAcao[]): void {
    for (const resultado of resultados) {
      this._historico.push({ ...resultado, rodada: this._rodada });
    }
  }

  private verificarFim(): void {
    if (!this._ativa) {
      return;
    }

    const equipeJogadorDerrotada = this._equipes[0].foiDerrotada();
    const equipeAdversariaDerrotada = this._equipes[1].foiDerrotada();

    if (!equipeJogadorDerrotada && !equipeAdversariaDerrotada) {
      return;
    }

    this._ativa = false;
    this._vencedor = equipeJogadorDerrotada ? this._equipes[1] : this._equipes[0];
  }

  private validarEquipes(
    modo: ModoBatalha,
    equipeJogador: Equipe,
    equipeAdversaria: Equipe
  ): void {
    if (equipeJogador.estaVazia() || equipeAdversaria.estaVazia()) {
      throw new BatalhaInvalidaError('As duas equipes precisam possuir integrantes.');
    }

    if (modo === 'duelo' && (equipeJogador.tamanho !== 1 || equipeAdversaria.tamanho !== 1)) {
      throw new BatalhaInvalidaError('Um duelo deve ter exatamente um personagem de cada lado.');
    }

    if (modo === 'contraBoss' && equipeAdversaria.tamanho !== 1) {
      throw new BatalhaInvalidaError('O modo contra Boss exige exatamente um adversário.');
    }

    const idsJogador = new Set(equipeJogador.integrantes.map((integrante) => integrante.id));

    if (equipeAdversaria.integrantes.some((integrante) => idsJogador.has(integrante.id))) {
      throw new BatalhaInvalidaError('Um personagem não pode participar dos dois lados da batalha.');
    }

    if (equipeJogador.foiDerrotada() || equipeAdversaria.foiDerrotada()) {
      throw new BatalhaInvalidaError('Uma equipe derrotada não pode iniciar uma nova batalha.');
    }
  }
}
