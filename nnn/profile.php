<?php
require_once 'db.php';
require_once 'utils.php';
require_login();

$user_id = $_SESSION['user_id'];
$errors = [];
$success = '';

$stmt = $pdo->prepare('SELECT * FROM users WHERE id = :id');
$stmt->execute([':id' => $user_id]);
$user = $stmt->fetch();

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $full_name = trim($_POST['full_name'] ?? '');
    $bio = trim($_POST['bio'] ?? '');
    $current_password = $_POST['current_password'] ?? '';
    $new_password = $_POST['new_password'] ?? '';
    $confirm_password = $_POST['confirm_password'] ?? '';

    // Handle profile picture upload
    $profile_image = $user['profile_image'];
    if (isset($_FILES['profile_image']) && $_FILES['profile_image']['error'] === UPLOAD_ERR_OK) {
        $file = $_FILES['profile_image'];
        $allowed = ['image/jpeg', 'image/png'];
        $max_size = 2 * 1024 * 1024; // 2MB
        
        if (!in_array($file['type'], $allowed)) {
            $errors[] = 'Only JPG/PNG images allowed (2MB max).';
        } elseif ($file['size'] > $max_size) {
            $errors[] = 'Image must be under 2MB.';
        } else {
            $ext = pathinfo($file['name'], PATHINFO_EXTENSION);
            $filename = 'avatar_' . $user_id . '_' . time() . '.' . $ext;
            $upload_path = 'uploads/' . $filename;
            
            if (move_uploaded_file($file['tmp_name'], $upload_path)) {
                // Delete old avatar if exists
                if ($user['profile_image'] && file_exists($user['profile_image'])) {
                    unlink($user['profile_image']);
                }
                $profile_image = $upload_path;
            } else {
                $errors[] = 'Failed to upload image.';
            }
        }
    }

    // Validate password change
    if ($new_password) {
        if (!$current_password) {
            $errors[] = 'Current password required to change password.';
        } elseif (!password_verify($current_password, $user['password_hash'])) {
            $errors[] = 'Current password incorrect.';
        } elseif ($new_password !== $confirm_password) {
            $errors[] = 'New passwords do not match.';
        } elseif (strlen($new_password) < 6) {
            $errors[] = 'New password must be at least 6 characters.';
        }
    }

    if (!$errors && $full_name !== '') {
        $updates = [
            ':full_name' => $full_name,
            ':bio' => $bio,
            ':profile_image' => $profile_image,
            ':id' => $user_id
        ];
        $sql = 'UPDATE users SET full_name = :full_name, bio = :bio, profile_image = :profile_image WHERE id = :id';
        
        if ($new_password) {
            $updates[':password_hash'] = password_hash($new_password, PASSWORD_DEFAULT);
            $sql .= ', password_hash = :password_hash';
        }
        
        $stmt = $pdo->prepare($sql);
        $stmt->execute($updates);
        
        $_SESSION['full_name'] = $full_name;
        $_SESSION['avatar'] = $profile_image;
        $success = 'Profile updated successfully!';
    }
}
?>

<?php include 'navbar.php'; ?>

<div class="page-header">
    <h1 class="page-title">Profile</h1>
    <p class="page-description">Manage your account and profile picture.</p>
</div>

<?php if ($errors): ?>
    <div class="alert alert-error">
        <?php foreach ($errors as $error): ?>
            <p><?= htmlspecialchars($error) ?></p>
        <?php endforeach; ?>
    </div>
<?php endif; ?>

<?php if ($success): ?>
    <div class="alert alert-success">
        <p><?= htmlspecialchars($success) ?></p>
    </div>
<?php endif; ?>

<div class="auth-card" style="max-width: 600px;">
    <form method="post" class="form" enctype="multipart/form-data">
        <div class="form-group">
            <label>Profile Picture</label>
            <div style="display: flex; align-items: center; gap: var(--spacing-md); margin-bottom: var(--spacing-sm);">
                <img src="<?= htmlspecialchars($user['profile_image'] ?? 'uploads/default-avatar.png') ?>" 
                     alt="Avatar" style="width: 80px; height: 80px; border-radius: 999px; object-fit: cover; border: 3px solid var(--color-primary);">
                <input type="file" name="profile_image" accept="image/jpeg,image/png" class="form-input">
            </div>
            <small style="color: var(--color-text-muted);">JPG/PNG, max 2MB</small>
        </div>

        <div class="form-group">
            <label for="full_name">Full Name</label>
            <input type="text" id="full_name" name="full_name" class="form-input" 
                   value="<?= htmlspecialchars($user['full_name']) ?>" required>
        </div>

        <div class="form-group">
            <label for="bio">Bio</label>
            <textarea id="bio" name="bio" class="form-textarea"><?= htmlspecialchars($user['bio'] ?? '') ?></textarea>
        </div>

        <div class="form-group">
            <label for="current_password">Change Password (leave blank to keep current)</label>
            <input type="password" id="current_password" name="current_password" class="form-input">
        </div>

        <div class="form-group">
            <label for="new_password">New Password</label>
            <input type="password" id="new_password" name="new_password" class="form-input">
        </div>

        <div class="form-group">
            <label for="confirm_password">Confirm New Password</label>
            <input type="password" id="confirm_password" name="confirm_password" class="form-input">
        </div>

        <button type="submit" class="btn btn-primary btn-full">Save Profile</button>
    </form>
</div>

</main>

<footer class="footer">
    <div class="footer-content">
        <p>© 2025 MLBB Wiki</p>
    </div>
</footer>

</body>
</html>
