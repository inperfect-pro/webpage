<script lang="ts">
	import { parts, run, script, task, verdicts, type PartId } from '#lib/harness.ts';
	import Stack from './Stack.svelte';

	/**
	 * The interactive agent run. Each flavour restyles it through the custom
	 * properties read in the styles below, and may rename the parts.
	 */
	let {
		on = $bindable({ context: true, permissions: true, verification: true, evals: true }),
		legend = 'Parts of the harness',
		names = {}
	}: { on?: Record<PartId, boolean>; legend?: string; names?: Partial<Record<PartId, string>> } = $props();

	const result = $derived(run(on));
	const word = { ok: 'Fine', saved: 'Caught', failed: 'Failed' };
</script>

<div class="demo">
	<fieldset>
		<legend>{legend}</legend>
		{#each parts as part (part.id)}
			<label>
				<input type="checkbox" role="switch" bind:checked={on[part.id]} />
				<span class="track" aria-hidden="true"></span>
				<span><strong>{names[part.id] ?? part.name}</strong><br />{part.text}</span>
			</label>
		{/each}
	</fieldset>

	<div class={['run', { bad: result.failures > 0 }]}>
		<p><strong>The task</strong><br />{task}</p>
		<ol>
			{#each result.steps as step, i (i)}
				<li class={step.outcome}>
					<span class="mark">{word[step.outcome]}</span>
					<span class="text"><Stack options={[script[i].kept, script[i].missing]} value={step.text} /></span>
					<span class="meter">
						<span class="bar" aria-hidden="true"
							><span style:transform="scaleX({step.context / 100})"></span></span
						>
						{step.context}% of context used
					</span>
				</li>
			{/each}
		</ol>
		<div class="verdict text-lead" aria-live="polite"><Stack options={verdicts} value={result.verdict} /></div>
		<p>This run is scripted, but the failures are the usual ones.</p>
	</div>
</div>

<style>
	.demo {
		display: flex;
		flex-wrap: wrap;
		gap: 2.5rem clamp(2rem, 5vw, 5rem);
		max-width: 82rem;
		margin: clamp(2.5rem, 5vw, 4rem) auto 0;
	}
	legend,
	strong {
		font-weight: 700;
	}
	fieldset {
		flex: 1 1 19rem;
		min-width: min(100%, 15rem);
	}
	label {
		display: flex;
		gap: 1rem;
		padding-block: 1.1rem;
		cursor: pointer;
		line-height: 1.4;
	}
	input {
		position: absolute;
		opacity: 0;
	}
	.track {
		flex: none;
		width: 3.4rem;
		height: 1.9rem;
		margin-top: 0.1rem;
		border-radius: var(--demo-round, 99px);
		background: var(--demo-off, #fff);
		box-shadow: inset 0 0 0 2px var(--demo-knob, var(--color-deep));
		transition: background-color 0.2s;
	}
	.track::after {
		content: '';
		display: block;
		width: 1.2rem;
		height: 1.2rem;
		margin: 0.35rem;
		border-radius: var(--demo-round, 50%);
		background: var(--demo-knob, var(--color-deep));
		transition:
			transform 0.2s,
			background-color 0.2s;
	}
	input:checked + .track {
		background: var(--demo-on, var(--color-dusk));
	}
	input:checked + .track::after {
		transform: translateX(1.5rem);
		background: var(--demo-knob-on, #fff);
	}
	input:focus-visible + .track {
		outline: 3px solid currentColor;
		outline-offset: 3px;
	}
	.run {
		flex: 1.7 1 26rem;
		min-width: min(100%, 15rem);
		padding: clamp(1.25rem, 3vw, 2.5rem);
		background: var(--demo-panel, #fff);
		color: var(--demo-ink, inherit);
	}
	ol {
		margin-top: 1.5rem;
	}
	li {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		gap: 0.3rem 1rem;
		padding-block: 0.8rem;
		line-height: 1.4;
	}
	.text,
	.meter {
		padding-top: 0.15rem;
	}
	.text {
		flex: 1 1 15rem;
	}
	.mark {
		flex: none;
		width: 5.2rem;
		padding: 0.15rem 0;
		text-align: center;
		font-weight: 700;
		color: var(--demo-mark-ink, inherit);
		background: var(--demo-quiet, var(--color-sky));
		transition: background-color 0.2s;
	}
	.saved .mark {
		background: var(--demo-good, var(--color-barium));
	}
	.failed .mark {
		background: var(--demo-bad, var(--color-strontium));
	}
	.meter {
		display: flex;
		align-items: center;
		gap: 0.7rem;
		flex: 0 0 min(100%, 15rem);
		white-space: nowrap;
		font-size: 0.95rem;
		font-variant-numeric: tabular-nums;
	}
	.bar {
		flex: 1;
		min-width: 3rem;
		height: 0.6rem;
		background: var(--demo-quiet, var(--color-sky));
		overflow: hidden;
	}
	.bar span {
		display: block;
		height: 100%;
		background: var(--demo-on, var(--color-dusk));
		transform-origin: left;
		transition: transform 0.5s cubic-bezier(0.2, 0.8, 0.2, 1);
	}
	.verdict {
		margin-block: 1.25rem 0.5rem;
		padding-left: 1rem;
		border-left: 6px solid var(--demo-good, var(--color-barium));
		font-weight: 700;
		line-height: 1.35;
	}
	.bad .verdict {
		border-color: var(--demo-bad, var(--color-strontium));
	}
</style>
