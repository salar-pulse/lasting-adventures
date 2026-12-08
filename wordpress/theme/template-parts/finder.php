<?php
$labels = LA_Content::labels();
$filters = [
	'q' => sanitize_text_field(wp_unslash($_GET['q'] ?? '')),
	'destination' => sanitize_key(wp_unslash($_GET['destination'] ?? '')),
	'type' => sanitize_key(wp_unslash($_GET['type'] ?? '')),
	'difficulty' => sanitize_text_field(wp_unslash($_GET['difficulty'] ?? '')),
	'length' => sanitize_text_field(wp_unslash($_GET['length'] ?? '')),
	'audience' => sanitize_key(wp_unslash($_GET['audience'] ?? '')),
	'halfDome' => !empty($_GET['halfDome']),
	'sort' => sanitize_key(wp_unslash($_GET['sort'] ?? 'recommended')),
];
$results = LA_Content::filter_trips(LA_Content::trips(), $filters);
$lengths = ['1' => '1 day', '2-4' => '2–4 days', '5-7' => '5–7 days', '8+' => '8+ days'];
$sorts = ['recommended' => 'Recommended', 'price-asc' => 'Price, low to high', 'price-desc' => 'Price, high to low', 'days-asc' => 'Shortest first'];
?>
<div class="mx-auto max-w-6xl px-4 py-10 lg:px-6">
	<p class="text-xs uppercase tracking-[0.16em] text-moss">Trip finder</p>
	<h1 class="mt-2 font-serif text-4xl tracking-tight text-forest sm:text-5xl">Help me find my next adventure</h1>
	<p class="mt-3 max-w-2xl text-lg text-muted">Park, kind of adventure, length, and who is coming. Every card shows length, distance, difficulty, and price.</p>
	<form method="get" action="<?php echo esc_url(home_url('/trip-finder/')); ?>" class="mt-8 rounded-3xl border border-line bg-card p-5">
		<label class="block text-xs uppercase tracking-[0.14em] text-muted">Search
			<input name="q" value="<?php echo esc_attr($filters['q']); ?>" class="mt-2 w-full rounded-2xl border border-line bg-paper px-4 py-3" placeholder="Half Dome, teens, Ozette…" />
		</label>
		<div class="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
			<label class="text-xs uppercase tracking-[0.14em] text-muted">Park
				<select name="destination" class="mt-2 w-full rounded-2xl border border-line bg-paper px-3 py-2 normal-case tracking-normal">
					<option value="">All parks</option>
					<?php foreach ($labels['destinationShort'] as $id => $label) : ?>
						<option value="<?php echo esc_attr($id); ?>" <?php selected($filters['destination'], $id); ?>><?php echo esc_html($label); ?></option>
					<?php endforeach; ?>
				</select>
			</label>
			<label class="text-xs uppercase tracking-[0.14em] text-muted">Type
				<select name="type" class="mt-2 w-full rounded-2xl border border-line bg-paper px-3 py-2 normal-case tracking-normal">
					<option value="">All types</option>
					<?php foreach ($labels['type'] as $id => $label) : ?>
						<option value="<?php echo esc_attr($id); ?>" <?php selected($filters['type'], $id); ?>><?php echo esc_html($label); ?></option>
					<?php endforeach; ?>
				</select>
			</label>
			<label class="text-xs uppercase tracking-[0.14em] text-muted">Length
				<select name="length" class="mt-2 w-full rounded-2xl border border-line bg-paper px-3 py-2 normal-case tracking-normal">
					<option value="">Any length</option>
					<?php foreach ($lengths as $id => $label) : ?>
						<option value="<?php echo esc_attr($id); ?>" <?php selected($filters['length'], $id); ?>><?php echo esc_html($label); ?></option>
					<?php endforeach; ?>
				</select>
			</label>
			<label class="text-xs uppercase tracking-[0.14em] text-muted">Level
				<select name="difficulty" class="mt-2 w-full rounded-2xl border border-line bg-paper px-3 py-2 normal-case tracking-normal">
					<option value="">Any level</option>
					<?php foreach ($labels['difficulty'] as $id => $label) : ?>
						<option value="<?php echo esc_attr($id); ?>" <?php selected($filters['difficulty'], $id); ?>><?php echo esc_html($label); ?></option>
					<?php endforeach; ?>
				</select>
			</label>
			<label class="text-xs uppercase tracking-[0.14em] text-muted">Who
				<select name="audience" class="mt-2 w-full rounded-2xl border border-line bg-paper px-3 py-2 normal-case tracking-normal">
					<option value="">Anyone</option>
					<?php foreach ($labels['audience'] as $id => $label) : ?>
						<option value="<?php echo esc_attr($id); ?>" <?php selected($filters['audience'], $id); ?>><?php echo esc_html($label); ?></option>
					<?php endforeach; ?>
				</select>
			</label>
			<label class="text-xs uppercase tracking-[0.14em] text-muted">Sort
				<select name="sort" class="mt-2 w-full rounded-2xl border border-line bg-paper px-3 py-2 normal-case tracking-normal">
					<?php foreach ($sorts as $id => $label) : ?>
						<option value="<?php echo esc_attr($id); ?>" <?php selected($filters['sort'], $id); ?>><?php echo esc_html($label); ?></option>
					<?php endforeach; ?>
				</select>
			</label>
		</div>
		<label class="mt-4 flex items-center gap-2 text-sm"><input type="checkbox" name="halfDome" value="1" <?php checked($filters['halfDome']); ?> /> Half Dome</label>
		<button type="submit" class="mt-4 rounded-full bg-forest px-5 py-2 text-sm font-semibold text-paper">Show trips</button>
	</form>
	<p class="mt-8 text-sm text-muted"><?php echo esc_html((string) count($results)); ?> trips</p>
	<div class="mt-4 grid gap-4">
		<?php foreach ($results as $trip) get_template_part('template-parts/card', null, ['trip' => $trip]); ?>
	</div>
</div>
