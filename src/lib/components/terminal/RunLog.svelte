<script lang="ts">
	import Stack from '#lib/components/Stack.svelte';
	import type { Trial } from '#lib/trial.svelte.ts';
	import { gauge } from '#lib/themes/terminal.ts';

	/** The five steps of the scripted run, with how each ended and how full the context window was. */
	let { result, task }: { result: Trial['result']; task: string } = $props();
	const words = { ok: 'PASS', saved: 'CAUGHT', failed: 'FAIL' };
</script>

<p class="task"><span class="dim">task:</span> {task}</p>
<ol>
	{#each result.steps as step, i (i)}
		<li class={step.outcome}>
			<span class="outcome">{words[step.outcome]}</span>
			<div class="text"><Stack options={step.options} value={step.text} /></div>
			<span class="context"
				><span class="dim">context&nbsp;</span><span aria-hidden="true">[{gauge(step.context, 14)}]</span>
				{String(step.context).padStart(2)}%</span
			>
		</li>
	{/each}
</ol>

<style>
	.task {
		color: var(--hi);
	}
	.dim {
		color: var(--dim);
	}
	ol {
		margin-top: 0.8rem;
		border-top: 2px dotted var(--dim);
	}
	li {
		display: flex;
		flex-wrap: wrap;
		align-items: start;
		gap: 0.2rem 1rem;
		padding: 0.55rem 0;
		line-height: 1.15;
		border-bottom: 2px dotted var(--faint);
	}
	.outcome {
		flex: none;
		width: 7.5ch;
		padding-left: 0.4ch;
		box-shadow: inset 0 0 0 1px var(--faint);
	}
	.saved .outcome {
		color: var(--hi);
		box-shadow: inset 0 0 0 2px var(--ink);
	}
	.failed .outcome {
		color: var(--bg);
		background: var(--hi);
	}
	.text {
		flex: 1 1 13em;
	}
	.failed .text {
		color: var(--hi);
	}
	.context {
		flex: none;
		white-space: pre;
	}
</style>
