<script lang="ts">
	import Stack from '#lib/components/Stack.svelte';
	import type { Trial } from '#lib/trial.svelte.ts';
	import RunLog from './RunLog.svelte';

	/** Four switches and the run they lead to. Typing `off evals` moves the same switches. */
	let { trial }: { trial: Trial } = $props();
</script>

<div class="harness">
	<div class="switches">
		<p>
			A harness is everything around a model that decides what it sees, what it may do, and how anyone
			finds out it was wrong. Switch a part off and watch the same agent do the same task.
		</p>
		<div class="parts">
			{#each trial.parts as part (part.id)}
				<label>
					<input type="checkbox" role="switch" bind:checked={trial.on[part.id]} />
					<span class="box" aria-hidden="true">[{trial.on[part.id] ? 'x' : ' '}]</span>
					<span class="name">{part.name}</span>
					<span class="text">{part.text}</span>
				</label>
			{/each}
		</div>
	</div>
	<div class="run">
		<RunLog result={trial.result} task={trial.telling.task} />
		<div class={['verdict', { bad: trial.missing }]} aria-live="polite">
			<Stack options={trial.verdicts} value={trial.result.verdict} />
		</div>
		<p class="note">This run is scripted, so it goes the same way every time. No model is called.</p>
	</div>
</div>

<style>
	.harness {
		display: flex;
		flex-wrap: wrap;
		gap: 2rem clamp(1.5rem, 4vw, 4rem);
	}
	.switches {
		flex: 1 1 min(100%, 23rem);
	}
	.run {
		flex: 2 1 min(100%, 34rem);
		min-width: 0;
	}
	.parts {
		display: grid;
		gap: 0.3rem;
		margin-top: 1.2rem;
	}
	label {
		position: relative;
		display: grid;
		grid-template-columns: 4ch minmax(0, 1fr);
		padding: 0.5rem 0.7rem;
		line-height: 1.1;
		cursor: pointer;
	}
	label:hover {
		background: var(--faint);
	}
	label:has(:focus-visible) {
		outline: 3px solid var(--hi);
	}
	input {
		position: absolute;
		opacity: 0;
		inset: 0;
		width: 100%;
		height: 100%;
		cursor: pointer;
	}
	.box {
		white-space: pre;
		color: var(--hi);
	}
	.name {
		font-size: 1.25em;
		line-height: 0.9;
		color: var(--hi);
	}
	.text {
		grid-column: 2;
	}
	input:not(:checked) ~ .name {
		text-decoration: line-through;
		text-decoration-thickness: 2px;
		color: var(--dim);
	}
	.verdict {
		margin-top: 1rem;
		padding: 0.5rem 0.7rem;
		font-size: 1.4em;
		line-height: 1.05;
		color: var(--hi);
		box-shadow: inset 0 0 0 2px var(--ink);
	}
	.verdict.bad {
		color: var(--bg);
		background: var(--ink);
	}
	.note {
		margin-top: 0.8rem;
		color: var(--dim);
	}
</style>
