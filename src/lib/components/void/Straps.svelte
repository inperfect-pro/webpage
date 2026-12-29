<script lang="ts">
	import Scene from '#lib/components/Scene.svelte';
	import Stack from '#lib/components/Stack.svelte';
	import { parts, type PartId } from '#lib/harness.ts';
	import { Pit } from '#lib/themes/pit.ts';
	import { straps } from '#lib/themes/void.ts';

	/** The parts of an agent harness, in leather. */
	const on = $state<Record<PartId, boolean>>({ context: false, permissions: false, verification: false, evals: false });
	const held = $derived(Object.values(on).filter(Boolean).length);
	const verdicts = ['He could get up and touch production at any moment.', 'Better. He’s still dangerous.', 'Safe for production.'];
	const verdict = $derived(verdicts[held === 0 ? 0 : held < 4 ? 1 : 2]);

	let pit = $state.raw<Pit>();
	$effect(() => {
		if (!pit) return;
		pit.straps = { ...on };
		pit.refresh();
	});
</script>

<div class="straps">
	<div class="scene"><Scene stage={Pit} onready={(s) => (pit = s)} /></div>
	<fieldset>
		<legend class="sr-only">Straps</legend>
		{#each parts as part (part.id)}
			<label>
				<input type="checkbox" role="switch" bind:checked={on[part.id]} />
				<span class="buckle" aria-hidden="true"></span>
				<span><b>{part.name}</b><span class="line">{straps[part.id]}</span></span>
			</label>
		{/each}
		<p class="big" aria-live="polite"><Stack options={verdicts} value={verdict} /></p>
	</fieldset>
</div>

<style>
	.straps {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr));
		align-items: center;
		gap: 2rem clamp(2rem, 5vw, 5rem);
	}
	.scene {
		height: clamp(24rem, 50vw, 38rem);
		background: #07050f;
	}
	label {
		display: grid;
		grid-template-columns: auto 1fr;
		gap: 1rem;
		align-items: start;
		padding: 0.7rem 0;
		cursor: pointer;
	}
	input {
		position: absolute;
		opacity: 0;
	}
	b {
		display: block;
		font-family: 'Chango', sans-serif;
		font-weight: 400;
		line-height: 1.3;
	}
	.line {
		display: block;
	}
	.buckle {
		position: relative;
		width: 4.4rem;
		height: 1.9rem;
		margin-top: 0.1rem;
		background: linear-gradient(#07050f, #07050f);
		border: 2px solid #8d80c2;
	}
	.buckle::before {
		content: '';
		position: absolute;
		inset: 3px;
		background: #5f4e96;
		transform: scaleX(0.22);
		transform-origin: left;
		transition: transform 0.25s;
	}
	.buckle::after {
		content: '';
		position: absolute;
		inset: -0.35rem 0.75rem -0.35rem auto;
		width: 1.3rem;
		border: 4px solid #b3a4ea;
	}
	input:checked + .buckle::before {
		transform: none;
	}
	input:focus-visible + .buckle {
		outline: 3px solid #fff;
		outline-offset: 0.5rem;
	}
	.big {
		margin-top: 1rem;
	}
</style>
