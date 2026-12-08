<?php
$trip = LA_Content::current_trip();
if (!$trip) {
	return;
}
$org = LA_Content::org();
$labels = LA_Content::labels();
$ages = LA_Content::ages($trip);
$crumbs = LA_Content::breadcrumbs($trip);
$related = LA_Content::related($trip);
$formatted = $trip['content'] ? LA_Format::trip($trip['content'], $trip['name']) : null;
$facts = [
	['Length', LA_Content::duration($trip)],
	['Distance', LA_Content::miles($trip['miles'])],
	['Level', $trip['difficulty'] ? ($labels['difficulty'][$trip['difficulty']] ?? 'Not rated') : 'Not rated'],
	['Price', LA_Content::price_label($trip)],
];
$booking = $trip['booking'] === 'private' ? 'Private tour' : ($trip['booking'] === 'scheduled' ? 'Scheduled departures' : 'Dates on request');
?>
<article>
	<header class="relative min-h-[22rem] bg-forest sm:min-h-[420px]">
		<?php if (!empty($trip['image'])) : ?><img src="<?php echo esc_url($trip['image']); ?>" alt="" class="absolute inset-0 h-full w-full object-cover opacity-80" /><?php endif; ?>
		<div class="absolute inset-0 bg-gradient-to-t from-forest via-forest/40 to-forest/10"></div>
		<div class="relative mx-auto flex min-h-[22rem] max-w-6xl flex-col justify-between px-4 py-5 sm:min-h-[420px] sm:py-6 lg:px-6">
			<?php la_crumbs($crumbs, 'light'); ?>
			<div class="mt-auto">
				<p class="text-[11px] uppercase leading-snug tracking-[0.12em] text-gold sm:text-xs sm:tracking-[0.16em]">
					<?php echo esc_html(($labels['destination'][$trip['destination']] ?? '') . ' · ' . ($labels['type'][$trip['type']] ?? '')); ?>
					<?php if ($ages) echo ' · ' . esc_html($ages); ?>
					<?php if (!empty($trip['halfDome'])) echo ' · Half Dome'; ?>
				</p>
				<h1 class="mt-2 max-w-3xl text-balance font-serif text-4xl leading-[1.05] tracking-tight text-paper sm:text-6xl"><?php echo esc_html($trip['name']); ?></h1>
				<?php if (!empty($trip['fit'])) : ?><p class="mt-3 text-lg text-paper/90"><?php echo esc_html($trip['fit']); ?></p><?php endif; ?>
			</div>
		</div>
	</header>
	<div class="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 py-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:px-6 lg:py-10">
		<div class="contents lg:block">
			<dl class="order-1 grid min-w-0 grid-cols-2 gap-3 sm:grid-cols-4 lg:order-none">
				<?php foreach ($facts as $fact) : ?>
					<div class="min-w-0 rounded-3xl border border-line bg-card px-4 py-4 shadow-[0_10px_28px_-22px_rgba(23,53,42,0.7)]">
						<div class="mt-3 flex items-center gap-2">
							<dt class="text-[11px] uppercase tracking-[0.14em] text-muted"><?php echo esc_html($fact[0]); ?></dt>
							<?php if ($fact[0] === 'Level' && !empty($trip['difficulty'])) la_dots((int) ($labels['rank'][$trip['difficulty']] ?? 0)); ?>
						</div>
						<dd class="mt-1 flex flex-wrap items-baseline gap-x-2">
							<span class="font-serif text-xl leading-tight tracking-tight text-forest sm:text-2xl"><?php echo esc_html($fact[1]); ?></span>
							<?php if ($fact[0] === 'Price') : ?><span class="text-xs text-muted"><?php echo esc_html(LA_Content::price_note($trip)); ?></span><?php endif; ?>
						</dd>
					</div>
				<?php endforeach; ?>
			</dl>
			<div class="order-3 min-w-0 lg:order-none">
				<?php if ($formatted && $formatted['sections']) : ?>
					<div class="mt-10">
						<?php foreach ($formatted['sections'] as $section) : ?>
							<?php if ($section['kind'] === 'html') : ?>
								<div class="longform"><?php echo LA_Content::kses($section['html']); ?></div>
							<?php elseif ($section['kind'] === 'dates') : ?>
								<h2 id="trip-dates" class="mt-10 font-serif text-3xl text-forest"><?php echo esc_html($section['title']); ?></h2>
								<?php foreach ($section['months'] as $month) : ?>
									<h3 class="mt-4 font-semibold text-forest"><?php echo esc_html($month['label']); ?></h3>
									<ul class="mt-2 list-disc pl-5 text-sm"><?php foreach ($month['dates'] as $date) : ?><li><?php echo esc_html($date); ?></li><?php endforeach; ?></ul>
								<?php endforeach; ?>
							<?php elseif ($section['kind'] === 'days') : ?>
								<h2 id="trip-days" class="mt-10 font-serif text-3xl text-forest">Itinerary</h2>
								<?php if (!empty($section['note'])) : ?><div class="longform"><?php echo LA_Content::kses($section['note']); ?></div><?php endif; ?>
								<div class="mt-4 grid gap-3">
									<?php foreach ($section['days'] as $day) : ?>
										<details class="rounded-2xl border border-line bg-card px-4 py-3">
											<summary class="cursor-pointer font-semibold text-forest"><?php echo esc_html($day['title']); ?><?php if ($day['meta']) : ?> <span class="font-normal text-muted"><?php echo esc_html($day['meta']); ?></span><?php endif; ?></summary>
											<div class="longform mt-3"><?php echo LA_Content::kses($day['html']); ?></div>
										</details>
									<?php endforeach; ?>
								</div>
							<?php else : ?>
								<h2 id="trip-questions" class="mt-10 font-serif text-3xl text-forest">Questions</h2>
								<div class="mt-4 grid gap-3">
									<?php foreach ($section['items'] as $item) : ?>
										<details class="rounded-2xl border border-line bg-card px-4 py-3">
											<summary class="cursor-pointer font-semibold"><?php echo esc_html($item['question']); ?></summary>
											<div class="longform mt-2 text-sm text-muted"><?php echo LA_Content::kses($item['answer']); ?></div>
										</details>
									<?php endforeach; ?>
								</div>
							<?php endif; ?>
						<?php endforeach; ?>
						<?php if (!empty($formatted['reviews'])) : ?>
							<section id="reviews" class="mt-10">
								<h2 class="font-serif text-3xl text-forest">What travelers say</h2>
								<div class="mt-4 grid gap-3">
									<?php foreach (array_slice($formatted['reviews'], 0, 6) as $review) : ?>
										<blockquote class="rounded-2xl border border-line bg-card p-4">
											<?php if ($review['title']) : ?><p class="font-serif text-forest"><?php echo esc_html(wp_strip_all_tags($review['title'])); ?></p><?php endif; ?>
											<div class="mt-2 text-sm leading-relaxed"><?php echo LA_Content::kses($review['quote']); ?></div>
											<?php if ($review['who']) : ?><p class="mt-2 text-xs text-muted"><?php echo esc_html($review['who']); ?></p><?php endif; ?>
										</blockquote>
									<?php endforeach; ?>
								</div>
							</section>
						<?php endif; ?>
					</div>
				<?php else : ?>
					<h2 class="mt-10 font-serif text-3xl tracking-tight text-forest">The trip</h2>
					<p class="prose-measure mt-3 text-lg leading-relaxed"><?php echo esc_html($trip['seoDescription'] ?: $trip['summary']); ?></p>
					<h2 class="mt-10 font-serif text-3xl tracking-tight text-forest">Before you book</h2>
					<div class="mt-4 grid gap-3 sm:grid-cols-2">
						<?php foreach (LA_Content::reference()['bookingPolicies'] as $policy) : ?>
							<section class="rounded-2xl border border-line bg-card p-4">
								<h3 class="font-semibold"><?php echo esc_html($policy['title']); ?></h3>
								<p class="mt-1 text-sm leading-relaxed text-muted"><?php echo esc_html($policy['text']); ?></p>
							</section>
						<?php endforeach; ?>
					</div>
				<?php endif; ?>
			</div>
		</div>
		<aside class="order-2 h-fit min-w-0 overflow-hidden rounded-3xl border border-line bg-card shadow-[0_10px_28px_-22px_rgba(23,53,42,0.7)] lg:sticky lg:top-36 lg:order-none">
			<div class="h-1.5 bg-gold"></div>
			<div class="p-5">
				<p class="text-xs uppercase tracking-[0.14em] text-muted"><?php echo esc_html($booking); ?></p>
				<p class="mt-4 font-serif text-4xl tracking-tight text-forest"><?php echo esc_html(LA_Content::price_label($trip)); ?></p>
				<p class="text-sm text-muted"><?php echo esc_html(LA_Content::price_note($trip)); ?></p>
				<?php if (!empty($trip['xolaOptions'])) : ?>
					<div class="mt-5 grid gap-2">
						<?php foreach ($trip['xolaOptions'] as $option) {
							la_xola($option['id'], 'See dates · ' . $option['label'], 'flex w-full items-center justify-center rounded-full bg-gold px-4 py-3 text-sm font-semibold text-ink hover:bg-[#efb43a]', $org['xolaSeller']);
						} ?>
					</div>
				<?php else : ?>
					<div class="mt-5"><?php la_book_button($trip, 'flex w-full items-center justify-center rounded-full bg-gold px-4 py-3 text-sm font-semibold text-ink hover:bg-[#efb43a]'); ?></div>
				<?php endif; ?>
				<a href="tel:<?php echo esc_attr($org['phoneTel']); ?>" class="mt-2 flex items-center justify-center rounded-full border border-line px-4 py-3 text-sm font-semibold text-forest">Call <?php echo esc_html($org['phoneDisplay']); ?></a>
				<p class="mt-4 text-sm leading-relaxed text-muted"><?php echo esc_html(LA_Content::duration($trip)); ?> in <?php echo esc_html($labels['destination'][$trip['destination']] ?? ''); ?>. <?php echo !empty($trip['xolaId']) ? 'Pick a date in the booking calendar, or call the office.' : 'A person in the Groveland office confirms the date before any payment.'; ?></p>
			</div>
		</aside>
	</div>
	<?php if ($related) : ?>
		<section class="mx-auto max-w-6xl px-4 pb-4 lg:px-6">
			<h2 class="font-serif text-3xl tracking-tight text-forest">Other trips like this</h2>
			<div class="mt-4 grid gap-4">
				<?php foreach ($related as $item) get_template_part('template-parts/card', null, ['trip' => $item]); ?>
			</div>
		</section>
	<?php endif; ?>
</article>
