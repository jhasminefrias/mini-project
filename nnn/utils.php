<?php
// utils.php - helper functions

// Start session only if not already started
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

function redirect_with_message(string $location, string $message): void {
    $_SESSION['flash'] = $message;
    header("Location: {$location}");
    exit;
}

function get_flash_message(): ?string {
    if (!empty($_SESSION['flash'])) {
        $msg = $_SESSION['flash'];
        unset($_SESSION['flash']);
        return $msg;
    }
    return null;
}

function require_login(): void {
    if (!isset($_SESSION['user_id'])) {
        header('Location: index.php');
        exit;
    }
}
?>
