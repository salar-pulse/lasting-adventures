<?php
if (!la_ready()) {
	return;
}
$reviews = LA_Content::home_reviews();
if (empty($reviews['show'])) {
	return;
}
$count = count($reviews['items']);
$columns = $count === 1 ? 'max-w-xl' : ($count === 2 ? 'lg:grid-cols-2' : 'lg:grid-cols-3');
$summary = [];
if ($reviews['rating'] !== null) {
	$summary[] = number_format((float) $reviews['rating'], 1);
}
if ($reviews['count'] !== null) {
	$summary[] = number_format((int) $reviews['count']) . ' reviews';
}
$summary_text = implode(' · ', $summary);
?>
<section class="mx-auto max-w-6xl px-4 py-16 lg:px-6" aria-labelledby="google-reviews-heading">
	<div class="flex flex-wrap items-end justify-between gap-4">
		<div>
			<p class="text-xs uppercase tracking-[0.16em] text-moss">Google reviews</p>
			<h2 id="google-reviews-heading" class="mt-1 font-serif text-4xl tracking-tight text-forest"><?php echo esc_html($reviews['headline']); ?></h2>
			<?php if ($reviews['intro'] !== '') : ?>
				<p class="mt-3 max-w-xl text-sm leading-relaxed text-muted"><?php echo esc_html($reviews['intro']); ?></p>
			<?php endif; ?>
		</div>
		<?php if ($summary_text !== '') : ?>
			<?php if ($reviews['listingUrl'] !== '') : ?>
				<a href="<?php echo esc_url($reviews['listingUrl']); ?>" target="_blank" rel="noreferrer" class="text-sm font-medium text-forest underline-offset-2 hover:underline"><?php echo esc_html($summary_text); ?> on Google</a>
			<?php else : ?>
				<p class="text-sm font-medium text-forest"><?php echo esc_html($summary_text); ?> on Google</p>
			<?php endif; ?>
		<?php endif; ?>
	</div>
	<ul class="mt-6 grid gap-4 <?php echo esc_attr($columns); ?>">
		<?php foreach ($reviews['items'] as $review) : ?>
			<li>
				<figure class="flex h-full flex-col rounded-3xl border border-line bg-card p-5">
					<p class="text-gold" aria-label="<?php echo esc_attr((string) $review['rating']); ?> out of 5 stars"><?php echo str_repeat('★', (int) $review['rating']); ?><span class="text-line"><?php echo str_repeat('★', 5 - (int) $review['rating']); ?></span></p>
					<blockquote class="mt-3 text-sm leading-relaxed">“<?php echo esc_html($review['quote']); ?>”</blockquote>
					<figcaption class="mt-4 flex items-center gap-3">
						<?php if ($review['photo'] !== '') : ?>
							<img src="<?php echo esc_url($review['photo']); ?>" alt="" class="h-9 w-9 shrink-0 rounded-full object-cover" />
						<?php else : ?>
							<span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sage font-medium text-forest" aria-hidden><?php echo esc_html(strtoupper(substr($review['author'], 0, 1))); ?></span>
						<?php endif; ?>
						<span>
							<?php if ($review['url'] !== '') : ?>
								<a href="<?php echo esc_url($review['url']); ?>" target="_blank" rel="noreferrer" class="font-medium text-forest underline-offset-2 hover:underline"><?php echo esc_html($review['author']); ?></a>
							<?php else : ?>
								<span class="font-medium text-forest"><?php echo esc_html($review['author']); ?></span>
							<?php endif; ?>
							<span class="mt-0.5 block text-sm text-muted"><?php echo esc_html($review['when'] !== '' ? $review['when'] . ' on Google' : 'On Google'); ?></span>
						</span>
					</figcaption>
				</figure>
			</li>
		<?php endforeach; ?>
	</ul>
</section>
