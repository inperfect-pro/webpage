<script lang="ts">
	import { onMount, untrack } from 'svelte';
	import Stack from '#lib/components/Stack.svelte';
	import Steps from '#lib/components/Steps.svelte';
	import { icons } from '#lib/data/icons.ts';
	import { Desk } from '#lib/runner.svelte.ts';
	import { labelOf } from '#lib/themes/mapstage.ts';
	import { motion } from '#lib/themes/terminal-motion.svelte.ts';
	import { whileSeen, wire, wires, type Wire } from '#lib/themes/terminal.ts';
	import { voice } from '#lib/voices/terminal.ts';

	/** The four example jobs and their connections. `run` starts one of them at once, without the list. */
	let { run }: { run?: number } = $props();
	const desk = new Desk(voice);
	/** No job has more connections than this, so the drawing keeps one height. */
	const most = Math.max(...desk.jobs.map((j) => j.edges.length));

	let tick = $state(0);
	let ruler: HTMLElement;
	let track = $state<HTMLElement>();
	/** Characters that fit on one wire. Without a script the spare ones are clipped. */
	let length = $state(110);
	const rows = $derived.by(() => {
		const all: (Wire | undefined)[] = wires(desk.job, desk.reached);
		return [...all, ...Array<undefined>(most - all.length)];
	});

	const word = (i: number) =>
		desk.job !== desk.jobs[i] ? 'Stopped' : desk.reached !== null && desk.reached >= desk.job.steps.length ? 'Done   ' : 'Running';

	onMount(() => {
		const only = untrack(() => run);
		if (only !== undefined) desk.pick(desk.jobs[only]);
		const fit = () => {
			if (track) length = Math.max(8, Math.ceil(track.clientWidth / (ruler.getBoundingClientRect().width / 10)));
		};
		const size = new ResizeObserver(fit);
		size.observe(track!);
		size.observe(ruler);
		return () => {
			size.disconnect();
			desk.stop();
		};
	});
</script>

<div class="jobs">
	{#if run === undefined}
		<div class="list">
			<div class="table">
				{#each desk.jobs as job, i (job.id)}
					<button type="button" class="job" aria-pressed={desk.job === job} onclick={() => desk.pick(job)}>
						<span class="n">[{i + 1}]</span><span class="state">{word(i)}</span><span class="what">{job.problem}</span>
					</button>
				{/each}
			</div>
			<p class="hint">Pick one, or type <kbd>run 2</kbd> at the prompt.</p>
		</div>
	{/if}
	<div class="run">
		<ol class="wires" {@attach (node) => whileSeen(node, 75, () => void (motion.held || tick++))}>
			{#each rows as w, i (i)}
				<li class={w?.state ?? 'none'} aria-hidden={w ? undefined : 'true'}>
					{#if w}
						<span class="ends">
							{#each [w.from, w.to] as id, end (end)}
								{#if end}<span class="sr">to</span>{/if}
								<span class="node"
									><svg viewBox="0 0 {icons[id].size} {icons[id].size}" aria-hidden="true"><path d={icons[id].path} /></svg
									>{labelOf(id)}</span
								>
							{/each}
						</span>
						<span class="cable" aria-hidden="true"
							><span class="track"
								>{#each wire(w, length, tick, i) as piece, k (k)}{#if piece.packet}<b>{piece.text}</b>{:else}{piece.text}{/if}{/each}</span
							><span class="tip">&gt;</span></span
						>
					{/if}
				</li>
			{/each}
		</ol>
		<div class="ruler" bind:this={track} aria-hidden="true"><span bind:this={ruler}>==========</span></div>
		<div class="say">
			<div class="caption" aria-live="polite"><Stack options={desk.lines} value={desk.line} /></div>
			<div class="keys">
				<Steps {desk} word="step" />
				<button type="button" aria-pressed={motion.held} onclick={() => (motion.held = !motion.held)}>hold still</button>
			</div>
		</div>
	</div>
</div>

<style>
	.jobs {
		display: flex;
		flex-wrap: wrap;
		gap: 1.5rem clamp(1.5rem, 4vw, 4rem);
	}
	.list {
		flex: 1 1 min(100%, 23rem);
	}
	.table {
		display: grid;
		gap: 0.3rem;
	}
	.run {
		flex: 2.2 1 min(100%, 34rem);
		min-width: 0;
	}
	.job {
		display: flex;
		flex-wrap: wrap;
		gap: 0 0.8em;
		width: 100%;
		padding: 0.55rem 0.7rem;
		text-align: left;
		line-height: 1.1;
		background: none;
		border: 0;
		color: var(--ink);
	}
	.job:hover {
		background: var(--faint);
		color: var(--hi);
	}
	.job[aria-pressed='true'] {
		background: var(--ink);
		color: var(--bg);
	}
	.state {
		white-space: pre;
	}
	.what {
		flex: 1 1 11em;
	}
	.hint {
		margin-top: 0.8rem;
		padding-left: 0.7rem;
		color: var(--dim);
	}
	.wires {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 21rem), 1fr));
		gap: 0.75rem clamp(1.2rem, 3vw, 3rem);
	}
	li {
		min-width: 0;
		height: 2.75em;
		line-height: 1.15;
		color: var(--dim);
	}
	.ends {
		display: flex;
		justify-content: space-between;
		gap: 0.5em;
	}
	.node {
		display: inline-flex;
		align-items: center;
		gap: 0.35em;
		padding: 0.05em 0.35em;
		white-space: nowrap;
		box-shadow: inset 0 0 0 1px var(--faint);
	}
	.node svg {
		width: 0.8em;
		height: 0.8em;
		fill: currentColor;
	}
	.live .node {
		background: var(--ink);
		color: var(--bg);
	}
	.laid .node {
		color: var(--ink);
		box-shadow: inset 0 0 0 1px var(--dim);
	}
	.cable {
		display: flex;
		white-space: pre;
	}
	.track {
		flex: 1 1 0;
		min-width: 0;
		overflow: hidden;
	}
	.live .cable {
		color: var(--dim);
	}
	.live .tip,
	b {
		font-weight: 400;
		color: var(--hi);
	}
	.ruler {
		height: 0;
		overflow: hidden;
	}
	.say {
		display: grid;
		gap: 0.8rem;
		margin-top: 1.2rem;
		padding-top: 1rem;
		border-top: 2px dotted var(--dim);
	}
	.keys {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 0.45rem 1.5rem;
	}
	.caption {
		font-size: 1.25em;
		line-height: 1.15;
		color: var(--hi);
	}
</style>
