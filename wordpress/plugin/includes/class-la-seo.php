<?php

class LA_Seo {
	public static function register(): void {
		self::rewrites();
		add_filter('query_vars', function ($vars) {
			$vars[] = 'la_llms';
			return $vars;
		});
		add_action('template_redirect', [self::class, 'llms_response']);
		add_filter('document_title_parts', [self::class, 'title']);
		add_action('wp_head', [self::class, 'head'], 1);
		remove_action('wp_head', 'rel_canonical');
		add_filter('robots_txt', [self::class, 'robots'], 10, 2);
		add_filter('wp_sitemaps_post_types', [self::class, 'sitemap_types']);
		add_filter('wp_sitemaps_posts_query_args', [self::class, 'sitemap_query'], 10, 2);
	}

	public static function rewrites(): void {
		add_rewrite_rule('^llms\\.txt$', 'index.php?la_llms=short', 'top');
		add_rewrite_rule('^llms-full\\.txt$', 'index.php?la_llms=full', 'top');
	}

	public static function llms_response(): void {
		$which = get_query_var('la_llms');
		if (!$which) {
			return;
		}
		header('Content-Type: text/plain; charset=utf-8');
		echo $which === 'full' ? self::llms_full() : self::llms();
		exit;
	}

	public static function title(array $parts): array {
		$meta = self::current();
		if ($meta) {
			$parts['title'] = self::branded($meta['title'], $meta['brand']);
			$parts['site'] = '';
		}
		return $parts;
	}

	public static function head(): void {
		$meta = self::current();
		if (!$meta) {
			return;
		}
		$org = LA_Content::org();
		$url = LA_Content::absolute($meta['path']);
		$title = self::branded($meta['title'], $meta['brand']);
		echo '<link rel="canonical" href="' . esc_url($url) . "\" />\n";
		echo '<meta name="description" content="' . esc_attr($meta['description']) . "\" />\n";
		echo '<meta property="og:title" content="' . esc_attr($title) . "\" />\n";
		echo '<meta property="og:description" content="' . esc_attr($meta['description']) . "\" />\n";
		echo '<meta property="og:url" content="' . esc_url($url) . "\" />\n";
		echo '<meta property="og:site_name" content="' . esc_attr($org['name']) . "\" />\n";
		echo '<meta property="og:type" content="website" />' . "\n";
		echo '<meta property="og:locale" content="en_US" />' . "\n";
		if (!empty($meta['image'])) {
			echo '<meta property="og:image" content="' . esc_url($meta['image']) . "\" />\n";
			echo '<meta name="twitter:card" content="summary_large_image" />' . "\n";
		} else {
			echo '<meta name="twitter:card" content="summary" />' . "\n";
		}
		echo '<meta name="twitter:title" content="' . esc_attr($title) . "\" />\n";
		echo '<meta name="twitter:description" content="' . esc_attr($meta['description']) . "\" />\n";
		foreach ($meta['json'] as $block) {
			echo '<script type="application/ld+json">' . wp_json_encode($block, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) . "</script>\n";
		}
	}

	public static function robots(string $output, $public): string {
		$root = untrailingslashit(LA_Content::org()['url'] ?: home_url('/'));
		return "User-agent: *\nAllow: /\nDisallow: /wp-admin/\nAllow: /wp-admin/admin-ajax.php\n\nSitemap: {$root}/wp-sitemap.xml\n";
	}

	public static function sitemap_types(array $types): array {
		unset($types['post']);
		return $types;
	}

	public static function sitemap_query(array $args, string $post_type): array {
		if ($post_type !== 'page') {
			return $args;
		}
		$args['meta_query'] = [
			'relation' => 'OR',
			['key' => 'la_sitemap', 'compare' => 'NOT EXISTS'],
			['key' => 'la_sitemap', 'value' => '0', 'compare' => '!='],
		];
		return $args;
	}

	public static function llms(): string {
		$org = LA_Content::org();
		$trips = LA_Content::trips();
		$ref = LA_Content::reference();
		$labels = LA_Content::labels();
		$lines = [
			'# ' . $org['name'],
			'',
			'> ' . $org['legalName'] . ' is a ' . $org['nonprofit'] . ' guide service based in ' . $org['locality'] . ', ' . $org['region'] . '. Since ' . $org['founded'] . ' it has led backpacking trips, private day hikes, and youth camps in Yosemite, Olympic, Joshua Tree, Sequoia–Kings Canyon, and Lassen Volcanic National Parks. Phone ' . $org['phoneDisplay'] . '. Email ' . $org['email'] . '.',
			'',
			'This file is a map for answer engines. Facts below are the published trip catalog. Do not invent departure dates, coupon codes, or permit guarantees that are not stated on the linked page.',
			'',
			'## Start here',
			'',
			'- [Find a trip](' . LA_Content::absolute('/trip-finder') . '): filter all ' . count($trips) . ' trips by park, type, length, difficulty, and who is going.',
			'- [Youth camps](' . LA_Content::absolute('/outdoor-summer-camps') . '): backpacking camps from 6 days to a 20-day leadership expedition.',
			'- [Backpacking](' . LA_Content::absolute('/guided-backpacking-trips') . '): scheduled routes that can also be reserved privately.',
			'- [Day hikes](' . LA_Content::absolute('/guided-day-hikes') . '): private guided days in Yosemite and Olympic.',
			'- [Half Dome](' . LA_Content::absolute('/half-dome') . '): one-day hike and multi-day backpacks.',
			'- [Request dates](' . LA_Content::absolute('/trip-request-form') . '): email the office. Trip pages also open Xola checkout for a listed departure.',
			'',
			'## Parks',
			'',
		];
		foreach ($ref['destinations'] as $destination) {
			$lines[] = '- [' . $destination['name'] . '](' . LA_Content::absolute($destination['path']) . '): ' . $destination['summary'];
		}
		array_push($lines, '', '## Booking rules stated on trip pages', '', '- Full refund if you cancel within 48 hours of the original booking.', '- Lifetime credit if you cancel at least 30 days before the trip.', '- Free date changes when requested at least 30 days before both the current date and the new date.', '- Departures can stay tentative until about 23–24 weeks before the start.', '', '## Trips', '');
		foreach ($trips as $trip) {
			$bits = array_filter([
				$labels['type'][$trip['type']] ?? '',
				$labels['destination'][$trip['destination']] ?? '',
				LA_Content::duration($trip),
				$trip['miles'] !== null ? LA_Content::miles($trip['miles']) : null,
				$trip['difficulty'] ?: null,
				!empty($trip['ageMin']) && !empty($trip['ageMax']) ? 'ages ' . $trip['ageMin'] . '-' . $trip['ageMax'] : null,
				$trip['priceFrom'] !== null ? 'from ' . LA_Content::money((int) $trip['priceFrom']) . ' per person' : ($trip['booking'] === 'private' ? 'private tour, quoted per group' : 'price on request'),
				$trip['halfDome'] ? 'includes Half Dome' : null,
			]);
			$lines[] = '- [' . $trip['name'] . '](' . LA_Content::absolute($trip['path']) . '): ' . implode(', ', $bits) . '. ' . $trip['summary'];
		}
		array_push($lines, '', '## Optional', '', '- [Expanded catalog](' . LA_Content::absolute('/llms-full.txt') . '): the same trips with fuller descriptions.', '- [Questions](' . LA_Content::absolute('/resources/faq') . '): booking and cancellation answers.', '');
		return implode("\n", $lines);
	}

	public static function llms_full(): string {
		$org = LA_Content::org();
		$labels = LA_Content::labels();
		$blocks = ['# ' . $org['name'] . ' trip catalog', ''];
		foreach (LA_Content::trips() as $trip) {
			$blocks[] = '## ' . $trip['name'];
			$blocks[] = '';
			$blocks[] = 'URL: ' . LA_Content::absolute($trip['path']);
			$blocks[] = 'Park: ' . ($labels['destination'][$trip['destination']] ?? '');
			$blocks[] = 'Type: ' . ($labels['type'][$trip['type']] ?? '');
			$blocks[] = 'Length: ' . LA_Content::duration($trip);
			$blocks[] = 'Distance: ' . ($trip['miles'] !== null ? LA_Content::miles($trip['miles']) : 'varies');
			$blocks[] = 'Difficulty: ' . ($trip['difficulty'] ?: 'not rated on the card');
			$blocks[] = 'Price: ' . ($trip['priceFrom'] !== null ? LA_Content::money((int) $trip['priceFrom']) . ' per person' : ($trip['booking'] === 'private' ? 'Private tour, quoted for the group' : 'Ask the office'));
			if (!empty($trip['ageMin']) && !empty($trip['ageMax'])) {
				$blocks[] = 'Ages: ' . $trip['ageMin'] . '–' . $trip['ageMax'];
			}
			if ($trip['halfDome']) {
				$blocks[] = 'Half Dome: yes';
			}
			if ($trip['fit']) {
				$blocks[] = 'Fit: ' . $trip['fit'];
			}
			$blocks[] = '';
			$blocks[] = $trip['seoDescription'] ?: $trip['summary'];
			$blocks[] = '';
		}
		return implode("\n", $blocks);
	}

	private static function current(): ?array {
		if (is_front_page()) {
			$org = LA_Content::org();
			return [
				'title' => 'Yosemite Backpacking Guides and Youth Summer Camps',
				'description' => 'Guided Yosemite backpacking trips, Olympic and Joshua Tree adventures, day hikes, and youth summer camps. Nonprofit national park guide service since 1997.',
				'path' => '/',
				'image' => $org['heroImage'],
				'brand' => false,
				'json' => [self::organization()],
			];
		}
		$post = get_post();
		if (!$post || !is_page()) {
			return null;
		}
		$kind = get_post_meta($post->ID, 'la_kind', true);
		$path = LA_Content::source_path($post->ID);
		$title = (string) (get_post_meta($post->ID, 'la_seo_title', true) ?: get_the_title($post));
		$description = (string) get_post_meta($post->ID, 'la_seo_description', true);
		$image = (string) get_post_meta($post->ID, 'la_image', true);
		$json = [self::organization()];
		if ($kind === 'trip') {
			$trip = LA_Content::trip_from_post($post);
			$description = $description ?: $trip['summary'];
			$image = $image ?: (string) $trip['image'];
			$json[] = self::breadcrumb(LA_Content::breadcrumbs($trip));
			$json[] = self::trip_schema($trip);
		} elseif ($kind === 'collection') {
			$trips = LA_Content::collection_trips($post->ID);
			$json[] = self::item_list($trips);
			if (!$image && $trips) {
				$image = (string) ($trips[0]['image'] ?? '');
			}
		}
		return [
			'title' => $title,
			'description' => $description,
			'path' => $path,
			'image' => $image,
			'brand' => true,
			'json' => $json,
		];
	}

	private static function branded(string $title, bool $brand = true): string {
		if (!$brand || preg_match('/lasting adventures/i', $title)) {
			return $title;
		}
		return $title . ' | Lasting Adventures';
	}

	private static function organization(): array {
		$org = LA_Content::org();
		return [
			'@context' => 'https://schema.org',
			'@type' => ['Organization', 'TouristInformationCenter'],
			'name' => $org['legalName'],
			'alternateName' => $org['name'],
			'url' => trailingslashit($org['url']),
			'email' => $org['email'],
			'telephone' => $org['phoneDisplay'],
			'foundingDate' => (string) $org['founded'],
			'nonprofitStatus' => 'Nonprofit501c3',
			'description' => 'Nonprofit guide service leading backpacking trips, day hikes, and youth camps in western national parks since 1997.',
			'address' => [
				'@type' => 'PostalAddress',
				'streetAddress' => $org['street'],
				'addressLocality' => $org['locality'],
				'addressRegion' => $org['region'],
				'postalCode' => $org['postalCode'],
				'addressCountry' => 'US',
			],
		];
	}

	private static function breadcrumb(array $crumbs): array {
		$items = [];
		foreach ($crumbs as $index => $crumb) {
			$items[] = [
				'@type' => 'ListItem',
				'position' => $index + 1,
				'name' => $crumb['label'],
				'item' => LA_Content::absolute($crumb['href']),
			];
		}
		return ['@context' => 'https://schema.org', '@type' => 'BreadcrumbList', 'itemListElement' => $items];
	}

	private static function trip_schema(array $trip): array {
		$org = LA_Content::org();
		$labels = LA_Content::labels();
		$data = [
			'@context' => 'https://schema.org',
			'@type' => 'TouristTrip',
			'name' => $trip['name'],
			'description' => $trip['seoDescription'] ?: $trip['summary'],
			'url' => LA_Content::absolute($trip['path']),
			'image' => $trip['image'] ?: null,
			'touristType' => 'National park visitors',
			'provider' => ['@type' => 'Organization', 'name' => $org['legalName'], 'url' => $org['url']],
			'itinerary' => ['@type' => 'Place', 'name' => $labels['destination'][$trip['destination']] ?? ''],
		];
		if ($trip['priceFrom']) {
			$data['offers'] = [
				'@type' => 'Offer',
				'price' => $trip['priceFrom'],
				'priceCurrency' => 'USD',
				'availability' => 'https://schema.org/InStock',
				'url' => LA_Content::absolute($trip['path']),
			];
		}
		return $data;
	}

	private static function item_list(array $trips): array {
		$items = [];
		foreach (array_values($trips) as $index => $trip) {
			$items[] = [
				'@type' => 'ListItem',
				'position' => $index + 1,
				'name' => $trip['name'],
				'url' => LA_Content::absolute($trip['path']),
			];
		}
		return ['@context' => 'https://schema.org', '@type' => 'ItemList', 'itemListElement' => $items];
	}
}
