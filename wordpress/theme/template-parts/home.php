<?php
if (!la_ready()) {
	echo '<p class="mx-auto max-w-3xl px-4 py-12">Activate the Lasting Adventures plugin, then run <code>wp lasting import</code>.</p>';
	return;
}
$org = LA_Content::org();
$trips = LA_Content::trips();
$featured = array_values(array_filter($trips, fn($trip) => !empty($trip['featured'])));
$destinations = LA_Content::reference()['destinations'];
$paths = [
	['href' => '/half-dome/', 'eyebrow' => 'The summit', 'title' => 'Half Dome', 'text' => 'A one-day hike or a backpack that camps on the way. The Glacier Point route is the one groups book most.'],
	['href' => '/outdoor-summer-camps/', 'eyebrow' => 'Ages on the card', 'title' => 'Youth camps', 'text' => 'Six days for a first backpack, up to a 20-day leadership expedition. Yosemite, Olympic, Sequoia, and Joshua Tree.'],
	['href' => '/guided-day-hikes/', 'eyebrow' => 'Your group, your pace', 'title' => 'A single day', 'text' => 'Private guided hikes from the valley, Glacier Point, Tioga Road, and the Olympic Peninsula.'],
];
$shortcuts = [
	['href' => '/yosemite-national-park-guide-service/', 'label' => 'Yosemite'],
	['href' => '/olympic-national-park-guide-service/', 'label' => 'Olympic'],
	['href' => '/outdoor-summer-camps/', 'label' => 'Youth camps'],
	['href' => '/guided-day-hikes/', 'label' => 'Day hikes'],
	['href' => '/half-dome/', 'label' => 'Half Dome'],
	['href' => '/family-adventures/', 'label' => 'Families'],
];
?>
<section class="relative bg-forest">
	<img src="<?php echo esc_url($org['heroImage']); ?>" alt="Hikers on a forested trail with granite domes of Yosemite behind them" class="absolute inset-0 h-full w-full object-cover" />
	<div class="absolute inset-0 bg-[linear-gradient(90deg,rgba(23,53,42,0.88)_0%,rgba(23,53,42,0.55)_46%,rgba(23,53,42,0.12)_100%)]"></div>
	<div class="relative mx-auto max-w-6xl px-4 pb-10 pt-8 sm:pb-28 sm:pt-24 lg:px-6 lg:pb-36">
		<p class="text-xs uppercase tracking-[0.16em] text-gold sm:tracking-[0.2em]">Come explore the West with us</p>
		<h1 class="mt-3 max-w-3xl font-serif text-4xl leading-[1.08] tracking-tight text-paper sm:text-6xl lg:text-7xl">Find a guided trip in Yosemite and the West.</h1>
		<p class="mt-4 max-w-xl text-base leading-relaxed text-paper/90 sm:mt-5 sm:text-lg">Backpacking, day hikes, and youth camps in five national parks. Length, difficulty, and price are on the card, so you can choose before you read.</p>
	</div>
</section>
<div class="relative z-10 mx-auto -mt-4 max-w-6xl px-4 sm:-mt-20 lg:px-6">
	<form action="<?php echo esc_url(home_url('/trip-finder/')); ?>" class="rounded-3xl border border-line bg-card p-4 shadow-xl sm:p-5">
		<div class="flex flex-col gap-2 sm:flex-row">
			<label class="block flex-1">
				<span class="sr-only">Search trips</span>
				<input name="q" placeholder="Try Half Dome, teens, Ozette, easy…" class="w-full rounded-2xl border border-line bg-paper px-4 py-3 text-base outline-none focus:ring-2 focus:ring-pine" />
			</label>
			<button type="submit" class="rounded-2xl bg-forest px-5 py-3 text-sm font-semibold text-paper hover:bg-pine">Search <?php echo esc_html((string) count($trips)); ?> trips</button>
		</div>
		<div class="mt-3 flex flex-wrap items-center gap-2">
			<?php foreach ($shortcuts as $shortcut) : ?>
				<a href="<?php echo esc_url(home_url($shortcut['href'])); ?>" class="rounded-full border border-line bg-white px-3 py-1.5 text-sm hover:border-moss"><?php echo esc_html($shortcut['label']); ?></a>
			<?php endforeach; ?>
			<a href="<?php echo esc_url(home_url('/trip-finder/')); ?>" class="rounded-full bg-gold px-4 py-2 text-sm font-semibold text-ink">Help me find my next adventure</a>
		</div>
	</form>
</div>
<section class="mx-auto max-w-6xl px-4 py-14 lg:px-6">
	<div class="flex flex-wrap items-end justify-between gap-3">
		<div>
			<h2 class="font-serif text-4xl tracking-tight text-forest">Trips people start with</h2>
		</div>
		<a href="<?php echo esc_url(home_url('/trip-finder/')); ?>" class="text-sm font-semibold text-forest underline">Help me find my next adventure</a>
	</div>
	<div class="mt-6 grid gap-4">
		<?php foreach ($featured as $trip) {
			get_template_part('template-parts/card', null, ['trip' => $trip]);
		} ?>
	</div>
</section>
<section class="mx-auto grid max-w-6xl gap-4 px-4 sm:grid-cols-3 lg:px-6">
	<?php foreach ($paths as $path) : ?>
		<a href="<?php echo esc_url(home_url($path['href'])); ?>" class="rounded-3xl border border-line bg-card p-5 hover:border-moss">
			<p class="text-xs uppercase tracking-[0.16em] text-moss"><?php echo esc_html($path['eyebrow']); ?></p>
			<h2 class="mt-2 font-serif text-3xl tracking-tight text-forest"><?php echo esc_html($path['title']); ?></h2>
			<p class="mt-2 text-sm leading-relaxed text-muted"><?php echo esc_html($path['text']); ?></p>
		</a>
	<?php endforeach; ?>
</section>
<section class="mx-auto max-w-6xl px-4 py-16 lg:px-6">
	<h2 class="font-serif text-4xl tracking-tight text-forest">Parks</h2>
	<div class="mt-6 grid gap-4 md:grid-cols-2">
		<?php foreach ($destinations as $destination) :
			$cover = null;
			$count = 0;
			foreach ($trips as $trip) {
				if ($trip['destination'] !== $destination['id']) {
					continue;
				}
				$count++;
				if (!$cover && $trip['image']) {
					$cover = $trip['image'];
				}
			}
			?>
			<a href="<?php echo esc_url(LA_Content::href($destination['path'])); ?>" class="group relative min-h-56 overflow-hidden rounded-3xl bg-forest">
				<?php if ($cover) : ?><img src="<?php echo esc_url($cover); ?>" alt="" class="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105" /><?php endif; ?>
				<div class="absolute inset-0 bg-gradient-to-t from-forest via-forest/50 to-transparent"></div>
				<div class="relative flex min-h-56 flex-col justify-end p-5 text-paper">
					<p class="text-xs uppercase tracking-[0.16em] text-gold"><?php echo esc_html($count === 0 ? 'By request' : ($count === 1 ? '1 trip' : $count . ' trips')); ?></p>
					<h3 class="mt-1 font-serif text-3xl"><?php echo esc_html($destination['short']); ?></h3>
					<p class="mt-1 max-w-md text-sm text-paper/85"><?php echo esc_html($destination['summary']); ?></p>
				</div>
			</a>
		<?php endforeach; ?>
	</div>
</section>
<section class="mx-auto grid max-w-6xl gap-8 px-4 pb-4 lg:grid-cols-3 lg:px-6">
	<?php foreach ([['1. Find', 'Answer where, what kind of adventure, how many days, and who is coming. Search if you already know the name.'], ['2. Learn', 'Open a trip and see the same facts in the same places, plus how cancellation and date changes work.'], ['3. Book', 'Open See dates & book for the calendar, or call the office.']] as $step) : ?>
		<div>
			<h2 class="font-serif text-2xl text-forest"><?php echo esc_html($step[0]); ?></h2>
			<p class="mt-2 text-sm leading-relaxed text-muted"><?php echo esc_html($step[1]); ?></p>
		</div>
	<?php endforeach; ?>
</section>
<?php get_template_part('template-parts/reviews'); ?>
<section class="mx-auto mt-12 max-w-6xl px-4 lg:px-6">
	<div class="rounded-3xl bg-forest px-6 py-10 text-paper sm:px-10">
		<p class="text-xs uppercase tracking-[0.16em] text-gold">Since <?php echo esc_html((string) $org['founded']); ?></p>
		<h2 class="mt-2 max-w-2xl font-serif text-4xl tracking-tight">A nonprofit guide service. The trips fund the youth programs.</h2>
		<p class="mt-4 max-w-2xl leading-relaxed text-paper/85">Lasting Adventures is a 501(c)(3) based in Groveland, California. Guides are permitted in Yosemite, Olympic, Joshua Tree, Sequoia/Kings Canyon, and Lassen Volcanic, and on the Inyo National Forest.</p>
		<a href="<?php echo esc_url(home_url('/about-lasting-adventures/')); ?>" class="mt-6 inline-flex rounded-full bg-gold px-4 py-2 text-sm font-semibold text-ink">Read the story</a>
	</div>
</section>
