<script lang="ts">
	import type { Desk } from '#lib/runner.svelte.ts';

	/** Buttons to walk through a job step by step. The theme dresses them. */
	let { desk, word = '' }: { desk: Desk; word?: string } = $props();
</script>

<div class="steps">
	{#each desk.job.steps as step, i (i)}
		<button
			type="button"
			aria-label="{word || 'Step'} {i + 1}: {step.text}"
			aria-current={desk.reached === i ? 'step' : undefined}
			class={{ done: desk.reached === null || desk.reached >= i }}
			onclick={() => desk.revisit(i)}>{word} {i + 1}</button
		>
	{/each}
</div>

<style>
	.steps {
		display: flex;
		flex-wrap: wrap;
		gap: 0.45rem;
	}
</style>
