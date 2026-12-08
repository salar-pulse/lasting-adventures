<?php

class LA_Content {
	public static function catalog(): array {
		static $catalog = null;
		if ($catalog !== null) {
			return $catalog;
		}
		$file = LA_DIR . '/data/catalog.json';
		$catalog = is_readable($file) ? json_decode((string) file_get_contents($file), true) : [];
		return is_array($catalog) ? $catalog : [];
	}

	public static function org(): array {
		$base = [
			'name' => 'Lasting Adventures',
			'legalName' => 'Lasting Adventures, Inc.',
			'phoneDisplay' => '1-800-513-8651',
			'phoneTel' => '+18005138651',
			'email' => 'Staff@LastingAdventures.org',
			'street' => 'P.O. Box 1078',
			'locality' => 'Groveland',
			'region' => 'CA',
			'postalCode' => '95321',
			'founded' => '1997',
			'nonprofit' => '501(c)(3) public benefit nonprofit',
			'url' => home_url('/'),
			'permitLine' => 'Lasting Adventures, Inc. is an authorized permittee of Yosemite, Olympic, Joshua Tree, Sequoia/Kings Canyon, and Lassen Volcanic National Parks and the Inyo National Forest.',
			'reviews' => 'Travelers’ Choice on Tripadvisor, 2012–2024, with more than 1,500 five-star reviews.',
			'heroImage' => 'https://lastingadventures.com/wp-content/uploads/2022/09/GP2HDBackground2026.jpg',
			'xolaSeller' => '50086c24536e861917000030',
		];
		$saved = get_option('la_org', []);
		if (!is_array($saved)) {
			return $base;
		}
		foreach ($saved as $key => $value) {
			if (is_string($value) && trim($value) !== '' && array_key_exists($key, $base)) {
				$base[$key] = $value;
			}
		}
		return $base;
	}

	public static function home_reviews(): array {
		$saved = get_option('la_google_reviews', null);
		$record = is_array($saved) ? $saved : (self::catalog()['googleReviews'] ?? null);
		if (!is_array($record)) {
			return ['show' => false, 'headline' => '', 'intro' => '', 'rating' => null, 'count' => null, 'listingUrl' => '', 'items' => []];
		}
		$settings = is_array($record['settings'] ?? null) ? $record['settings'] : [];
		$rows = array_values(array_filter(is_array($record['items'] ?? null) ? $record['items'] : [], 'is_array'));
		usort($rows, static fn($a, $b) => ((int) ($a['order'] ?? 0)) <=> ((int) ($b['order'] ?? 0)));
		$items = [];
		foreach ($rows as $item) {
			if (!is_array($item) || empty($item['featured'])) {
				continue;
			}
			$author = trim(wp_strip_all_tags((string) ($item['author'] ?? '')));
			$quote = trim(preg_replace('/\s+/', ' ', wp_strip_all_tags((string) ($item['quote'] ?? ''))));
			$rating = (int) ($item['rating'] ?? 0);
			if ($author === '' || strlen($quote) < 8 || $rating < 1 || $rating > 5) {
				continue;
			}
			$items[] = [
				'author' => $author,
				'quote' => $quote,
				'rating' => $rating,
				'when' => trim(wp_strip_all_tags((string) ($item['when'] ?? ''))),
				'url' => self::google_url($item['url'] ?? ''),
				'photo' => self::google_photo($item['photo'] ?? ''),
			];
			if (count($items) === 6) {
				break;
			}
		}
		$rating = is_numeric($settings['rating'] ?? null) ? (float) $settings['rating'] : null;
		$count = is_numeric($settings['count'] ?? null) ? (int) $settings['count'] : null;
		return [
			'show' => ($settings['showOnHome'] ?? true) !== false && $items !== [],
			'headline' => trim(wp_strip_all_tags((string) ($settings['headline'] ?? 'What travelers say'))) ?: 'What travelers say',
			'intro' => trim(wp_strip_all_tags((string) ($settings['intro'] ?? ''))),
			'rating' => $rating !== null && $rating >= 1 && $rating <= 5 ? $rating : null,
			'count' => $count !== null && $count > 0 ? $count : null,
			'listingUrl' => self::google_url($settings['listingUrl'] ?? ''),
			'items' => $items,
		];
	}

	private static function google_url(mixed $value): string {
		$url = esc_url_raw((string) $value);
		if (!str_starts_with($url, 'https://')) {
			return '';
		}
		$host = strtolower((string) parse_url($url, PHP_URL_HOST));
		$allowed = $host === 'goo.gl' || str_ends_with($host, '.goo.gl') || $host === 'google.com' || str_ends_with($host, '.google.com') || $host === 'googleusercontent.com' || str_ends_with($host, '.googleusercontent.com');
		return $allowed ? $url : '';
	}

	private static function google_photo(mixed $value): string {
		$url = self::google_url($value);
		$host = strtolower((string) parse_url($url, PHP_URL_HOST));
		$allowed = $host === 'googleusercontent.com' || str_ends_with($host, '.googleusercontent.com') || $host === 'gstatic.com' || str_ends_with($host, '.gstatic.com');
		return $allowed ? $url : '';
	}

	public static function reference(): array {
		$saved = get_option('la_reference', []);
		if (is_array($saved) && !empty($saved['destinations'])) {
			return $saved;
		}
		$catalog = self::catalog();
		return [
			'destinations' => $catalog['destinations'] ?? [],
			'bookingPolicies' => $catalog['bookingPolicies'] ?? [],
			'difficultyCopy' => $catalog['difficultyCopy'] ?? [],
			'resourceLinks' => $catalog['resourceLinks'] ?? [],
			'nav' => $catalog['nav'] ?? [],
		];
	}

	public static function labels(): array {
		return [
			'destination' => [
				'yosemite' => 'Yosemite National Park',
				'olympic' => 'Olympic National Park',
				'joshua-tree' => 'Joshua Tree National Park',
				'sequoia' => 'Sequoia & Kings Canyon',
				'lassen' => 'Lassen Volcanic National Park',
			],
			'destinationShort' => [
				'yosemite' => 'Yosemite',
				'olympic' => 'Olympic',
				'joshua-tree' => 'Joshua Tree',
				'sequoia' => 'Sequoia',
				'lassen' => 'Lassen',
			],
			'type' => [
				'backpacking' => 'Backpacking',
				'day-hike' => 'Day hike',
				'youth-camp' => 'Youth camp',
				'camping' => 'Camping & hiking',
				'lodging' => 'Lodging & hiking',
				'winter' => 'Winter',
			],
			'difficulty' => [
				'easy' => 'Easy',
				'easy-moderate' => 'Easy to moderate',
				'moderate' => 'Moderate',
				'moderate-strenuous' => 'Moderate to strenuous',
				'strenuous' => 'Strenuous',
			],
			'rank' => [
				'easy' => 1,
				'easy-moderate' => 2,
				'moderate' => 3,
				'moderate-strenuous' => 4,
				'strenuous' => 5,
			],
			'audience' => [
				'adults' => 'Adults',
				'youth' => 'Youth',
				'teens' => 'Teens',
				'families' => 'Families',
				'women' => 'Women',
				'groups' => 'Groups',
			],
		];
	}

	public static function source_path(int $post_id): string {
		$stored = (string) get_post_meta($post_id, 'la_source_path', true);
		if ($stored !== '') {
			return self::normalize($stored);
		}
		$uri = get_page_uri($post_id);
		return $uri === '' ? '/' : self::normalize('/' . $uri);
	}

	public static function normalize(string $path): string {
		if ($path === '' || $path === '/') {
			return '/';
		}
		$path = '/' . ltrim($path, '/');
		return rtrim($path, '/');
	}

	public static function href(string $path): string {
		$path = self::normalize($path);
		if ($path === '/') {
			return home_url('/');
		}
		return home_url(user_trailingslashit(ltrim($path, '/')));
	}

	public static function trips(): array {
		static $trips = null;
		if ($trips !== null) {
			return $trips;
		}
		$posts = get_posts([
			'post_type' => 'page',
			'post_status' => 'publish',
			'posts_per_page' => -1,
			'meta_key' => 'la_kind',
			'meta_value' => 'trip',
		]);
		$trips = array_map([self::class, 'trip_from_post'], $posts);
		usort($trips, fn($a, $b) => strcasecmp($a['name'], $b['name']));
		return $trips;
	}

	public static function trip_from_post(WP_Post $post): array {
		$miles = get_post_meta($post->ID, 'la_miles', true);
		$price = get_post_meta($post->ID, 'la_price_from', true);
		$max = get_post_meta($post->ID, 'la_duration_max', true);
		$age_min = get_post_meta($post->ID, 'la_age_min', true);
		$age_max = get_post_meta($post->ID, 'la_age_max', true);
		$audience = json_decode((string) get_post_meta($post->ID, 'la_audience', true), true);
		$options = json_decode((string) get_post_meta($post->ID, 'la_xola_options', true), true);
		return [
			'post_id' => $post->ID,
			'id' => (string) (get_post_meta($post->ID, 'la_trip_id', true) ?: $post->post_name),
			'path' => self::source_path($post->ID),
			'name' => get_the_title($post),
			'seoTitle' => (string) get_post_meta($post->ID, 'la_seo_title', true),
			'seoDescription' => (string) get_post_meta($post->ID, 'la_seo_description', true),
			'summary' => (string) get_post_meta($post->ID, 'la_summary', true),
			'image' => (string) get_post_meta($post->ID, 'la_image', true) ?: null,
			'destination' => (string) get_post_meta($post->ID, 'la_destination', true),
			'type' => (string) get_post_meta($post->ID, 'la_type', true),
			'area' => (string) get_post_meta($post->ID, 'la_area', true),
			'durationDays' => (int) get_post_meta($post->ID, 'la_duration_days', true),
			'durationMax' => $max === '' ? null : (int) $max,
			'miles' => $miles === '' ? null : (float) $miles,
			'difficulty' => (string) get_post_meta($post->ID, 'la_difficulty', true),
			'priceFrom' => $price === '' ? null : (int) $price,
			'booking' => (string) (get_post_meta($post->ID, 'la_booking', true) ?: 'request'),
			'xolaId' => (string) get_post_meta($post->ID, 'la_xola_id', true),
			'xolaOptions' => is_array($options) ? $options : [],
			'audience' => is_array($audience) ? $audience : [],
			'ageMin' => $age_min === '' ? null : (int) $age_min,
			'ageMax' => $age_max === '' ? null : (int) $age_max,
			'halfDome' => get_post_meta($post->ID, 'la_half_dome', true) === '1',
			'featured' => get_post_meta($post->ID, 'la_featured', true) === '1',
			'fit' => (string) get_post_meta($post->ID, 'la_fit', true),
			'status' => $post->post_status === 'publish' ? 'published' : 'draft',
			'content' => $post->post_content,
		];
	}

	public static function current_trip(): ?array {
		$post = get_post();
		if (!$post || get_post_meta($post->ID, 'la_kind', true) !== 'trip') {
			return null;
		}
		return self::trip_from_post($post);
	}

	public static function filter_trips(array $trips, array $filters = []): array {
		$tokens = array_values(array_filter(preg_split('/\s+/', strtolower((string) ($filters['q'] ?? ''))) ?: []));
		$list = array_values(array_filter($trips, function ($trip) use ($filters, $tokens) {
			if (($trip['status'] ?? 'published') !== 'published') {
				return false;
			}
			if (!empty($filters['destination']) && $trip['destination'] !== $filters['destination']) {
				return false;
			}
			if (!empty($filters['type']) && $trip['type'] !== $filters['type']) {
				return false;
			}
			if (!empty($filters['difficulty']) && $trip['difficulty'] !== $filters['difficulty']) {
				return false;
			}
			if (!empty($filters['audience']) && !in_array($filters['audience'], $trip['audience'], true)) {
				return false;
			}
			if (!empty($filters['halfDome']) && empty($trip['halfDome'])) {
				return false;
			}
			if (!self::length_matches((int) $trip['durationDays'], (string) ($filters['length'] ?? ''))) {
				return false;
			}
			if ($tokens) {
				$hay = strtolower(implode(' ', [
					$trip['name'],
					$trip['summary'],
					$trip['seoTitle'],
					$trip['seoDescription'],
					$trip['fit'],
					self::labels()['destination'][$trip['destination']] ?? '',
					self::labels()['type'][$trip['type']] ?? '',
					!empty($trip['halfDome']) ? 'half dome' : '',
					implode(' ', $trip['audience']),
				]));
				foreach ($tokens as $token) {
					if (!str_contains($hay, $token)) {
						return false;
					}
				}
			}
			return true;
		}));
		$sort = $filters['sort'] ?? 'recommended';
		usort($list, function ($a, $b) use ($sort) {
			if ($sort === 'price-asc' || $sort === 'price-desc') {
				$ap = $a['priceFrom'] ?? PHP_INT_MAX;
				$bp = $b['priceFrom'] ?? PHP_INT_MAX;
				if ($ap !== $bp) {
					return $sort === 'price-asc' ? $ap <=> $bp : $bp <=> $ap;
				}
			}
			if ($sort === 'days-asc' && $a['durationDays'] !== $b['durationDays']) {
				return $a['durationDays'] <=> $b['durationDays'];
			}
			if ($sort === 'recommended' && $a['featured'] !== $b['featured']) {
				return $a['featured'] ? -1 : 1;
			}
			return strcasecmp($a['name'], $b['name']);
		});
		return $list;
	}

	private static function length_matches(int $days, string $length): bool {
		return match ($length) {
			'1' => $days === 1,
			'2-4' => $days >= 2 && $days <= 4,
			'5-7' => $days >= 5 && $days <= 7,
			'8+' => $days >= 8,
			default => true,
		};
	}

	public static function collection_trips(int $post_id): array {
		$rule = json_decode((string) get_post_meta($post_id, 'la_rule', true), true);
		if (!is_array($rule)) {
			$rule = [];
		}
		return self::filter_trips(array_values(array_filter(self::trips(), fn($trip) => self::matches_rule($trip, $rule))));
	}

	public static function matches_rule(array $trip, array $rule): bool {
		if (!empty($rule['tripIds'])) {
			return in_array($trip['id'], $rule['tripIds'], true);
		}
		if (!empty($rule['destination']) && !in_array($trip['destination'], (array) $rule['destination'], true)) {
			return false;
		}
		if (!empty($rule['type']) && !in_array($trip['type'], (array) $rule['type'], true)) {
			return false;
		}
		if (!empty($rule['area']) && !in_array($trip['area'] ?: '', (array) $rule['area'], true)) {
			return false;
		}
		if (!empty($rule['audience']) && !array_intersect((array) $rule['audience'], $trip['audience'])) {
			return false;
		}
		if (array_key_exists('halfDome', $rule) && is_bool($rule['halfDome']) && (bool) $trip['halfDome'] !== $rule['halfDome']) {
			return false;
		}
		return true;
	}

	public static function related(array $trip, int $limit = 3): array {
		$same = array_values(array_filter(self::trips(), fn($other) => $other['id'] !== $trip['id'] && $other['destination'] === $trip['destination'] && $other['type'] === $trip['type']));
		$pool = count($same) >= $limit ? $same : array_values(array_filter(self::trips(), fn($other) => $other['id'] !== $trip['id'] && $other['destination'] === $trip['destination']));
		return array_slice(self::filter_trips($pool), 0, $limit);
	}

	public static function breadcrumbs(array $trip): array {
		$labels = self::labels();
		$hubs = [
			'yosemite' => '/yosemite-national-park-guide-service',
			'olympic' => '/olympic-national-park-guide-service',
			'joshua-tree' => '/joshua-tree-national-park-guide-service',
			'sequoia' => '/sequoia-national-park-guide-service',
			'lassen' => '/lassen-volcanic-national-park-guide-service',
		];
		$type_hubs = [
			'yosemite|backpacking' => '/yosemite-national-park-guide-service/backpacking-trips',
			'olympic|backpacking' => '/olympic-national-park-guide-service/backpacking-trips',
			'joshua-tree|backpacking' => '/joshua-tree-national-park-guide-service/backpacking-trips',
			'sequoia|backpacking' => '/guided-backpacking-trips',
			'lassen|backpacking' => '/lassen-volcanic-national-park-guide-service/backpacking-trips',
			'yosemite|day-hike' => '/yosemite-national-park-guide-service/day-hikes',
			'olympic|day-hike' => '/olympic-national-park-guide-service/day-hikes',
			'yosemite|youth-camp' => '/yosemite-national-park-outdoor-summer-camps',
			'olympic|youth-camp' => '/olympic-national-park-outdoor-summer-camps',
			'sequoia|youth-camp' => '/sequoia-national-park-outdoor-summer-camps',
			'joshua-tree|youth-camp' => '/joshua-tree-national-park-winter-camps',
			'yosemite|winter' => '/yosemite-national-park-guide-service/winter-adventures',
			'yosemite|camping' => '/family-adventures',
			'olympic|camping' => '/family-adventures',
			'joshua-tree|camping' => '/joshua-tree-national-park-guide-service',
			'yosemite|lodging' => '/yosemite-national-park-guide-service',
		];
		return [
			['href' => '/', 'label' => 'Home'],
			['href' => ($hubs[$trip['destination']] ?? '/trip-finder') . '/', 'label' => $labels['destination'][$trip['destination']] ?? 'Park'],
			['href' => ($type_hubs[$trip['destination'] . '|' . $trip['type']] ?? '/trip-finder') . '/', 'label' => $labels['type'][$trip['type']] ?? 'Trip'],
			['href' => trailingslashit($trip['path']), 'label' => $trip['name']],
		];
	}

	public static function money(?int $amount): string {
		if ($amount === null) {
			return '';
		}
		return '$' . number_format($amount);
	}

	public static function duration(array $trip): string {
		if (!empty($trip['durationMax']) && $trip['durationMax'] !== $trip['durationDays']) {
			return $trip['durationDays'] . ' or ' . $trip['durationMax'] . ' days';
		}
		return (int) $trip['durationDays'] === 1 ? '1 day' : $trip['durationDays'] . ' days';
	}

	public static function miles($miles): string {
		if ($miles === null || $miles === '') {
			return 'Varies';
		}
		$value = floor((float) $miles) == (float) $miles ? (string) (int) $miles : (string) $miles;
		return $value . ' mi';
	}

	public static function ages(array $trip): ?string {
		if (!empty($trip['ageMin']) && !empty($trip['ageMax'])) {
			return 'Ages ' . $trip['ageMin'] . '–' . $trip['ageMax'];
		}
		return null;
	}

	public static function price_label(array $trip): string {
		if ($trip['priceFrom'] !== null) {
			return self::money((int) $trip['priceFrom']);
		}
		return $trip['booking'] === 'private' ? 'Private' : 'Ask';
	}

	public static function price_note(array $trip): string {
		if ($trip['priceFrom'] !== null) {
			return 'per person';
		}
		return $trip['booking'] === 'private' ? 'priced for your group' : 'office confirms the rate';
	}

	public static function request_href(?string $trip_id = null): string {
		return $trip_id ? home_url('/trip-request-form/?trip=' . rawurlencode($trip_id)) : home_url('/trip-request-form/');
	}

	public static function absolute(string $path): string {
		$org = self::org();
		$root = rtrim($org['url'] ?: home_url('/'), '/');
		$path = self::normalize($path);
		return $path === '/' ? $root . '/' : $root . trailingslashit($path);
	}

	public static function kses(string $html): string {
		$allowed = wp_kses_allowed_html('post');
		foreach ($allowed as &$attrs) {
			$attrs['class'] = true;
			$attrs['id'] = true;
		}
		unset($attrs);
		$allowed['section'] = ['class' => true, 'id' => true];
		return wp_kses($html, $allowed);
	}

	public static function included_in_guide(int $post_id): bool {
		return get_post_meta($post_id, 'la_guide_include', true) !== '0';
	}

	public static function included_in_sitemap(int $post_id): bool {
		return get_post_meta($post_id, 'la_sitemap', true) !== '0';
	}
}
