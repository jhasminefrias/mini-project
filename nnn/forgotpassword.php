<?php
require_once 'utils.php'; // Already handles session_start

$errors = [];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $email = trim($_POST['email'] ?? '');
    if ($email) {
        $_SESSION['reset_email'] = $email;
        $_SESSION['reset_token'] = bin2hex(random_bytes(32));
        redirect_with_message('resetpassword.php', 'Reset link sent to your email (simulated).');
    } else {
        $errors[] = 'Email is required.';
    }
}
?>
<!DOCTYPE html>
<!-- rest of file unchanged -->
