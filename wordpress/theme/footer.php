		</main>
		<?php
		$org = la_ready() ? LA_Content::org() : [];
		$destinations = la_ready() ? LA_Content::reference()['destinations'] : [];
		?>
		<footer class="mt-20 border-t border-line bg-forest text-paper">
			<div class="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:grid-cols-2 lg:grid-cols-4 lg:px-6">
				<div>
					<a href="<?php echo esc_url(home_url('/')); ?>" aria-label="Lasting Adventures" class="inline-block">
						<img src="<?php echo esc_url(get_theme_file_uri('assets/logo.webp')); ?>" alt="" class="h-16 w-16 rounded-full object-cover" />
						<p class="mt-4 font-serif text-2xl">Lasting Adventures</p>
					</a>
					<?php if ($org) : ?>
						<p class="mt-3 text-sm leading-relaxed text-paper/80"><?php echo esc_html($org['nonprofit']); ?>. Guiding national parks since <?php echo esc_html((string) $org['founded']); ?>.</p>
						<p class="mt-4 text-sm leading-relaxed text-paper/80">
							<?php la_phone('text-2xl', 'paper'); ?><br />
							<a class="hover:underline" href="mailto:<?php echo esc_attr($org['email']); ?>"><?php echo esc_html($org['email']); ?></a><br />
							<?php echo esc_html($org['street']); ?><br />
							<?php echo esc_html($org['locality'] . ', ' . $org['region'] . ' ' . $org['postalCode']); ?>
						</p>
					<?php endif; ?>
				</div>
				<div>
					<p class="text-xs uppercase tracking-[0.16em] text-gold">Parks</p>
					<ul class="mt-3 space-y-2 text-sm">
						<?php foreach ($destinations as $destination) : ?>
							<li><a class="hover:underline" href="<?php echo esc_url(LA_Content::href($destination['path'])); ?>"><?php echo esc_html($destination['name']); ?></a></li>
						<?php endforeach; ?>
					</ul>
				</div>
				<div>
					<p class="text-xs uppercase tracking-[0.16em] text-gold">Trips</p>
					<ul class="mt-3 space-y-2 text-sm">
						<li><a class="hover:underline" href="<?php echo esc_url(home_url('/trip-finder/')); ?>">Find a trip</a></li>
						<li><a class="hover:underline" href="<?php echo esc_url(home_url('/guided-backpacking-trips/')); ?>">Backpacking</a></li>
						<li><a class="hover:underline" href="<?php echo esc_url(home_url('/guided-day-hikes/')); ?>">Day hikes</a></li>
						<li><a class="hover:underline" href="<?php echo esc_url(home_url('/outdoor-summer-camps/')); ?>">Youth camps</a></li>
						<li><a class="hover:underline" href="<?php echo esc_url(home_url('/half-dome/')); ?>">Half Dome</a></li>
						<li><a class="hover:underline" href="<?php echo esc_url(home_url('/family-adventures/')); ?>">Families</a></li>
					</ul>
				</div>
				<div>
					<p class="text-xs uppercase tracking-[0.16em] text-gold">Plan</p>
					<ul class="mt-3 space-y-2 text-sm">
						<li><a class="hover:underline" href="<?php echo esc_url(home_url('/resources/')); ?>">Resources</a></li>
						<li><a class="hover:underline" href="<?php echo esc_url(home_url('/resources/faq/')); ?>">Questions</a></li>
						<li><a class="hover:underline" href="<?php echo esc_url(home_url('/resources/difficulty-levels/')); ?>">Difficulty</a></li>
						<li><a class="hover:underline" href="<?php echo esc_url(home_url('/about-lasting-adventures/')); ?>">About</a></li>
						<li><a class="hover:underline" href="<?php echo esc_url(home_url('/about-lasting-adventures/contact/')); ?>">Contact</a></li>
						<li><a class="hover:underline" href="<?php echo esc_url(home_url('/blog/')); ?>">Field notes</a></li>
					</ul>
				</div>
			</div>
			<div class="border-t border-white/10">
				<div class="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-6 text-xs leading-relaxed text-paper/70 lg:px-6">
					<?php if ($org) : ?><p><?php echo esc_html($org['permitLine']); ?></p><?php endif; ?>
					<p class="flex flex-wrap gap-x-4 gap-y-2">
						<span>© <?php echo esc_html((string) max((int) gmdate('Y'), 2027)); ?> Lasting Adventures</span>
						<a href="<?php echo esc_url(home_url('/about-lasting-adventures/privacy-policy/')); ?>" class="hover:underline">Privacy</a>
						<a href="<?php echo esc_url(home_url('/about-lasting-adventures/terms-of-service/')); ?>" class="hover:underline">Terms</a>
						<a href="<?php echo esc_url(home_url('/about-lasting-adventures/cookie-policy/')); ?>" class="hover:underline">Cookies</a>
						<a href="<?php echo esc_url(home_url('/llms.txt')); ?>" class="hover:underline">llms.txt</a>
					</p>
				</div>
			</div>
		</footer>
	</div>
	<?php get_template_part('template-parts/guide'); ?>
</div>
<?php wp_footer(); ?>
</body>
</html>
