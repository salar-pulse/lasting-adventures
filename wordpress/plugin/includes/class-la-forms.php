<?php

class LA_Forms {
	public static function register(): void {
		add_action('admin_post_nopriv_la_request', [self::class, 'request']);
		add_action('admin_post_la_request', [self::class, 'request']);
	}

	public static function request(): void {
		$back = wp_get_referer() ?: home_url('/trip-request-form/');
		if (!isset($_POST['la_request_nonce']) || !wp_verify_nonce(sanitize_text_field(wp_unslash($_POST['la_request_nonce'])), 'la_request')) {
			wp_safe_redirect(add_query_arg('request', 'failed', $back));
			exit;
		}
		if (!empty($_POST['company_website'])) {
			wp_safe_redirect(add_query_arg('request', 'sent', $back));
			exit;
		}
		$org = LA_Content::org();
		$name = sanitize_text_field(wp_unslash($_POST['name'] ?? ''));
		$email = sanitize_email(wp_unslash($_POST['email'] ?? ''));
		$phone = sanitize_text_field(wp_unslash($_POST['phone'] ?? ''));
		$dates = sanitize_text_field(wp_unslash($_POST['dates'] ?? ''));
		$party = sanitize_text_field(wp_unslash($_POST['party'] ?? ''));
		$notes = sanitize_textarea_field(wp_unslash($_POST['notes'] ?? ''));
		$trip_id = sanitize_text_field(wp_unslash($_POST['trip'] ?? ''));
		$trip_name = 'Not sure yet';
		$labels = LA_Content::labels();
		foreach (LA_Content::trips() as $trip) {
			if ($trip['id'] === $trip_id) {
				$trip_name = $trip['name'] . ' (' . ($labels['destinationShort'][$trip['destination']] ?? '') . ')';
				break;
			}
		}
		$subject = $trip_id ? 'Trip request: ' . $trip_name : 'Trip request';
		$body = implode("\n", [
			'Name: ' . $name,
			'Email: ' . $email,
			'Phone: ' . $phone,
			'Trip: ' . $trip_name,
			'Dates: ' . $dates,
			'Group size: ' . $party,
			'',
			$notes,
		]);
		$headers = $email ? ['Reply-To: ' . $name . ' <' . $email . '>'] : [];
		$sent = wp_mail($org['email'], $subject, $body, $headers);
		wp_safe_redirect(add_query_arg('request', $sent ? 'sent' : 'failed', $back));
		exit;
	}
}
