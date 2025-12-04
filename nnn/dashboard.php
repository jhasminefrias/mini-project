<?php
require_once 'db.php';
require_once 'utils.php';
require_login();

// Example stats: total items, heroes, users from DB tables
$totalUsers = (int)$pdo->query('SELECT COUNT(*) FROM users')->fetchColumn();
$totalPosts = (int)$pdo->query('SELECT COUNT(*) FROM guides')->fetchColumn();
$totalFiles = (int)$pdo->query('SELECT COUNT(*) FROM uploads')->fetchColumn();
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Dashboard - MLBB Wiki</title>
    <link rel="stylesheet" href="styles.css">
</head>
<body>

<?php include 'navbar.php'; ?>

<main class="dashboard-layout">
    <div class="dashboard-header">
        <div>
            <h1 class="page-title">Dashboard</h1>
            <p class="page-description">Quick overview of your MLBB wiki activity.</p>
        </div>
        <div class="dashboard-user">
            <img src="<?= htmlspecialchars($_SESSION['avatar'] ?? 'uploads/default-avatar.png') ?>"
                 alt="Avatar"
                 class="dashboard-avatar">
            <div>
                <p><?= htmlspecialchars($_SESSION['full_name']) ?></p>
                <p class="page-description" style="margin:0; font-size:0.85rem;"><?= htmlspecialchars($_SESSION['email']) ?></p>
            </div>
        </div>
    </div>

    <div class="stats-dashboard">
        <div class="stat-card">
            <div class="stat-card-value"><?= $totalUsers ?></div>
            <div class="stat-card-label">Users</div>
        </div>
        <div class="stat-card">
            <div class="stat-card-value"><?= $totalPosts ?></div>
            <div class="stat-card-label">Guides</div>
        </div>
        <div class="stat-card">
            <div class="stat-card-value"><?= $totalFiles ?></div>
            <div class="stat-card-label">Uploads</div>
        </div>
    </div>

    <div class="table-card">
        <h2>Recent Guides</h2>
        <div class="table-responsive">
            <table class="table">
                <thead>
                <tr>
                    <th>Title</th>
                    <th>Hero</th>
                    <th>Created</th>
                </tr>
                </thead>
                <tbody>
                <?php
                $stmt = $pdo->query('SELECT title, hero_name, created_at FROM guides ORDER BY created_at DESC LIMIT 5');
                foreach ($stmt as $row): ?>
                    <tr>
                        <td><?= htmlspecialchars($row['title']) ?></td>
                        <td><?= htmlspecialchars($row['hero_name']) ?></td>
                        <td><?= htmlspecialchars($row['created_at']) ?></td>
                    </tr>
                <?php endforeach; ?>
                </tbody>
            </table>
        </div>
    </div>
</main>

</body>
</html>
