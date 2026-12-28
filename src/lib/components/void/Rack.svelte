<script lang="ts">
	import Stack from '#lib/components/Stack.svelte';
	import { rack, reached } from '#lib/themes/void.ts';

	/** The job title goes on the rack, and the visitor turns the crank. */
	let turn = $state(0);
	const now = $derived(reached(rack, turn));
</script>

<div class="rack">
	<div class="bed" aria-hidden="true">
		<span class="roller" style:--spin="{turn * 14}deg"></span>
		<span class="title" style:transform="scaleX({0.55 + turn * 0.0045})"
			><Stack options={rack.map((r) => r.title)} value={now.title} /></span
		>
		<span class="roller" style:--spin="{turn * -14}deg"></span>
	</div>
	<label>
		Turn the crank
		<input type="range" min="0" max="100" bind:value={turn} aria-valuetext={now.title} />
	</label>
	<p class="reply" aria-live="polite"><Stack options={rack.map((r) => r.text)} value={now.text} /></p>
</div>

<style>
	.rack {
		container-type: inline-size;
	}
	.bed {
		overflow: hidden;
		display: grid;
		grid-template-columns: auto minmax(0, 1fr) auto;
		align-items: center;
		background: #0b0507;
	}
	.roller {
		width: clamp(1.4rem, 5cqi, 3.2rem);
		height: clamp(5.5rem, 17cqi, 11rem);
		background: repeating-linear-gradient(#8b4a22 0 14%, #5a2c14 14% 25%);
		background-position-y: calc(var(--spin) / 1deg * 0.2px);
	}
	.title {
		display: block;
		font-family: 'Chango', sans-serif;
		font-size: 5.4cqi;
		line-height: 1;
		text-align: center;
		white-space: nowrap;
		color: #ffd23e;
		transition: transform 0.15s;
	}
	label {
		display: block;
		margin-top: 1.4rem;
		font-weight: 700;
	}
	input {
		display: block;
		width: 100%;
		height: 2.75rem;
		margin-top: 0.3rem;
		accent-color: #ffd23e;
		cursor: ew-resize;
	}
</style>
