<?php

class LA_Admin {
	public static function register(): void {
		add_action('admin_menu', [self::class, 'menu']);
		add_action('add_meta_boxes', [self::class, 'boxes']);
		add_action('save_post_page', [self::class, 'save'], 10, 2);
		add_filter('wp_insert_post_data', [self::class, 'lock_slug'], 10, 2);
		add_filter('pre_trash_post', [self::class, 'lock_trash'], 10, 2);
		add_filter('use_block_editor_for_post', [self::class, 'classic'], 10, 2);
		add_action('admin_post_la_office', [self::class, 'save_office']);
		add_action('admin_post_la_guide', [self::class, 'save_guide']);
	}

	public static function menu(): void {
		add_menu_page('Lasting Adventures', 'Lasting Adventures', 'edit_pages', 'lasting-adventures', [self::class, 'office'], 'dashicons-palmtree', 58);
		add_submenu_page('lasting-adventures', 'Office', 'Office', 'manage_options', 'lasting-adventures', [self::class, 'office']);
		add_submenu_page('lasting-adventures', 'Guide', 'Guide', 'edit_pages', 'lasting-guide', [self::class, 'guide']);
	}

	public static function office(): void {
		if (!current_user_can('manage_options')) {
			return;
		}
		$org = LA_Content::org();
		$fields = [
			'phoneDisplay' => 'Phone',
			'phoneTel' => 'Phone link',
			'email' => 'Email',
			'street' => 'Street',
			'locality' => 'City',
			'region' => 'State',
			'postalCode' => 'Postal code',
			'heroImage' => 'Homepage photo URL',
			'permitLine' => 'Permit line',
			'reviews' => 'Review line',
			'xolaSeller' => 'Xola seller id',
		];
		echo '<div class="wrap"><h1>Office</h1>';
		if (isset($_GET['updated'])) {
			echo '<div class="notice notice-success"><p>Office details saved.</p></div>';
		}
		echo '<form method="post" action="' . esc_url(admin_url('admin-post.php')) . '">';
		wp_nonce_field('la_office');
		echo '<input type="hidden" name="action" value="la_office" />';
		echo '<table class="form-table">';
		foreach ($fields as $key => $label) {
			$wide = in_array($key, ['permitLine', 'reviews', 'heroImage'], true);
			echo '<tr><th><label for="' . esc_attr($key) . '">' . esc_html($label) . '</label></th><td>';
			if ($wide) {
				echo '<textarea class="large-text" rows="3" id="' . esc_attr($key) . '" name="' . esc_attr($key) . '">' . esc_textarea($org[$key]) . '</textarea>';
			} else {
				echo '<input class="regular-text" id="' . esc_attr($key) . '" name="' . esc_attr($key) . '" value="' . esc_attr($org[$key]) . '" />';
			}
			echo '</td></tr>';
		}
		echo '</table>';
		submit_button('Save office');
		echo '</form>';
		echo '<p>The Guide key is <code>LA_OPENAI_API_KEY</code> in wp-config.php. It is not stored here.</p>';
		echo '<p>Import the catalog with <code>wp lasting import</code> from this site. Re-running updates pages by their public path.</p>';
		echo '</div>';
	}

	public static function save_office(): void {
		if (!current_user_can('manage_options') || !check_admin_referer('la_office')) {
			wp_die('Not allowed.');
		}
		$org = LA_Content::org();
		foreach (array_keys($org) as $key) {
			if ($key === 'url' || $key === 'name' || $key === 'legalName' || $key === 'founded' || $key === 'nonprofit') {
				continue;
			}
			if (isset($_POST[$key])) {
				$org[$key] = sanitize_text_field(wp_unslash($_POST[$key]));
			}
		}
		if (isset($_POST['permitLine'])) {
			$org['permitLine'] = sanitize_textarea_field(wp_unslash($_POST['permitLine']));
		}
		if (isset($_POST['reviews'])) {
			$org['reviews'] = sanitize_textarea_field(wp_unslash($_POST['reviews']));
		}
		update_option('la_org', $org);
		wp_safe_redirect(admin_url('admin.php?page=lasting-adventures&updated=1'));
		exit;
	}

	public static function guide(): void {
		if (!current_user_can('edit_pages')) {
			return;
		}
		$posts = get_posts(['post_type' => 'page', 'post_status' => ['publish', 'draft'], 'posts_per_page' => -1, 'orderby' => 'title', 'order' => 'ASC']);
		$sources = LA_Guide::sources();
		echo '<div class="wrap"><h1>Guide</h1>';
		echo '<p>Checked pages stay in the guide. Phone, address, and booking rules stay available either way. Added links are read once and stored. Private addresses are refused.</p>';
		if (isset($_GET['updated'])) {
			echo '<div class="notice notice-success"><p>Guide knowledge updated.</p></div>';
		}
		if (!empty($_GET['guide_error'])) {
			echo '<div class="notice notice-error"><p>' . esc_html(sanitize_text_field(wp_unslash($_GET['guide_error']))) . '</p></div>';
		}
		echo '<form method="post" action="' . esc_url(admin_url('admin-post.php')) . '">';
		wp_nonce_field('la_guide');
		echo '<input type="hidden" name="action" value="la_guide" />';
		echo '<h2>Pages and trips</h2><div style="max-height:420px;overflow:auto;background:#fff;border:1px solid #c3c4c7;padding:12px">';
		foreach ($posts as $post) {
			if (!get_post_meta($post->ID, 'la_kind', true)) {
				continue;
			}
			$on = LA_Content::included_in_guide($post->ID);
			echo '<label style="display:block;margin:4px 0"><input type="checkbox" name="include[]" value="' . esc_attr((string) $post->ID) . '" ' . checked($on, true, false) . ' /> ';
			echo esc_html(get_the_title($post)) . ' <span style="color:#646970">' . esc_html(LA_Content::source_path($post->ID)) . '</span></label>';
		}
		echo '</div>';
		echo '<h2>Added notes</h2>';
		foreach ($sources as $index => $source) {
			echo '<p><label><input type="checkbox" name="source_on[' . esc_attr((string) $index) . ']" value="1" ' . checked(!empty($source['included']), true, false) . ' /> ' . esc_html($source['title'] ?? 'Note') . '</label></p>';
		}
		echo '<h2>Add a link or a note</h2>';
		echo '<p><input class="regular-text" name="new_title" placeholder="Title" /></p>';
		echo '<p><input class="large-text" name="new_url" placeholder="https://…" /></p>';
		echo '<p><textarea class="large-text" rows="5" name="new_body" placeholder="Or paste a note. A link is read once and stored."></textarea></p>';
		submit_button('Save knowledge');
		echo '</form></div>';
	}

	public static function save_guide(): void {
		if (!current_user_can('edit_pages') || !check_admin_referer('la_guide')) {
			wp_die('Not allowed.');
		}
		$include = array_map('intval', (array) ($_POST['include'] ?? []));
		$posts = get_posts(['post_type' => 'page', 'post_status' => 'any', 'posts_per_page' => -1, 'fields' => 'ids']);
		foreach ($posts as $id) {
			if (!get_post_meta($id, 'la_kind', true)) {
				continue;
			}
			update_post_meta($id, 'la_guide_include', in_array((int) $id, $include, true) ? '1' : '0');
		}
		$sources = LA_Guide::sources();
		$kept = [];
		foreach ($sources as $index => $source) {
			$source['included'] = !empty($_POST['source_on'][$index]);
			$kept[] = $source;
		}
		$error = '';
		$title = sanitize_text_field(wp_unslash($_POST['new_title'] ?? ''));
		$url = esc_url_raw(wp_unslash($_POST['new_url'] ?? ''));
		$body = sanitize_textarea_field(wp_unslash($_POST['new_body'] ?? ''));
		if ($url !== '') {
			try {
				$body = LA_Guide::read_public_page($url);
				$kept[] = [
					'id' => wp_generate_uuid4(),
					'title' => $title !== '' ? $title : $url,
					'kind' => 'link',
					'url' => $url,
					'body' => $body,
					'included' => true,
				];
			} catch (InvalidArgumentException $exception) {
				$error = $exception->getMessage();
			}
		} elseif ($body !== '') {
			$kept[] = [
				'id' => wp_generate_uuid4(),
				'title' => $title !== '' ? $title : 'Office note',
				'kind' => 'document',
				'url' => '',
				'body' => $body,
				'included' => true,
			];
		}
		update_option('la_guide_sources', $kept);
		LA_Guide::forget_passages();
		$target = admin_url('admin.php?page=lasting-guide&updated=1');
		if ($error !== '') {
			$target = add_query_arg('guide_error', rawurlencode($error), $target);
		}
		wp_safe_redirect($target);
		exit;
	}

	public static function boxes(): void {
		add_meta_box('la-page', 'Lasting Adventures', [self::class, 'box'], 'page', 'normal', 'high');
	}

	public static function box(WP_Post $post): void {
		wp_nonce_field('la_page', 'la_page_nonce');
		$kind = (string) (get_post_meta($post->ID, 'la_kind', true) ?: 'page');
		$template = (string) (get_post_meta($post->ID, 'la_template', true) ?: 'article');
		$labels = LA_Content::labels();
		echo '<p><label>Role <select name="la_kind">';
		foreach (['page' => 'Page', 'trip' => 'Trip', 'collection' => 'Collection', 'finder' => 'Trip finder', 'home' => 'Home'] as $value => $label) {
			echo '<option value="' . esc_attr($value) . '" ' . selected($kind, $value, false) . '>' . esc_html($label) . '</option>';
		}
		echo '</select></label> ';
		echo '<label>Template <select name="la_template">';
		foreach (['article', 'request', 'contact', 'faq', 'difficulty', 'directory'] as $value) {
			echo '<option value="' . esc_attr($value) . '" ' . selected($template, $value, false) . '>' . esc_html($value) . '</option>';
		}
		echo '</select></label></p>';
		echo '<p><label>SEO title<br><input class="widefat" name="la_seo_title" value="' . esc_attr((string) get_post_meta($post->ID, 'la_seo_title', true)) . '" /></label></p>';
		echo '<p><label>SEO description<br><textarea class="widefat" rows="3" name="la_seo_description">' . esc_textarea((string) get_post_meta($post->ID, 'la_seo_description', true)) . '</textarea></label></p>';
		echo '<p><label><input type="checkbox" name="la_sitemap" value="1" ' . checked(LA_Content::included_in_sitemap($post->ID), true, false) . ' /> Include in the sitemap</label> ';
		echo '<label><input type="checkbox" name="la_guide_include" value="1" ' . checked(LA_Content::included_in_guide($post->ID), true, false) . ' /> Guide may use this page</label></p>';
		if ($kind === 'trip' || $kind === 'page') {
			self::trip_fields($post, $labels);
		}
		if ($kind === 'collection') {
			$rule = json_decode((string) get_post_meta($post->ID, 'la_rule', true), true) ?: [];
			echo '<p><label>Empty-state note<br><textarea class="widefat" name="la_empty">' . esc_textarea((string) get_post_meta($post->ID, 'la_empty', true)) . '</textarea></label></p>';
			echo '<p><label>Kicker <input name="la_kicker" value="' . esc_attr((string) get_post_meta($post->ID, 'la_kicker', true)) . '" /></label></p>';
			echo '<p>Filter rule is stored for this collection. Edit the JSON only if you need a different match.</p>';
			echo '<textarea class="widefat code" rows="6" name="la_rule">' . esc_textarea(wp_json_encode($rule, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES)) . '</textarea>';
		}
	}

	private static function trip_fields(WP_Post $post, array $labels): void {
		$select = function ($name, $current, $options) {
			echo '<select name="' . esc_attr($name) . '">';
			echo '<option value="">—</option>';
			foreach ($options as $value => $label) {
				echo '<option value="' . esc_attr($value) . '" ' . selected((string) $current, (string) $value, false) . '>' . esc_html($label) . '</option>';
			}
			echo '</select> ';
		};
		echo '<hr><p>';
		$select('la_destination', get_post_meta($post->ID, 'la_destination', true), $labels['destination']);
		$select('la_type', get_post_meta($post->ID, 'la_type', true), $labels['type']);
		$select('la_difficulty', get_post_meta($post->ID, 'la_difficulty', true), $labels['difficulty']);
		$select('la_booking', get_post_meta($post->ID, 'la_booking', true), ['scheduled' => 'Scheduled', 'private' => 'Private', 'request' => 'Request']);
		echo '</p><p>';
		foreach (['la_duration_days' => 'Days', 'la_miles' => 'Miles', 'la_price_from' => 'Price from', 'la_age_min' => 'Age min', 'la_age_max' => 'Age max'] as $name => $label) {
			echo '<label>' . esc_html($label) . ' <input size="6" name="' . esc_attr($name) . '" value="' . esc_attr((string) get_post_meta($post->ID, $name, true)) . '" /></label> ';
		}
		echo '</p><p><label>Summary<br><textarea class="widefat" name="la_summary">' . esc_textarea((string) get_post_meta($post->ID, 'la_summary', true)) . '</textarea></label></p>';
		echo '<p><label>Fit <input class="regular-text" name="la_fit" value="' . esc_attr((string) get_post_meta($post->ID, 'la_fit', true)) . '" /></label> ';
		echo '<label>Photo URL <input class="large-text" name="la_image" value="' . esc_attr((string) get_post_meta($post->ID, 'la_image', true)) . '" /></label></p>';
		echo '<p><label>Xola experience <input name="la_xola_id" value="' . esc_attr((string) get_post_meta($post->ID, 'la_xola_id', true)) . '" /></label> ';
		echo '<label><input type="checkbox" name="la_half_dome" value="1" ' . checked(get_post_meta($post->ID, 'la_half_dome', true), '1', false) . ' /> Half Dome</label> ';
		echo '<label><input type="checkbox" name="la_featured" value="1" ' . checked(get_post_meta($post->ID, 'la_featured', true), '1', false) . ' /> Featured</label></p>';
		echo '<p>Audience ';
		$audience = json_decode((string) get_post_meta($post->ID, 'la_audience', true), true) ?: [];
		foreach ($labels['audience'] as $value => $label) {
			echo '<label><input type="checkbox" name="la_audience[]" value="' . esc_attr($value) . '" ' . checked(in_array($value, $audience, true), true, false) . ' /> ' . esc_html($label) . '</label> ';
		}
		echo '</p>';
		$options = json_decode((string) get_post_meta($post->ID, 'la_xola_options', true), true) ?: [];
		echo '<p><label>Extra Xola options, one per line as <code>id | label</code><br><textarea class="widefat code" name="la_xola_options" rows="4">';
		foreach ($options as $option) {
			echo esc_textarea(($option['id'] ?? '') . ' | ' . ($option['label'] ?? '')) . "\n";
		}
		echo '</textarea></label></p>';
	}

	public static function save(int $post_id, WP_Post $post): void {
		if (!isset($_POST['la_page_nonce']) || !wp_verify_nonce(sanitize_text_field(wp_unslash($_POST['la_page_nonce'])), 'la_page')) {
			return;
		}
		if (defined('DOING_AUTOSAVE') && DOING_AUTOSAVE) {
			return;
		}
		if (!current_user_can('edit_page', $post_id)) {
			return;
		}
		$kind = sanitize_key(wp_unslash($_POST['la_kind'] ?? 'page'));
		update_post_meta($post_id, 'la_kind', $kind);
		update_post_meta($post_id, 'la_template', sanitize_key(wp_unslash($_POST['la_template'] ?? 'article')));
		update_post_meta($post_id, 'la_seo_title', sanitize_text_field(wp_unslash($_POST['la_seo_title'] ?? '')));
		update_post_meta($post_id, 'la_seo_description', sanitize_textarea_field(wp_unslash($_POST['la_seo_description'] ?? '')));
		update_post_meta($post_id, 'la_sitemap', empty($_POST['la_sitemap']) ? '0' : '1');
		update_post_meta($post_id, 'la_guide_include', empty($_POST['la_guide_include']) ? '0' : '1');
		foreach (['la_destination', 'la_type', 'la_difficulty', 'la_booking', 'la_fit', 'la_xola_id', 'la_image'] as $key) {
			if (isset($_POST[$key])) {
				update_post_meta($post_id, $key, sanitize_text_field(wp_unslash($_POST[$key])));
			}
		}
		foreach (['la_duration_days', 'la_age_min', 'la_age_max', 'la_price_from'] as $key) {
			if (isset($_POST[$key]) && $_POST[$key] !== '') {
				update_post_meta($post_id, $key, (string) intval(wp_unslash($_POST[$key])));
			}
		}
		if (isset($_POST['la_miles'])) {
			update_post_meta($post_id, 'la_miles', sanitize_text_field(wp_unslash($_POST['la_miles'])));
		}
		if (isset($_POST['la_summary'])) {
			update_post_meta($post_id, 'la_summary', sanitize_textarea_field(wp_unslash($_POST['la_summary'])));
		}
		update_post_meta($post_id, 'la_half_dome', empty($_POST['la_half_dome']) ? '0' : '1');
		update_post_meta($post_id, 'la_featured', empty($_POST['la_featured']) ? '0' : '1');
		$audience = array_map('sanitize_key', (array) ($_POST['la_audience'] ?? []));
		update_post_meta($post_id, 'la_audience', wp_json_encode(array_values($audience)));
		$options = [];
		foreach (preg_split('/\r\n|\r|\n/', (string) wp_unslash($_POST['la_xola_options'] ?? '')) as $line) {
			$line = trim($line);
			if ($line === '' || !str_contains($line, '|')) {
				continue;
			}
			[$id, $label] = array_map('trim', explode('|', $line, 2));
			if ($id !== '') {
				$options[] = ['id' => sanitize_text_field($id), 'label' => sanitize_text_field($label)];
			}
		}
		update_post_meta($post_id, 'la_xola_options', wp_json_encode($options));
		if (isset($_POST['la_rule'])) {
			$rule = json_decode(wp_unslash($_POST['la_rule']), true);
			if (is_array($rule)) {
				update_post_meta($post_id, 'la_rule', wp_json_encode($rule));
			}
		}
		if (isset($_POST['la_empty'])) {
			update_post_meta($post_id, 'la_empty', sanitize_textarea_field(wp_unslash($_POST['la_empty'])));
		}
		if (isset($_POST['la_kicker'])) {
			update_post_meta($post_id, 'la_kicker', sanitize_text_field(wp_unslash($_POST['la_kicker'])));
		}
		if (!get_post_meta($post_id, 'la_trip_id', true) && $kind === 'trip') {
			update_post_meta($post_id, 'la_trip_id', $post->post_name);
		}
		LA_Guide::forget_passages();
	}

	public static function lock_slug(array $data, array $postarr): array {
		$id = (int) ($postarr['ID'] ?? 0);
		if ($id && get_post_meta($id, 'la_locked', true)) {
			$data['post_name'] = get_post_field('post_name', $id);
			$data['post_parent'] = (int) get_post_field('post_parent', $id);
			$data['post_status'] = 'publish';
		}
		return $data;
	}

	public static function lock_trash($trash, $post) {
		$post = get_post($post);
		if ($post && get_post_meta($post->ID, 'la_locked', true)) {
			return false;
		}
		return $trash;
	}

	public static function classic($use, $post) {
		$post = get_post($post);
		if ($post && $post->post_type === 'page' && (get_stylesheet() === 'lasting-adventures' || get_post_meta($post->ID, 'la_kind', true))) {
			return false;
		}
		return $use;
	}
}
