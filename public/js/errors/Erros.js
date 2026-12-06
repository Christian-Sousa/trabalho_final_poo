/**
 * Erros de domínio da aplicação.
 *
 * Todos herdam de ErroDeJogo para que o Controller consiga tratar
 * erros conhecidos de forma uniforme, sem depender de mensagens soltas.
 */
export class ErroDeJogo extends Error {
    constructor(mensagem) {
        super(mensagem);
        this.name = new.target.name;
    }
}
export class JogadorDuplicadoError extends ErroDeJogo {
    constructor(identificacao) {
        super(`Já existe um personagem com a identificação "${identificacao}".`);
    }
}
export class JogadorNaoEncontradoError extends ErroDeJogo {
    constructor(identificacao) {
        super(`Personagem com a identificação "${identificacao}" não foi encontrado.`);
    }
}
export class JogadorDerrotadoError extends ErroDeJogo {
    constructor(nome) {
        super(`${nome} está derrotado e não pode realizar ou receber essa ação.`);
    }
}
export class EnergiaInsuficienteError extends ErroDeJogo {
    constructor(nome, recurso, necessario, disponivel) {
        super(`${nome} não possui ${recurso} suficiente. Necessário: ${necessario}; disponível: ${disponivel}.`);
    }
}
export class BatalhaInvalidaError extends ErroDeJogo {
    constructor(mensagem) {
        super(mensagem);
    }
}
export class HabilidadeInvalidaError extends BatalhaInvalidaError {
    constructor(habilidade) {
        super(`A habilidade "${habilidade}" não está disponível para este personagem.`);
    }
}
export class AlvoInvalidoError extends BatalhaInvalidaError {
    constructor(mensagem = 'O alvo selecionado não é válido para esta ação.') {
        super(mensagem);
    }
}
export class EquipeNaoEncontradaError extends ErroDeJogo {
    constructor(identificacao) {
        super(`Equipe com a identificação "${identificacao}" não foi encontrada.`);
    }
}
export class DadosInvalidosError extends ErroDeJogo {
    constructor(mensagem) {
        super(mensagem);
    }
}
