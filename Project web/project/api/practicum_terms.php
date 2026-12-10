<?php
require_once __DIR__ . '/auth.php';
$user = require_auth();
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
  if ($user['role'] === 'student') {
    $stmt = db()->prepare('SELECT t.*, s.year, s.semester FROM student_practicum_terms t JOIN academic_semesters s ON s.id=t.semester_id WHERE t.student_id=? ORDER BY s.year DESC,s.semester DESC');
    $stmt->execute([$user['id']]);
  } else {
    require_role($user, 'admin', 'head', 'instructor', 'supervisor', 'mentor');
    $studentId = get_query('student_id');
    $sql = 'SELECT t.*, s.year, s.semester, u.first_name, u.last_name FROM student_practicum_terms t JOIN academic_semesters s ON s.id=t.semester_id JOIN users u ON u.id=t.student_id';
    if ($user['role'] === 'mentor') {
      $stmt = db()->prepare($sql . " WHERE u.selected_mentor_id=? ORDER BY s.year DESC,s.semester DESC");
      $stmt->execute([$user['id']]);
    } else {
      $stmt = db()->prepare($studentId ? $sql . ' WHERE t.student_id=? ORDER BY s.year DESC,s.semester DESC' : $sql . ' ORDER BY s.year DESC,s.semester DESC');
      $stmt->execute($studentId ? [$studentId] : []);
    }
  }
  json_response(['data' => $stmt->fetchAll()]);
}

if ($method === 'POST') {
  require_role($user, 'student');
  $semester = db()->query('SELECT * FROM academic_semesters WHERE is_current=1 LIMIT 1')->fetch();
  if (!$semester) json_error('ยังไม่มีภาคเรียนปัจจุบันที่ผู้ดูแลกำหนด', 409);
  $stmt = db()->prepare('SELECT t.*, s.year, s.semester FROM student_practicum_terms t JOIN academic_semesters s ON s.id=t.semester_id WHERE t.student_id=? ORDER BY s.year DESC,s.semester DESC LIMIT 1');
  $stmt->execute([$user['id']]);
  $previous = $stmt->fetch();
  $level = $previous ? (int)$previous['practicum_level'] + 1 : 1;
  if ($previous && ($previous['result'] !== 'pass' || $level > 3)) json_error('ต้องได้รับการอนุมัติว่าผ่านรอบก่อนหน้า จึงจะเริ่มรอบถัดไปได้', 409);
  if ($previous) {
    $expectedYear = (int)$previous['year']; $expectedSemester = (int)$previous['semester'] + 1;
    if ($expectedSemester > 2) { $expectedYear++; $expectedSemester = 1; }
    if ((int)$semester['year'] !== $expectedYear || (int)$semester['semester'] !== $expectedSemester) json_error('ภาคเรียนปัจจุบันไม่ใช่ภาคเรียนถัดไปตามลำดับ', 409);
  }
  $check = db()->prepare('SELECT id FROM student_practicum_terms WHERE student_id=? AND semester_id=?');
  $check->execute([$user['id'], $semester['id']]);
  if ($check->fetch()) json_error('มีรอบฝึกในภาคเรียนนี้แล้ว', 409);
  $id = bin2hex(random_bytes(16));
  $yearLevel = $previous ? (int)$previous['academic_year_level'] + ((int)$semester['year'] > (int)$previous['year'] ? 1 : 0) : min(4, max(1, (int)($user['academic_year_level'] ?? 1)));
  $yearLevel = min(4, $yearLevel);
  $stmt = db()->prepare("INSERT INTO student_practicum_terms (id,student_id,semester_id,academic_year_level,practicum_level) VALUES (?,?,?,?,?)");
  $stmt->execute([$id, $user['id'], $semester['id'], $yearLevel, $level]);
  $up = db()->prepare('UPDATE users SET academic_year_level=? WHERE id=?');
  $up->execute([$yearLevel, $user['id']]);
  json_response(['success' => true, 'practicum_level' => $level], 201);
}

if ($method === 'PUT') {
  require_role($user, 'admin', 'head', 'instructor', 'mentor');
  $id = get_query('id');
  $body = get_body();
  $result = $body['result'] ?? '';
  if (!$id || !in_array($result, ['pass','fail'], true)) json_error('ข้อมูลผลการฝึกไม่ถูกต้อง');
  $stmt = db()->prepare("SELECT student_id FROM student_practicum_terms WHERE id=?"); $stmt->execute([$id]); $term=$stmt->fetch();
  if (!$term) json_error('ไม่พบรอบฝึก',404);
  if ($user['role']==='mentor') { $check=db()->prepare('SELECT id FROM users WHERE id=? AND selected_mentor_id=?'); $check->execute([$term['student_id'],$user['id']]); if (!$check->fetch()) json_error('ไม่มีสิทธิ์ดูแลนักศึกษาคนนี้',403); }
  $stmt = db()->prepare("UPDATE student_practicum_terms SET result=?, reviewed_by=?, reviewed_at=NOW() WHERE id=?");
  $stmt->execute([$result, $user['id'], $id]);
  json_response(['success' => true]);
}
json_error('Method not allowed', 405);
