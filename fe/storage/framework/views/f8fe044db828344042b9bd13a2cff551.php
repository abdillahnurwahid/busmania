<!doctype html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title><?php echo e($title ?? 'BusMania'); ?></title>
  <link rel="stylesheet" href="<?php echo e(asset('style.css')); ?>" />
</head>
<body class="<?php echo \Illuminate\Support\Arr::toCssClasses([$bodyClass ?? '', 'auth-page' => in_array($page, ['login-user-admin', 'daftar-user'])]); ?>" data-page="<?php echo e($page); ?>">
  <aside id="sidebar"></aside>
  <main class="main">
    <header id="topbar"></header>
    <section id="content" class="content"></section>
  </main>
  <div id="toast" class="toast"></div>
  <script src="<?php echo e(asset('data.js')); ?>"></script>
  <script src="<?php echo e(asset('app.js')); ?>"></script>
</body>
</html>
<?php /**PATH C:\laragon\www\bus-mania\fe\resources\views/app.blade.php ENDPATH**/ ?>