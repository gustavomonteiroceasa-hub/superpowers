# Barra lateral Chave Mestra: como instalar na plataforma

Funciona com HTML, CSS e JavaScript puros, sem biblioteca nenhuma. Funciona em qualquer PHP a partir da versão 8.0, com a extensão `mbstring`, que já vem ativa na maioria das hospedagens.

## 1. Arquivos

Copie estes arquivos para a plataforma:

| Arquivo | Para onde vai | O que é |
|---|---|---|
| `sidebar.css` | pasta pública, ex.: `/assets/sidebar/` | visual, vidro e movimento |
| `sidebar.js` | mesma pasta pública | recolher/expandir, grupos, busca ⌘K, tooltips, tela de Mensagens |
| `assets/logo-mark.png` | `/assets/sidebar/assets/logo-mark.png` | logo do mago |
| `sidebar.php` | pasta de partials, ex.: `/partials/` | o HTML da barra, gerado pelo PHP |

`exemplo.php` é uma página completa de exemplo. `index.html` é a demonstração estática. Nenhum dos dois precisa ir para a plataforma.

## 2. No layout (o arquivo que monta todas as páginas)

```php
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="stylesheet" href="/assets/sidebar/sidebar.css">
</head>
<body>
<?php
  $sb_asset_url = '/assets/sidebar';
  $sb_badges    = ['tarefas' => $totalTarefas, 'mensagens' => $naoLidas, 'notificacoes' => $totalNotif];
  $sb_user      = ['nome' => $usuario['nome'], 'url' => '/perfil'];
  $sb_messages  = $ultimasMensagens; // ver item 4
  include __DIR__ . '/partials/sidebar.php';
?>

<main class="app-main">
  <!-- conteúdo da página -->
</main>

<script src="/assets/sidebar/sidebar.js" defer></script>
</body>
</html>
```

Regras:

- O conteúdo da página precisa ficar dentro de `<main class="app-main">`. Essa classe reserva o espaço do trilho recolhido (80px à esquerda). Quando a barra é expandida, ela flutua por cima do conteúdo, como no vídeo de referência.
- O `sidebar.js` precisa ser carregado depois da barra, com `defer` ou no fim do `<body>`.
- Inclua a barra só uma vez por página.

## 3. Menu e item ativo

O menu fica no array `$sb_menu`, dentro do `sidebar.php`. Troque as URLs de exemplo (`/painel`, `/tarefas`…) pelas rotas reais. Se preferir, defina `$sb_menu` antes do `include`, por exemplo para montar o menu conforme a permissão do usuário.

```php
['label' => 'Painel', 'icon' => 'grid', 'url' => '/painel'],                    // link simples
['label' => 'Agenda', 'icon' => 'cal', 'items' => [                              // grupo com subitens
    ['label' => 'Tarefas', 'icon' => 'checks', 'url' => '/tarefas', 'badge' => 'tarefas'],
]],
['label' => 'Mensagens', 'icon' => 'chat', 'messages' => true, 'badge' => 'mensagens'], // abre a tela de mensagens
```

- **Item ativo**: o PHP compara a URL de cada item com o endereço da página. `/tarefas/42` marca **Tarefas**, e o grupo **Agenda** fica com a pílula branca e já abre expandido. Se as rotas não estiverem no caminho da URL (ex.: `index.php?page=tarefas`), defina `$sb_current = '/tarefas';` antes do `include`.
- **Ícones disponíveis**: `grid cal checks route clip file copy pen chat cap chart scan bell`. Para ter um ícone novo, acrescente um `<symbol id="i-nome">` no início do `sidebar.php`. Use um traço de 24×24 no estilo Lucide.
- **Badges**: `'badge' => 'chave'` mostra `$sb_badges['chave']`. O número 0 esconde o badge, e acima de 99 aparece `99+`. Com a barra recolhida, o badge vira um ponto amarelo. Um grupo com algum subitem pendente ganha um ponto ao lado do nome.
- Os links **Notificações** (`/notificacoes`), **Perfil** (`$sb_user['url']`) e **Nova mensagem** (`/mensagens/nova`) ficam no rodapé do `sidebar.php`. Ajuste essas rotas se forem outras.

## 4. Mensagens

```php
$sb_messages = [
  ['nome' => 'Financeiro', 'texto' => 'Conciliação pronta', 'tempo' => '2 min', 'nao_lida' => true, 'url' => '/mensagens/15'],
];
```

Mande no máximo umas 5 a 8 mensagens, as mais recentes. A lista rola dentro da barra. Se a lista vier vazia, aparece "Nenhuma mensagem por aqui.". O contador "N não lidas" é calculado sozinho.

Todo texto que vem do banco passa por `htmlspecialchars` dentro do partial. Não aplique o escape antes, senão ele fica duplicado.

## 5. Cores e tamanhos

Tudo é configurado por variáveis no início do `sidebar.css`:

- `--navy`, `--violet` e `--yellow` são as cores da marca.
- `--glass` define a cor e a transparência do vidro. Não baixe de `.7`: abaixo disso o texto perde contraste sobre fundos claros (WCAG AA).
- `--sb-w` e `--sb-w-collapsed` são as larguras expandida (252px) e recolhida (56px).
- `--d-*` e `--ease-*` são os tempos e as curvas do movimento.

## 6. Comportamento (já incluso, não precisa programar)

- A barra começa recolhida e lembra a escolha do usuário (`localStorage`). Em telas menores que 768px, ela sempre começa recolhida.
- Clicar num ícone de grupo com a barra recolhida expande a barra já com aquele grupo aberto.
- **⌘K / Ctrl+K** abre a busca. A busca filtra itens e subitens, ignora acentos e abre o primeiro resultado com Enter. **Esc** volta da tela de Mensagens.
- Usuários com "reduzir movimento" ativado no sistema recebem só transições de opacidade, sem deslocamento.
- Navegação completa por teclado, `aria-expanded` e `aria-current` corretos, e tooltips com o trilho recolhido.

## 7. Cuidados

- O `sidebar.css` aplica `box-sizing: border-box` em toda a página e muda a cor de seleção de texto para violeta. Se a plataforma já tiver um CSS base, confira se isso não conflita.
- O efeito de vidro (`backdrop-filter`) funciona em todos os navegadores atuais. O Firefox antigo mostra o fundo navy sem desfoque, ainda legível.
- O arquivo `sidebar.js` também marca o item clicado como ativo na hora, para dar resposta imediata. Quem manda é o servidor: na próxima página, o PHP marca o item certo.

## Checklist

- [ ] Arquivos copiados e `$sb_asset_url` apontando para a pasta certa (o logo aparece)
- [ ] `sidebar.css` no `<head>` e `sidebar.js` no fim, com `defer`
- [ ] Conteúdo dentro de `<main class="app-main">`
- [ ] URLs do `$sb_menu` trocadas pelas rotas reais
- [ ] `$sb_badges`, `$sb_user` e `$sb_messages` vindo do banco
- [ ] Abrir uma página interna e conferir se o item certo fica destacado
