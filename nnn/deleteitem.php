<?php
require_once 'db.php';
require_once 'utils.php';
require_login();

$id = (int)($_GET['id'] ?? 0);
if ($id) {
    $stmt = $pdo->prepare('DELETE FROM guides WHERE id = :id AND user_id = :user');
    $stmt->execute([':id' => $id, ':user' => $_SESSION['user_id']]);
}
redirect_with_message('items.php', 'Guide deleted.');
?>
