<?php
require_once 'db.php';
require_once 'utils.php';
require_login();

$id = (int)($_GET['id'] ?? 0);
if (!$id) {
    redirect_with_message('items.php', 'Guide not found.');
}

$stmt = $pdo->prepare('SELECT * FROM guides WHERE id = :id');
$stmt->execute([':id' => $id]);
$guide = $stmt->fetch();
if (!$guide) {
    redirect_with_message('items.php', 'Guide not found.');
}
?>

<?php include 'navbar.php'; ?>

<div class="page-header">
    <button class="back-btn" onclick="window.history.back()">← Back to Guides</button>
    <h1 class="page-title"><?= htmlspecialchars($guide['title']) ?></h1>
</div>

<div class="detail-page">
    <div class="detail-header">
        <div class="detail-image" style="background: var(--color-bg-tertiary); padding: var(--spacing-xl);">
            <span style="font-size: 4rem;"><?= strtoupper(substr($guide['hero_name'], 0, 1)) ?></span>
        </div>
        <div class="detail-info">
            <h1 class="detail-title"><?= htmlspecialchars($guide['hero_name']) ?></h1>
            <p class="detail-subtitle">
                <span class="badge badge-<?= $guide['role'] ?>"><?= ucfirst($guide['role']) ?></span>
                <?= date('M j, Y', strtotime($guide['created_at'])) ?>
            </p>
        </div>
    </div>

    <div class="detail-section">
        <h3>Guide Content</h3>
        <div style="line-height: 1.7; color: var(--color-text-secondary);">
            <?= nl2br(htmlspecialchars($guide['content'])) ?>
        </div>
    </div>

    <?php if ($guide['build']): ?>
    <div class="detail-section">
        <h3>Item Build</h3>
        <div class="grid grid-medium">
            <?php 
            $items = explode(',', $guide['build']);
            foreach (array_filter($items) as $item): 
                $item = trim($item);
            ?>
                <div class="card item-card">
                    <div class="item-icon">⚔️</div>
                    <div class="item-info">
                        <h3 class="item-name"><?= htmlspecialchars($item) ?></h3>
                        <p class="item-category">Core Item</p>
                    </div>
                </div>
            <?php endforeach; ?>
        </div>
    </div>
    <?php endif; ?>

    <div style="display: flex; gap: var(--spacing-md); margin-top: var(--spacing-xl);">
        <a href="additem.php?id=<?= $guide['id'] ?>" class="btn btn-secondary">Edit Guide</a>
        <a href="deleteitem.php?id=<?= $guide['id'] ?>" class="btn btn-secondary" 
           onclick="return confirm('Delete this guide?')">Delete</a>
    </div>
</div>

</main>

<footer class="footer">
    <div class="footer-content">
        <p>© 2025 MLBB Wiki</p>
    </div>
</footer>

</body>
</html>
