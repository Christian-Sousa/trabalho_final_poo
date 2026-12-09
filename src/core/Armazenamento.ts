import { SalvamentoInvalidoError } from '../errors/Erros.js';
import { VERSAO_SAVE } from '../model/Campanha.js';
import type { DadosCampanhaSalvo, MetaSalvamento } from '../model/tipos.js';
import { MAPAS } from '../data/mapa.js';

const PREFIXO = 'juramento_slot_';
const TOTAL_SLOTS = 3;

/**
 * Persistência em localStorage.
 *
 * A classe não conhece o domínio: recebe e devolve DadosCampanhaSalvo.
 * Também funciona como fallback em memória quando o navegador bloqueia
 * o armazenamento (modo privado, file://, testes).
 */
export class Armazenamento {
  private static _memoria = new Map<string, string>();

  get disponivel(): boolean {
    try {
      const chave = `${PREFIXO}teste`;
      window.localStorage.setItem(chave, '1');
      window.localStorage.removeItem(chave);
      return true;
    } catch {
      return false;
    }
  }

  private chave(slot: number): string {
    if (!Number.isInteger(slot) || slot < 1 || slot > TOTAL_SLOTS) {
      throw new SalvamentoInvalidoError(`O slot ${slot} não existe.`);
    }
    return `${PREFIXO}${slot}`;
  }

  private lerBruto(slot: number): string | null {
    const chave = this.chave(slot);
    try {
      const valor = window.localStorage.getItem(chave);
      if (valor !== null) {
        return valor;
      }
    } catch {
      // usa a memória abaixo
    }
    return Armazenamento._memoria.get(chave) ?? null;
  }

  private gravarBruto(slot: number, valor: string): void {
    const chave = this.chave(slot);
    Armazenamento._memoria.set(chave, valor);
    try {
      window.localStorage.setItem(chave, valor);
    } catch {
      // o fallback em memória mantém a sessão funcionando
    }
  }

  salvar(slot: number, dados: DadosCampanhaSalvo): void {
    const chave = this.chave(slot);
    try {
      this.gravarBruto(slot, JSON.stringify(dados));
    } catch (erro) {
      if (erro instanceof Error) {
        throw new SalvamentoInvalidoError(`Não foi possível salvar no slot ${slot}: ${erro.message}`);
      }
      throw new SalvamentoInvalidoError(`Não foi possível salvar no slot ${slot}.`);
    }
  }

  carregar(slot: number): DadosCampanhaSalvo | null {
    const bruto = this.lerBruto(slot);
    if (bruto === null) {
      return null;
    }
    try {
      const dados = JSON.parse(bruto) as DadosCampanhaSalvo;
      if (!dados || typeof dados !== 'object' || !Array.isArray(dados.party)) {
        throw new SalvamentoInvalidoError();
      }
      if (dados.versao !== VERSAO_SAVE) {
        throw new SalvamentoInvalidoError(
          `O slot ${slot} foi criado por outra versão do jogo e não pode ser carregado.`
        );
      }
      return dados;
    } catch (erro) {
      if (erro instanceof SalvamentoInvalidoError) {
        throw erro;
      }
      throw new SalvamentoInvalidoError(`O slot ${slot} está corrompido e não pode ser lido.`);
    }
  }

  metadados(slot: number): MetaSalvamento {
    try {
      const dados = this.carregar(slot);
      if (!dados) {
        return { slot, existe: false };
      }
      const nivelMedio =
        dados.party.length === 0
          ? 1
          : Math.max(
              1,
              Math.round(
                dados.party.reduce((total, personagem) => total + personagem.nivel, 0) /
                  dados.party.length
              )
            );
      const mapa = MAPAS[dados.mapa];
      return {
        slot,
        existe: true,
        nomeJogo: dados.nomeJogo,
        area: mapa?.nome ?? dados.mapa,
        nivelMedio,
        nivelProtagonista: dados.party[0]?.nivel ?? 1,
        tempoJogo: dados.tempoJogo,
        salvoEm: dados.salvoEm,
        criadoEm: dados.criadoEm
      };
    } catch {
      return { slot, existe: false };
    }
  }

  listar(): MetaSalvamento[] {
    return Array.from({ length: TOTAL_SLOTS }, (_, indice) => this.metadados(indice + 1));
  }

  existeAlgum(): boolean {
    return this.listar().some((meta) => meta.existe);
  }

  apagar(slot: number): void {
    const chave = this.chave(slot);
    Armazenamento._memoria.delete(chave);
    try {
      window.localStorage.removeItem(chave);
    } catch {
      // ignora
    }
  }
}
