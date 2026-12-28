<script lang="ts">
	import { outline, type Sprite } from '#lib/themes/arcade-pixels.ts';

	/** A pixel drawing in the page. It is as wide as its parent says. */
	let { rows }: { rows: Sprite } = $props();
	const paths = $derived(outline(rows));
</script>

<svg viewBox="0 0 {rows[0].length} {rows.length}" shape-rendering="crispEdges" aria-hidden="true"
	>{#each paths as p (p.fill)}<path fill={p.fill} d={p.d} />{/each}</svg
>

<style>
	svg {
		display: block;
		width: 100%;
		height: auto;
	}
</style>
