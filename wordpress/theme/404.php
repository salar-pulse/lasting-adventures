<?php
get_header();
?>
<div class="mx-auto max-w-3xl px-4 py-20">
	<p class="text-xs uppercase tracking-[0.16em] text-moss">Missing page</p>
	<h1 class="mt-2 font-serif text-5xl text-forest">That page is not on the site.</h1>
	<p class="mt-4 text-lg text-muted">The journal under /blog/ is reserved and is not part of this theme. Try the trip finder, or call the office.</p>
	<a href="<?php echo esc_url(home_url('/trip-finder/')); ?>" class="mt-6 inline-flex rounded-full bg-gold px-4 py-2 text-sm font-semibold text-ink">Find a trip</a>
</div>
<?php
get_footer();
