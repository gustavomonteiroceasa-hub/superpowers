<?php
// Página de exemplo: mostra como o layout da plataforma usa a barra lateral.
$sb_asset_url = '';    // raiz do site neste teste; na plataforma, ex.: '/assets/sidebar'
$sb_badges    = ['tarefas' => 12, 'mensagens' => 3, 'notificacoes' => 5];
$sb_user      = ['nome' => 'Ana Souza', 'url' => '/perfil'];
$sb_messages  = [
    ['nome' => 'Financeiro', 'texto' => 'Conciliação de dezembro pronta', 'tempo' => '2 min', 'nao_lida' => true],
    ['nome' => 'Suporte',    'texto' => 'Chamado #482 respondido',        'tempo' => '8 min', 'nao_lida' => true],
    ['nome' => 'Comercial',  'texto' => 'Proposta aprovada pelo cliente', 'tempo' => '1 h',   'nao_lida' => true],
    ['nome' => 'Relatórios', 'texto' => 'Resumo semanal gerado',          'tempo' => '3 h'],
];
?>
<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Chave Mestra</title>
<link rel="stylesheet" href="<?= htmlspecialchars($sb_asset_url) ?>/sidebar.css">
</head>
<body>
<?php include __DIR__ . '/sidebar.php'; ?>

<main class="app-main">
  <!-- o conteúdo da página entra aqui -->
  <h1>Página atual: <?= htmlspecialchars(parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH)) ?></h1>
</main>

<script src="<?= htmlspecialchars($sb_asset_url) ?>/sidebar.js" defer></script>
</body>
</html>
