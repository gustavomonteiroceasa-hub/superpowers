# Theo AI na Plataforma Chave Mestra: design v2

Data: 2026-12-15 · Status: **planejamento, nada foi executado** · Substitui a v1 (motor só de regras).
Base: `theo_3_3_novo.html` (o `theo_3_11.html` citado na especificação não foi encontrado), protótipo 9 da plataforma, e o que consta nas sessões "Chave Mestra platform context" e "Chave Mestra platform audit".

## 0. O que foi confirmado nas outras sessões (e o que não foi)
**Confirmado**
- Hospedagem: **Hostinger Web Hosting (compartilhada)**; sem VPS. Plataforma anterior: SITE123. Planejamento: ~100 alunos, ~100 simultâneos. Orçamento inicial zero.
- **O backend da plataforma existe**, não é "do zero": a sessão "platform audit" trabalha em `chave-mestra/servidor` com **Laravel** (`php artisan serve`, models Eloquent como `LessonModule`, rotas `/login` e `/app`, testes e2e em Playwright, `resources/plataforma/index.html`, `public/assets/plataforma`). O login por **e-mail e senha** já funciona nos testes.
- Requisitos de autenticação definidos: e-mail e senha; código por e-mail como alternativa; nova verificação em aparelho novo ou sessão expirada.
- Regras do projeto: separar "existe", "funciona", "planejado" e "a decidir"; fidelidade visual às referências; mudar aparência não muda funcionalidade; segurança verificada no servidor; LGPD.

**Não confirmado / não consegui ver**
- O código de `chave-mestra/servidor` está só no contêiner daquela sessão: **não está no GitHub** (as únicas pastas que enxergo são 3 forks) e eu não o li. Tudo sobre tabelas, autenticação e rotas reais abaixo é **hipótese** até eu ter acesso.
- Se há MySQL configurado na Hostinger, versão do PHP e do MySQL, e se o painel de login por código de e-mail está pronto.

**Consequência:** a especificação do Theo AI parte de "o backend não existe". Para a **plataforma**, isso é falso. O Theo deve virar um **módulo do Laravel existente** (mesmo login, mesmo banco, mesmas permissões), e não um sistema PHP separado com cadastro próprio.

## 1. Intenção
Theo é uma IA educacional própria da Chave Mestra, sem custo por uso e sem API comercial: um **motor próprio** (dados, regras, memória, conhecimento) mais um **modelo aberto rodando no navegador do aluno (WebLLM/WebGPU)** para a parte de linguagem. A interface do Theo 3.3 é preservada.

## 2. Metas, não-metas, anti-metas
**Metas**: explicar, resolver e ensinar passo a passo; adaptar nível; manter 5 mentores; memória individual protegida; conhecimento a partir do conteúdo da plataforma; todas as funções atuais do Theo (chat, histórico, cronograma, painel, GPS, missões, proativo, perfil, exclusão de dados); funcionar em Hostinger compartilhada.

**Não-metas (1ª fase)**: treinar ou fazer fine-tuning de modelo; hospedar modelo no servidor; correção de redação com qualidade de professor; análise de imagem por IA de visão.

**Anti-metas**: apresentar como verificado o que não tem fonte; aluno ver dado de outro; forjar XP; chamar API comercial "só desta vez"; declarar o modelo "treinado".

## 3. Restrições (todas da especificação)
Sem VPS, sem servidor externo pago, sem API comercial de IA, sem Supabase/Firebase/Redis/Docker, sem despesa nova. PHP + MySQL + JavaScript. Claude Code só como ferramenta de desenvolvimento. Nada de processo permanente nem Python na hospedagem.

## 4. Arquitetura (híbrida, três camadas)
```
NAVEGADOR DO ALUNO
  Theo 3.3 (interface preservada)
  Theo Core: WebLLM + modelo aberto (WebGPU)        <- só linguagem
  Prompt montado localmente: persona + contexto autorizado + trechos recuperados
          |  HTTPS, mesma origem, sessão + CSRF
LARAVEL (Hostinger)  /api/theo/*
  Auth (já existe) · permissões · throttle · auditoria
  Theo Engine (PHP): GPS, missões, plano, erros, proativo, memória
  Theo Knowledge: busca no MySQL (FULLTEXT) sobre questões/aulas/materiais
  Validação de TODA ação proposta pelo modelo
          |
MySQL: tabelas theo_* + dados já existentes da plataforma
```
Fluxo do chat (ajustado ao fato de o modelo rodar no navegador):
1. A interface envia a mensagem a `POST /api/theo/contexto`.
2. O servidor devolve, só para aquele aluno, o **contexto autorizado**: perfil resumido, memória relevante, dificuldades e trechos recuperados do conhecimento, cada um com fonte.
3. O navegador monta o prompt e o **modelo local gera a resposta**.
4. A resposta pode trazer uma **proposta de ação** estruturada (ex.: "anotar erro", "mover bloco"). O navegador a envia a `/api/theo/acao`; o **servidor valida** formato, dono e regra, e só então grava.
5. A conversa é registrada por `/api/theo/conversa`.

O modelo **nunca** acessa o banco nem executa ação por conta própria. Como o texto do modelo e dos materiais é tratado como não confiável (injeção de comando), nada que ele escreva vira ação sem validação e nada que ele escreva é inserido como HTML.

**O motor de regras continua necessário** (GPS, missões, plano, revisão espaçada, XP calculados por código, não por modelo pequeno) e vira o **fallback** em aparelhos sem WebGPU: nesses, o Theo continua com painel, cronograma, missões, flashcards e respostas diretas do banco de questões, e informa claramente que a explicação livre está indisponível. Não há fallback para API comercial.

## 5. Theo Core: escolha do modelo (processo, não decisão)
Candidatos na lista oficial do WebLLM 0.2.89 (Apache-2.0), com memória de vídeo exigida: Qwen3-1.7B (~2,0 GB), Qwen3-4B (~3,4 GB), Llama-3.2-3B (~2,3 GB), Gemma-2-2B (~1,9 GB), Phi-4-mini (~3,4 GB), Qwen2.5-Math-1.5B (~1,6 GB, para matemática).
Método: (1) verificar a **licença de cada peso** na ficha do modelo (não verificado aqui); (2) montar um conjunto de ~60 perguntas em português por matéria, com gabarito; (3) rodar em aparelhos reais (notebook comum, celular Android intermediário, iPhone); (4) medir tempo de download, 1º token, tokens por segundo, memória e acertos; (5) professores avaliam clareza e correção pedagógica; (6) decidir por regra escrita antes do teste. Não escolher por popularidade.
Pesos e módulos do WebLLM são baixados de serviços gratuitos de terceiros (Hugging Face e GitHub), decisão do usuário; o código do WebLLM fica na própria plataforma. É uma dependência externa gratuita, a registrar na documentação.
Detecção de WebGPU, barra de progresso, cache local, erro claro de incompatibilidade e opção de cancelar o download fazem parte do Core.

## 6. Theo Knowledge
MySQL com índice FULLTEXT (português, com stopwords e sinônimos) sobre questões, resoluções comentadas, apostilas, materiais e metodologia. Cada trecho tem **fonte e identificador**; o prompt obriga a citar a fonte; sem evidência suficiente, o Theo diz que **não tem fonte verificada**. Atualizar material = reindexar, sem retreinar. Questão comentada cadastrada é entregue **direto do banco**, sem passar pelo modelo.

## 7. Theo Memory
Tabelas por aluno (perfil, dificuldades, dominados, pendentes, erros com revisão espaçada, resultados, preferências). Só se grava informação pedagógica **proposta e validada** (lista de tipos permitidos, tamanho máximo, dono = aluno autenticado). Telas para ver, corrigir e apagar; exclusão total e registro de auditoria.

## 8. Especialização
Instruções por matéria e por mentor, exemplos de respostas excelentes e critérios de avaliação, mais um conjunto de dados em JSONL organizado para um fine-tuning **futuro, se viável**. Documentação deve dizer: *especialização por instruções e RAG, sem treinamento dos parâmetros*.

## 9. Integração com o Theo atual
Mapeamento das rotas já chamadas pelo front (`/chat`, `/painel`, `/gps`, `/proativo`, `/missao/criar`, `/missao/item`, `/plano/feito`, `/memoria/apagar`, `/apagar`, `/estudo/dica`) para `/api/theo/*`, mantendo o formato de resposta que a interface lê. Cronograma com hora opcional e conclusão nos dois sentidos; XP exibido pelo Theo e creditado só pelo servidor; chaves de armazenamento por id do aluno; botão flutuante com offset da barra inferior no celular. Imagens: o botão permanece; o Theo avisa que não analisa imagem. A leitura por OCR gratuito no navegador é uma fase opcional, sempre rotulada "texto extraído, pode conter erros".
Auditoria B do front (bugs, código morto, CSS e ícones duplicados) é pré-requisito.

## 10. Segurança e LGPD
Consultas preparadas (Eloquent/PDO), validação e escape, autorização por função e por dono em todo endpoint, rate limit por aluno, auditoria, validação de upload, proteção CSRF, segredos só no servidor, HTTPS. Sem tela de consentimento (escolha do usuário): como o processamento da IA é local e nada sai da plataforma para provedor de IA, o risco é menor, mas pode haver menores de idade, então o uso do Theo deve constar nos Termos. Política de retenção e exclusão, backups (procedimento documentado).

## 11. Fases (a especificação do usuário, com portões)
1. **Auditoria** do Theo atual e do projeto real da plataforma (relatório do que preservar e reconstruir; backup intacto do HTML).
2. **Estrutura** das tabelas `theo_*`, migrations e rotas dentro do Laravel.
3. **Theo Core**: página de teste de viabilidade em aparelhos reais **antes** de construir o resto; escolha do modelo pela regra do §5.
4. **Knowledge e Memory.**
5. **Integração** com as funções atuais.
6. **Testes, segurança e correções.**
7. **Publicação na Hostinger.**
Cada fase termina com testes, correções e documentação atualizada; sem avançar com erro crítico conhecido.

## 12. Testes
Isolamento entre alunos; autorização por endpoint; injeção SQL e XSS; rate limit; exclusão de dados; contrato JSON de cada rota; RAG (recuperação certa, recusa sem evidência); injeção de comando via material e via mensagem; WebGPU presente e ausente; fallback; screenshots do Theo (desktop e celular) idênticos à referência. **Limitação desta máquina:** sem GPU/WebGPU e sem acesso ao Hugging Face. Qualidade e desempenho do modelo só podem ser medidos nos aparelhos reais do usuário; eu entrego a página e o roteiro de teste, e não afirmo resultado que não medi.

## 13. Decidido, a decidir, riscos
**Decidido pelo usuário**: botão flutuante; motor de regras como fallback sem WebGPU; pesos pelo Hugging Face; sem execução por enquanto; leitura do projeto real pelas outras sessões; hora opcional no cronograma; XP creditado pelo servidor; sem tela de consentimento.
**A decidir**: acesso ao código real do Laravel; modelo e licença (após teste); OCR opcional; Redação e Mentoria (fora desta entrega).
**Riscos**: cobertura de WebGPU nos aparelhos dos alunos; download de centenas de MB a GB; qualidade de modelos de 2 a 4 bi de parâmetros em português, matemática e ciências; dependência gratuita de Hugging Face e GitHub; conteúdo cadastrado insuficiente; menores de idade.
