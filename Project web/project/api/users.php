<?php
require_once __DIR__ . '/auth.php';

$method = $_SERVER['REQUEST_METHOD'];
$user = require_auth();

if ($method === 'POST') {
  require_role($user, 'admin');
  $body = get_body();
  if (isset($body['academic_year_level']) && $body['academic_year_level'] !== '' && ((int)$body['academic_year_level'] < 1 || (int)$body['academic_year_level'] > 4)) json_error('ชั้นปีต้องอยู่ระหว่าง 1 ถึง 4');
  $email = strtolower(trim($body['email'] ?? ''));
  $password = $body['password'] ?? '';
  $role = $body['role'] ?? 'mentor';
  $firstName = trim($body['first_name'] ?? '');
  $lastName = trim($body['last_name'] ?? '');
  $prefixName = trim($body['prefix_name'] ?? '');

  if (!filter_var($email, FILTER_VALIDATE_EMAIL)) json_error('กรุณากรอกอีเมลให้ถูกต้อง');
  if (strlen($password) < 8) json_error('รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร');
  if (!$firstName || !$lastName) json_error('กรุณากรอกชื่อและนามสกุล');
  if (!in_array($role, ['admin', 'instructor', 'mentor', 'supervisor', 'head', 'student'], true)) json_error('บทบาทไม่ถูกต้อง');

  $stmt = db()->prepare('SELECT id FROM users WHERE email = ?');
  $stmt->execute([$email]);
  if ($stmt->fetch()) json_error('อีเมลนี้ถูกใช้แล้ว');

  $id = bin2hex(random_bytes(16));
  $stmt = db()->prepare('INSERT INTO users (id, role, status, email, password_hash, prefix_name, first_name, last_name, nickname, major, academic_year_level, phone, address, selected_mentor_id, selected_unit_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
  $stmt->execute([
    $id, $role, 'approved', $email, password_hash($password, PASSWORD_BCRYPT),
    $prefixName ?: null, $firstName, $lastName, trim($body['nickname'] ?? '') ?: null,
    trim($body['major'] ?? '') ?: null, $body['academic_year_level'] ?? null,
    trim($body['phone'] ?? '') ?: null, trim($body['address'] ?? '') ?: null,
    $body['selected_mentor_id'] ?? null, $body['selected_unit_id'] ?? null,
  ]);

  $stmt = db()->prepare('SELECT id, role, status, email, prefix_name, first_name, last_name, nickname, created_at FROM users WHERE id = ?');
  $stmt->execute([$id]);
  $created = $stmt->fetch();
  audit_log($user['id'], 'create_user', 'users', $id, ['email' => $email, 'role' => $role]);
  json_response(['data' => $created], 201);
}

// GET /api/users.php — list users (admin: all, mentor: own students, instructor: all students, self: own profile)
if ($method === 'GET') {
  $role = get_query('role');
  $status = get_query('status');

  if ($user['role'] === 'admin') {
    $sql = 'SELECT * FROM users WHERE 1=1';
    $params = [];
    if ($role) { $sql .= ' AND role = ?'; $params[] = $role; }
    if ($status) { $sql .= ' AND status = ?'; $params[] = $status; }
    $sql .= ' ORDER BY created_at DESC';
  } elseif (in_array($user['role'], ['instructor', 'supervisor', 'head'])) {
    $sql = 'SELECT * FROM users WHERE role = ?';
    $params = ['student'];
    if ($status) { $sql .= ' AND status = ?'; $params[] = $status; }
    $sql .= ' ORDER BY created_at DESC';
  } elseif ($user['role'] === 'mentor') {
    $sql = 'SELECT * FROM users WHERE selected_mentor_id = ? AND role = ?';
    $params = [$user['id'], 'student'];
    if ($status) { $sql .= ' AND status = ?'; $params[] = $status; }
    $sql .= ' ORDER BY created_at DESC';
  } else {
    $sql = 'SELECT * FROM users WHERE id = ?';
    $params = [$user['id']];
  }

  $stmt = db()->prepare($sql);
  $stmt->execute($params);
  $users = $stmt->fetchAll();
  foreach ($users as &$u) unset($u['password_hash']);

  json_response(['data' => $users]);
}

// PUT /api/users.php?id=xxx — update user (admin: any, self: own)
if ($method === 'PUT') {
  $id = get_query('id');
  if (!$id) json_error('Missing id');

  $body = get_body();

  if ($user['role'] === 'admin') {
    $allowed = ['email', 'role', 'status', 'prefix_name', 'first_name', 'last_name', 'nickname', 'major', 'academic_year_level', 'phone', 'address', 'profile_image_url', 'selected_mentor_id', 'selected_unit_id'];
  } else {
    if ($id !== $user['id']) json_error('Forbidden', 403);
    $allowed = ['prefix_name', 'first_name', 'last_name', 'nickname', 'major', 'academic_year_level', 'phone', 'address', 'profile_image_url', 'selected_mentor_id', 'selected_unit_id'];
  }

  $fields = [];
  $values = [];
  foreach ($allowed as $f) {
    if (array_key_exists($f, $body)) {
      if ($f === 'email') {
        $body[$f] = strtolower(trim($body[$f]));
        if (!filter_var($body[$f], FILTER_VALIDATE_EMAIL)) json_error('อีเมลไม่ถูกต้อง');
        $check = db()->prepare('SELECT id FROM users WHERE email = ? AND id <> ?');
        $check->execute([$body[$f], $id]);
        if ($check->fetch()) json_error('อีเมลนี้ถูกใช้แล้ว');
      }
      if ($f === 'role' && !in_array($body[$f], ['admin', 'instructor', 'mentor', 'supervisor', 'head', 'student'], true)) json_error('บทบาทไม่ถูกต้อง');
      if ($f === 'status' && !in_array($body[$f], ['pending', 'approved', 'rejected'], true)) json_error('สถานะไม่ถูกต้อง');
      $fields[] = "$f = ?";
      $values[] = $body[$f];
    }
  }

  if (empty($fields)) json_error('No fields to update');

  $values[] = $id;
  $sql = 'UPDATE users SET ' . implode(', ', $fields) . ' WHERE id = ?';
  $stmt = db()->prepare($sql);
  $stmt->execute($values);

  $stmt = db()->prepare('SELECT * FROM users WHERE id = ?');
  $stmt->execute([$id]);
  $updated = $stmt->fetch();
  unset($updated['password_hash']);

  audit_log($user['id'], 'update_user', 'users', $id, $body);

  json_response(['data' => $updated]);
}

// DELETE /api/users.php?id=xxx — admin only
if ($method === 'DELETE') {
  require_role($user, 'admin');
  $id = get_query('id');
  if (!$id) json_error('Missing id');
  if ($id === $user['id']) json_error('ไม่สามารถลบบัญชีที่กำลังใช้งานอยู่ได้');

  $check = db()->prepare('SELECT id FROM users WHERE id = ?');
  $check->execute([$id]);
  if (!$check->fetch()) json_error('ไม่พบบัญชีผู้ใช้', 404);

  $stmt = db()->prepare('DELETE FROM users WHERE id = ?');
  $stmt->execute([$id]);

  audit_log($user['id'], 'delete_user', 'users', $id);

  json_response(['success' => true]);
}

json_error('Method not allowed', 405);
