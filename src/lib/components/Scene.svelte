<script lang="ts" generics="S extends Stage">
	import { onMount } from 'svelte';
	import type { Stage } from '#lib/themes/stage.ts';

	/** Hosts a canvas drawing. It fills its parent, which has to have a height of its own. */
	let {
		stage: Drawing,
		font,
		onready
	}: {
		stage: new (canvas: HTMLCanvasElement, still: boolean) => S;
		/** A canvas font that has to be loaded before the drawing is right. */
		font?: string;
		/** Runs once, before the first frame. */
		onready?: (stage: S) => void;
	} = $props();

	let box: HTMLElement;
	let canvas: HTMLCanvasElement;

	onMount(() => {
		const drawing = new Drawing(canvas, matchMedia('(prefers-reduced-motion: reduce)').matches);
		onready?.(drawing);
		const fit = () => drawing.resize(box.clientWidth, box.clientHeight);
		const size = new ResizeObserver(fit);
		size.observe(box);
		if (font) document.fonts.load(font).then(fit);
		const seen = new IntersectionObserver(([e]) => drawing.setVisible(e.isIntersecting));
		seen.observe(box);
		return () => {
			size.disconnect();
			seen.disconnect();
			drawing.destroy();
		};
	});
</script>

<div bind:this={box}><canvas bind:this={canvas} aria-hidden="true"></canvas></div>

<style>
	div {
		position: relative;
		width: 100%;
		height: 100%;
	}
	canvas {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}
</style>
