<?php
$post_id = (int) get_the_ID();
$trips = LA_Content::collection_trips($post_id);
$org = LA_Content::org();
$kicker = (string) get_post_meta($post_id, 'la_kicker', true);
$title = get_the_title();
$path = LA_Content::source_path($post_id);
$content = get_post_field('post_content', $post_id);
$hub = $content ? LA_Format::hub_page($content, $title) : ['html' => '', 'image' => null];
$photo = $hub['image']['src'] ?? '';
if (!$photo) {
	foreach ($trips as $trip) {
		if (!empty($trip['image'])) {
			$photo = $trip['image'];
			break;
		}
	}
}
$crumbs = [
	['href' => '/', 'label' => 'Home'],
	['href' => '/trip-finder/', 'label' => 'Find a trip'],
	['href' => trailingslashit($path), 'label' => $title],
];
$count = count($trips);
$count_label = $count === 0 ? 'Dates on request' : ($count === 1 ? '1 trip' : $count . ' trips');
$paragraphs = json_decode((string) get_post_meta($post_id, 'la_paragraphs', true), true) ?: [];
?>
<?php if ($photo) : ?>
	<div class="relative h-72 overflow-hidden bg-forest sm:h-80">
		<img src="<?php echo esc_url($photo); ?>" alt="<?php echo esc_attr(is_array($hub['image']) ? ($hub['image']['alt'] ?? '') : ''); ?>" class="absolute inset-0 h-full w-full object-cover object-[center_30%]" />
		<div class="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-forest via-forest/55 to-transparent"></div>
		<div class="relative mx-auto flex h-full max-w-6xl flex-col justify-between px-4 py-4 lg:px-6">
			<?php la_crumbs($crumbs, 'light'); ?>
			<div class="mt-auto">
				<?php if ($kicker) : ?><p class="text-xs uppercase tracking-[0.16em] text-gold"><?php echo esc_html($kicker); ?></p><?php endif; ?>
				<h1 class="mt-2 max-w-3xl font-serif text-4xl leading-[1.05] tracking-tight text-paper sm:text-5xl"><?php echo esc_html($title); ?></h1>
			</div>
		</div>
	</div>
<?php else : ?>
	<div class="mx-auto max-w-6xl px-4 pt-6 lg:px-6">
		<?php la_crumbs($crumbs); ?>
		<?php if ($kicker) : ?><p class="mt-6 text-xs uppercase tracking-[0.16em] text-moss"><?php echo esc_html($kicker); ?></p><?php endif; ?>
		<h1 class="mt-2 max-w-3xl font-serif text-4xl tracking-tight text-forest sm:text-5xl"><?php echo esc_html($title); ?></h1>
	</div>
<?php endif; ?>
<div class="mx-auto max-w-6xl px-4 pb-8 pt-12 lg:px-6">
	<div class="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
		<div class="min-w-0">
			<?php if (!empty($hub['html'])) : ?>
				<div class="longform"><?php echo LA_Content::kses($hub['html']); ?></div>
			<?php else : ?>
				<div class="max-w-3xl space-y-3 text-lg leading-relaxed text-ink/90">
					<?php foreach ($paragraphs as $paragraph) : ?><p><?php echo esc_html($paragraph); ?></p><?php endforeach; ?>
				</div>
			<?php endif; ?>
		</div>
		<aside class="h-fit overflow-hidden rounded-3xl border border-line bg-card lg:sticky lg:top-36">
			<div class="h-1.5 bg-gold"></div>
			<div class="p-5">
				<p class="text-xs uppercase tracking-[0.14em] text-muted"><?php echo esc_html($count_label); ?></p>
				<p class="mt-4 font-serif text-3xl tracking-tight text-forest"><?php echo esc_html($org['phoneDisplay']); ?></p>
				<p class="mt-1 text-sm text-muted">The office confirms the date before any payment.</p>
				<a href="<?php echo esc_url(LA_Content::request_href()); ?>" class="mt-5 flex items-center justify-center rounded-full bg-gold px-4 py-3 text-sm font-semibold text-ink">Request dates</a>
				<a href="tel:<?php echo esc_attr($org['phoneTel']); ?>" class="mt-2 flex items-center justify-center rounded-full border border-line px-4 py-3 text-sm font-semibold text-forest">Call <?php echo esc_html($org['phoneDisplay']); ?></a>
				<?php if ($count === 0) : ?><p class="mt-4 text-sm leading-relaxed text-muted"><?php echo esc_html((string) get_post_meta($post_id, 'la_empty', true)); ?></p><?php endif; ?>
			</div>
		</aside>
	</div>
	<?php if ($trips) : ?>
		<div id="collection-trips" class="mt-12">
			<h2 class="font-serif text-3xl text-forest">Choose a trip</h2>
			<div class="mt-4 grid gap-4">
				<?php foreach ($trips as $trip) get_template_part('template-parts/card', null, ['trip' => $trip]); ?>
			</div>
		</div>
	<?php endif; ?>
</div>
