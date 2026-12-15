# Theo na Plataforma Chave Mestra: design da integração

Data: 2026-12-15 · Status: **aguardando aprovação** · Base: `theo_3_3_novo.html` + `Plataforma_Chave_Mestra___protótipo_9.html`

## 1. Intenção
Colocar o mentor Theo dentro da Plataforma Chave Mestra (Laravel, hospedagem Hostinger plano compartilhado) como um botão flutuante, **sem nenhuma IA paga ou externa**. O Theo passa a funcionar como um **motor próprio** que cruza o histórico do aluno na plataforma com o conteúdo cadastrado nela (aulas, flashcards, questões) para dizer o que estudar, montar missões e plano, e responder dúvidas que o conteúdo cobre.

Por quê: o aluno estuda em um lugar só, recebe orientação baseada nos próprios dados, e o custo por mensagem é zero.

## 2. Metas, não-metas, anti-metas
**Metas**
- Botão flutuante em todas as telas, com a identidade do aluno vinda da sessão do Laravel (sem token no navegador).
- API do Theo dentro do Laravel (`/api/theo/*`), com os mesmos nomes de rota que o front já chama.
- GPS da Aprovação, missões, plano, memória, erros e nudge diário calculados por regras sobre o histórico real do aluno.
- Cronograma ligado nos dois sentidos aos blocos da plataforma.
- XP exibido pelo Theo e creditado só pelo servidor.
- Foto de questão por OCR gratuito no navegador, casando com questões cadastradas.

**Não-metas (nesta entrega)**
- Resposta livre sobre assunto fora do conteúdo cadastrado.
- Correção de redação, aba Mentoria e tela Redação (ficam como estão; a Mentoria segue para o canal humano).
- Qualquer modelo de linguagem, pago, gratuito de terceiros ou auto-hospedado.
- Tema claro (fase final, ver §8).

**Anti-metas (seria falha mesmo que "funcione")**
- O Theo afirmar conteúdo que não está na plataforma (erro em prova).
- Aluno conseguir forjar XP ou ver dados de outro aluno.
- Conversas ou dados de um aluno aparecerem para o próximo no mesmo aparelho.
- Qualquer dado do aluno sair da plataforma para um serviço externo.

## 3. Restrições
- Hostinger compartilhado: PHP/Laravel, MySQL, cron do hPanel, **sem** processos permanentes, GPU ou modelo local. Consultas precisam ser indexadas (alvo: resposta do `/chat` abaixo de 1 s).
- O backend real do Laravel está sendo montado pelo próprio usuário e **não está neste repositório**: entrego arquivos prontos para encaixar (migrations, controller, services, rotas, JS), seguindo as convenções do Laravel.
- Front em JS puro, sem dependências, escopo `mtr-`. Única exceção prevista: OCR (§5.8), carregado sob demanda.
- Sem tela de consentimento (escolha do usuário). Como o processamento é todo interno (nada sai da plataforma) e o widget já mostra aviso de privacidade, o risco é menor. Pode haver menores: o texto dos Termos da plataforma deve cobrir o uso do Theo (ação do usuário, fora do código).

## 4. Abordagens consideradas
| | Descrição | Prós | Contras |
|---|---|---|---|
| A | Front direto em Cloudflare Worker | rápido | Worker público; assinatura precisa de segredo; segunda infraestrutura |
| **B (escolhida)** | `theo.js` estático + API `/api/theo/*` no Laravel com motor próprio | uma stack, sessão e CSRF nativos, dados no mesmo banco, custo zero | o motor precisa ser construído; só responde com o que a plataforma tem |
| C | Modelo de linguagem pequeno auto-hospedado | conversa mais livre | exige servidor extra e custo; não roda no plano atual |
O usuário escolheu B com motor próprio. O ponto de encaixe (`ReplyComposer`, §5.3) fica isolado para um modelo futuro poder ser plugado sem mexer no resto.

## 5. Desenho

### 5.1 Arquivos
```
public/assets/theo/theo.js          widget (versão auditada do 3.3)
public/assets/theo/theo-bridge.js   ponte plataforma <-> Theo (cronograma, XP, logout)
public/assets/theo/ocr/             tesseract.js + dados "por" (só carregados na 1ª foto)
app/Theo/                           Engine, Intent, Retriever, Persona, Gps, Missao, Plano, Memoria, Proativo
app/Http/Controllers/TheoController.php
database/migrations/                theo_* (ver 5.2)
routes/api.php                      Route::middleware(['auth','throttle:theo'])->prefix('theo')
tests/Theo/                         casos de ouro (histórico -> GPS esperado, frase -> intenção)
```
O layout carrega `theo.js` uma vez, depois `theo-bridge.js`.

### 5.2 Dados (MySQL)
`theo_perfil`, `theo_memorias`, `theo_metas` (curso, prova, data, horas/dia), `theo_plano_itens`, `theo_missoes` + `theo_missao_itens`, `theo_erros` (com próximas revisões em 1, 3, 7, 15 e 30 dias), `theo_eventos` (para o GPS e a evolução), `theo_duvidas` (perguntas sem resposta, para a equipe cadastrar conteúdo), `theo_xp_creditos` (único por aluno + bloco + dia: idempotente). O histórico de questões, simulados e flashcards **já está no banco** (`/api/pratica/*`, `/api/simulados`, `/api/flashcards`): o Theo lê dali, não do navegador.

### 5.3 Motor
1. **Intent**: normaliza (minúsculas, sem acento) e classifica por regras e palavras-chave: saudar, pedir plano, cronograma, explicar tema, simulado, flashcards, erro de questão, motivar, agradecer, redação (explica que ainda não está disponível), fora de escopo.
2. **Retriever**: busca no conteúdo cadastrado (aulas, flashcards, questões comentadas) com índice FULLTEXT do MySQL, sinônimos e filtro de relevância mínima. Abaixo do limiar: responde "ainda não tenho isso", sugere o conteúdo mais próximo e grava em `theo_duvidas`.
3. **ReplyComposer**: monta a resposta em markdown leve (o `formatar` do front já entende) a partir dos fatos achados, sempre citando a origem (aula/flashcard/questão).
4. **Persona**: as 5 vozes são modelos de frase aplicados aos mesmos fatos. O id das personas não muda.
5. **Gps**: domínio por matéria e assunto com acerto ponderado pela recência e pela dificuldade, confiança pelo número de evidências, estados CRÍTICO a DOMÍNIO, lacunas (inclusive "domínio aparente"), gargalo, prioridades, próxima ação, rota e qualidade dos dados. **O contrato de saída é exatamente o que o front lê hoje** (campos `gps.proxima_acao`, `gargalo`, `prioridades`, `missao`, `mapa`, `estatisticas` etc.), extraído de `theo.js` para um arquivo de contrato e validado nos testes.
6. **Missão e plano**: itens por orçamento de tempo, escolhendo questões do banco no assunto mais fraco; o plano semanal vira blocos com hora.
7. **Estado de modos** (flashcards, simulado guiado): linha oculta `THEO_ESTADO:…` na resposta (o front já a remove) ou sessão no banco; o motor corrige resposta objetiva e compara texto livre por sobreposição de termos com o gabarito.
8. **OCR**: o navegador extrai o texto da foto (lazy-load); o texto vai ao `/chat` como `origem:foto` e o Retriever tenta casar com questão cadastrada. Sem casamento: mensagem clara.

### 5.4 Identidade e privacidade do aluno
- O Laravel autentica pela sessão e pelo CSRF; sai o `X-Aluno-Token` e a assinatura.
- Chaves de armazenamento do Theo passam a ter o id do aluno (`theo_…:<id>`), como a plataforma já faz (`cm-state-v1:<id>`). O logout da plataforma chama `Theo.limpar()`.
- `throttle:theo` por aluno (proteção de CPU do plano compartilhado).

### 5.5 Cronograma
Os blocos da plataforma são `{d, k, t, m, done}` (data, tipo, título, minutos). Mudanças:
- Campo **hora opcional** (`h`, HH:MM) no formulário "+ Bloco".
- `theo-bridge.js` converte para o formato do Theo (`inicio = h`, `materia = k`, `data = d`, `duracao = m`, `xp` vindo do servidor).
- Bloco sem hora aparece na lista do Theo como "sem horário" e não gera aviso (pequena mudança em `normalizar`).
- Conclusão nos dois sentidos: o evento `theo:cronograma` marca o bloco e salva; ao mudar na plataforma, a ponte chama `Theo.setCronograma`.
- **A plataforma precisa expor 3 ganchos**, porque `S` é local ao script dela: leitura dos blocos, marcar concluído e evento de mudança (ex.: `window.CM_BLOCOS`).

### 5.6 XP
O Theo só exibe. Ao concluir bloco ou missão, `POST /api/theo/plano/feito` ou `/missao/item` credita XP no servidor (valor por tipo, único por bloco e dia, via `theo_xp_creditos`) e devolve o total, que a ponte aplica ao ranking existente.

### 5.7 Interface
- Botão flutuante com offset acima da barra inferior da plataforma abaixo de 700 px.
- Painel fixo 660×1000 no desktop e tela cheia no celular (já feito).

### 5.8 Front: auditoria incluída
A abordagem B da auditoria (bugs, código morto, CSS e ícones consolidados, cache de requisições, histórico limitado a 20 mensagens, token de render contra a corrida) entra como **fase 0**, antes da integração.

## 6. Decidido pelo usuário
Só botão flutuante · API dentro do Laravel · motor próprio de regras + conteúdo da plataforma · fora do conteúdo: "não tenho" e registra a dúvida · foto por OCR gratuito no navegador · XP só exibido, servidor credita · hora opcional + conclusão nos dois sentidos · sem tela de consentimento · backend em construção pelo usuário, Hostinger compartilhado.

## 7. Escolhas minhas (marcadas para você confirmar)
- Redação e Mentoria ficam fora desta entrega.
- Estado dos modos pelo marcador oculto ou sessão em banco, a definir na implementação.
- Throttle de CPU por aluno mesmo sem custo de IA.
- Auditoria B como pré-requisito.
- Tema claro na última fase.

## 8. Fases
0. Auditoria B do front.
1. Esqueleto: assets, identidade por sessão, armazenamento por aluno, rotas e migrations, `/painel` e `/gps` com dados reais mínimos, offset no celular.
2. Motor: conteúdo indexado, Intent, Retriever, Persona, `/chat`, `/estudo/dica`.
3. GPS completo, missões, plano, memória, erros, `/proativo`.
4. Cronograma (hora opcional, ganchos) e XP no servidor.
5. OCR da foto.
6. Tema claro e acabamento.

## 9. Testes
- PHP: casos de ouro (histórico fixo gera o GPS esperado; frase gera a intenção esperada; limiar do Retriever; XP idempotente).
- Contrato: o JSON de cada rota valida contra o esquema que o front consome.
- Front: `node --check`, screenshots Playwright (desktop e celular, todas as abas), teste de dois alunos no mesmo navegador sem vazamento.

## 10. Pendências e riscos
- O modelo de dados real (tabelas de aulas e questões, campo de comentário/gabarito, versão do Laravel) ainda não foi visto; as fases 1 e 2 dependem disso.
- Quanto menos conteúdo cadastrado, mais o Theo vai responder "não tenho isso": a qualidade percebida depende de alguém cadastrar conteúdo.
- Menores de idade: sem tela de consentimento por escolha do usuário; recomendado cobrir nos Termos.
- Teste de vazamento de CSS da plataforma (870 KB) para o widget ainda não foi feito (decide se precisa de Shadow DOM).
