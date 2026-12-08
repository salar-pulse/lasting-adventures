<?php
$org = la_ready() ? LA_Content::org() : ['reviews' => '', 'phoneDisplay' => '', 'phoneTel' => ''];
$nav = la_ready() ? LA_Content::reference()['nav'] : [];
?><!doctype html>
<html <?php language_attributes(); ?> class="font-sans">
<head>
	<meta charset="<?php bloginfo('charset'); ?>" />
	<meta name="viewport" content="width=device-width, initial-scale=1" />
	<?php wp_head(); ?>
</head>
<body <?php body_class('bg-paper font-sans text-ink antialiased'); ?>>
<?php wp_body_open(); ?>
<a href="#content" class="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-gold focus:px-4 focus:py-2">Skip to content</a>
<header class="sticky top-0 z-40 border-b border-line/80 bg-paper/90 backdrop-blur-md">
	<div class="relative">
		<div class="border-b border-white/10 bg-forest text-paper">
			<div class="mx-auto flex max-w-6xl items-center justify-end gap-x-6 px-4 py-2 md:justify-between lg:px-6">
				<p class="hidden min-w-0 flex-1 truncate pl-[131px] text-sm leading-snug text-paper/80 lg:block"><?php echo esc_html($org['reviews']); ?></p>
				<div class="flex items-center gap-3">
					<?php la_phone('shrink-0 text-lg md:text-xl'); ?>
					<a href="<?php echo esc_url(home_url('/trip-request-form/')); ?>" class="shrink-0 rounded-full bg-gold px-4 py-1.5 text-sm font-semibold text-ink shadow-sm hover:bg-[#efb43a] sm:hidden">Book</a>
				</div>
			</div>
		</div>
		<div class="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3 lg:px-6">
			<span class="flex min-w-0 items-center gap-3">
				<span class="w-[99px] shrink-0 sm:w-[119px]" aria-hidden="true"></span>
				<a href="<?php echo esc_url(home_url('/')); ?>" class="whitespace-nowrap font-serif text-[0.95rem] leading-none tracking-tight text-ink sm:text-[1.75rem]">Lasting Adventures</a>
			</span>
			<nav class="ml-auto hidden shrink-0 items-center xl:flex" aria-label="Primary">
				<?php foreach ($nav as $item) : ?>
					<?php if (!empty($item['children'])) : ?>
						<div class="group relative">
							<a href="<?php echo esc_url(LA_Content::href($item['href'])); ?>" class="inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-2 text-sm text-ink hover:bg-white">
								<?php echo esc_html($item['label']); ?>
								<svg viewBox="0 0 12 12" class="h-3 w-3 text-muted" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.4" /></svg>
							</a>
							<div class="absolute right-0 top-full z-20 hidden w-80 pt-2 group-hover:block group-focus-within:block">
								<div class="rounded-2xl border border-line bg-card p-2 shadow-lg">
									<?php foreach ($item['children'] as $child) : ?>
										<a href="<?php echo esc_url(LA_Content::href($child['href'])); ?>" class="block rounded-xl px-3 py-2 hover:bg-paper">
											<span class="block text-sm font-medium"><?php echo esc_html($child['label']); ?></span>
											<?php if (!empty($child['note'])) : ?><span class="mt-0.5 block text-xs leading-snug text-muted"><?php echo esc_html($child['note']); ?></span><?php endif; ?>
										</a>
									<?php endforeach; ?>
								</div>
							</div>
						</div>
					<?php else : ?>
						<a href="<?php echo esc_url(LA_Content::href($item['href'])); ?>" class="whitespace-nowrap rounded-full px-2.5 py-2 text-sm font-medium text-forest hover:bg-white"><?php echo esc_html($item['label']); ?></a>
					<?php endif; ?>
				<?php endforeach; ?>
			</nav>
			<div class="ml-auto flex items-center gap-2 xl:ml-0">
				<a href="<?php echo esc_url(home_url('/trip-request-form/')); ?>" class="hidden rounded-full bg-gold px-4 py-2 text-sm font-semibold text-ink shadow-sm hover:bg-[#efb43a] sm:inline-flex">Book</a>
				<button type="button" class="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-card xl:hidden" data-nav-toggle aria-expanded="false" aria-controls="mobile-nav">
					<span class="sr-only">Open menu</span>
					<span aria-hidden="true" class="flex w-4 flex-col gap-1"><span class="h-0.5 bg-ink"></span><span class="h-0.5 bg-ink"></span><span class="h-0.5 bg-ink"></span></span>
				</button>
			</div>
		</div>
		<div class="pointer-events-none absolute inset-0 z-10">
			<div class="relative mx-auto h-full max-w-6xl px-4 lg:px-6">
				<a href="<?php echo esc_url(home_url('/')); ?>" aria-label="Lasting Adventures" class="pointer-events-auto absolute left-4 top-2 block lg:left-6">
					<img src="<?php echo esc_url(get_theme_file_uri('assets/logo.webp')); ?>" alt="" class="h-[99px] w-[99px] rounded-full object-cover shadow-[0_10px_24px_-14px_rgba(23,53,42,0.85)] ring-2 ring-paper sm:h-[119px] sm:w-[119px]" />
				</a>
			</div>
		</div>
	</div>
	<div id="mobile-nav" hidden class="max-h-[calc(100vh-4.5rem)] overflow-auto border-t border-line bg-paper xl:hidden">
		<div class="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-5">
			<a href="<?php echo esc_url(home_url('/trip-finder/')); ?>" class="rounded-2xl bg-forest px-4 py-3 text-center font-medium text-paper">Find a trip</a>
			<?php foreach ($nav as $item) : if (empty($item['children'])) continue; ?>
				<div>
					<p class="text-xs uppercase tracking-[0.16em] text-muted"><?php echo esc_html($item['label']); ?></p>
					<div class="mt-2 grid gap-1">
						<?php foreach ($item['children'] as $child) : ?>
							<a href="<?php echo esc_url(LA_Content::href($child['href'])); ?>" class="rounded-xl px-2 py-2 text-base hover:bg-white"><?php echo esc_html($child['label']); ?></a>
						<?php endforeach; ?>
					</div>
				</div>
			<?php endforeach; ?>
		</div>
	</div>
</header>
<div class="flex w-full min-w-0 max-w-full items-start overflow-x-clip">
	<div class="site-main min-w-0 flex-1 overflow-x-clip">
		<main id="content">
