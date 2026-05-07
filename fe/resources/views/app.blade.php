<!doctype html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>{{ $title ?? 'BusMania' }}</title>
  <link rel="stylesheet" href="{{ asset('style.css') }}" />
</head>
<body @class([$bodyClass ?? '', 'auth-page' => in_array($page, ['login-user-admin', 'daftar-user'])]) data-page="{{ $page }}">
  <aside id="sidebar"></aside>
  <main class="main">
    <header id="topbar"></header>
    <section id="content" class="content"></section>
  </main>
  <div id="toast" class="toast"></div>
  <script src="{{ asset('data.js') }}"></script>
  <script src="{{ asset('app.js') }}"></script>
</body>
</html>
