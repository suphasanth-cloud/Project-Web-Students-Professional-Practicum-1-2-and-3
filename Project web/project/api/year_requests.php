<?php
require_once __DIR__ . '/auth.php';
$user = require_auth();
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
  if ($user['role'] === 'student') {
    $stmt = db()->prepare('SELECT * FROM student_year_requests WHERE student_id=? ORDER BY requested_at DESC');
    $stmt->execute([$user['id']]);
  } else {
    require_role($user, 'instructor', 'head', 'admin', 'mentor');
    $sql = "SELECT r.*, u.first_name, u.last_name, u.email FROM student_year_requests r JOIN users u ON u.id=r.student_id";
    if ($user['role'] === 'mentor') {
      $stmt = db()->prepare($sql . " WHERE u.selected_mentor_id=? ORDER BY r.status='pending' DESC, r.requested_at DESC");
      $stmt->execute([$user['id']]);
    } else {
      $stmt = db()->query($sql . " ORDER BY r.status='pending' DESC, r.requested_at DESC");
    }
  }
  json_response(['data' => $stmt->fetchAll()]);
}

if ($method === 'POST') {
  require_role($user, 'student');
  $year = (int)($user['academic_year_level'] ?? 0);
  if ($year < 1 || $year >= 4) json_error('ไม่สามารถส่งคำขอเลื่อนชั้นปีได้', 409);
  $check = db()->prepare("SELECT id FROM student_year_requests WHERE student_id=? AND status='pending'");
  $check->execute([$user['id']]);
  if ($check->fetch()) json_error('มีคำขอที่กำลังรอพิจารณาอยู่แล้ว', 409);
  $id = bin2hex(random_bytes(16));
  $stmt = db()->prepare("INSERT INTO student_year_requests (id,student_id,current_year,requested_year) VALUES (?,?,?,?)");
  try { $stmt->execute([$id,$user['id'],$year,$year+1]); }
  catch (PDOException $e) { json_error('มีคำขอที่กำลังรอพิจารณาอยู่แล้ว', 409); }
  json_response(['success' => true], 201);
}

if ($method === 'PUT') {
  require_role($user, 'instructor', 'head', 'admin', 'mentor');
  $id = get_query('id');
  $status = get_body()['status'] ?? '';
  if (!$id || !in_array($status, ['approved','rejected'], true)) json_error('ข้อมูลคำขอไม่ถูกต้อง');
  db()->beginTransaction();
  try {
    $stmt = db()->prepare("SELECT * FROM student_year_requests WHERE id=? AND status='pending' FOR UPDATE");
    $stmt->execute([$id]); $req = $stmt->fetch();
    if (!$req) { db()->rollBack(); json_error('ไม่พบคำขอที่รอพิจารณา', 404); }
    if ($status === 'approved') {
      $up = db()->prepare('UPDATE users SET academic_year_level=? WHERE id=? AND academic_year_level=?');
      $up->execute([$req['requested_year'],$req['student_id'],$req['current_year']]);
      if (!$up->rowCount()) { db()->rollBack(); json_error('ชั้นปีนักศึกษาเปลี่ยนไปแล้ว กรุณาตรวจสอบก่อน', 409); }
    }
    $up = db()->prepare('UPDATE student_year_requests SET status=?, reviewed_by=?, reviewed_at=NOW() WHERE id=?');
    $up->execute([$status,$user['id'],$id]);
    db()->commit();
  } catch (Throwable $e) { if (db()->inTransaction()) db()->rollBack(); throw $e; }
  json_response(['success' => true]);
}
json_error('Method not allowed', 405);
