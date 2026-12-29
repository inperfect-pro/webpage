<script lang="ts">
	import { onMount, type Snippet } from 'svelte';

	/**
	 * A row that can be swept sideways when it doesn't fit: by touch, trackpad,
	 * arrow keys, dragging, or the two buttons, which only appear when needed.
	 */
	let { label, children }: { label: string; children: Snippet } = $props();

	let track: HTMLElement;
	let before = $state(false);
	let after = $state(false);

	function measure() {
		before = track.scrollLeft > 4;
		after = track.scrollLeft < track.scrollWidth - track.clientWidth - 4;
	}

	function sweep(direction: number) {
		const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
		track.scrollBy({ left: direction * track.clientWidth * 0.7, behavior: still ? 'auto' : 'smooth' });
	}

	onMount(() => {
		measure();
		const size = new ResizeObserver(measure);
		size.observe(track);
		if (track.firstElementChild) size.observe(track.firstElementChild);

		// Dragging with a mouse. Touch already scrolls by itself.
		let from: { x: number; left: number } | null = null;
		let moved = false;
		const down = (e: PointerEvent) => {
			moved = false;
			if (e.pointerType === 'mouse' && e.button === 0) from = { x: e.clientX, left: track.scrollLeft };
		};
		const move = (e: PointerEvent) => {
			if (!from) return;
			if (Math.abs(e.clientX - from.x) > 6) {
				moved = true;
				track.classList.add('dragging');
			}
			if (moved) track.scrollLeft = from.left - (e.clientX - from.x);
		};
		const up = () => {
			from = null;
			track.classList.remove('dragging');
		};
		// Letting go over a link at the end of a drag is not a click on it.
		const click = (e: MouseEvent) => {
			if (!moved) return;
			e.preventDefault();
			e.stopPropagation();
			moved = false;
		};
		const nodrag = (e: DragEvent) => e.preventDefault();
		track.addEventListener('pointerdown', down);
		track.addEventListener('click', click, true);
		track.addEventListener('dragstart', nodrag);
		addEventListener('pointermove', move);
		addEventListener('pointerup', up);
		return () => {
			size.disconnect();
			removeEventListener('pointermove', move);
			removeEventListener('pointerup', up);
		};
	});
</script>

<div class="sweep">
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<div class="track" bind:this={track} onscroll={measure} role="group" aria-label={label} tabindex={before || after ? 0 : -1}>
		{@render children()}
	</div>
	{#if before || after}
		<div class="arrows">
			<button type="button" aria-label="Sweep left" disabled={!before} onclick={() => sweep(-1)}
				><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4L7 12L15 20" /></svg></button
			>
			<button type="button" aria-label="Sweep right" disabled={!after} onclick={() => sweep(1)}
				><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4L17 12L9 20" /></svg></button
			>
		</div>
	{/if}
</div>

<style>
	.sweep {
		min-width: 0;
	}
	.track {
		overflow-x: auto;
		/* Without this, the browser also lets the row scroll up and down. */
		overflow-y: hidden;
		overscroll-behavior-x: contain;
		scroll-snap-type: x proximity;
		scroll-padding-inline: var(--spacing-gutter);
		scrollbar-width: none;
	}
	.track:global(.dragging) {
		scroll-snap-type: none;
		cursor: grabbing;
		user-select: none;
	}
	.arrows {
		display: flex;
		justify-content: center;
		gap: 1rem;
	}
	button {
		display: grid;
		place-items: center;
		width: 3rem;
		height: 3rem;
		border: 2px solid currentColor;
	}
	button:disabled {
		opacity: 0.3;
		cursor: default;
	}
	svg {
		width: 1.5rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 3;
	}
</style>
