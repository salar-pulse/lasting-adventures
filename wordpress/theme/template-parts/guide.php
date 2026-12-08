<aside id="la-guide" class="la-guide" aria-label="Guide" hidden></aside>
<template id="la-guide-open">
	<div class="flex h-full min-h-0 flex-col">
		<div class="flex items-start justify-between gap-3 border-b border-line px-4 py-3">
			<div>
				<p class="font-serif text-xl text-forest">Guide</p>
				<p class="mt-1 text-xs text-muted">Plan, summarize, and book from the catalog.</p>
			</div>
			<button type="button" data-guide-close class="grid h-8 w-8 place-items-center rounded-full text-xl text-forest hover:bg-paper" aria-label="Close guide">×</button>
		</div>
		<div class="flex flex-wrap gap-2 border-b border-line px-3 py-2">
			<button type="button" data-prompt="Build an adventure for us.&#10;Who is going:&#10;Park:&#10;Days:&#10;Fitness:&#10;Must include:" class="rounded-full border border-line bg-paper px-3 py-1.5 text-xs font-semibold text-forest">Build an adventure</button>
			<button type="button" data-notes="1" data-prompt="Summarize these notes and tell us which trip fits." class="rounded-full border border-line bg-paper px-3 py-1.5 text-xs font-semibold text-forest">Summarize notes</button>
			<button type="button" data-prompt="Which trip fits this group? " class="rounded-full border border-line bg-paper px-3 py-1.5 text-xs font-semibold text-forest">Which trip fits</button>
		</div>
		<div data-guide-log class="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4">
			<p class="text-sm leading-relaxed text-muted">Tell the guide who is going and what you want. It uses the published trips and pages, then puts a booking button on the ones that fit.</p>
		</div>
		<form data-guide-form class="grid gap-2 border-t border-line p-3">
			<textarea data-guide-notes hidden rows="4" placeholder="Paste the notes to summarize" class="w-full resize-none rounded-2xl border border-line bg-paper px-3 py-2 text-sm"></textarea>
			<textarea data-guide-input rows="3" placeholder="Who is going, which park, and how many days?" class="max-h-60 w-full resize-none rounded-2xl border border-line bg-paper px-3 py-2 text-sm"></textarea>
			<button type="submit" class="rounded-full bg-forest px-4 py-2 text-sm font-semibold text-paper">Ask the guide</button>
		</form>
	</div>
</template>
<button type="button" data-guide-open class="fixed bottom-0 right-0 z-40 h-44 w-44" aria-expanded="false" aria-label="Guide me">
	<span aria-hidden="true" class="absolute inset-0 bg-forest" style="clip-path: polygon(100% 0, 0 100%, 100% 100%); filter: drop-shadow(-4px -5px 0 rgba(255, 252, 248, 0.92)) drop-shadow(-10px -12px 16px rgba(8, 18, 14, 0.45))"></span>
	<span class="absolute flex flex-col items-center gap-0.5 whitespace-nowrap text-sm font-semibold text-paper" style="left: 66%; top: 66%; transform: translate(-50%, -50%) rotate(-45deg)">
		<svg viewBox="0 0 20 20" class="fill-gold" style="width: 37.4px; height: 37.4px; margin-bottom: -5px" aria-hidden="true"><path d="M10 1.4 12.5 7l6 .5-4.6 3.9 1.5 5.8L10 14.2 4.6 17.2 6.1 11.4 1.5 7.5 7.5 7 10 1.4Z" /></svg>
		Guide Me
	</span>
</button>
