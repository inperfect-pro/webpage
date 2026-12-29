<script lang="ts">
	import { onMount, type Snippet } from 'svelte';

	/**
	 * A row that can be swept sideways when it doesn't fit: by touch, trackpad,
	 * arrow keys, dragging, the mouse wheel if asked, or the two buttons, which only appear when needed.
	 */
	let {
		label,
		wheel = false,
		children
	}: {
		label: string;
		/** For a row that is the whole page: the mouse wheel moves it, wherever the pointer is. */
		wheel?: boolean;
		children: Snippet;
	} = $props();

	let track: HTMLElement;
	let before = $state(false);
	let after = $state(false);

	function measure() {
		before = track.scrollLeft > 4;
		after = track.scrollLeft < track.scrollWidth - track.clientWidth - 4;
	}

	function sweep(direction: number) {
		halt();
		track.classList.remove('rolling');
		const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
		track.scrollBy({ left: direction * track.clientWidth * 0.7, behavior: still ? 'auto' : 'smooth' });
	}

	/** Where the wheel wants the row to be. The row catches up a bit in every frame. */
	let aim = 0;
	let rolling = 0;

	function roll(e: WheelEvent) {
		// Sideways swipes already work, and with Ctrl the wheel zooms.
		if (e.ctrlKey || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
		const end = track.scrollWidth - track.clientWidth;
		const from = rolling ? aim : track.scrollLeft;
		const unit = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? track.clientWidth : 1;
		const to = Math.max(0, Math.min(end, from + e.deltaY * unit));
		// At either end the page may have the wheel, in case it is taller than the window.
		if (Math.abs(to - from) < 1) {
			if (rolling) e.preventDefault();
			return;
		}
		e.preventDefault();
		aim = to;
		track.classList.add('rolling');
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
			track.scrollLeft = aim;
		} else if (!rolling) {
			let at = track.scrollLeft;
			const step = () => {
				at += (aim - at) * 0.2;
				if (Math.abs(aim - at) < 0.5) at = aim;
				track.scrollLeft = at;
				rolling = at === aim ? 0 : requestAnimationFrame(step);
			};
			rolling = requestAnimationFrame(step);
		}
	}
	/** Anything else that moves the row takes over from the wheel. */
	function halt() {
		cancelAnimationFrame(rolling);
		rolling = 0;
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
		track.addEventListener('pointerdown', halt);
		track.addEventListener('keydown', halt);
		if (wheel) addEventListener('wheel', roll, { passive: false });
		return () => {
			size.disconnect();
			removeEventListener('pointermove', move);
			removeEventListener('pointerup', up);
			removeEventListener('wheel', roll);
			cancelAnimationFrame(rolling);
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
	.track:global(.rolling) {
		scroll-snap-type: none;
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
