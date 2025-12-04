<?php
require_once 'db.php';
require_once 'utils.php';
require_login();

$search = trim($_GET['q'] ?? '');
$role   = trim($_GET['role'] ?? '');
$page   = max(1, (int)($_GET['page'] ?? 1));
$perPage = 10;
$offset  = ($page - 1) * $perPage;

$where = [];
$params = [];

if ($search !== '') {
    $where[]          = '(title LIKE :search OR hero_name LIKE :search)';
    $params[':search'] = "%{$search}%";
}
if ($role !== '') {
    $where[]         = 'role = :role';
    $params[':role'] = $role;
}
$whereSql = $where ? 'WHERE '.implode(' AND ', $where) : '';

// count
$countStmt = $pdo->prepare("SELECT COUNT(*) FROM guides {$whereSql}");
$countStmt->execute($params);
$total = (int)$countStmt->fetchColumn();
$totalPages = max(1, (int)ceil($total / $perPage));

$stmt = $pdo->prepare("SELECT * FROM guides {$whereSql} ORDER BY created_at DESC LIMIT :limit OFFSET :offset");
foreach ($params as $k => $v) {
    $stmt->bindValue($k, $v);
}
$stmt->bindValue(':limit', $perPage, PDO::PARAM_INT);
$stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
$stmt->execute();
$guides = $stmt->fetchAll();
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Guides - MLBB Wiki</title>
    <link rel="stylesheet" href="styles.css">
</head>
<body>
<?php include 'navbar.php'; ?>

<main class="dashboard-layout">
    <div class="dashboard-header">
        <div>
            <h1 class="page-title">Guides</h1>
            <p class="page-description">List of MLBB hero guides you created.</p>
        </div>
        <a href="additem.php" class="btn btn-primary">Add Guide</a>
    </div>

    <div class="filter-bar">
        <form method="get" class="form" style="flex-direction:row; gap:var(--spacing-md); align-items:flex-end;">
            <div class="form-group" style="flex:1;">
                <label for="q">Search</label>
                <input type="text" id="q" name="q" class="form-input" value="<?= htmlspecialchars($search) ?>" placeholder="Search title or hero...">
            </div>
            <div class="form-group">
                <label for="role">Role</label>
                <select id="role" name="role" class="form-select">
                    <option value="">All</option>
                    <option value="tank" <?= $role === 'tank' ? 'selected' : '' ?>>Tank</option>
                    <option value="fighter" <?= $role === 'fighter' ? 'selected' : '' ?>>Fighter</option>
                    <option value="assassin" <?= $role === 'assassin' ? 'selected' : '' ?>>Assassin</option>
                    <option value="mage" <?= $role === 'mage' ? 'selected' : '' ?>>Mage</option>
                    <option value="marksman" <?= $role === 'marksman' ? 'selected' : '' ?>>Marksman</option>
                    <option value="support" <?= $role === 'support' ? 'selected' : '' ?>>Support</option>
                </select>
            </div>
            <button type="submit" class="btn btn-secondary">Filter</button>
        </form>
    </div>

    <div class="table-card">
        <div class="table-responsive">
            <table class="table">
                <thead>
                <tr>
                    <th>Title</th>
                    <th>Hero</th>
                    <th>Role</th>
                    <th>Created</th>
                    <th></th>
                </tr>
                </thead>
                <tbody>
                <?php if (!$guides): ?>
                    <tr>
                        <td colspan="5">No guides found.</td>
                    </tr>
                <?php else: ?>
                    <?php foreach ($guides as $g): ?>
                        <tr>
                            <td><?= htmlspecialchars($g['title']) ?></td>
                            <td><?= htmlspecialchars($g['hero_name']) ?></td>
                            <td><?= htmlspecialchars(ucfirst($g['role'])) ?></td>
                            <td><?= htmlspecialchars($g['created_at']) ?></td>
                            <td>
                                <a href="viewitem.php?id=<?= $g['id'] ?>" class="btn btn-secondary" style="padding:0.25rem 0.75rem; font-size:0.8rem;">View</a>
                                <a href="additem.php?id=<?= $g['id'] ?>" class="btn btn-secondary" style="padding:0.25rem 0.75rem; font-size:0.8rem;">Edit</a>
                                <a href="deleteitem.php?id=<?= $g['id'] ?>" class="btn btn-secondary" style="padding:0.25rem 0.75rem; font-size:0.8rem;"
                                   onclick="return confirm('Delete this guide?')">Delete</a>
                            </td>
                        </tr>
                    <?php endforeach; ?>
                <?php endif; ?>
                </tbody>
            </table>
        </div>

        <?php if ($totalPages > 1): ?>
            <div class="pagination">
                <?php for ($p = 1; $p <= $totalPages; $p++): ?>
                    <a class="page-pill <?= $p === $page ? 'active' : '' ?>"
                       href="?<?= http_build_query(['q' => $search, 'role' => $role, 'page' => $p]) ?>">
                        <?= $p ?>
                    </a>
                <?php endfor; ?>
            </div>
        <?php endif; ?>
    </div>
</main>
</body>
</html>
