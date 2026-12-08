<?php
/**
 * Plugin Name: Lasting Adventures
 * Description: Trip catalog, office settings, Guide, and importer for the Lasting Adventures theme. This is an alternate to the Next.js app and does not change it.
 * Version: 1.0.0
 * Requires PHP: 8.2
 * Author: Cevant
 * Text Domain: lasting-adventures
 *
 * Install: copy this folder to wp-content/plugins/lasting-adventures and the
 * sibling theme folder to wp-content/themes/lasting-adventures. Activate both.
 * Add LA_OPENAI_API_KEY to wp-config.php, then run: wp lasting import
 */

if (!defined('ABSPATH')) {
	exit;
}

define('LA_FILE', __FILE__);
define('LA_DIR', __DIR__);

require LA_DIR . '/includes/class-la-format.php';
require LA_DIR . '/includes/class-la-content.php';
require LA_DIR . '/includes/class-la-guide.php';
require LA_DIR . '/includes/class-la-seo.php';
require LA_DIR . '/includes/class-la-forms.php';
require LA_DIR . '/includes/class-la-admin.php';
require LA_DIR . '/includes/class-la-importer.php';

add_action('init', ['LA_Guide', 'register']);
add_action('init', ['LA_Seo', 'register']);
add_action('init', ['LA_Forms', 'register']);
add_action('init', ['LA_Admin', 'register']);
add_action('init', ['LA_Importer', 'register']);

register_activation_hook(__FILE__, function () {
	LA_Seo::rewrites();
	flush_rewrite_rules();
});

register_deactivation_hook(__FILE__, 'flush_rewrite_rules');
