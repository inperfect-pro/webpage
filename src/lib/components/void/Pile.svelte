<script lang="ts">
	import Scene from '#lib/components/Scene.svelte';
	import Stack from '#lib/components/Stack.svelte';
	import { techs } from '#lib/data/content.ts';
	import { Press } from '#lib/themes/press.ts';
	import { pile, reached } from '#lib/themes/void.ts';

	let press: Press | undefined;
	let n = $state(0);
	const text = $derived(reached(pile, n).text);

	function add(count: number) {
		press?.drop(count);
		n = Math.min(techs.length, n + count);
	}
	function lift() {
		press?.clear();
		n = 0;
	}
</script>

<div class="box"><Scene stage={Press} onready={(s) => (press = s)} /></div>
<div class="big" aria-live="polite"><Stack options={pile.map((p) => p.text)} value={text} /></div>
<div class="acts">
	<button type="button" class="act" disabled={n === techs.length} onclick={() => add(1)}>Add a tool</button>
	<button type="button" class="act" disabled={n === techs.length} onclick={() => add(techs.length)}>Drop the lot</button>
	<button type="button" class="act plain" disabled={!n} onclick={lift}>Let him breathe</button>
	<span class="count">{n} of {techs.length}</span>
</div>
<!-- The drawing can't be read out, and the list is part of the story. -->
<ul class="sr-only">
	{#each techs as tech (tech.id)}<li>{tech.name}</li>{/each}
</ul>

<style>
	.box {
		width: min(100%, 44rem);
		height: clamp(24rem, 48vw, 32rem);
		margin-inline: auto;
		background: linear-gradient(#12050700, #0b0507 90%);
		border-inline: 0.8rem solid #0b0507;
	}
	.big {
		margin-top: 1.4rem;
		text-align: center;
	}
	.acts {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 0.8rem;
		margin-top: 1.2rem;
	}
	.count {
		font-variant-numeric: tabular-nums;
	}
</style>
