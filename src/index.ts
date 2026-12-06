import { Jogador } from "./jogador.js";
import { Guerreiro } from "./guerreiro.js";
import { Mago } from "./mago.js";
import { Jogo } from "./jogo.js";

let jogador = new Jogador(1, "Sir Arthur", 100, 15);
let guerreiro = new Guerreiro(2, "Thor", 100, 20, 10);
let mago = new Mago(3, "Merlin", 100, 15, 20);

let jogo = new Jogo();
console.log(jogo.incluir(jogador));
console.log(jogo.incluir(guerreiro));
console.log(jogo.incluir(mago));

jogo.batalhar(1, 2);
jogo.batalhar(2, 3);
jogo.batalhar(3, 1);
jogo.batalhar(3, 1);
jogo.batalhar(3, 1);
jogo.batalhar(2, 1);
jogo.batalhar(1, 2);

console.log("\nQuant. de jogadores vivos: ", jogo.contarJogadoresVivos());
jogo.recuperarMana(3, 30);

const vivos = jogo.listarJogadoresVivos();
console.log("\n--- Jogadores Vivos ---");
console.log(vivos.length > 0 ? vivos.map(j => j.resumo()).join("\n") : "Nenhum jogador vivo.");

const jogadorMaisForte = jogo.consultarMaisForte();
console.log("\n--- Jogador Mais Forte ---");
console.log(jogadorMaisForte?.resumo());

let guerreiro2 = new Guerreiro(2, "Spike", 100, 20, 10);
console.log("\n", jogo.incluir(guerreiro2));

jogo.recuperarMana(2, 50);
const vivosApos = jogo.listarJogadoresVivos();
console.log("\n--- Jogadores Vivos ---");
console.log(vivosApos.length > 0 ? vivosApos.map(j => j.resumo()).join("\n") : "Nenhum jogador vivo.");