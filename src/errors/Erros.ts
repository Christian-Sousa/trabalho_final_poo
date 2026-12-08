/**
 * Exceções de domínio.
 *
 * Todas herdam de ErroDeJogo para que o Controller possa tratar erros
 * previsíveis de forma uniforme e exibir mensagens compreensíveis.
 */

export class ErroDeJogo extends Error {
  constructor(mensagem: string) {
    super(mensagem);
    this.name = new.target.name;
  }
}

export class JogadorDuplicadoError extends ErroDeJogo {
  constructor(identificacao: string | number) {
    super(`Já existe um personagem com a identificação "${identificacao}".`);
  }
}

export class JogadorNaoEncontradoError extends ErroDeJogo {
  constructor(identificacao: string | number) {
    super(`Personagem com a identificação "${identificacao}" não foi encontrado.`);
  }
}

export class JogadorDerrotadoError extends ErroDeJogo {
  constructor(nome: string) {
    super(`${nome} está derrotado e não pode realizar ou receber essa ação.`);
  }
}

export class EnergiaInsuficienteError extends ErroDeJogo {
  constructor(nome: string, recurso: string, necessario: number, disponivel: number) {
    super(
      `${nome} não possui ${recurso} suficiente. Necessário: ${necessario}; disponível: ${disponivel}.`
    );
  }
}

export class BatalhaInvalidaError extends ErroDeJogo {
  constructor(mensagem: string) {
    super(mensagem);
  }
}

export class HabilidadeInvalidaError extends BatalhaInvalidaError {
  constructor(habilidade: string) {
    super(`A habilidade "${habilidade}" não está disponível para este personagem.`);
  }
}

export class AlvoInvalidoError extends BatalhaInvalidaError {
  constructor(mensagem = 'O alvo selecionado não é válido para esta ação.') {
    super(mensagem);
  }
}

export class EquipeNaoEncontradaError extends ErroDeJogo {
  constructor(identificacao: string | number) {
    super(`Equipe com a identificação "${identificacao}" não foi encontrada.`);
  }
}

export class DadosInvalidosError extends ErroDeJogo {
  constructor(mensagem: string) {
    super(mensagem);
  }
}

export class ItemInsuficienteError extends ErroDeJogo {
  constructor(nome: string) {
    super(`Você não possui ${nome} suficiente no inventário.`);
  }
}

export class EquipamentoInvalidoError extends ErroDeJogo {
  constructor(mensagem: string) {
    super(mensagem);
  }
}

export class SalvamentoInvalidoError extends ErroDeJogo {
  constructor(mensagem = 'O arquivo de salvamento é inválido ou pertence a outra versão do jogo.') {
    super(mensagem);
  }
}

export class GrupoCheioError extends ErroDeJogo {
  constructor(limite: number) {
    super(`O grupo já possui o limite de ${limite} integrantes ativos.`);
  }
}
