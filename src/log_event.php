<?php
date_default_timezone_set('Europe/Kiev');

$input = file_get_contents('php://input');
$data = json_decode($input, true);

if ($data) {
    $data['serverTime'] = date('Y-m-d\TH:i:s.vP');
    $line = json_encode($data) . "\n";
    file_put_contents('server_events.jsonl', $line, FILE_APPEND);
    echo json_encode(["status" => "success", "serverTime" => $data['serverTime']]);
} else {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "Invalid JSON"]);
}
?>
