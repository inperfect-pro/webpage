<script lang="ts">
	import Scene from '#lib/components/Scene.svelte';
	import { Piece } from '#lib/themes/ink.ts';
	import type { Scene as Painted } from '#lib/themes/ink-scenes.ts';

	/** A painting that fills its parent. It follows the scroll, or takes `pace` seconds once seen. */
	let { scene, pace = 'scroll' }: { scene: Painted; pace?: 'scroll' | number } = $props();
</script>

<Scene stage={Piece} onready={(piece) => piece.show(scene, pace)} />
