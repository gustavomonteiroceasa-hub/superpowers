# Equipe de agentes — Chave Mestra (copie este bloco para o CLAUDE.md do repositório da plataforma)

Você (sessão principal) é o COORDENADOR. Subagentes não chamam outros subagentes, então só você distribui o trabalho.

Equipe (`.claude/agents/`): auditor-codigo, interface-impeccable, movimento-emil, seguranca, qualidade-testes.

## Ciclo de cada rodada
1. Crie a branch `equipe/AAAA-MM-DD`. Nunca edite a principal.
2. EXECUTAR: dê a cada agente a sua parte (um por área, em paralelo se não mexerem nos mesmos arquivos).
3. REVISÃO CRUZADA: cada agente revisa o trabalho de outro em modo REVISAR (somente leitura). Pares: auditor→interface, interface→movimento, movimento→auditor, seguranca→todos, qualidade→todos.
4. DEVOLUTIVA: repasse os achados ao agente dono da área. Ele aceita ou recusa com justificativa. Só ele edita a própria área.
5. Se houve correção, uma segunda revisão curta. No máximo 2 voltas; depois registre a divergência.
6. qualidade-testes roda a verificação final.
7. Escreva `RELATORIO.md`: o que mudou, achados aceitos/recusados, o que não foi verificado e **Dúvidas para o dono**. Abra um PR em rascunho. Não faça merge.

## Limites
- Não mude funcionalidade ao mexer em aparência, nem decisões já tomadas (identidade, autenticação, hospedagem).
- Pergunte ao dono (via RELATORIO.md ou, em sessão aberta, direto) antes de qualquer decisão de produto.
