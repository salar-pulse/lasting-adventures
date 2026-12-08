<?php

if (!defined('ABSPATH')) {
	exit;
}

add_action('after_setup_theme', function () {
	add_theme_support('title-tag');
	add_theme_support('post-thumbnails');
	add_theme_support('html5', ['search-form', 'comment-form', 'gallery', 'caption', 'style', 'script']);
	register_nav_menus([
		'primary' => 'Primary',
		'footer' => 'Footer',
	]);
});

add_action('wp_enqueue_scripts', function () {
	wp_enqueue_style('la-fonts', 'https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700&family=Kumbh+Sans:wght@100..900&display=swap', [], null);
	wp_enqueue_style('la-app', get_theme_file_uri('assets/app.css'), ['la-fonts'], '1.0.0');
	wp_enqueue_script('la-nav', get_theme_file_uri('assets/nav.js'), [], '1.0.0', true);
	wp_enqueue_script('la-xola', get_theme_file_uri('assets/xola.js'), [], '1.0.0', true);
	wp_enqueue_script('la-guide', get_theme_file_uri('assets/guide.js'), [], '1.0.0', true);
	$org = function_exists('LA_Content') ? LA_Content::org() : [];
	wp_localize_script('la-guide', 'laGuide', [
		'endpoint' => esc_url_raw(rest_url('lasting/v1/guide')),
		'seller' => $org['xolaSeller'] ?? '',
		'page' => function_exists('LA_Content') && is_page() ? LA_Content::source_path((int) get_queried_object_id()) : '/',
	]);
});

function la_ready(): bool {
	return function_exists('LA_Content');
}

function la_e(string $text): void {
	echo esc_html($text);
}

function la_phone(string $class = '', string $tone = 'gold'): void {
	if (!la_ready()) {
		return;
	}
	$org = LA_Content::org();
	$tones = [
		'gold' => 'text-gold hover:text-[#f0c15a]',
		'paper' => 'text-paper hover:text-gold',
		'forest' => 'text-forest hover:text-pine',
	];
	echo '<a href="tel:' . esc_attr($org['phoneTel']) . '" class="inline-flex items-center gap-2 font-serif tracking-tight ' . esc_attr(($tones[$tone] ?? $tones['gold']) . ' ' . $class) . '">';
	echo '<svg viewBox="0 0 24 24" class="h-[0.85em] w-[0.85em] shrink-0" aria-hidden><path fill="currentColor" d="M7.2 3.6c.4-.4 1-.5 1.5-.3l2.2.9c.5.2.8.7.8 1.2l-.3 2.4a1.3 1.3 0 0 1-.7 1l-1.3.7a10.6 10.6 0 0 0 4.7 4.7l.7-1.3c.2-.4.6-.6 1-.7l2.4-.3c.5 0 1 .3 1.2.8l.9 2.2c.2.5.1 1.1-.3 1.5l-1.6 1.6c-.4.4-1 .6-1.6.5C10.2 18.8 5.2 13.8 4.1 7.2c-.1-.6.1-1.2.5-1.6L7.2 3.6Z"/></svg>';
	echo '<span>' . esc_html($org['phoneDisplay']) . '</span></a>';
}

function la_crumbs(array $crumbs, string $tone = 'ink'): void {
	$quiet = $tone === 'light' ? 'text-paper/80' : 'text-muted';
	$strong = $tone === 'light' ? 'text-paper' : 'text-ink';
	echo '<nav aria-label="Breadcrumb" class="hidden text-sm md:block ' . esc_attr($quiet) . '"><ol class="flex flex-wrap items-center gap-x-2 gap-y-1">';
	$last = count($crumbs) - 1;
	foreach ($crumbs as $index => $crumb) {
		echo '<li class="flex items-center gap-2 whitespace-nowrap">';
		if ($index === $last) {
			echo '<span class="' . esc_attr($strong) . '">' . esc_html($crumb['label']) . '</span>';
		} else {
			echo '<a class="hover:underline" href="' . esc_url(LA_Content::href($crumb['href'])) . '">' . esc_html($crumb['label']) . '</a><span aria-hidden>/</span>';
		}
		echo '</li>';
	}
	echo '</ol></nav>';
}

function la_dots(int $rank): void {
	echo '<span class="inline-flex gap-0.5" aria-hidden>';
	for ($step = 1; $step <= 5; $step++) {
		echo '<span class="h-1.5 w-1.5 rounded-full ' . ($step <= $rank ? 'bg-clay' : 'bg-line') . '"></span>';
	}
	echo '</span>';
}

function la_xola(string $experience, string $label, string $class, string $seller): void {
	echo '<div class="xola-checkout xola-custom" data-seller="' . esc_attr($seller) . '" data-experience="' . esc_attr($experience) . '" data-version="2">';
	echo '<button type="button" class="' . esc_attr($class) . '">' . esc_html($label) . '</button></div>';
}

function la_book_button(array $trip, string $class): void {
	$seller = LA_Content::org()['xolaSeller'];
	if (!empty($trip['xolaId'])) {
		la_xola($trip['xolaId'], 'See dates & book', $class, $seller);
		return;
	}
	echo '<a class="' . esc_attr($class) . '" href="' . esc_url(LA_Content::request_href($trip['id'])) . '">See dates & book</a>';
}
