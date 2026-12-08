<?php
get_header();
if (!la_ready()) {
	echo '<p class="mx-auto max-w-3xl px-4 py-12">Activate the Lasting Adventures plugin.</p>';
	get_footer();
	return;
}
$post_id = (int) get_the_ID();
$kind = (string) get_post_meta($post_id, 'la_kind', true);
if ($kind === 'home') {
	get_template_part('template-parts/home');
} elseif ($kind === 'trip') {
	get_template_part('template-parts/trip');
} elseif ($kind === 'collection') {
	get_template_part('template-parts/collection');
} elseif ($kind === 'finder') {
	get_template_part('template-parts/finder');
} else {
	get_template_part('template-parts/content');
}
get_footer();
