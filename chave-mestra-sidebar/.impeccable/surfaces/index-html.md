---
version: 1
slug: "index-html"
primary_target: "index.html"
related_targets: []
---

Scope: barra lateral de navegação da Chave Mestra (componente, sem o fundo da cena).
Mode: Operate.
Audience/job: usuários da plataforma navegando entre módulos; recolher para ganhar espaço.
Constraints: HTML/CSS/JS puro para include PHP; zero dependências; réplica fiel do vídeo de referência.
Open decisions: rótulos dos 13 itens (inferidos), agrupamento, acento lime vs âmbar, logo.

## Direction contract

THESIS: Uma barra que vira trilho: o mesmo painel de vidro encolhe para uma pílula de ícones em vez de esconder a navegação; recusa a sidebar opaca de largura fixa.

OWN-WORLD: Painel flutuante em vidro fosco quente (cinza translúcido, blur 24px, borda 1px branca a 16%), raio 28px, pílulas para item ativo com borda clara, acento lime #c6f432 só em logo, badges, pontos de status e ação primária; botão branco circular de recolher sobrepondo a borda.

STORY: O usuário vê onde está (pílula ativa), percebe pendências (badges e pontos), busca com ⌘K, recolhe para trilho e continua navegando por ícones com tooltip; abre Mensagens dentro da própria barra e volta.

FIRST VIEWPORT: Painel fixo à esquerda com 16px de margem, altura total; topo com logo 44px, nome e subtítulo; busca; seções com rótulos pequenos em caixa-alta; rodapé com modo noturno e conta.

FORM: seed: none (pinned) "exatamente igual ao video, mas apenas essa barra lateral, sem o fundo"

FINISH: "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"

## Motion thesis

Focal moment: "giro da chave" — ao expandir, a chave do logo gira 90° (destrava) enquanto o vidro abre e os rótulos entram em cascata de cima para baixo (14ms por linha, teto 140ms); ao recolher, tudo sai junto e rápido e a chave trava.
Continuity: sub-tela de Mensagens entra pela direita e a navegação recua com desfoque para dentro do vidro; voltar percorre o mesmo caminho. Conversas chegam em cascata (40ms).
Feedback: pressão (scale .92–.97, 120ms), hover só de cor (180ms), knob do toggle estica ao pressionar, tooltip com 300ms de espera no primeiro e instantâneo entre vizinhos.
Budget: largura anima só no painel fixo com contain; o conteúdo da página nunca anima layout (margem troca de uma vez). ⌘K e busca não animam. Reduced motion: sem deslocamento, giro, blur ou largura animada; só opacidade e cor.
Tokens: ease-out cubic-bezier(0.23,1,0.32,1); drawer cubic-bezier(0.32,0.72,0,1); 120/125/140/180/260/300/380ms.
