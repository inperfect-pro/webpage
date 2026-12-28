<script lang="ts">
	import type { Desk } from '#lib/runner.svelte.ts';
	import type { SystemStage } from '#lib/themes/stage.ts';
	import Scene from './Scene.svelte';

	/** The drawing of the job on the desk, kept in step with its story. */
	let {
		stage,
		font,
		desk
	}: {
		stage: new (canvas: HTMLCanvasElement, still: boolean) => SystemStage;
		font: string;
		desk: Desk;
	} = $props();

	let drawing = $state.raw<SystemStage>();
	$effect(() => drawing?.tell(desk.job, desk.reached));
	$effect(() => () => desk.stop());
</script>

<Scene
	{stage}
	{font}
	onready={(d) => {
		d.tell(desk.job, desk.reached);
		drawing = d;
	}}
/>
