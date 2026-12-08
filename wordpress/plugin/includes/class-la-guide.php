<?php

class LA_Guide {
	public static function register(): void {
		add_action('rest_api_init', function () {
			register_rest_route('lasting/v1', '/guide', [
				'methods' => 'POST',
				'permission_callback' => '__return_true',
				'callback' => [self::class, 'answer'],
			]);
		});
		add_action('save_post_page', [self::class, 'forget_passages']);
	}

	public static function forget_passages(): void {
		delete_transient('la_guide_passages');
	}

	public static function answer(WP_REST_Request $request): WP_REST_Response {
		$key = defined('LA_OPENAI_API_KEY') ? trim((string) LA_OPENAI_API_KEY) : '';
		if ($key === '') {
			return new WP_REST_Response(['error' => 'The guide is not available right now.'], 503);
		}
		$ip = self::ip();
		if (!self::allowed($ip)) {
			return new WP_REST_Response(['error' => 'The guide needs a short pause. Try again in a few minutes.'], 429);
		}
		$body = $request->get_json_params();
		if (!is_array($body)) {
			return new WP_REST_Response(['error' => 'That request could not be read.'], 400);
		}
		$history = [];
		foreach (array_slice($body['messages'] ?? [], -8) as $message) {
			$role = $message['role'] ?? '';
			if ($role !== 'user' && $role !== 'assistant') {
				continue;
			}
			$content = self::clip($message['content'] ?? '', 2000);
			if ($content !== '') {
				$history[] = ['role' => $role, 'content' => $content];
			}
		}
		$latest = '';
		for ($i = count($history) - 1; $i >= 0; $i--) {
			if ($history[$i]['role'] === 'user') {
				$latest = $history[$i]['content'];
				break;
			}
		}
		if ($latest === '') {
			return new WP_REST_Response(['error' => 'Ask a question first.'], 400);
		}
		$notes = self::clip($body['notes'] ?? '', 6000);
		$page = self::clip($body['page'] ?? '', 200);
		$material = self::material($latest . "\n" . $notes, $page);
		$question = $notes !== '' ? $latest . "\n\nNotes to summarize:\n" . $notes : $latest;
		$messages = [
			[
				'role' => 'system',
				'content' => implode("\n", [
					'You are the Lasting Adventures guide, a national park trip planner. Help the person build an adventure, summarize notes they paste, give direction, and point them at a real trip they can book.',
					'Use only the catalog and the excerpts. Never invent prices, ages, coupon codes, departure dates, or permit claims. If a fact is not in the material, say the Groveland office can confirm it.',
					'Recommend at most three trips. Every trip you name must appear in picks, using the trip id from the catalog.',
					'Write reply in short plain sentences. No markdown, no headings, no links.',
					'Return JSON: {"reply":"string","picks":[{"id":"catalog id","why":"one sentence"}]}',
					'',
					$material['catalog'],
				]),
			],
			['role' => 'system', 'content' => $material['excerpts'] !== '' ? $material['excerpts'] : 'No page excerpt matched this question.'],
		];
		if (count($history) > 1) {
			$messages = array_merge($messages, array_slice($history, 0, -1));
		}
		$messages[] = ['role' => 'user', 'content' => $question];
		$response = wp_remote_post('https://api.openai.com/v1/chat/completions', [
			'timeout' => 40,
			'headers' => [
				'Authorization' => 'Bearer ' . $key,
				'Content-Type' => 'application/json',
			],
			'body' => wp_json_encode([
				'model' => 'gpt-4.1-mini',
				'temperature' => 0.2,
				'response_format' => ['type' => 'json_object'],
				'messages' => $messages,
			]),
		]);
		if (is_wp_error($response) || wp_remote_retrieve_response_code($response) >= 300) {
			return new WP_REST_Response(['error' => 'The guide could not answer just now.'], 502);
		}
		$payload = json_decode((string) wp_remote_retrieve_body($response), true);
		$content = $payload['choices'][0]['message']['content'] ?? '';
		$parsed = json_decode($content, true);
		if (!is_array($parsed)) {
			$parsed = ['reply' => $content];
		}
		$reply = self::clip($parsed['reply'] ?? '', 1800);
		if ($reply === '') {
			return new WP_REST_Response(['error' => 'The guide did not return an answer.'], 502);
		}
		return new WP_REST_Response([
			'reply' => $reply,
			'picks' => self::picks($material['trips'], $parsed['picks'] ?? []),
		]);
	}

	public static function material(string $question, string $page_path): array {
		$org = LA_Content::org();
		$ref = LA_Content::reference();
		$excluded = self::excluded_paths();
		$trips = array_values(array_filter(LA_Content::trips(), fn($trip) => !isset($excluded[LA_Content::normalize($trip['path'])])));
		$sources = array_values(array_filter(self::sources(), fn($source) => !empty($source['included']) && trim((string) ($source['body'] ?? '')) !== ''));
		$lines = [
			$org['legalName'] . ', ' . $org['nonprofit'] . ', guiding since ' . $org['founded'] . '. Phone ' . $org['phoneDisplay'] . '. Email ' . $org['email'] . '. ' . $org['street'] . ', ' . $org['locality'] . ', ' . $org['region'] . ' ' . $org['postalCode'] . '.',
			$org['permitLine'],
			$org['reviews'],
		];
		foreach ($ref['bookingPolicies'] as $policy) {
			$lines[] = $policy['title'] . ': ' . $policy['text'];
		}
		$lines[] = 'Do not invent departure dates, coupon codes, permit guarantees, ages, or prices that are not in this catalog.';
		$lines[] = 'Only recommend trips listed under TRIPS. Pages left out of the knowledge list are not available.';
		$lines[] = '';
		$lines[] = 'TRIPS';
		foreach ($trips as $trip) {
			$lines[] = self::trip_line($trip);
		}
		$lines[] = '';
		$lines[] = 'PAGES';
		foreach (self::page_index() as $row) {
			if (isset($excluded[$row['path']])) {
				continue;
			}
			$lines[] = $row['path'] . ' | ' . $row['title'] . ' | ' . $row['description'];
		}
		if ($sources) {
			$lines[] = '';
			$lines[] = 'ADDED NOTES';
			foreach ($sources as $source) {
				$lines[] = $source['title'] . ' | ' . (($source['kind'] ?? '') === 'link' ? $source['url'] : 'office document');
			}
		}
		$needles = self::terms($question . ' ' . $page_path);
		$ranked = [];
		foreach (self::passages() as $passage) {
			if (isset($excluded[$passage['path']])) {
				continue;
			}
			$score = self::score($passage, $needles);
			if (LA_Content::normalize($page_path) === $passage['path']) {
				$score += 5;
			}
			if ($score > 0) {
				$ranked[] = ['passage' => $passage, 'score' => $score];
			}
		}
		usort($ranked, fn($a, $b) => $b['score'] <=> $a['score']);
		$ranked = array_slice($ranked, 0, 4);
		$current = LA_Content::normalize($page_path);
		$on_trip = null;
		foreach ($trips as $trip) {
			if ($trip['path'] === $current) {
				$on_trip = $trip;
				break;
			}
		}
		$bits = [];
		if ($on_trip) {
			$bits[] = 'The person is on the ' . $on_trip['name'] . ' page (' . trailingslashit($on_trip['path']) . ').';
		} elseif ($current !== '' && $current !== '/') {
			$bits[] = 'The person is on ' . $current . '.';
		} else {
			$bits[] = 'The person is on the homepage.';
		}
		foreach ($ranked as $item) {
			$bits[] = $item['passage']['title'] . ' (' . $item['passage']['path'] . '): ' . self::excerpt($item['passage']['text'], $needles);
		}
		$budget = 8000;
		foreach ($sources as $source) {
			if ($budget <= 0) {
				break;
			}
			$bit = substr(self::excerpt($source['body'], $needles), 0, min(1800, $budget));
			$bits[] = $source['title'] . ': ' . $bit;
			$budget -= strlen($bit);
		}
		return ['catalog' => implode("\n", $lines), 'excerpts' => implode("\n\n", $bits), 'trips' => $trips];
	}

	public static function picks(array $trips, array $raw): array {
		$seen = [];
		$picks = [];
		foreach ($raw as $item) {
			if (!is_array($item)) {
				continue;
			}
			$id = strtolower(trim((string) ($item['id'] ?? '')));
			$why = trim((string) ($item['why'] ?? ''));
			$trip = null;
			foreach ($trips as $candidate) {
				if (strtolower($candidate['id']) === $id || strtolower($candidate['name']) === $id) {
					$trip = $candidate;
					break;
				}
			}
			if (!$trip || isset($seen[$trip['id']])) {
				continue;
			}
			$seen[$trip['id']] = true;
			$labels = LA_Content::labels();
			$picks[] = [
				'id' => $trip['id'],
				'name' => $trip['name'],
				'path' => LA_Content::href($trip['path']),
				'why' => $why !== '' ? $why : $trip['summary'],
				'price' => LA_Content::price_label($trip),
				'priceNote' => LA_Content::price_note($trip),
				'detail' => ($labels['destination'][$trip['destination']] ?? '') . ' · ' . LA_Content::duration($trip) . ' · ' . ($trip['difficulty'] ? ($labels['difficulty'][$trip['difficulty']] ?? 'Level varies') : 'Level varies'),
				'xolaId' => $trip['xolaId'],
				'xolaOptions' => array_slice($trip['xolaOptions'], 0, 3),
				'requestHref' => LA_Content::request_href($trip['id']),
			];
			if (count($picks) === 3) {
				break;
			}
		}
		return $picks;
	}

	public static function sources(): array {
		$sources = get_option('la_guide_sources', []);
		return is_array($sources) ? $sources : [];
	}

	public static function read_public_page(string $input): string {
		$url = $input;
		for ($hop = 0; $hop < 3; $hop++) {
			$parts = wp_parse_url($url);
			if (!$parts || !in_array($parts['scheme'] ?? '', ['http', 'https'], true)) {
				throw new InvalidArgumentException('Enter a full link, starting with https://.');
			}
			if (self::is_private_host($parts['host'] ?? '')) {
				throw new InvalidArgumentException('That address cannot be added.');
			}
			$response = wp_remote_get($url, [
				'timeout' => 8,
				'redirection' => 0,
				'headers' => ['Accept' => 'text/html,text/plain', 'User-Agent' => 'LastingAdventuresStudio/1.0'],
			]);
			if (is_wp_error($response)) {
				throw new InvalidArgumentException('That link could not be read.');
			}
			$code = (int) wp_remote_retrieve_response_code($response);
			if (in_array($code, [301, 302, 303, 307, 308], true)) {
				$location = wp_remote_retrieve_header($response, 'location');
				if (!$location) {
					throw new InvalidArgumentException('That link redirected without a destination.');
				}
				$url = self::resolve_url($url, $location);
				continue;
			}
			if ($code < 200 || $code >= 300) {
				throw new InvalidArgumentException('That link could not be read.');
			}
			$text = wp_strip_all_tags((string) wp_remote_retrieve_body($response));
			$text = trim(preg_replace('/\s+/', ' ', $text) ?? '');
			if ($text === '') {
				throw new InvalidArgumentException('That page had no text to keep.');
			}
			return mb_substr($text, 0, 20000);
		}
		throw new InvalidArgumentException('That link redirected too many times.');
	}

	private static function trip_line(array $trip): string {
		$labels = LA_Content::labels();
		$ages = !empty($trip['ageMin']) && !empty($trip['ageMax']) ? 'ages ' . $trip['ageMin'] . '-' . $trip['ageMax'] : 'ages not listed';
		$audience = $trip['audience'] ? implode(', ', array_map(fn($id) => $labels['audience'][$id] ?? $id, $trip['audience'])) : 'not listed';
		$book = $trip['xolaId'] || $trip['xolaOptions'] ? 'book in checkout' : ($trip['booking'] === 'private' ? 'private, office quotes' : 'request dates');
		return implode(' | ', array_filter([
			$trip['id'],
			$trip['name'],
			trailingslashit($trip['path']),
			$labels['destination'][$trip['destination']] ?? '',
			$labels['type'][$trip['type']] ?? '',
			LA_Content::duration($trip),
			$trip['miles'] !== null ? LA_Content::miles($trip['miles']) : 'miles vary',
			$trip['difficulty'] ? ($labels['difficulty'][$trip['difficulty']] ?? '') : 'difficulty not rated',
			LA_Content::price_label($trip) . ' ' . LA_Content::price_note($trip),
			$ages,
			$audience,
			$trip['halfDome'] ? 'includes Half Dome' : 'no Half Dome',
			$trip['fit'],
			$book,
			$trip['summary'],
		]));
	}

	private static function page_index(): array {
		$posts = get_posts(['post_type' => 'page', 'post_status' => 'publish', 'posts_per_page' => -1]);
		$rows = [];
		foreach ($posts as $post) {
			$rows[] = [
				'path' => LA_Content::source_path($post->ID),
				'title' => get_the_title($post),
				'description' => (string) (get_post_meta($post->ID, 'la_seo_description', true) ?: wp_trim_words(wp_strip_all_tags($post->post_content), 40, '')),
			];
		}
		return $rows;
	}

	private static function passages(): array {
		$cached = get_transient('la_guide_passages');
		if (is_array($cached)) {
			return $cached;
		}
		$rows = [];
		foreach (get_posts(['post_type' => 'page', 'post_status' => 'publish', 'posts_per_page' => -1]) as $post) {
			$text = trim(preg_replace('/\s+/', ' ', wp_strip_all_tags($post->post_content)) ?? '');
			if ($text === '') {
				continue;
			}
			$rows[] = [
				'path' => LA_Content::source_path($post->ID),
				'title' => get_the_title($post),
				'text' => mb_substr($text, 0, 12000),
			];
		}
		set_transient('la_guide_passages', $rows, 10 * MINUTE_IN_SECONDS);
		return $rows;
	}

	private static function excluded_paths(): array {
		$set = [];
		foreach (get_posts(['post_type' => 'page', 'post_status' => 'any', 'posts_per_page' => -1, 'meta_key' => 'la_guide_include', 'meta_value' => '0', 'fields' => 'ids']) as $id) {
			$set[LA_Content::source_path((int) $id)] = true;
		}
		return $set;
	}

	private static function terms(string $value): array {
		preg_match_all('/[a-z0-9]{3,}/', strtolower($value), $matches);
		$stop = array_flip(['the', 'and', 'for', 'with', 'that', 'this', 'from', 'your', 'have', 'what', 'when', 'where', 'which', 'about', 'into', 'trip', 'trips', 'want', 'need', 'looking', 'please']);
		return array_values(array_filter($matches[0], fn($term) => !isset($stop[$term])));
	}

	private static function score(array $passage, array $needles): int {
		$hay = strtolower($passage['title'] . ' ' . $passage['path'] . ' ' . $passage['text']);
		$score = 0;
		foreach ($needles as $term) {
			if (str_contains($hay, $term)) {
				$score++;
			}
		}
		return $score;
	}

	private static function excerpt(string $text, array $needles): string {
		$lower = strtolower($text);
		$at = -1;
		foreach ($needles as $needle) {
			$found = strpos($lower, $needle);
			if ($found !== false) {
				$at = $found;
				break;
			}
		}
		if ($at < 0) {
			return mb_substr($text, 0, 700);
		}
		$start = max(0, $at - 180);
		return mb_substr($text, $start, 700);
	}

	private static function allowed(string $ip): bool {
		$key = 'la_guide_' . md5($ip);
		$now = time();
		$recent = array_values(array_filter((array) get_transient($key), fn($time) => $now - (int) $time < 600));
		if (count($recent) >= 30) {
			return false;
		}
		$recent[] = $now;
		set_transient($key, $recent, 600);
		return true;
	}

	private static function ip(): string {
		$forwarded = $_SERVER['HTTP_X_FORWARDED_FOR'] ?? '';
		if ($forwarded) {
			return trim(explode(',', $forwarded)[0]);
		}
		return $_SERVER['REMOTE_ADDR'] ?? 'local';
	}

	private static function clip($value, int $max): string {
		$text = trim(preg_replace('/\s+/', ' ', (string) $value) ?? '');
		return mb_substr($text, 0, $max);
	}

	private static function is_private_host(string $host): bool {
		$name = strtolower(trim($host, '[]'));
		if ($name === 'localhost' || str_ends_with($name, '.local') || str_ends_with($name, '.internal') || $name === 'metadata.google.internal') {
			return true;
		}
		if (filter_var($name, FILTER_VALIDATE_IP, FILTER_FLAG_IPV4)) {
			return !filter_var($name, FILTER_VALIDATE_IP, FILTER_FLAG_IPV4 | FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE);
		}
		if ($name === '::1' || str_starts_with($name, 'fc') || str_starts_with($name, 'fd') || str_starts_with($name, 'fe80')) {
			return true;
		}
		return false;
	}

	private static function resolve_url(string $base, string $location): string {
		if (preg_match('#^https?://#i', $location)) {
			return $location;
		}
		$parts = wp_parse_url($base);
		$origin = ($parts['scheme'] ?? 'https') . '://' . ($parts['host'] ?? '');
		if (str_starts_with($location, '/')) {
			return $origin . $location;
		}
		$dir = isset($parts['path']) ? preg_replace('#/[^/]*$#', '/', $parts['path']) : '/';
		return $origin . $dir . $location;
	}
}
