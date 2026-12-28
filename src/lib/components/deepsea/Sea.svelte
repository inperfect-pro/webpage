<script lang="ts">
	import { onMount } from 'svelte';
	import { Dive, sea, zoneAt, type Sight } from '#lib/themes/deepsea.ts';

	/**
	 * The water behind the whole page, with the submarine and its depth gauge.
	 * It finds its bearings from `data-depth` and `data-sight` on the page.
	 */
	let { calm = $bindable(false) }: { calm?: boolean } = $props();

	let canvas: HTMLCanvasElement;
	let rail: HTMLElement;
	let readout: HTMLElement;
	let metres = $state(0);
	let still = $state(true);

	$effect(() => {
		sea.calm = calm;
	});

	onMount(() => {
		still = matchMedia('(prefers-reduced-motion: reduce)').matches;
		const dive = new Dive(canvas, still);
		dive.onread = (r) => {
			// The last digits would only flicker further down.
			const grain = r.metres < 200 ? 1 : r.metres < 1000 ? 5 : r.metres > 10900 ? 1 : 10;
			metres = Math.round(r.metres / grain) * grain;
			readout.style.transform = `translateY(${r.y.toFixed(1)}px)`;
		};
		const survey = () => {
			const page = document.documentElement;
			const top = (e: Element) => e.getBoundingClientRect().top + scrollY;
			const all = (name: string) => [...document.querySelectorAll<HTMLElement>(`[data-${name}]`)];
			dive.resize(canvas.clientWidth, canvas.clientHeight);
			dive.survey({
				surface: top(document.querySelector('[data-depth="0"]')!),
				rail: rail.clientWidth,
				bottom: page.scrollHeight,
				marks: [
					...all('depth').map((e) => ({ y: top(e), metres: Number(e.dataset.depth) })),
					{ y: page.scrollHeight, metres: 10935 }
				],
				sights: all('sight').map((e) => ({ kind: e.dataset.sight as Sight, y: top(e), h: e.offsetHeight }))
			});
		};
		const size = new ResizeObserver(survey);
		size.observe(document.body);
		size.observe(canvas);
		const look = (e: PointerEvent) => dive.look(e.clientX, e.clientY);
		// Without motion there is no loop, so the picture follows the scrolling itself.
		const follow = () => still && dive.refresh();
		addEventListener('pointermove', look, { passive: true });
		addEventListener('scroll', follow, { passive: true });
		const show = () => dive.setVisible(!document.hidden);
		document.addEventListener('visibilitychange', show);
		show();
		return () => {
			size.disconnect();
			removeEventListener('pointermove', look);
			removeEventListener('scroll', follow);
			document.removeEventListener('visibilitychange', show);
			dive.destroy();
			sea.calm = false;
		};
	});
</script>

<canvas bind:this={canvas} aria-hidden="true"></canvas>
<div class="rail" bind:this={rail}>
	<p bind:this={readout} aria-hidden="true">
		<strong>{metres.toLocaleString('en-GB')} m</strong>
		<span>{zoneAt(metres)}</span>
	</p>
	{#if !still}
		<button type="button" aria-pressed={calm} onclick={() => (calm = !calm)}>
			<svg viewBox="0 0 40 16" aria-hidden="true"
				><path d={calm ? 'M2 8H38' : 'M2 8Q7 0 12 8T22 8T32 8T42 8'} /></svg
			>Calm<span class="sr-only"> the moving water</span>
		</button>
	{/if}
</div>

<style>
	canvas {
		position: fixed;
		inset: 0;
		z-index: -1;
		width: 100%;
		/* The largest the window gets, so a phone's address bar doesn't resize it. */
		height: 100lvh;
	}
	.rail {
		position: fixed;
		inset: 0 0 0 auto;
		z-index: 5;
		width: var(--rail);
		pointer-events: none;
		text-align: center;
		font-size: clamp(0.7rem, calc(var(--rail) * 0.125), 1.2rem);
		line-height: 1.2;
	}
	p {
		position: absolute;
		inset: 0 0 auto;
		font-variant-numeric: tabular-nums;
	}
	p > * {
		display: block;
		width: fit-content;
		margin-inline: auto;
		padding-inline: 0.2em;
		white-space: nowrap;
		background: rgb(3 32 60 / 0.72);
	}
	p strong {
		padding-top: 0.15em;
		border-radius: 0.4em 0.4em 0 0;
	}
	p span {
		padding-bottom: 0.2em;
		border-radius: 0.4em;
	}
	button {
		position: absolute;
		bottom: 1rem;
		left: 50%;
		display: grid;
		justify-items: center;
		width: min(100% - 4px, 5em);
		padding: 0.45em 0 0.4em;
		font-weight: 700;
		color: #fff;
		background: #06305a;
		border: 1.5px solid #6ff5d6;
		border-radius: 0.9em;
		transform: translateX(-50%);
		pointer-events: auto;
	}
	button[aria-pressed='true'] {
		color: #03203c;
		background: #6ff5d6;
	}
	svg {
		width: 2.1em;
		fill: none;
		stroke: currentColor;
		stroke-width: 3;
		stroke-linecap: round;
	}
</style>
