<?php
require_once __DIR__ . '/config.php';
cors();

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
  json_error('Method not allowed', 405);
}

$units = db()->query('SELECT id, name FROM university_units ORDER BY name')->fetchAll();
$mentors = db()->query("SELECT id, prefix_name, first_name, last_name, nickname FROM users WHERE role = 'mentor' AND status = 'approved' ORDER BY first_name, last_name")->fetchAll();

json_response(['units' => $units, 'mentors' => $mentors]);
