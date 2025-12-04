<?php
// index.php - Login page

require_once 'db.php';
require_once 'utils.php';

session_start();

// Redirect if already logged in
if (isset($_SESSION['user_id'])) {
    header('Location: dashboard.php');
    exit;
}

$errors = [];
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $email    = trim($_POST['email'] ?? '');
    $password = $_POST['password'] ?? '';

    if ($email === '' || $password === '') {
        $errors[] = 'Email and password are required.';
    } else {
        $stmt = $pdo->prepare('SELECT id, full_name, email, password_hash, profile_image FROM users WHERE email = :email LIMIT 1');
        $stmt->execute([':email' => $email]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);

        if ($user && password_verify($password, $user['password_hash'])) {
            $_SESSION['user_id']    = $user['id'];
            $_SESSION['full_name']  = $user['full_name'];
            $_SESSION['email']      = $user['email'];
            $_SESSION['avatar']     = $user['profile_image'];
            redirect_with_message('dashboard.php', 'Welcome back, '.$user['full_name'].'!');
        } else {
            $errors[] = 'Invalid email or password.';
        }
    }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>MLBB Wiki - Login</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Rajdhani:wght@400;500;600;700&family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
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
        <h1 class="page-title">Login</h1>
        <p class="page-description">Sign in to manage your MLBB wiki dashboard.</p>

        <?php if (!empty($errors)): ?>
            <div class="alert alert-error">
                <?php foreach ($errors as $e): ?>
                    <p><?= htmlspecialchars($e) ?></p>
                <?php endforeach; ?>
            </div>
        <?php endif; ?>

        <?php if ($flash = get_flash_message()): ?>
            <div class="alert alert-success">
                <p><?= htmlspecialchars($flash) ?></p>
            </div>
        <?php endif; ?>

        <form method="post" class="form">
            <div class="form-group">
                <label for="email">Email</label>
                <input
                    type="email"
                    id="email"
                    name="email"
                    required
                    autocomplete="email"
                    class="form-input"
                >
            </div>

            <div class="form-group">
                <label for="password">Password</label>
                <input
                    type="password"
                    id="password"
                    name="password"
                    required
                    autocomplete="current-password"
                    class="form-input"
                >
            </div>

            <button type="submit" class="btn btn-primary btn-full">Login</button>

            <div class="auth-links">
                <a href="forgotpassword.php">Forgot Password?</a>
                <span>·</span>
                <a href="register.php">Create account</a>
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
