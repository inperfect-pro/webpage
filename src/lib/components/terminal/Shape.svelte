<script lang="ts">
	import { untrack } from 'svelte';
	import { motion } from '#lib/themes/terminal-motion.svelte.ts';
	import { print, shapes, type Shape } from '#lib/themes/terminal-shape.ts';
	import { whileSeen } from '#lib/themes/terminal.ts';

	/** A solid turning in the dark, printed as text twenty times a second. Drag it to give it a push. */
	let { shape = $bindable('knot') }: { shape?: Shape } = $props();
	let turn = 0.5;
	let tilt = 0.42;
	let push = 0;
	let held: number | null = null;
	let sheets = $state.raw(print(untrack(() => shape), 0.5, 0.42));

	const redraw = () => (sheets = print(shape, turn, tilt));
	$effect(() => void redraw());

	function live(node: Element) {
		return whileSeen(node, 50, () => {
			if (held !== null || (motion.held && Math.abs(push) < 0.002)) return;
			turn += (motion.held ? 0 : 0.045) + push;
			tilt = motion.held ? tilt : 0.42 + Math.sin(turn * 0.37) * 0.35;
			push *= 0.93;
			redraw();
		});
	}
	function drag(e: PointerEvent) {
		if (held === null) return;
		push = (e.clientX - held) * 0.008;
		held = e.clientX;
		turn += push;
		redraw();
	}
</script>

<svelte:window onpointermove={drag} onpointerup={() => (held = null)} onpointercancel={() => (held = null)} />

<div class="shape">
	<div class="screen" aria-hidden="true" {@attach live} onpointerdown={(e) => (held = e.clientX)}>
		{#each sheets as sheet, i (i)}<pre class="s{i}">{sheet}</pre>{/each}
	</div>
	<div class="keys">
		{#each shapes as name (name)}
			<button type="button" aria-pressed={shape === name} onclick={() => (shape = name)}>{name}</button>
		{/each}
		<button type="button" class="hold" aria-pressed={motion.held} onclick={() => (motion.held = !motion.held)}>hold still</button>
	</div>
</div>

<style>
	.shape {
		container-type: inline-size;
	}
	.screen {
		display: grid;
		overflow: hidden;
		cursor: grab;
		user-select: none;
		touch-action: pan-y;
	}
	.screen:active {
		cursor: grabbing;
	}
	pre {
		grid-area: 1 / 1;
		font: inherit;
		/* 72 characters, each 0.4em wide, fill the width exactly. */
		font-size: calc(100cqw / 28.8);
		line-height: 0.8;
	}
	.s0 {
		color: var(--dim);
	}
	.s1 {
		color: var(--ink);
	}
	.s2 {
		color: var(--hi);
	}
	.keys {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.2rem 0.4rem;
	}
</style>
