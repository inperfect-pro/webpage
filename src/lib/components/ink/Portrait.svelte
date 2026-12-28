<script lang="ts">
	import { onMount } from 'svelte';
	import { profile } from '#lib/data/content.ts';
	import photo from '#lib/jaro.webp';
	import { Painting, Stroke } from '#lib/themes/ink-brush.ts';

	/** The photograph shows only where a wide brush has wetted the paper. */
	let mask = $state('');

	onMount(() => {
		const side = 420;
		const pulls = Array.from({ length: 8 }, (_, i) => {
			const y = 38 + i * 49;
			const inset = [64, 26, 12, 20, 8, 16, 30, 58][i];
			const line: [number, number, number][] = [[inset, y + 5, 1], [side * 0.5, y - 3, 1], [side - inset * 0.8, y + 3, 1]];
			return new Stroke(i % 2 ? line.reverse() : line, { width: 72, seed: 910 + i, ink: 1, dry: 0.2, wet: 0.25 });
		});
		const painting = new Painting(pulls, side, side, 1);
		painting.advance(1, Infinity);
		const canvas = document.createElement('canvas');
		canvas.width = canvas.height = side;
		const ctx = canvas.getContext('2d')!;
		// Twice, so that the middle is solid and only the edges stay thin.
		painting.draw(ctx);
		painting.draw(ctx);
		mask = `url(${canvas.toDataURL()})`;
	});
</script>

<img src={photo} alt={profile.name} width="900" height="900" loading="lazy" style:mask-image={mask} />

<style>
	img {
		display: block;
		width: min(100%, 25rem);
		height: auto;
		filter: grayscale(1) contrast(1.06);
		mask-size: 100% 100%;
	}
</style>
