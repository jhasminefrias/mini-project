<?php
require_once 'db.php';
require_once 'utils.php';

session_start();
$errors = [];

$email = $_SESSION['reset_email'] ?? '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $password = $_POST['password'] ?? '';
    $confirm = $_POST['confirm_password'] ?? '';

    if ($password !== $confirm) {
        $errors[] = 'Passwords do not match.';
    } elseif (strlen($password) < 6) {
        $errors[] = 'Password must be at least 6 characters.';
    } else {
        $stmt = $pdo->prepare('UPDATE users SET password_hash = :hash WHERE email = :email');
        $stmt->execute([
            ':hash' => password_hash($password, PASSWORD_DEFAULT),
            ':email' => $email
        ]);
        unset($_SESSION['reset_email'], $_SESSION['reset_token']);
        redirect_with_message('index.php', 'Password reset successfully!');
    }
}
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Reset Password - MLBB Wiki</title>
    <link rel="stylesheet" href="styles.css">
</head>
<body class="auth-body">
<header class="header">
    <div class="header-container">
        <div class="logo">
            <h1>MLBB<span class="logo-accent">.wiki</span></h1>
        </div>
    </div>
</header>

<main class="auth-main">
    <div class="auth-card">
        <h1 class="page-title">Reset Password</h1>
        <p class="page-description">Enter your new password for <?= htmlspecialchars($email) ?>.</p>

        <?php if ($errors): ?>
            <div class="alert alert-error">
                <?php foreach ($errors as $e): ?>
                    <p><?= htmlspecialchars($e) ?></p>
                <?php endforeach; ?>
            </div>
        <?php endif; ?>

        <form method="post" class="form">
            <div class="form-group">
                <label for="password">New Password</label>
                <input type="password" id="password" name="password" class="form-input" required>
            </div>
            <div class="form-group">
                <label for="confirm_password">Confirm Password</label>
                <input type="password" id="confirm_password" name="confirm_password" class="form-input" required>
            </div>
            <button type="submit" class="btn btn-primary btn-full">Reset Password</button>
            <div class="auth-links">
                <a href="index.php">← Back to Login</a>
            </div>
        </form>
    </div>
</main>
</body>
</html>
