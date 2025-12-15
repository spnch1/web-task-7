<?php
date_default_timezone_set('Europe/Kiev');

$immediateLogs = [];
if (file_exists('server_events.jsonl')) {
    $lines = file('server_events.jsonl', FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    foreach ($lines as $line) {
        $immediateLogs[] = json_decode($line, true);
    }
}

$bulkLogs = [];
$bulkMetadata = [];
if (file_exists('bulk_events.json')) {
    $content = json_decode(file_get_contents('bulk_events.json'), true);
    if (isset($content['events'])) {
        $bulkLogs = $content['events'];
        $bulkMetadata = $content['receivedAt'] ?? '';
    }
}

function renderTable($title, $logs, $isImmediate) {
    if (empty($logs)) return "<p>No logs for $title</p>";
    
    $html = "<h3>$title</h3><table border='1' style='width:100%; border-collapse: collapse; font-size: 0.8em;'>";
    $html .= "<tr><th>ID</th><th>Message</th><th>Client Time</th><th>" . ($isImmediate ? "Server Time" : "LS Save Time") . "</th></tr>";
    
    foreach ($logs as $log) {
        $html .= "<tr>";
        $html .= "<td>" . ($log['id'] ?? '?') . "</td>";
        $html .= "<td>" . htmlspecialchars($log['message'] ?? '') . "</td>";
        $html .= "<td>" . ($log['clientTime'] ?? '') . "</td>";
        $html .= "<td>" . ($isImmediate ? ($log['serverTime'] ?? '') : ($log['lsSaveTime'] ?? '')) . "</td>";
        $html .= "</tr>";
    }
    $html .= "</table>";
    return $html;
}

echo "<div style='display: flex; gap: 20px;'>";
echo "<div style='flex: 1;'>" . renderTable("Method 1: Immediate Server Logs", $immediateLogs, true) . "</div>";
echo "<div style='flex: 1;'>" . renderTable("Method 2: LocalStorage Bulk Logs", $bulkLogs, false) . "</div>";
echo "</div>";

echo "<hr>";
echo "<h4>Analysis</h4>";
echo "<p>Total Immediate Events: " . count($immediateLogs) . "</p>";
echo "<p>Total Bulk Events: " . count($bulkLogs) . "</p>";

if (!empty($immediateLogs)) {
    $first = $immediateLogs[0];
    $last = end($immediateLogs);
    
    $cStart = new DateTime($first['clientTime']);
    $sStart = new DateTime($first['serverTime']);
    $diff = $cStart->diff($sStart);
    
    echo "<p>Initial Time Lag (Client vs Server): " . $diff->format('%s.%f seconds') . "</p>";
}
?>
