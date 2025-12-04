<?php
require_once 'utils.php'; // Already handles session_start
require_login();
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Rajdhani:wght@400;500;600;700&family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="styles.css">
</head>
<body>

<header class="header">
    <div class="header-container">
        <div class="logo">
            <h1>MLBB<span class="logo-accent">.wiki</span></h1>
        </div>
        <nav class="nav">
            <a href="dashboard.php" class="nav-link">
                <span class="nav-icon">📊</span>
                <span>Dashboard</span>
            </a>
            <a href="items.php" class="nav-link">
                <span class="nav-icon">📚</span>
                <span>Guides</span>
            </a>
            <a href="profile.php" class="nav-link">
                <span class="nav-icon">👤</span>
                <span>Profile</span>
            </a>
            <a href="logout.php" class="nav-link">
                <span class="nav-icon">🚪</span>
                <span>Logout</span>
            </a>
        </nav>
        <div class="dashboard-user">
            <img src="<?= htmlspecialchars($_SESSION['avatar'] ?? 'uploads/default-avatar.png') ?>" 
                 alt="Avatar" class="dashboard-avatar" onerror="this.src='uploads/default-avatar.png'">
            <span><?= htmlspecialchars($_SESSION['full_name']) ?></span>
        </div>
    </div>
</header>

<main class="main-content dashboard-layout">
