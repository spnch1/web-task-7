<?php
date_default_timezone_set('Europe/Kiev');

$input = file_get_contents('php://input');
$data = json_decode($input, true);

if (is_array($data)) {
    $payload = [
        "receivedAt" => date('Y-m-d\TH:i:s.vP'),
        "events" => $data
    ];
    file_put_contents('bulk_events.json', json_encode($payload, JSON_PRETTY_PRINT));
    echo json_encode(["status" => "success"]);
} else {
    http_response_code(400);
    echo json_encode(["status" => "error"]);
}
?>
