<?php
$trip = $args['trip'] ?? null;
if (!$trip) {
	return;
}
$labels = LA_Content::labels();
$ages = LA_Content::ages($trip);
$href = LA_Content::href($trip['path']);
$facts = [
	['Length', LA_Content::duration($trip)],
	['Distance', LA_Content::miles($trip['miles'])],
	['Level', $trip['difficulty'] ? ($labels['difficulty'][$trip['difficulty']] ?? 'See details') : 'See details'],
	['From', LA_Content::price_label($trip)],
];
?>
<article class="group grid overflow-hidden rounded-3xl border border-line bg-card shadow-[0_1px_0_rgba(23,53,42,0.04)] md:grid-cols-[minmax(240px,320px)_1fr]">
	<a href="<?php echo esc_url($href); ?>" class="relative min-h-56 overflow-hidden md:min-h-full">
		<?php if (!empty($trip['image'])) : ?>
			<img src="<?php echo esc_url($trip['image']); ?>" alt="" class="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]" />
		<?php else : ?>
			<div class="absolute inset-0 bg-[linear-gradient(160deg,#17352a,#3f6d54)]"></div>
		<?php endif; ?>
		<span class="absolute left-3 top-3 rounded-full bg-paper/95 px-3 py-1 text-xs font-medium text-forest"><?php echo esc_html($labels['destinationShort'][$trip['destination']] ?? ''); ?></span>
	</a>
	<div class="flex flex-col gap-4 p-5 sm:p-6">
		<div class="flex flex-wrap items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-moss">
			<span><?php echo esc_html($labels['type'][$trip['type']] ?? ''); ?></span>
			<?php if ($ages) : ?><span class="normal-case tracking-normal text-ink/70"><?php echo esc_html($ages); ?></span><?php endif; ?>
			<?php if (!empty($trip['halfDome'])) : ?><span class="normal-case tracking-normal text-clay">Half Dome</span><?php endif; ?>
			<?php if ($trip['booking'] === 'private') : ?><span class="normal-case tracking-normal text-ink/70">Private group</span><?php endif; ?>
		</div>
		<div>
			<h3 class="text-balance font-serif text-2xl leading-tight tracking-tight text-forest sm:text-[1.7rem]"><a class="hover:underline" href="<?php echo esc_url($href); ?>"><?php echo esc_html($trip['name']); ?></a></h3>
			<?php if (!empty($trip['fit'])) : ?><p class="mt-1 text-sm font-medium text-gold-deep"><?php echo esc_html($trip['fit']); ?></p><?php endif; ?>
			<p class="mt-2 text-[15px] leading-relaxed text-muted"><?php echo esc_html($trip['summary']); ?></p>
		</div>
		<dl class="grid grid-cols-2 overflow-hidden rounded-2xl border border-line sm:grid-cols-4">
			<?php foreach ($facts as $index => $fact) : ?>
				<div class="bg-paper/70 px-3 py-2.5 <?php echo $index > 0 ? 'sm:border-l sm:border-line' : ''; ?> <?php echo $index % 2 === 1 ? 'border-l border-line' : ''; ?> <?php echo $index > 1 ? 'border-t border-line sm:border-t-0' : ''; ?>">
					<dt class="flex items-center gap-2 text-[11px] uppercase tracking-[0.14em] text-muted">
						<?php echo esc_html($fact[0]); ?>
						<?php if ($fact[0] === 'Level' && !empty($trip['difficulty'])) {
							la_dots((int) ($labels['rank'][$trip['difficulty']] ?? 0));
						} ?>
					</dt>
					<dd class="mt-0.5 text-sm font-semibold leading-tight text-ink">
						<?php echo esc_html($fact[1]); ?>
						<?php if ($fact[0] === 'From') : ?><span class="mt-0.5 block text-[11px] font-normal text-muted"><?php echo esc_html(LA_Content::price_note($trip)); ?></span><?php endif; ?>
					</dd>
				</div>
			<?php endforeach; ?>
		</dl>
		<div class="mt-auto flex flex-col gap-2 sm:flex-row">
			<?php la_book_button($trip, 'flex w-full items-center justify-center rounded-full bg-gold px-4 py-2.5 text-sm font-semibold text-ink hover:bg-[#efb43a] sm:w-auto'); ?>
			<a href="<?php echo esc_url($href); ?>" class="flex w-full items-center justify-center rounded-full border border-line bg-white px-4 py-2.5 text-sm font-semibold text-forest hover:border-moss sm:w-auto">Trip details</a>
		</div>
	</div>
</article>
