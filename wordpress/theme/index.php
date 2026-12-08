<?php
get_header();
if (have_posts()) {
	while (have_posts()) {
		the_post();
		echo '<article class="mx-auto max-w-3xl px-4 py-12">';
		the_title('<h1 class="font-serif text-4xl text-forest">', '</h1>');
		echo '<div class="longform mt-6">';
		the_content();
		echo '</div></article>';
	}
}
get_footer();
