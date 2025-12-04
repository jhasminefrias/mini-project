<?php
require_once 'db.php';
require_once 'utils.php';

session_start();

$errors = [];
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $full_name = trim($_POST['full_name'] ?? '');
    $email     = trim($_POST['email'] ?? '');
    $password  = $_POST['password'] ?? '';
    $confirm   = $_POST['confirm_password'] ?? '';

    if ($full_name === '' || $email === '' || $password === '' || $confirm === '') {
        $errors[] = 'All fields are required.';
    } elseif (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $errors[] = 'Invalid email format.';
    } elseif ($password !== $confirm) {
        $errors[] = 'Passwords do not match.';
    } else {
        $stmt = $pdo->prepare('SELECT id FROM users WHERE email = :email LIMIT 1');
        $stmt->execute([':email' => $email]);
        if ($stmt->fetch()) {
            $errors[] = 'Email already registered.';
        }
    }

    if (!$errors) {
        $hash = password_hash($password, PASSWORD_DEFAULT);
        $stmt = $pdo->prepare('INSERT INTO users (full_name, email, password_hash) VALUES (:full_name, :email, :hash)');
        $stmt->execute([
            ':full_name' => $full_name,
            ':email'     => $email,
            ':hash'      => $hash,
        ]);
        redirect_with_message('index.php', 'Account created. You can now log in.');
    }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Register - MLBB Wiki</title>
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
        <h1 class="page-title">Create account</h1>
        <p class="page-description">Register to manage your MLBB wiki content.</p>

        <?php if ($errors): ?>
            <div class="alert alert-error">
                <?php foreach ($errors as $e): ?>
                    <p><?= htmlspecialchars($e) ?></p>
                <?php endforeach; ?>
            </div>
        <?php endif; ?>

        <form method="post" class="form">
            <div class="form-group">
                <label for="full_name">Full name</label>
                <input type="text" id="full_name" name="full_name" class="form-input" required>
            </div>

            <div class="form-group">
                <label for="reg_email">Email</label>
                <input type="email" id="reg_email" name="email" class="form-input" required>
            </div>

            <div class="form-group">
                <label for="reg_password">Password</label>
                <input type="password" id="reg_password" name="password" class="form-input" required>
            </div>

            <div class="form-group">
                <label for="reg_confirm">Confirm password</label>
                <input type="password" id="reg_confirm" name="confirm_password" class="form-input" required>
            </div>

            <button type="submit" class="btn btn-primary btn-full">Sign up</button>
            <div class="auth-links">
                <span>Already have an account?</span>
                <a href="index.php">Login</a>
            </div>
        </form>
    </div>
</main>

<footer class="footer auth-footer">
    <div class="footer-content">
        <p>© 2025 MLBB Wiki</p>
    </div>
</footer>
</body>
</html>
