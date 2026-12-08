<?php
$post_id = (int) get_the_ID();
$org = LA_Content::org();
$template = (string) get_post_meta($post_id, 'la_template', true);
$path = LA_Content::source_path($post_id);
$kicker = (string) get_post_meta($post_id, 'la_kicker', true);
$title = get_the_title();
$content = get_post_field('post_content', $post_id);
$crumbs = [
	['href' => '/', 'label' => 'Home'],
	['href' => trailingslashit($path), 'label' => $title],
];
$faqs = json_decode((string) get_post_meta($post_id, 'la_faqs', true), true) ?: [];
$blocks = json_decode((string) get_post_meta($post_id, 'la_blocks', true), true) ?: [];
?>
<div class="mx-auto max-w-6xl px-4 py-8 lg:px-6">
	<?php la_crumbs($crumbs); ?>
	<?php if ($kicker) : ?><p class="mt-6 text-xs uppercase tracking-[0.16em] text-moss"><?php echo esc_html($kicker); ?></p><?php endif; ?>
	<h1 class="mt-2 max-w-3xl font-serif text-4xl tracking-tight text-forest sm:text-5xl"><?php echo esc_html($title); ?></h1>
	<div class="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_300px]">
		<div>
			<?php if ($template === 'faq' && $content) :
				$faq = LA_Format::faq($content);
				?>
				<div class="longform"><?php echo LA_Content::kses($faq['intro']); ?></div>
				<?php foreach ($faq['groups'] as $group) : ?>
					<h2 id="<?php echo esc_attr($group['id']); ?>" class="mt-8 font-serif text-2xl text-forest"><?php echo esc_html($group['title']); ?></h2>
					<div class="mt-3 grid gap-2">
						<?php foreach ($group['items'] as $item) : ?>
							<details class="rounded-2xl border border-line bg-card px-4 py-3">
								<summary class="cursor-pointer font-medium"><?php echo esc_html($item['question']); ?></summary>
								<div class="longform mt-2 text-sm text-muted"><?php echo LA_Content::kses($item['answer']); ?></div>
							</details>
						<?php endforeach; ?>
					</div>
				<?php endforeach; ?>
			<?php elseif ($content) : ?>
				<div class="longform"><?php echo LA_Content::kses($content); ?></div>
			<?php else : ?>
				<div class="space-y-4">
					<?php foreach ($blocks as $block) :
						$type = $block['type'] ?? '';
						if ($type === 'paragraph') echo '<p class="prose-measure text-lg leading-relaxed">' . esc_html($block['text'] ?? '') . '</p>';
						elseif ($type === 'heading') echo '<h2 class="pt-4 font-serif text-2xl text-forest">' . esc_html($block['text'] ?? '') . '</h2>';
						elseif ($type === 'note') echo '<p class="rounded-2xl bg-sage px-4 py-3 text-sm text-forest">' . esc_html($block['text'] ?? '') . '</p>';
						elseif ($type === 'list') {
							echo '<ul class="list-disc space-y-2 pl-5">';
							foreach ($block['items'] ?? [] as $item) echo '<li>' . esc_html($item) . '</li>';
							echo '</ul>';
						} elseif ($type === 'links') {
							echo '<ul class="grid gap-2 sm:grid-cols-2">';
							foreach ($block['items'] ?? [] as $item) {
								echo '<li><a class="block rounded-2xl border border-line bg-card px-4 py-3 hover:border-moss" href="' . esc_url($item['href'] ?? '') . '"><span class="font-medium text-forest">' . esc_html($item['label'] ?? '') . '</span>';
								if (!empty($item['note'])) echo '<span class="mt-1 block text-sm text-muted">' . esc_html($item['note']) . '</span>';
								echo '</a></li>';
							}
							echo '</ul>';
						}
					endforeach; ?>
				</div>
			<?php endif; ?>
			<?php if ($template === 'difficulty') :
				$labels = LA_Content::labels();
				$trips = LA_Content::trips();
				?>
				<div class="mt-8 space-y-8">
					<?php foreach (LA_Content::reference()['difficultyCopy'] as $item) : ?>
						<section>
							<div class="flex items-center gap-3"><?php la_dots((int) ($labels['rank'][$item['level']] ?? 0)); ?><h2 class="font-serif text-2xl text-forest"><?php echo esc_html($labels['difficulty'][$item['level']] ?? $item['level']); ?></h2></div>
							<p class="prose-measure mt-2 text-muted"><?php echo esc_html($item['text']); ?></p>
							<div class="mt-4 grid gap-4">
								<?php foreach ($trips as $trip) {
									if ($trip['difficulty'] === $item['level']) get_template_part('template-parts/card', null, ['trip' => $trip]);
								} ?>
							</div>
						</section>
					<?php endforeach; ?>
				</div>
			<?php endif; ?>
			<?php if ($template === 'directory') :
				$links = $path === '/resources' ? LA_Content::reference()['resourceLinks'] : [];
				if (!$links) {
					foreach (get_posts(['post_type' => 'page', 'post_status' => 'publish', 'posts_per_page' => -1]) as $child) {
						$child_path = LA_Content::source_path($child->ID);
						if (str_starts_with($child_path, $path . '/')) {
							$links[] = ['href' => trailingslashit($child_path), 'label' => get_the_title($child), 'note' => (string) get_post_meta($child->ID, 'la_seo_description', true)];
						}
					}
				}
				echo '<ul class="mt-8 grid gap-2">';
				foreach ($links as $link) {
					echo '<li><a class="block rounded-2xl border border-line bg-card px-4 py-3 hover:border-moss" href="' . esc_url(LA_Content::href($link['href'])) . '"><span class="font-medium text-forest">' . esc_html($link['label']) . '</span>';
					if (!empty($link['note'])) echo '<span class="mt-1 block text-sm text-muted">' . esc_html($link['note']) . '</span>';
					echo '</a></li>';
				}
				echo '</ul>';
			endif; ?>
			<?php if ($template === 'request' || $template === 'contact') : ?>
				<?php if (isset($_GET['request']) && $_GET['request'] === 'sent') : ?>
					<p class="mt-8 rounded-2xl bg-sage px-4 py-3 text-forest">The office has your note. Someone will write back.</p>
				<?php elseif (isset($_GET['request'])) : ?>
					<p class="mt-8 rounded-2xl bg-sage px-4 py-3 text-clay">That note did not send. Call <?php echo esc_html($org['phoneDisplay']); ?>.</p>
				<?php endif; ?>
				<form class="mt-8 grid max-w-xl gap-3" method="post" action="<?php echo esc_url(admin_url('admin-post.php')); ?>">
					<input type="hidden" name="action" value="la_request" />
					<?php wp_nonce_field('la_request', 'la_request_nonce'); ?>
					<p class="hidden" aria-hidden="true"><label>Company website <input name="company_website" tabindex="-1" autocomplete="off" /></label></p>
					<label class="text-sm font-medium">Name <input required name="name" class="mt-1 w-full rounded-2xl border border-line px-3 py-2" /></label>
					<label class="text-sm font-medium">Email <input required type="email" name="email" class="mt-1 w-full rounded-2xl border border-line px-3 py-2" /></label>
					<label class="text-sm font-medium">Phone <input name="phone" class="mt-1 w-full rounded-2xl border border-line px-3 py-2" /></label>
					<label class="text-sm font-medium">Trip
						<select name="trip" class="mt-1 w-full rounded-2xl border border-line px-3 py-2">
							<option value="">Not sure yet</option>
							<?php foreach (LA_Content::trips() as $trip) : ?>
								<option value="<?php echo esc_attr($trip['id']); ?>" <?php selected(sanitize_text_field(wp_unslash($_GET['trip'] ?? '')), $trip['id']); ?>><?php echo esc_html($trip['name']); ?></option>
							<?php endforeach; ?>
						</select>
					</label>
					<label class="text-sm font-medium">Dates <input name="dates" class="mt-1 w-full rounded-2xl border border-line px-3 py-2" /></label>
					<label class="text-sm font-medium">Group size <input name="party" class="mt-1 w-full rounded-2xl border border-line px-3 py-2" /></label>
					<label class="text-sm font-medium">Notes <textarea name="notes" rows="5" class="mt-1 w-full rounded-2xl border border-line px-3 py-2"></textarea></label>
					<button class="rounded-full bg-gold px-4 py-2 text-sm font-semibold text-ink" type="submit">Send to the office</button>
				</form>
			<?php endif; ?>
			<?php if ($template === 'faq' && $faqs && !$content) : ?>
				<div class="mt-6 grid gap-2">
					<?php foreach ($faqs as $faq) : ?>
						<details class="rounded-2xl border border-line bg-card px-4 py-3">
							<summary class="cursor-pointer font-medium"><?php echo esc_html($faq['question']); ?></summary>
							<p class="mt-2 text-sm text-muted"><?php echo esc_html($faq['answer']); ?></p>
						</details>
					<?php endforeach; ?>
				</div>
			<?php endif; ?>
		</div>
		<aside class="h-fit rounded-3xl bg-forest p-5 text-paper lg:sticky lg:top-24">
			<p class="text-xs uppercase tracking-[0.16em] text-gold">Office</p>
			<p class="mt-3 font-serif text-3xl"><?php echo esc_html($org['phoneDisplay']); ?></p>
			<a href="mailto:<?php echo esc_attr($org['email']); ?>" class="mt-2 block text-sm text-paper/80 hover:underline"><?php echo esc_html($org['email']); ?></a>
			<p class="mt-3 text-sm text-paper/80"><?php echo esc_html($org['street']); ?><br /><?php echo esc_html($org['locality'] . ', ' . $org['region'] . ' ' . $org['postalCode']); ?></p>
			<a href="<?php echo esc_url(home_url('/trip-finder/')); ?>" class="mt-5 inline-flex rounded-full bg-gold px-4 py-2 text-sm font-semibold text-ink">Find a trip</a>
		</aside>
	</div>
</div>
