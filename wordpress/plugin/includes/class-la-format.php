<?php
/**
 * Ports of the trip, FAQ, and hub HTML formatters.
 * No WordPress calls, so the same file can be checked from the CLI.
 */

class LA_Format {
	private const LABEL = '/^(availability|duration|mileage & difficulty|length|price|cost|per person|departure info|departs from|meeting time|meeting location)$/i';
	private const SMALL = ['a', 'an', 'the', 'and', 'or', 'but', 'for', 'nor', 'on', 'at', 'to', 'from', 'by', 'of', 'in', 'with', 'as', 'if'];

	public static function trip(string $html, string $trip_name): array {
		$blocks = self::parse(self::space_sentences($html));
		if (!$blocks) {
			return ['sections' => [], 'reviews' => []];
		}

		$removed = '';
		if (($blocks[0]['tag'] ?? '') === 'h2' && (self::same_name($blocks[0]['text'], $trip_name) || ($blocks[1]['tag'] ?? '') === 'h2')) {
			$removed = $blocks[0]['text'];
			array_shift($blocks);
		}
		if (($blocks[0]['tag'] ?? '') === 'h2' && !preg_match('/what our clients say/i', $blocks[0]['text'])) {
			$blocks[0] = [
				'tag' => 'p',
				'html' => '<p class="dek" id="trip-story">' . self::inner($blocks[0]['html']) . '</p>',
				'text' => $blocks[0]['text'],
			];
		}

		$blocks = array_values(array_filter($blocks, function ($block, $index) {
			if ($index > 3 || $block['tag'] !== 'ul') {
				return true;
			}
			preg_match_all('/<li\b[^>]*>([\s\S]*?)<\/li>/i', $block['html'], $items);
			return !(count($items[0]) === 1 && preg_match('/national park$/i', self::text_of($items[1][0])));
		}, ARRAY_FILTER_USE_BOTH));

		$gallery = null;
		foreach ($blocks as $index => $block) {
			if ($block['tag'] === 'div' && preg_match('/class="gallery"/', $block['html'])) {
				$gallery = $block;
				array_splice($blocks, $index, 1);
				break;
			}
		}

		$next = [];
		$count = count($blocks);
		for ($i = 0; $i < $count; $i++) {
			$block = $blocks[$i];

			if (preg_match('/^trip highlights:?$/i', $block['text'])) {
				$chips = [];
				$cursor = $i + 1;
				while ($cursor < $count && $blocks[$cursor]['tag'] === 'h4') {
					$chips[] = self::inner($blocks[$cursor]['html']);
					$cursor++;
				}
				if ($chips) {
					$html_chips = '<ul class="highlights">' . implode('', array_map(fn($chip) => '<li>' . $chip . '</li>', $chips)) . '</ul>';
					$next[] = ['tag' => 'ul', 'html' => $html_chips, 'text' => self::text_of(implode(' ', $chips))];
					$i = $cursor - 1;
					continue;
				}
			}

			if (self::label_of($block)) {
				$rows = [];
				$notes = [];
				$cursor = $i;
				while ($cursor < $count) {
					if (self::is_aside($blocks[$cursor])) {
						$notes[] = self::inner($blocks[$cursor]['html']);
						$cursor++;
						continue;
					}
					if (!self::label_of($blocks[$cursor])) {
						break;
					}
					$label = self::label_of($blocks[$cursor]) ?? '';
					$cursor++;
					$values = [];
					while (
						$cursor < $count
						&& !self::label_of($blocks[$cursor])
						&& !self::is_aside($blocks[$cursor])
						&& self::is_short($blocks[$cursor])
					) {
						if (!preg_match('/^check availability/i', $blocks[$cursor]['text']) && !preg_match('/\bbook now$/i', $blocks[$cursor]['text'])) {
							$values[] = self::inner($blocks[$cursor]['html']);
						}
						$cursor++;
					}
					if (preg_match('/^per person$/i', $label) && !$values && $rows) {
						$last = count($rows) - 1;
						$slot = count($rows[$last]['values']) - 1;
						$rows[$last]['values'][$slot] .= ' <span class="per">per person</span>';
					} elseif ($values) {
						$rows[] = ['label' => $label, 'values' => $values];
					}
				}
				while (
					$cursor < $count
					&& $blocks[$cursor]['tag'] === 'p'
					&& (preg_match('/^check availability/i', $blocks[$cursor]['text']) || preg_match('/\bbook now$/i', $blocks[$cursor]['text']))
				) {
					$cursor++;
				}
				$sheet = self::spec_html($rows, $notes);
				if ($sheet !== '') {
					$next[] = ['tag' => 'dl', 'html' => $sheet, 'text' => self::text_of($sheet)];
				}
				$i = $cursor - 1;
				continue;
			}

			if (
				($block['tag'] === 'h2' || $block['tag'] === 'h3')
				&& (self::same_name($block['text'], $trip_name) || ($removed !== '' && self::same_name($block['text'], $removed)))
			) {
				continue;
			}

			$repeated = $block['tag'] === 'p' ? self::repeated_heading($block['text']) : null;
			if ($repeated) {
				$follow = $blocks[$i + 1] ?? null;
				if (preg_match('/risk-free booking|lifetime credit|free date changes/i', $repeated) && ($follow['tag'] ?? '') === 'p') {
					$next[] = [
						'tag' => 'section',
						'html' => '<section class="policy"><h3>' . self::escape_text($repeated) . '</h3><p>' . self::inner($follow['html']) . '</p></section>',
						'text' => $repeated . ' ' . $follow['text'],
					];
					$i++;
				} else {
					$next[] = ['tag' => 'h3', 'html' => '<h3>' . self::escape_text($repeated) . '</h3>', 'text' => $repeated];
				}
				continue;
			}

			if (preg_match('/^check availability/i', $block['text']) || preg_match('/^book now$/i', $block['text'])) {
				continue;
			}

			if ($block['tag'] === 'h3' && preg_match('/^join us for a guided tour$/i', $block['text'])) {
				$cursor = $i + 1;
				while ($cursor < $count && $blocks[$cursor]['tag'] === 'p' && mb_strlen($blocks[$cursor]['text']) < 80) {
					$cursor++;
				}
				$i = $cursor - 1;
				continue;
			}

			if ($block['tag'] === 'p' && preg_match("/^today['’]s mileage/iu", $block['text'])) {
				$next[] = ['tag' => 'p', 'html' => '<p class="mileage">' . self::inner($block['html']) . '</p>', 'text' => $block['text']];
				continue;
			}
			if ($block['tag'] === 'p' && preg_match('/^this is a sample itinerary/i', $block['text'])) {
				$next[] = ['tag' => 'p', 'html' => '<p class="note">' . self::inner($block['html']) . '</p>', 'text' => $block['text']];
				continue;
			}
			if ($block['tag'] === 'p' && preg_match('/^(meeting location|high point):/i', $block['text'])) {
				$next[] = ['tag' => 'p', 'html' => '<p class="meet">' . self::inner($block['html']) . '</p>', 'text' => $block['text']];
				continue;
			}
			if ($block['tag'] === 'h4' && preg_match('/^day \d+/i', $block['text'])) {
				$next[] = ['tag' => 'h4', 'html' => '<h4 class="day">' . self::inner($block['html']) . '</h4>', 'text' => $block['text']];
				continue;
			}
			if ($block['tag'] === 'h3' && preg_match('/risk-free booking|lifetime credit|free date changes/i', $block['text']) && ($blocks[$i + 1]['tag'] ?? '') === 'p') {
				$copy = $blocks[$i + 1];
				$next[] = [
					'tag' => 'section',
					'html' => '<section class="policy"><h3>' . self::inner($block['html']) . '</h3><p>' . self::inner($copy['html']) . '</p></section>',
					'text' => $block['text'] . ' ' . $copy['text'],
				];
				$i++;
				continue;
			}
			if ($block['tag'] === 'h4' && preg_match('/departure dates|retreat dates/i', $block['text'])) {
				$tag = $block['tag'];
				$next[] = ['tag' => $tag, 'html' => '<' . $tag . ' class="when">' . self::inner($block['html']) . '</' . $tag . '>', 'text' => $block['text']];
				continue;
			}
			if ($block['tag'] === 'h3' && str_ends_with($block['text'], '?')) {
				$chunk = [$block];
				$cursor = $i + 1;
				while ($cursor < $count && $blocks[$cursor]['tag'] !== 'h2' && $blocks[$cursor]['tag'] !== 'h3') {
					$chunk[] = $blocks[$cursor];
					$cursor++;
				}
				$body = implode('', array_map(fn($item) => $item['html'], self::merge_lists(array_slice($chunk, 1))));
				$next[] = ['tag' => 'div', 'html' => '<div class="qa">' . $block['html'] . $body . '</div>', 'text' => self::text_of($block['html'] . $body)];
				$i = $cursor - 1;
				continue;
			}
			if ($block['tag'] === 'blockquote') {
				$quote = self::style_quote($block['html']);
				$next[] = ['tag' => 'blockquote', 'html' => $quote, 'text' => $block['text']];
				continue;
			}
			$next[] = $block;
		}

		$out = self::merge_lists(self::until_stable($next));
		if ($gallery) {
			$reviews_at = self::find_index($out, fn($block) => $block['tag'] === 'h2' && preg_match('/what our clients say/i', $block['text']));
			$spec_at = self::find_index($out, fn($block) => str_starts_with($block['html'], '<dl class="spec"'));
			$at = $reviews_at >= 0 ? $reviews_at : ($spec_at >= 0 ? $spec_at + 1 : count($out));
			array_splice($out, $at, 0, [$gallery]);
		}
		$pulled = self::take_reviews($out);
		$sections = self::segment($pulled['blocks']);
		foreach ($sections as &$section) {
			if ($section['kind'] === 'html' && !str_contains($section['html'], 'id="trip-story"')) {
				$section['html'] = str_replace('<ul class="highlights">', '<ul class="highlights" id="trip-story">', $section['html']);
				break;
			}
		}
		unset($section);
		return ['sections' => $sections, 'reviews' => $pulled['reviews']];
	}

	public static function faq(string $html): array {
		$blocks = self::parse(self::space_sentences($html));
		$titles = [];
		foreach ($blocks as $block) {
			if ($block['tag'] === 'h2' && !preg_match('/^faq$/i', $block['text'])) {
				$titles[] = $block['text'];
			}
		}
		$intro = [];
		$groups = [];
		$group = null;
		$question = '';
		$parts = [];
		$flush = function () use (&$group, &$question, &$parts) {
			if ($group && $question !== '') {
				$group['items'][] = ['question' => $question, 'answer' => implode('', $parts)];
			}
			$question = '';
			$parts = [];
		};
		foreach ($blocks as $block) {
			if ($block['tag'] === 'h2') {
				$flush();
				if ($group) {
					$groups[array_key_last($groups)] = $group;
				}
				if (preg_match('/^faq$/i', $block['text'])) {
					$group = null;
					continue;
				}
				$group = [
					'id' => trim(preg_replace('/[^a-z0-9]+/', '-', strtolower($block['text'])) ?? '', '-'),
					'title' => $block['text'],
					'items' => [],
				];
				$groups[] = $group;
				continue;
			}
			if ($block['tag'] === 'h3') {
				$flush();
				if ($group) {
					$groups[array_key_last($groups)] = $group;
				}
				$question = self::readable_title($block['text']);
				continue;
			}
			if ($question !== '' && $group) {
				$parts[] = $block['html'];
				continue;
			}
			if (!self::is_section_index($block['text'], $titles)) {
				$intro[] = $block['html'];
			}
		}
		$flush();
		if ($group) {
			$groups[array_key_last($groups)] = $group;
		}
		return [
			'intro' => implode('', $intro),
			'groups' => array_values(array_filter($groups, fn($item) => count($item['items']) > 0)),
		];
	}

	public static function hub_page(string $html, string $title = ''): array {
		$formatted = self::hub_body($html, $title);
		if (!preg_match('/<img\b[^>]*>/i', $formatted, $tag)) {
			return ['html' => $formatted, 'image' => null];
		}
		$src = '';
		$alt = '';
		if (preg_match('/\ssrc="([^"]+)"/i', $tag[0], $src_match)) {
			$src = $src_match[1];
		}
		if (preg_match('/\salt="([^"]*)"/i', $tag[0], $alt_match)) {
			$alt = $alt_match[1];
		}
		if ($src === '') {
			return ['html' => $formatted, 'image' => null];
		}
		$next = preg_replace('/<div class="gallery">\s*<\/div>/i', '', str_replace($tag[0], '', $formatted)) ?? $formatted;
		return ['html' => $next, 'image' => ['src' => self::full_size($src), 'alt' => $alt]];
	}

	private static function hub_body(string $html, string $title): string {
		$blocks = self::parse(self::space_sentences($html));
		if (!$blocks) {
			return $html;
		}
		if (($blocks[0]['tag'] ?? '') === 'h2' && ($blocks[1]['tag'] ?? '') === 'h2') {
			array_shift($blocks);
		}
		$blocks = array_values(array_filter($blocks, function ($block) use ($title) {
			if ($block['tag'] === 'h4' && preg_match('/^learn more:?$/i', $block['text'])) {
				return false;
			}
			if (preg_match('/^(trip filters|find trips|view trips|filters)$/i', $block['text'])) {
				return false;
			}
			if ($block['tag'] === 'h2' && $title !== '' && self::fold($block['text']) === self::fold($title)) {
				return false;
			}
			return true;
		}));
		$seen = [];
		$flat = [];
		foreach ($blocks as $block) {
			if (!in_array($block['tag'], ['h2', 'h3', 'h4'], true)) {
				$flat[] = $block;
				continue;
			}
			$text = self::readable_title($block['text']);
			$key = self::fold($text);
			if ($block['tag'] === 'h2' && isset($seen[$key])) {
				continue;
			}
			$seen[$key] = true;
			$flat[] = self::heading_block($block, $block['tag'], $text);
		}
		$blocks = $flat;
		$has_prose = false;
		foreach ($blocks as $block) {
			if (in_array($block['tag'], ['p', 'ul', 'ol', 'blockquote'], true)) {
				$has_prose = true;
				break;
			}
		}
		if (($blocks[0]['tag'] ?? '') === 'h2' && (mb_strlen($blocks[0]['text']) <= 48 || !$has_prose)) {
			$blocks[0] = self::heading_block($blocks[0], 'p', self::readable_title($blocks[0]['text']));
		}
		if (!$blocks) {
			return '';
		}
		$blocks = array_map(fn($block) => self::button_for($block) ?? $block, $blocks);
		$blocks = self::cluster($blocks, fn($block) => self::is_photo($block), fn($group) => self::gallery_block($group));
		$blocks = self::cluster($blocks, fn($block) => $block['tag'] === 'ul' || $block['tag'] === 'ol', fn($group) => self::merged_list($group));
		$blocks = self::cluster($blocks, fn($block) => self::is_fact($block['text']), fn($group) => self::facts_block($group));
		$offered = [];
		$count = count($blocks);
		for ($i = 0; $i < $count; $i++) {
			if ($blocks[$i]['tag'] !== 'h3') {
				$offered[] = $blocks[$i];
				continue;
			}
			$group = [$blocks[$i]];
			while ($i + 1 < $count && $blocks[$i + 1]['tag'] !== 'h2' && $blocks[$i + 1]['tag'] !== 'h3') {
				$i++;
				$group[] = $blocks[$i];
			}
			$offered[] = [
				'tag' => 'section',
				'html' => '<section class="offer">' . implode('', array_map(fn($item) => $item['html'], $group)) . '</section>',
				'text' => '',
			];
		}
		return implode('', array_map(fn($block) => $block['html'], $offered));
	}

	private static function parse(string $html): array {
		preg_match_all('/<(h2|h3|h4|p|ul|ol|blockquote|div|table)\b[^>]*>[\s\S]*?<\/\1>/i', $html, $matches);
		$blocks = [];
		foreach ($matches[0] as $full) {
			preg_match('/^<([a-z0-9]+)/i', $full, $tag);
			$blocks[] = ['tag' => strtolower($tag[1] ?? 'p'), 'html' => $full, 'text' => self::text_of($full)];
		}
		return $blocks;
	}

	private static function text_of(string $html): string {
		$text = preg_replace('/<br\s*\/?>/i', ' ', $html) ?? $html;
		$text = preg_replace('/<[^>]+>/', ' ', $text) ?? $text;
		$text = str_replace(
			['&amp;', '&nbsp;', '&#8217;', '&rsquo;', '&#8216;', '&lsquo;', '&#8220;', '&ldquo;', '&#8221;', '&rdquo;', '&#8211;', '&ndash;', '&quot;'],
			['&', ' ', "'", "'", "'", "'", '"', '"', '"', '"', '–', '–', '"'],
			$text
		);
		return trim(preg_replace('/\s+/', ' ', $text) ?? $text);
	}

	private static function inner(string $html): string {
		return preg_replace('/<\/[^>]+>$/', '', preg_replace('/^<[^>]+>/', '', $html) ?? $html) ?? $html;
	}

	private static function escape_text(string $text): string {
		return str_replace(['&', '<', '>'], ['&amp;', '&lt;', '&gt;'], $text);
	}

	private static function space_sentences(string $html): string {
		return preg_replace('/([a-z][.!?])([A-Z])/', '$1 $2', $html) ?? $html;
	}

	private static function fold(string $value): string {
		return preg_replace('/[^a-z0-9]+/', '', strtolower($value)) ?? '';
	}

	private static function same_name(string $text, string $name): bool {
		return self::fold($text) === self::fold($name);
	}

	private static function label_of(array $block): ?string {
		$text = trim(preg_replace('/:$/', '', $block['text']) ?? $block['text']);
		return preg_match(self::LABEL, $text) ? preg_replace('/:$/', '', $text) : null;
	}

	private static function is_aside(array $block): bool {
		return (bool) preg_match('/^all tours are private$/i', $block['text']);
	}

	private static function is_short(array $block): bool {
		if ($block['tag'] !== 'p' || self::is_aside($block) || self::repeated_heading($block['text'])) {
			return false;
		}
		if (mb_strlen($block['text']) > 90) {
			return false;
		}
		$stripped = preg_replace('/\b\d+\.\d+/', '', preg_replace('/\b[ap]\.m\./i', '', $block['text']) ?? $block['text']) ?? $block['text'];
		if (preg_match('/[a-z][.!?](\s|$)/i', $stripped) && mb_strlen($stripped) > 40) {
			return false;
		}
		return true;
	}

	private static function repeated_heading(string $text): ?string {
		$words = explode(' ', $text);
		$total = count($words);
		for ($i = 1; $i < $total; $i++) {
			$left = implode(' ', array_slice($words, 0, $i));
			$right = implode(' ', array_slice($words, $i));
			if (strlen($left) > 8 && $left === $right) {
				return $left;
			}
		}
		return null;
	}

	private static function style_quote(string $html): string {
		preg_match_all('/<p>/i', $html, $found);
		$total = count($found[0]);
		$index = 0;
		return preg_replace_callback('/<p>([\s\S]*?)<\/p>/i', function ($match) use (&$index, $total) {
			$at = $index;
			$index++;
			if ($total >= 3 && $at === 0) {
				return '<p class="title">' . $match[1] . '</p>';
			}
			if ($at === $total - 1) {
				return '<p class="who">' . $match[1] . '</p>';
			}
			return $match[0];
		}, $html) ?? $html;
	}

	private static function rank(string $tag): int {
		return match ($tag) {
			'h2' => 2,
			'h3' => 3,
			'h4' => 4,
			default => 0,
		};
	}

	private static function drop_empty(array $blocks): array {
		$kept = [];
		$count = count($blocks);
		for ($i = 0; $i < $count; $i++) {
			$block = $blocks[$i];
			$level = self::rank($block['tag']);
			if ($level) {
				$next = $i + 1;
				while ($next < $count && $blocks[$next]['text'] === '') {
					$next++;
				}
				$following = $blocks[$next] ?? null;
				if (!$following || (self::rank($following['tag']) > 0 && self::rank($following['tag']) <= $level)) {
					continue;
				}
			}
			$kept[] = $block;
		}
		return $kept;
	}

	private static function until_stable(array $blocks): array {
		$current = $blocks;
		for ($pass = 0; $pass < 6; $pass++) {
			$next = self::drop_empty($current);
			if (count($next) === count($current)) {
				return $next;
			}
			$current = $next;
		}
		return $current;
	}

	private static function merge_lists(array $blocks): array {
		$kept = [];
		foreach ($blocks as $block) {
			$previous = $kept ? $kept[count($kept) - 1] : null;
			if ($block['tag'] === 'ul' && ($previous['tag'] ?? '') === 'ul' && !preg_match('/class="highlights"/', $previous['html'])) {
				$html = preg_replace('/<\/ul>$/i', self::inner($block['html']) . '</ul>', $previous['html']) ?? $previous['html'];
				$kept[count($kept) - 1] = ['tag' => 'ul', 'html' => $html, 'text' => self::text_of($html)];
			} else {
				$kept[] = $block;
			}
		}
		return $kept;
	}

	private static function keep_row(string $label, array $values): bool {
		$plain = implode(' ', array_map(fn($value) => self::text_of($value), $values));
		if (preg_match('/^mileage/i', $label) || preg_match('/^length$/i', $label)) {
			return (bool) preg_match('/map|varies|\d+\s*[-–]\s*\d+/iu', $plain);
		}
		if (preg_match('/^price$/i', $label)) {
			foreach ($values as $value) {
				$clean = trim(preg_replace('/\s*per person$/i', '', self::text_of($value)) ?? '');
				if (!preg_match('/^\$[\d,]+$/', $clean)) {
					return true;
				}
			}
			return false;
		}
		return true;
	}

	private static function spec_html(array $rows, array $notes): string {
		$items = '';
		foreach ($rows as $row) {
			if (!self::keep_row($row['label'], $row['values'])) {
				continue;
			}
			$items .= '<div><dt>' . self::escape_text(preg_replace('/:$/', '', $row['label']) ?? $row['label']) . '</dt><dd>' . implode('<br/>', $row['values']) . '</dd></div>';
		}
		$extra = implode('', array_map(fn($note) => '<p class="spec-note">' . $note . '</p>', $notes));
		if ($items === '' && $extra === '') {
			return '';
		}
		return '<dl class="spec">' . $items . $extra . '</dl>';
	}

	private static function parse_quote(string $html): array {
		preg_match_all('/<p(?: class="([^"]*)")?>([\s\S]*?)<\/p>/i', $html, $paragraphs, PREG_SET_ORDER);
		$title = '';
		$who = '';
		$body = [];
		foreach ($paragraphs as $paragraph) {
			$kind = $paragraph[1] ?? '';
			if (str_contains($kind, 'title')) {
				$title = $paragraph[2];
			} elseif (str_contains($kind, 'who')) {
				$who = self::text_of($paragraph[2]);
			} else {
				$body[] = $paragraph[2];
			}
		}
		return ['title' => $title, 'quote' => implode('', array_map(fn($paragraph) => '<p>' . $paragraph . '</p>', $body)), 'who' => $who];
	}

	private static function segment(array $blocks): array {
		$sections = [];
		$buffer = [];
		$flush = function () use (&$buffer, &$sections) {
			$html = implode('', array_map(fn($item) => $item['html'], $buffer));
			$buffer = [];
			if (trim($html) !== '') {
				$sections[] = ['kind' => 'html', 'html' => $html];
			}
		};
		$count = count($blocks);
		for ($i = 0; $i < $count; $i++) {
			$block = $blocks[$i];
			if ($block['tag'] === 'h3' && preg_match('/departure dates/i', $block['text']) && preg_match('/class="when"/', $blocks[$i + 1]['html'] ?? '')) {
				$flush();
				$months = [];
				$cursor = $i + 1;
				while ($cursor < $count && preg_match('/class="when"/', $blocks[$cursor]['html'])) {
					$label = $blocks[$cursor]['text'];
					$cursor++;
					$dates = [];
					if (($blocks[$cursor]['tag'] ?? '') === 'ul') {
						preg_match_all('/<li\b[^>]*>([\s\S]*?)<\/li>/i', $blocks[$cursor]['html'], $items);
						$dates = array_map(fn($item) => self::text_of($item), $items[1]);
						$cursor++;
					}
					$months[] = ['label' => $label, 'dates' => $dates];
				}
				$sections[] = ['kind' => 'dates', 'id' => 'trip-dates', 'title' => $block['text'], 'months' => $months];
				$i = $cursor - 1;
				continue;
			}
			if ($block['tag'] === 'h4' && preg_match('/class="day"/', $block['html'])) {
				$note = '';
				if ($buffer && preg_match('/class="note"/', $buffer[count($buffer) - 1]['html'])) {
					$note = array_pop($buffer)['html'];
				}
				$flush();
				$days = [];
				while ($i < $count && $blocks[$i]['tag'] === 'h4' && preg_match('/class="day"/', $blocks[$i]['html'])) {
					$title = $blocks[$i]['text'];
					$parts = [];
					$meta = '';
					$i++;
					while ($i < $count && $blocks[$i]['tag'] === 'p' && !preg_match('/^other itinerary/i', $blocks[$i]['text'])) {
						if (preg_match('/class="mileage"/', $blocks[$i]['html'])) {
							$meta = preg_replace("/^today['’]s mileage\/elevation:\s*/iu", '', $blocks[$i]['text']) ?? $blocks[$i]['text'];
						}
						$parts[] = $blocks[$i]['html'];
						$i++;
					}
					$days[] = ['title' => $title, 'meta' => $meta, 'html' => implode('', $parts)];
				}
				$sections[] = ['kind' => 'days', 'id' => 'trip-days', 'note' => $note, 'days' => $days];
				$i--;
				continue;
			}
			if (preg_match('/class="qa"/', $block['html'])) {
				$flush();
				$items = [];
				while ($i < $count && preg_match('/class="qa"/', $blocks[$i]['html'])) {
					preg_match('/<h3>([\s\S]*?)<\/h3>/i', $blocks[$i]['html'], $question);
					$answer = preg_replace('/<h3>[\s\S]*?<\/h3>/i', '', preg_replace('/<\/div>$/i', '', preg_replace('/^<div class="qa">/i', '', $blocks[$i]['html']) ?? '') ?? '') ?? '';
					$items[] = ['question' => self::text_of($question[1] ?? ''), 'answer' => $answer];
					$i++;
				}
				$sections[] = ['kind' => 'faqs', 'id' => 'trip-questions', 'items' => $items];
				$i--;
				continue;
			}
			$buffer[] = $block;
		}
		$flush();
		return $sections;
	}

	private static function take_reviews(array $blocks): array {
		$start = self::find_index($blocks, fn($block) => $block['tag'] === 'h2' && preg_match('/what our clients say/i', $block['text']));
		if ($start < 0) {
			return ['blocks' => $blocks, 'reviews' => []];
		}
		$reviews = [];
		$end = $start + 1;
		while ($end < count($blocks) && $blocks[$end]['tag'] === 'blockquote') {
			$reviews[] = self::parse_quote($blocks[$end]['html']);
			$end++;
		}
		return ['blocks' => array_merge(array_slice($blocks, 0, $start), array_slice($blocks, $end)), 'reviews' => $reviews];
	}

	private static function find_index(array $blocks, callable $test): int {
		foreach ($blocks as $index => $block) {
			if ($test($block)) {
				return $index;
			}
		}
		return -1;
	}

	private static function readable_title(string $text): string {
		$letters = preg_replace('/[^A-Za-z]/', '', $text) ?? '';
		if (strlen($letters) < 2 || $letters !== strtoupper($letters)) {
			return $text;
		}
		$lower = strtolower($text);
		$count = 0;
		$result = preg_replace_callback("/[a-z0-9]+(?:['’][a-z0-9]+)*/u", function ($match) use ($lower) {
			$word = $match[0][0];
			$offset = $match[0][1];
			$before = substr($lower, 0, $offset);
			$starts = $offset === 0 || (preg_match('/[.!?]\s*$/', $before) && !preg_match('/\b(?:inc|mr|mrs|ms|dr|st|jr|sr|vs)\.\s*$/i', $before));
			$is_last = !preg_match('/[a-z]/i', substr($lower, $offset + strlen($word)));
			if (preg_match("/^i(?:['’]|$)/u", $word)) {
				return 'I' . substr($word, 1);
			}
			if (!$starts && !$is_last && in_array($word, self::SMALL, true)) {
				return $word;
			}
			return strtoupper($word[0]) . substr($word, 1);
		}, $lower, -1, $count, PREG_OFFSET_CAPTURE);
		return $result ?? $text;
	}

	private static function is_section_index(string $text, array $titles): bool {
		if (count($titles) < 2) {
			return false;
		}
		$rest = self::fold_label($text);
		foreach ($titles as $title) {
			$token = self::fold_label($title);
			if ($token === '' || !str_contains($rest, $token)) {
				return false;
			}
			$rest = str_replace($token, '', $rest);
		}
		return strlen($rest) < 8;
	}

	private static function fold_label(string $value): string {
		$stripped = preg_replace('/s\b/', '', strtolower($value)) ?? strtolower($value);
		return preg_replace('/[^a-z0-9]+/', '', $stripped) ?? '';
	}

	private static function full_size(string $src): string {
		return preg_replace('/-\d+x\d+(?=\.\w+(?:\?|$))/', '', $src) ?? $src;
	}

	private static function heading_block(array $block, string $as, string $text): array {
		$content = $text === $block['text'] ? self::inner($block['html']) : $text;
		if ($as === 'p') {
			return ['tag' => 'p', 'html' => '<p class="dek">' . $content . '</p>', 'text' => $text];
		}
		return ['tag' => $as, 'html' => '<' . $as . '>' . $content . '</' . $as . '>', 'text' => $text];
	}

	private static function button_for(array $block): ?array {
		if ($block['tag'] !== 'p') {
			return null;
		}
		if (preg_match('/^(request a trip|book now|check availability)$/i', $block['text'])) {
			return ['tag' => 'p', 'html' => '<p class="cta"><a href="/trip-request-form/">' . self::readable_title($block['text']) . '</a></p>', 'text' => $block['text']];
		}
		preg_match_all('/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/i', $block['html'], $links, PREG_SET_ORDER);
		if (count($links) !== 1) {
			return null;
		}
		$label = self::text_of($links[0][2]);
		if ($label !== $block['text'] || mb_strlen($label) > 80) {
			return null;
		}
		return ['tag' => 'p', 'html' => '<p class="cta"><a href="' . $links[0][1] . '">' . $links[0][2] . '</a></p>', 'text' => $label];
	}

	private static function is_photo(array $block): bool {
		if ($block['tag'] === 'div' && preg_match('/class="gallery"/', $block['html'])) {
			return true;
		}
		return $block['tag'] === 'p' && self::images_in($block['html']) && $block['text'] === '';
	}

	private static function images_in(string $html): array {
		preg_match_all('/<img\b[^>]*>/i', $html, $matches);
		return $matches[0];
	}

	private static function gallery_block(array $blocks): array {
		$seen = [];
		$images = [];
		foreach ($blocks as $block) {
			foreach (self::images_in($block['html']) as $image) {
				preg_match('/\ssrc="([^"]+)"/i', $image, $src);
				$key = self::full_size($src[1] ?? $image);
				if (isset($seen[$key])) {
					continue;
				}
				$seen[$key] = true;
				$images[] = preg_replace_callback('/\ssrc="([^"]+)"/i', fn($match) => ' src="' . self::full_size($match[1]) . '"', $image) ?? $image;
			}
		}
		return ['tag' => 'div', 'html' => '<div class="gallery">' . implode('', $images) . '</div>', 'text' => ''];
	}

	private static function is_fact(string $text): bool {
		return (bool) preg_match('/^(mileage|recommended length|length|duration|difficulty)\s*:/i', $text) && mb_strlen($text) < 140;
	}

	private static function facts_block(array $blocks): array {
		$rows = '';
		foreach ($blocks as $block) {
			$html = self::inner($block['html']);
			$split = explode(':', $html, 2);
			$label = self::text_of($split[0] ?? '');
			$value = trim($split[1] ?? '');
			$rows .= '<div><dt>' . $label . '</dt><dd>' . $value . '</dd></div>';
		}
		return ['tag' => 'dl', 'html' => '<dl class="spec">' . $rows . '</dl>', 'text' => implode(' ', array_map(fn($block) => $block['text'], $blocks))];
	}

	private static function merged_list(array $blocks): array {
		$seen = [];
		$items = [];
		foreach ($blocks as $block) {
			preg_match_all('/<li\b[^>]*>[\s\S]*?<\/li>/i', $block['html'], $found);
			foreach ($found[0] as $item) {
				$key = self::fold(self::text_of($item));
				if ($key === '' || isset($seen[$key])) {
					continue;
				}
				$seen[$key] = true;
				$items[] = $item;
			}
		}
		$short = $items && count($items) <= 8;
		foreach ($items as $item) {
			if (mb_strlen(self::text_of($item)) >= 90) {
				$short = false;
			}
		}
		$tag = ($blocks[0]['tag'] ?? '') === 'ol' ? 'ol' : 'ul';
		$html = $short ? '<ul class="highlights">' . implode('', $items) . '</ul>' : '<' . $tag . '>' . implode('', $items) . '</' . $tag . '>';
		return ['tag' => $tag, 'html' => $html, 'text' => implode(' ', array_map(fn($item) => self::text_of($item), $items))];
	}

	private static function cluster(array $blocks, callable $take, callable $build): array {
		$next = [];
		$count = count($blocks);
		for ($i = 0; $i < $count; $i++) {
			if (!$take($blocks[$i])) {
				$next[] = $blocks[$i];
				continue;
			}
			$group = [$blocks[$i]];
			while ($i + 1 < $count && $take($blocks[$i + 1])) {
				$i++;
				$group[] = $blocks[$i];
			}
			$next[] = $build($group);
		}
		return $next;
	}
}
