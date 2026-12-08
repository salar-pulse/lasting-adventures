<?php
require dirname(__DIR__) . '/plugin/includes/class-la-format.php';

$mode = $argv[1] ?? 'trip';
$html = file_get_contents($argv[2]);
$name = $argv[3] ?? '';
if ($mode === 'faq') {
	$result = LA_Format::faq($html);
} elseif ($mode === 'hub') {
	$result = LA_Format::hub_page($html, $name);
} else {
	$result = LA_Format::trip($html, $name);
}
echo json_encode($result, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
