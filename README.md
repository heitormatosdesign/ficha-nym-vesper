# Ficha do Nym Vesper

Ficha de personagem digital e interativa para **Nym Vesper**, feiticeiro da Magia das Sombras (Changeling, Eremita) em D&D 5e (2014).

## O que dá para fazer
- Controlar PV, PV temporários, dados de vida e testes contra a morte
- Editar atributos e proficiência; modificadores, perícias, CD e ataques se recalculam
- Ver qual dado físico usar em cada ataque e magia (d4 triângulo, d6 quadrado, d8 losango, d10 pipa, d12 pentágono, d20 hexágono)
- Gastar espaços de magia e pontos de feitiçaria ao lançar, e marcar concentração
- Escolher entre 113 magias até o 4º círculo, com busca por nome ou escola
- Controlar moedas e a quantidade de cada item
- Consultar ações, ações bônus e reações do turno, marcar condições, exaustão e inspiração
- Tocar em Modo ajuda para ver o que cada número significa
- Calcular a CA pela defesa em uso e gastar moedas com troco automático
- Girar e ampliar os mapas 3D de Edrath e Nhaldrath, com legenda interativa, e deixar marcadores de 10 cores com nome, símbolo e nota
- Acompanhar missões e baixar a ficha em PDF, básica ou completa
- Escrever personalidade, ideais, vínculos, defeitos, história, diário de sessões e pessoas e lugares

## Como os dados são salvos
A ficha salva no navegador e, com a **sincronização** ligada, também num banco de dados (Firestore). Para ligar um aparelho, basta abrir nele, uma vez, o link pessoal da ficha. Não há chave nem conta.

O link leva um código secreto: quem o tiver pode ver e mudar a ficha. Ele não fica neste repositório, e as regras do banco (`firestore.rules`) não permitem listar, criar nem apagar fichas.

Ícones: [Phosphor](https://phosphoricons.com) (licença MIT).

Mapas 3D: [three.js](https://threejs.org) (licença MIT); o código da cena está em `lib/mapa3d.src.js`.

Feito com Claude.
