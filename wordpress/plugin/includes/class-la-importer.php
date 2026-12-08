<?php

class LA_Importer {
	public static function register(): void {
		if (defined('WP_CLI') && WP_CLI) {
			WP_CLI::add_command('lasting import', [self::class, 'command']);
		}
	}

	public static function command($args, $assoc): void {
		$catalog_file = LA_DIR . '/data/catalog.json';
		if (!empty($assoc['source'])) {
			$script = rtrim($assoc['source'], '/') . '/wordpress/tools/export-catalog.mjs';
			if (!is_readable($script)) {
				WP_CLI::error('Could not find the exporter at ' . $script);
			}
			$node = WP_CLI::launch('node ' . escapeshellarg($script), false, true);
			if ($node->return_code !== 0) {
				WP_CLI::error('The catalog exporter failed.');
			}
		}
		if (!is_readable($catalog_file)) {
			WP_CLI::error('Missing catalog.json. Run the exporter in the Lasting Adventures repo first.');
		}
		$catalog = json_decode((string) file_get_contents($catalog_file), true);
		if (!is_array($catalog)) {
			WP_CLI::error('catalog.json could not be read.');
		}
		if (!get_option('permalink_structure')) {
			update_option('permalink_structure', '/%postname%/');
		}
		update_option('la_org', $catalog['org']);
		if (isset($catalog['googleReviews']) && is_array($catalog['googleReviews'])) {
			update_option('la_google_reviews', $catalog['googleReviews']);
		}
		update_option('la_reference', [
			'destinations' => $catalog['destinations'],
			'bookingPolicies' => $catalog['bookingPolicies'],
			'difficultyCopy' => $catalog['difficultyCopy'],
			'resourceLinks' => $catalog['resourceLinks'],
			'nav' => $catalog['nav'],
		]);
		$longform = [];
		foreach ($catalog['longform'] as $entry) {
			$longform[LA_Content::normalize($entry['path'])] = $entry;
		}
		$records = [];
		$records['/'] = [
			'kind' => 'home',
			'title' => 'Home',
			'slug' => 'home',
			'template' => 'article',
			'content' => '',
			'seoTitle' => 'Yosemite Backpacking Guides and Youth Summer Camps',
			'description' => 'Guided Yosemite backpacking trips, Olympic and Joshua Tree adventures, day hikes, and youth summer camps. Nonprofit national park guide service since 1997.',
			'locked' => true,
		];
		$records['/trip-finder'] = [
			'kind' => 'finder',
			'title' => 'Find a trip',
			'template' => 'article',
			'content' => '',
			'seoTitle' => 'Find a Guided Trip',
			'description' => 'Filter every Lasting Adventures trip by park, type, length, difficulty, and who is coming.',
			'locked' => true,
		];
		foreach ($catalog['pages'] as $page) {
			$path = LA_Content::normalize($page['path']);
			$html = self::html_for($longform, $path);
			$records[$path] = [
				'kind' => 'page',
				'title' => $page['title'],
				'template' => $page['template'],
				'content' => $html !== '' ? $html : self::blocks($page['blocks'] ?? []),
				'seoTitle' => $page['seoTitle'],
				'description' => $page['description'],
				'kicker' => $page['kicker'] ?? '',
				'blocks' => $page['blocks'] ?? [],
				'faqs' => $page['faqs'] ?? [],
			];
		}
		foreach ($catalog['collections'] as $collection) {
			$path = LA_Content::normalize($collection['path']);
			$html = self::html_for($longform, $path);
			$records[$path] = [
				'kind' => 'collection',
				'title' => $collection['title'],
				'template' => 'article',
				'content' => $html !== '' ? $html : self::paragraphs($collection['paragraphs']),
				'seoTitle' => $collection['seoTitle'],
				'description' => $collection['description'],
				'kicker' => $collection['kicker'],
				'empty' => $collection['empty'],
				'paragraphs' => $collection['paragraphs'],
				'rule' => $collection['rule'],
			];
		}
		foreach ($catalog['trips'] as $trip) {
			$path = LA_Content::normalize($trip['path']);
			$html = self::html_for($longform, $path);
			$records[$path] = [
				'kind' => 'trip',
				'title' => $trip['name'],
				'template' => 'article',
				'content' => $html,
				'seoTitle' => $trip['seoTitle'],
				'description' => $trip['seoDescription'],
				'trip' => $trip,
				'status' => ($trip['status'] ?? 'published') === 'published' ? 'publish' : 'draft',
			];
		}
		foreach ($catalog['longform'] as $entry) {
			$path = LA_Content::normalize($entry['path']);
			if (isset($records[$path])) {
				continue;
			}
			$records[$path] = [
				'kind' => 'page',
				'title' => $entry['title'],
				'template' => 'article',
				'content' => self::html_for($longform, $path),
				'seoTitle' => $entry['seoTitle'] ?? $entry['title'],
				'description' => $entry['description'],
			];
		}
		uksort($records, function ($a, $b) {
			return substr_count($a, '/') <=> substr_count($b, '/') ?: strcmp($a, $b);
		});
		$ids = [];
		foreach ($records as $path => $record) {
			$ids[$path] = self::upsert($path, $record, $ids);
			WP_CLI::log($path);
		}
		if (empty($assoc['skip-images'])) {
			self::sideload($ids, $catalog);
		}
		self::menu($catalog['nav']);
		$home = $ids['/'] ?? 0;
		if ($home) {
			update_option('show_on_front', 'page');
			update_option('page_on_front', $home);
		}
		flush_rewrite_rules();
		WP_CLI::success('Imported ' . count($ids) . ' pages. Home and trip finder are locked.');
	}

	private static function html_for(array $longform, string $path): string {
		if (!isset($longform[$path]['file'])) {
			return '';
		}
		$file = LA_DIR . '/data/longform/' . basename($longform[$path]['file']);
		return is_readable($file) ? (string) file_get_contents($file) : '';
	}

	private static function paragraphs(array $paragraphs): string {
		return implode('', array_map(fn($text) => '<p>' . esc_html($text) . '</p>', $paragraphs));
	}

	private static function blocks(array $blocks): string {
		$html = '';
		foreach ($blocks as $block) {
			$type = $block['type'] ?? '';
			if ($type === 'paragraph') {
				$html .= '<p>' . esc_html($block['text'] ?? '') . '</p>';
			} elseif ($type === 'heading') {
				$html .= '<h2>' . esc_html($block['text'] ?? '') . '</h2>';
			} elseif ($type === 'list') {
				$html .= '<ul>';
				foreach ($block['items'] ?? [] as $item) {
					$html .= '<li>' . esc_html($item) . '</li>';
				}
				$html .= '</ul>';
			} elseif ($type === 'links') {
				$html .= '<ul>';
				foreach ($block['items'] ?? [] as $item) {
					$html .= '<li><a href="' . esc_url($item['href'] ?? '') . '">' . esc_html($item['label'] ?? '') . '</a>';
					if (!empty($item['note'])) {
						$html .= '<br>' . esc_html($item['note']);
					}
					$html .= '</li>';
				}
				$html .= '</ul>';
			} elseif ($type === 'note') {
				$html .= '<p>' . esc_html($block['text'] ?? '') . '</p>';
			}
		}
		return $html;
	}

	private static function find(string $path): int {
		$found = get_posts([
			'post_type' => 'page',
			'post_status' => 'any',
			'meta_key' => 'la_source_path',
			'meta_value' => $path,
			'posts_per_page' => 1,
			'fields' => 'ids',
		]);
		return $found ? (int) $found[0] : 0;
	}

	private static function upsert(string $path, array $record, array $known): int {
		if ($path === '/') {
			$parent = 0;
			$slug = 'home';
		} else {
			$parent_path = '';
			$parts = explode('/', trim($path, '/'));
			array_pop($parts);
			while ($parts) {
				$candidate = '/' . implode('/', $parts);
				if (isset($known[$candidate])) {
					$parent_path = $candidate;
					break;
				}
				array_pop($parts);
			}
			if ($parent_path === '' && str_contains(trim($path, '/'), '/')) {
				$ancestor = '/' . implode('/', array_slice(explode('/', trim($path, '/')), 0, -1));
				if (!isset($known[$ancestor])) {
					$known_local = $known;
					$placeholder = [
						'kind' => 'page',
						'title' => ucwords(str_replace('-', ' ', basename($ancestor))),
						'template' => 'article',
						'content' => '',
						'seoTitle' => '',
						'description' => '',
					];
					$known[$ancestor] = self::upsert($ancestor, $placeholder, $known_local);
				}
				$parent_path = $ancestor;
			}
			$parent = $parent_path ? (int) ($known[$parent_path] ?? 0) : 0;
			$slug = basename($path);
		}
		$id = self::find($path);
		$post = [
			'post_type' => 'page',
			'post_status' => $record['status'] ?? 'publish',
			'post_title' => $record['title'],
			'post_name' => $slug,
			'post_parent' => $parent,
			'post_content' => $record['content'] ?? '',
		];
		if ($id) {
			$post['ID'] = $id;
			wp_update_post($post);
		} else {
			$id = (int) wp_insert_post($post);
		}
		update_post_meta($id, 'la_source_path', $path);
		update_post_meta($id, 'la_kind', $record['kind']);
		update_post_meta($id, 'la_template', $record['template'] ?? 'article');
		update_post_meta($id, 'la_seo_title', $record['seoTitle'] ?? '');
		update_post_meta($id, 'la_seo_description', $record['description'] ?? '');
		update_post_meta($id, 'la_sitemap', '1');
		update_post_meta($id, 'la_guide_include', '1');
		update_post_meta($id, 'la_locked', !empty($record['locked']) ? '1' : '0');
		if (isset($record['kicker'])) {
			update_post_meta($id, 'la_kicker', $record['kicker']);
		}
		if (isset($record['empty'])) {
			update_post_meta($id, 'la_empty', $record['empty']);
		}
		if (isset($record['paragraphs'])) {
			update_post_meta($id, 'la_paragraphs', wp_json_encode($record['paragraphs']));
		}
		if (isset($record['rule'])) {
			update_post_meta($id, 'la_rule', wp_json_encode($record['rule']));
		}
		if (isset($record['blocks'])) {
			update_post_meta($id, 'la_blocks', wp_json_encode($record['blocks']));
		}
		if (isset($record['faqs'])) {
			update_post_meta($id, 'la_faqs', wp_json_encode($record['faqs']));
		}
		if (!empty($record['trip'])) {
			self::trip_meta($id, $record['trip']);
		}
		return $id;
	}

	private static function trip_meta(int $id, array $trip): void {
		$map = [
			'la_trip_id' => $trip['id'],
			'la_summary' => $trip['summary'] ?? '',
			'la_image' => $trip['image'] ?? '',
			'la_destination' => $trip['destination'] ?? '',
			'la_type' => $trip['type'] ?? '',
			'la_area' => $trip['area'] ?? '',
			'la_duration_days' => (string) ($trip['durationDays'] ?? ''),
			'la_duration_max' => isset($trip['durationMax']) ? (string) $trip['durationMax'] : '',
			'la_miles' => array_key_exists('miles', $trip) && $trip['miles'] !== null ? (string) $trip['miles'] : '',
			'la_difficulty' => $trip['difficulty'] ?? '',
			'la_price_from' => array_key_exists('priceFrom', $trip) && $trip['priceFrom'] !== null ? (string) $trip['priceFrom'] : '',
			'la_booking' => $trip['booking'] ?? 'request',
			'la_xola_id' => $trip['xolaId'] ?? '',
			'la_fit' => $trip['fit'] ?? '',
			'la_age_min' => isset($trip['ageMin']) ? (string) $trip['ageMin'] : '',
			'la_age_max' => isset($trip['ageMax']) ? (string) $trip['ageMax'] : '',
			'la_half_dome' => !empty($trip['halfDome']) ? '1' : '0',
			'la_featured' => !empty($trip['featured']) ? '1' : '0',
		];
		foreach ($map as $key => $value) {
			update_post_meta($id, $key, $value);
		}
		update_post_meta($id, 'la_audience', wp_json_encode($trip['audience'] ?? []));
		update_post_meta($id, 'la_xola_options', wp_json_encode($trip['xolaOptions'] ?? []));
	}

	private static function sideload(array $ids, array $catalog): void {
		require_once ABSPATH . 'wp-admin/includes/media.php';
		require_once ABSPATH . 'wp-admin/includes/file.php';
		require_once ABSPATH . 'wp-admin/includes/image.php';
		$map = get_option('la_image_map', []);
		if (!is_array($map)) {
			$map = [];
		}
		$urls = [];
		if (!empty($catalog['org']['heroImage'])) {
			$urls[] = $catalog['org']['heroImage'];
		}
		foreach ($catalog['trips'] as $trip) {
			if (!empty($trip['image'])) {
				$urls[] = $trip['image'];
			}
		}
		foreach (array_unique($urls) as $url) {
			if (!empty($map[$url])) {
				continue;
			}
			$attachment = media_sideload_image($url, 0, null, 'id');
			if (is_wp_error($attachment)) {
				WP_CLI::warning($url . ' — ' . $attachment->get_error_message());
				continue;
			}
			$local = wp_get_attachment_url($attachment);
			if ($local) {
				$map[$url] = $local;
				WP_CLI::log('image ' . $url);
			}
		}
		update_option('la_image_map', $map);
		if (!$map) {
			return;
		}
		$org = get_option('la_org', []);
		if (!empty($org['heroImage']) && !empty($map[$org['heroImage']])) {
			$org['heroImage'] = $map[$org['heroImage']];
			update_option('la_org', $org);
		}
		foreach ($ids as $id) {
			$image = (string) get_post_meta($id, 'la_image', true);
			if ($image && !empty($map[$image])) {
				update_post_meta($id, 'la_image', $map[$image]);
				set_post_thumbnail($id, attachment_url_to_postid($map[$image]));
			}
			$content = get_post_field('post_content', $id);
			$replaced = str_replace(array_keys($map), array_values($map), $content);
			if ($replaced !== $content) {
				wp_update_post(['ID' => $id, 'post_content' => $replaced]);
			}
		}
	}

	private static function menu(array $nav): void {
		$menu = wp_get_nav_menu_object('Primary');
		$menu_id = $menu ? (int) $menu->term_id : (int) wp_create_nav_menu('Primary');
		if (is_wp_error($menu_id) || !$menu_id) {
			return;
		}
		$existing = wp_get_nav_menu_items($menu_id) ?: [];
		foreach ($existing as $item) {
			wp_delete_post($item->ID, true);
		}
		foreach ($nav as $item) {
			$parent = wp_update_nav_menu_item($menu_id, 0, [
				'menu-item-title' => $item['label'],
				'menu-item-url' => LA_Content::href($item['href']),
				'menu-item-status' => 'publish',
				'menu-item-type' => 'custom',
			]);
			foreach ($item['children'] ?? [] as $child) {
				wp_update_nav_menu_item($menu_id, 0, [
					'menu-item-title' => $child['label'],
					'menu-item-url' => LA_Content::href($child['href']),
					'menu-item-status' => 'publish',
					'menu-item-type' => 'custom',
					'menu-item-parent-id' => is_wp_error($parent) ? 0 : $parent,
					'menu-item-description' => $child['note'] ?? '',
				]);
			}
		}
		$locations = get_theme_mod('nav_menu_locations', []);
		$locations['primary'] = $menu_id;
		set_theme_mod('nav_menu_locations', $locations);
	}
}
