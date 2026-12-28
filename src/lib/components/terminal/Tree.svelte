<script lang="ts">
	import Stack from '#lib/components/Stack.svelte';
	import { groups, techs, type GroupId } from '#lib/data/content.ts';
	import { icons } from '#lib/data/icons.ts';
	import { grep } from '#lib/themes/terminal-agent.ts';

	/** The stack as a directory tree. Pick a file and grep says where else it turns up. */
	let { only }: { only?: GroupId } = $props();
	let picked = $state.raw(techs.find((t) => t.id === 'kafka')!);
	const line = (t: (typeof techs)[number]) => {
		const g = grep(t);
		return `${t.name}: ${g.jobs}; ${g.places}.`;
	};
	const lines = techs.map(line);
</script>

<div class="tree">
	{#each groups.filter((g) => !only || g.id === only) as group (group.id)}
		<div class="dir">
			<h3><span aria-hidden="true">{group.id}/ </span><span class="full">{group.name}</span></h3>
			<div>
				<ul>
					{#each techs.filter((t) => t.group === group.id) as tech, i (tech.id)}
						<li>
							<span class="branch" aria-hidden="true">{i === techs.filter((t) => t.group === group.id).length - 1 ? '`--' : '|--'}</span><button
								type="button"
								aria-pressed={picked === tech}
								onclick={() => (picked = tech)}
								><svg viewBox="0 0 {icons[tech.id].size} {icons[tech.id].size}" aria-hidden="true"
									><path d={icons[tech.id].path} /></svg
								><span>{tech.name}</span></button
							>
						</li>
					{/each}
				</ul>
				<p>{group.note}</p>
			</div>
		</div>
	{/each}
</div>
<div class="grep">
	<p class="dim" aria-hidden="true">grep -r "{picked.name}" ~/jobs ~/log</p>
	<div aria-live="polite"><Stack options={lines} value={line(picked)} /></div>
</div>

<style>
	.tree {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 13.5rem), 1fr));
		gap: 0 clamp(1rem, 2.5vw, 2.5rem);
	}
	/* The names share a row, so the lists start level even when one name wraps. */
	.dir {
		display: grid;
		grid-row: span 2;
		grid-template-rows: subgrid;
		padding-bottom: 1.8rem;
	}
	h3 {
		line-height: 1.1;
		color: var(--hi);
	}
	h3 [aria-hidden] {
		display: block;
		font-size: 1.5em;
		line-height: 0.9;
	}
	.full,
	.branch,
	.dim {
		color: var(--dim);
	}
	.dir p {
		margin-top: 0.7rem;
		line-height: 1.15;
	}
	ul {
		margin-top: 0.4rem;
	}
	li {
		display: flex;
		align-items: center;
		line-height: 1;
	}
	.branch {
		white-space: pre;
		padding-right: 0.5ch;
	}
	button {
		display: flex;
		flex: 1 1 0;
		min-width: 0;
		align-items: center;
		gap: 0.5em;
		padding: 0.32rem 0.4rem;
		text-align: left;
		background: none;
		border: 0;
		color: var(--ink);
	}
	button svg {
		flex: none;
		width: 1.1em;
		height: 1.1em;
		fill: currentColor;
	}
	button:hover {
		background: var(--faint);
		color: var(--hi);
	}
	button[aria-pressed='true'] {
		background: var(--ink);
		color: var(--bg);
	}
	.grep {
		margin-top: 1.8rem;
		padding-top: 1rem;
		line-height: 1.2;
		color: var(--hi);
		border-top: 2px dotted var(--dim);
	}
	.grep p {
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
</style>
