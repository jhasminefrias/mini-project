<?php
require_once 'db.php';
require_once 'utils.php';
require_login();

$id = isset($_GET['id']) ? (int)$_GET['id'] : 0;
$editing = $id > 0;

$title = '';
$hero  = '';
$role  = '';
$body  = '';
$build = '';
$errors = [];

if ($editing) {
    $stmt = $pdo->prepare('SELECT * FROM guides WHERE id = :id LIMIT 1');
    $stmt->execute([':id' => $id]);
    $guide = $stmt->fetch();
    if (!$guide) {
        redirect_with_message('items.php', 'Guide not found.');
    }
    $title = $guide['title'];
    $hero  = $guide['hero_name'];
    $role  = $guide['role'];
    $body  = $guide['content'];
    $build = $guide['build'];
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $title = trim($_POST['title'] ?? '');
    $hero  = trim($_POST['hero_name'] ?? '');
    $role  = trim($_POST['role'] ?? '');
    $body  = trim($_POST['content'] ?? '');
    $build = trim($_POST['build'] ?? '');

    if ($title === '' || $hero === '' || $role === '' || $body === '') {
        $errors[] = 'Title, hero, role, and content are required.';
    }

    if (!$errors) {
        if ($editing) {
            $stmt = $pdo->prepare('UPDATE guides SET title=:title, hero_name=:hero, role=:role, content=:content, build=:build WHERE id=:id');
            $stmt->execute([
                ':title'   => $title,
                ':hero'    => $hero,
                ':role'    => $role,
                ':content' => $body,
                ':build'   => $build,
                ':id'      => $id,
            ]);
            redirect_with_message('items.php', 'Guide updated.');
        } else {
            $stmt = $pdo->prepare('INSERT INTO guides (user_id, title, hero_name, role, content, build) VALUES (:user, :title, :hero, :role, :content, :build)');
            $stmt->execute([
                ':user'    => $_SESSION['user_id'],
                ':title'   => $title,
                ':hero'    => $hero,
                ':role'    => $role,
                ':content' => $body,
                ':build'   => $build,
            ]);
            redirect_with_message('items.php', 'Guide created.');
        }
    }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title><?= $editing ? 'Edit Guide' : 'Add Guide' ?> - MLBB Wiki</title>
    <link rel="stylesheet" href="styles.css">
</head>
<body>
<?php include 'navbar.php'; ?>

<main class="dashboard-layout">
    <button class="back-btn" onclick="window.history.back()">← Back</button>

    <div class="page-header">
        <h1 class="page-title"><?= $editing ? 'Edit Guide' : 'Create New Guide' ?></h1>
        <p class="page-description">Create MLBB hero builds and strategy notes.</p>
    </div>

    <?php if ($errors): ?>
        <div class="alert alert-error">
            <?php foreach ($errors as $e): ?>
                <p><?= htmlspecialchars($e) ?></p>
            <?php endforeach; ?>
        </div>
    <?php endif; ?>

    <form method="post" class="form">
        <div class="form-group">
            <label for="title">Guide title</label>
            <input id="title" name="title" type="text" class="form-input" required value="<?= htmlspecialchars($title) ?>">
        </div>

        <div class="form-group">
            <label for="hero_name">Hero name</label>
            <input id="hero_name" name="hero_name" type="text" class="form-input" required value="<?= htmlspecialchars($hero) ?>">
        </div>

        <div class="form-group">
            <label for="role">Role</label>
            <select id="role" name="role" class="form-select" required>
                <option value="">Select role</option>
                <?php
                $roles = ['tank','fighter','assassin','mage','marksman','support'];
                foreach ($roles as $r): ?>
                    <option value="<?= $r ?>" <?= $role === $r ? 'selected' : '' ?>><?= ucfirst($r) ?></option>
                <?php endforeach; ?>
            </select>
        </div>

        <div class="form-group">
            <label for="content">Guide content</label>
            <textarea id="content" name="content" class="form-textarea" required><?= htmlspecialchars($body) ?></textarea>
        </div>

        <div class="form-group">
            <label for="build">Item build (optional)</label>
            <textarea id="build" name="build" class="form-textarea"><?= htmlspecialchars($build) ?></textarea>
        </div>

        <button type="submit" class="btn btn-primary"><?= $editing ? 'Save changes' : 'Create guide' ?></button>
    </form>
</main>
</body>
</html>
