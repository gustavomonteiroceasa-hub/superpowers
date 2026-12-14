<?php
/**
 * Barra lateral da Chave Mestra: partial PHP.
 *
 * Uso (no layout, logo depois de <body>):
 *   <?php
 *     $sb_asset_url = '/assets/sidebar';           // pasta pública com sidebar.css, sidebar.js e assets/logo-mark.png
 *     $sb_badges    = ['tarefas' => 12, 'mensagens' => 3, 'notificacoes' => 5];
 *     $sb_user      = ['nome' => 'Ana Souza'];
 *     $sb_messages  = [ ... ];                     // opcional, veja abaixo
 *     include __DIR__ . '/partials/sidebar.php';
 *   ?>
 *
 * Variáveis (todas opcionais):
 *   $sb_asset_url  string  URL da pasta dos arquivos da barra. Padrão: '/assets/sidebar'
 *   $sb_home_url   string  Link do logo. Padrão: '/'
 *   $sb_menu       array   Itens do menu. Padrão: o menu definido logo abaixo.
 *   $sb_badges     array   chave => número. Um item com 'badge' => 'chave' mostra o número (0 esconde).
 *   $sb_user       array   ['nome' => ..., 'url' => ...]. A inicial do nome vira o avatar.
 *   $sb_messages   array   Lista de ['nome','texto','tempo','nao_lida'=>bool,'url'].
 *   $sb_current    string  Caminho atual. Padrão: o caminho de $_SERVER['REQUEST_URI'].
 */

$sb_e = static fn ($v) => htmlspecialchars((string) $v, ENT_QUOTES, 'UTF-8');

$sb_asset_url = rtrim($sb_asset_url ?? '/assets/sidebar', '/');
$sb_home_url  = $sb_home_url ?? '/';
$sb_badges    = $sb_badges ?? [];
$sb_user      = $sb_user ?? ['nome' => 'Perfil'];
$sb_messages  = $sb_messages ?? [];
$sb_current   = rtrim($sb_current ?? (parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/'), '/') ?: '/';

// Ícones disponíveis: grid, cal, checks, route, clip, file, copy, pen, chat, cap, chart, scan, bell
$sb_menu = $sb_menu ?? [
    ['label' => 'Painel', 'icon' => 'grid', 'url' => '/painel'],
    ['label' => 'Agenda', 'icon' => 'cal', 'items' => [
        ['label' => 'Agenda',  'icon' => 'cal',    'url' => '/agenda'],
        ['label' => 'Tarefas', 'icon' => 'checks', 'url' => '/tarefas', 'badge' => 'tarefas'],
    ]],
    ['label' => 'Operação', 'icon' => 'route', 'items' => [
        ['label' => 'Rotas',      'icon' => 'route', 'url' => '/rotas'],
        ['label' => 'Checklists', 'icon' => 'clip',  'url' => '/checklists'],
    ]],
    ['label' => 'Documentos', 'icon' => 'file', 'items' => [
        ['label' => 'Arquivos',    'icon' => 'file', 'url' => '/arquivos'],
        ['label' => 'Modelos',     'icon' => 'copy', 'url' => '/modelos'],
        ['label' => 'Assinaturas', 'icon' => 'pen',  'url' => '/assinaturas'],
    ]],
    ['label' => 'Treinamentos', 'icon' => 'cap', 'url' => '/treinamentos'],
    ['label' => 'Mensagens', 'icon' => 'chat', 'messages' => true, 'badge' => 'mensagens'],
    ['label' => 'Relatórios', 'icon' => 'chart', 'items' => [
        ['label' => 'Desempenho', 'icon' => 'chart', 'url' => '/desempenho'],
        ['label' => 'Análises',   'icon' => 'scan',  'url' => '/analises'],
    ]],
];

// Item atual: caminho igual, ou a página está dentro dele (/tarefas/42 marca /tarefas).
$sb_is_current = static function (?string $url) use ($sb_current): bool {
    if (!$url || $url === '#') return false;
    $path = rtrim(parse_url($url, PHP_URL_PATH) ?: '/', '/') ?: '/';
    return $path === $sb_current || ($path !== '/' && str_starts_with($sb_current, $path . '/'));
};
$sb_badge = static function (array $item) use ($sb_badges, $sb_e): string {
    $n = (int) ($sb_badges[$item['badge'] ?? ''] ?? 0);
    return $n > 0 ? '<span class="sb-badge">' . $sb_e($n > 99 ? '99+' : $n) . '</span>' : '';
};
$sb_icon = static fn (string $name, string $class = '') =>
    '<svg' . ($class ? ' class="' . $class . '"' : '') . '><use href="#i-' . htmlspecialchars($name, ENT_QUOTES, 'UTF-8') . '"/></svg>';
$sb_label = static fn (string $text) => '<span class="sb-text sb-label">' . htmlspecialchars($text, ENT_QUOTES, 'UTF-8') . '</span>';
$sb_chev = '<svg class="sb-text sb-chev"><use href="#i-chev-r"/></svg>';

$sb_unread = count(array_filter($sb_messages, static fn ($m) => !empty($m['nao_lida'])));
$sb_name   = trim($sb_user['nome'] ?? 'Perfil');
$sb_initial = mb_strtoupper(mb_substr($sb_name !== '' ? $sb_name : 'P', 0, 1));
$sb_palette = [['#ffcf00', '#201b2f'], ['#651efe', '#fff'], ['#f7f6fb', '#201b2f'], ['#b9a3ff', '#201b2f']];
?>
<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <symbol id="i-chev-l" viewBox="0 0 24 24"><path d="m15 18-6-6 6-6"/></symbol>
  <symbol id="i-chev-r" viewBox="0 0 24 24"><path d="m9 18 6-6-6-6"/></symbol>
  <symbol id="i-search" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7.5"/><path d="m20.5 20.5-4.2-4.2"/></symbol>
  <symbol id="i-grid" viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="7" height="7" rx="3.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="3.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="3.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="3.5"/></symbol>
  <symbol id="i-bell" viewBox="0 0 24 24"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></symbol>
  <symbol id="i-cal" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="17" rx="3"/><path d="M16 2.5v3M8 2.5v3M3 10h18"/><path d="m9 15.5 2 2 4-4"/></symbol>
  <symbol id="i-checks" viewBox="0 0 24 24"><path d="m3 17 2 2 4-4M3 7l2 2 4-4M13 6h8M13 12h8M13 18h8"/></symbol>
  <symbol id="i-route" viewBox="0 0 24 24"><circle cx="6" cy="19" r="2.5"/><path d="M8.5 19h8.5a3.5 3.5 0 0 0 0-7H7a3.5 3.5 0 0 1 0-7h8.5"/><circle cx="18" cy="5" r="2.5"/></symbol>
  <symbol id="i-clip" viewBox="0 0 24 24"><rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2M12 11h4M12 16h4M8 11h.01M8 16h.01"/></symbol>
  <symbol id="i-file" viewBox="0 0 24 24"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5z"/><path d="M14 2v6h6M12 18v-6M9 15l3 3 3-3"/></symbol>
  <symbol id="i-copy" viewBox="0 0 24 24"><rect x="8" y="8" width="14" height="14" rx="2"/><path d="M4 16a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2"/></symbol>
  <symbol id="i-pen" viewBox="0 0 24 24"><path d="m12 19 7-7 3 3-7 7z"/><path d="m18 13-1.5-7.5L2 2l3.5 14.5L13 18zM2 2l7.6 7.6"/><circle cx="11" cy="11" r="2"/></symbol>
  <symbol id="i-chat" viewBox="0 0 24 24"><path d="M14 9a2 2 0 0 1-2 2H6l-4 4V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2z"/><path d="M18 9h2a2 2 0 0 1 2 2v11l-4-4h-6a2 2 0 0 1-2-2v-1"/></symbol>
  <symbol id="i-cap" viewBox="0 0 24 24"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></symbol>
  <symbol id="i-chart" viewBox="0 0 24 24"><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/></symbol>
  <symbol id="i-scan" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7.5"/><path d="m20.5 20.5-4.2-4.2M8 13.5v-2M11 13.5V8.5M14 13.5v-3.5"/></symbol>
  <symbol id="i-plus" viewBox="0 0 24 24"><path d="M5 12h14M12 5v14"/></symbol>
</svg>

<aside class="sb" id="sidebar" aria-label="Menu principal">
  <button class="sb-toggle" type="button" aria-controls="sidebar" aria-expanded="true" aria-label="Recolher menu" data-tip="Expandir">
    <svg><use href="#i-chev-l"/></svg>
  </button>

  <div class="sb-pane sb-pane--main is-active" data-pane="main">
    <a class="sb-head" href="<?= $sb_e($sb_home_url) ?>" aria-label="Plataforma Chave Mestra — início">
      <img class="sb-mark" src="<?= $sb_e($sb_asset_url) ?>/assets/logo-mark.png" alt="" width="34" height="32">
      <span class="sb-text sb-brand" aria-hidden="true"><small>Plataforma</small><strong>Chave Mestra</strong></span>
    </a>

    <nav class="sb-nav" aria-label="Módulos">
<?php foreach ($sb_menu as $gi => $item):
    $label = $item['label'];
    $tip   = ' data-tip="' . $sb_e($label) . '"';

    if (!empty($item['items'])):
        $gid = 'sb-g' . $gi;
        $pending = array_filter($item['items'], static fn ($s) => (int) ($sb_badges[$s['badge'] ?? ''] ?? 0) > 0);
?>
      <div class="sb-group">
        <button class="sb-item" type="button" aria-expanded="false" aria-controls="<?= $gid ?>"<?= $tip ?>><?= $sb_icon($item['icon']) . $sb_label($label) ?><?= $pending ? '<span class="sb-dot" role="img" aria-label="pendências"></span>' : '' ?><?= $sb_chev ?></button>
        <div class="sb-sub" id="<?= $gid ?>"><div><ul>
<?php foreach ($item['items'] as $sub): ?>
          <li><a class="sb-subitem" href="<?= $sb_e($sub['url']) ?>" data-tip="<?= $sb_e($sub['label']) ?>"<?= $sb_is_current($sub['url']) ? ' aria-current="page"' : '' ?>><?= $sb_icon($sub['icon']) . $sb_e($sub['label']) . $sb_badge($sub) ?></a></li>
<?php endforeach; ?>
        </ul></div></div>
      </div>
<?php elseif (!empty($item['messages'])): ?>
      <button class="sb-item" type="button" data-open="messages"<?= $tip ?>><?= $sb_icon($item['icon']) . $sb_label($label) . $sb_badge($item) . $sb_chev ?></button>
<?php else: ?>
      <a class="sb-item" href="<?= $sb_e($item['url']) ?>"<?= $sb_is_current($item['url']) ? ' aria-current="page"' : '' ?><?= $tip ?>><?= $sb_icon($item['icon']) . $sb_label($label) . $sb_badge($item) ?></a>
<?php endif; endforeach; ?>
    </nav>

    <div class="sb-rule" aria-hidden="true"></div>

    <div class="sb-foot">
      <div class="sb-search" role="search">
        <button class="sb-search-btn" type="button" aria-label="Buscar" data-tip="Buscar" tabindex="-1"><svg><use href="#i-search"/></svg></button>
        <input class="sb-text" type="search" placeholder="Buscar" aria-label="Buscar no menu" autocomplete="off">
        <kbd class="sb-kbd sb-text" aria-hidden="true">⌘K</kbd>
      </div>
      <a class="sb-item" href="/notificacoes"<?= $sb_is_current('/notificacoes') ? ' aria-current="page"' : '' ?> data-tip="Notificações"><?= $sb_icon('bell') . $sb_label('Notificações') . $sb_badge(['badge' => 'notificacoes']) ?></a>
      <a class="sb-item sb-me" href="<?= $sb_e($sb_user['url'] ?? '/perfil') ?>" data-tip="Perfil e ajustes"><span class="sb-avatar" aria-hidden="true"><?= $sb_e($sb_initial) ?></span><?= $sb_label($sb_name !== '' ? $sb_name : 'Perfil e ajustes') ?></a>
    </div>
  </div>

  <div class="sb-pane sb-pane--sub" data-pane="messages" inert>
    <div class="sb-subhead">
      <button class="sb-back" type="button" aria-label="Voltar ao menu"><svg><use href="#i-chev-l"/></svg></button>
      <span class="sb-text">
        <span class="sb-title">Mensagens</span>
        <span class="sb-sub-title"><?= $sb_unread ? $sb_unread . ($sb_unread === 1 ? ' não lida' : ' não lidas') : 'Tudo lido' ?></span>
      </span>
    </div>
<?php if ($sb_messages): ?>
    <ul class="sb-msgs">
<?php foreach ($sb_messages as $mi => $m):
    [$bg, $fg] = $sb_palette[$mi % count($sb_palette)];
    $mname = trim($m['nome'] ?? '');
?>
      <li><a class="sb-msg" href="<?= $sb_e($m['url'] ?? '/mensagens') ?>">
        <span class="sb-msg-av" style="background:<?= $bg ?>;color:<?= $fg ?>"><?= $sb_e(mb_strtoupper(mb_substr($mname ?: '?', 0, 1))) ?></span>
        <span class="sb-msg-body"><span class="sb-msg-name"><?= $sb_e($mname) ?></span><span class="sb-msg-prev"><?= $sb_e($m['texto'] ?? '') ?></span></span>
        <span class="sb-msg-meta"><span class="sb-msg-time"><?= $sb_e($m['tempo'] ?? '') ?></span><?= !empty($m['nao_lida']) ? '<span class="sb-dot" role="img" aria-label="não lida"></span>' : '' ?></span>
      </a></li>
<?php endforeach; ?>
    </ul>
<?php else: ?>
    <ul class="sb-msgs"><li><p class="sb-caption">Nenhuma mensagem por aqui.</p></li></ul>
<?php endif; ?>
    <a class="sb-primary" href="/mensagens/nova"><svg><use href="#i-plus"/></svg>Nova mensagem</a>
    <p class="sb-caption">Sincronizado com sua equipe</p>
  </div>
</aside>

<div class="sb-tip" id="sb-tip" role="tooltip"></div>
