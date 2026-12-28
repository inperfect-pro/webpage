<script lang="ts">
	import { record } from '#lib/data/content.ts';
	import { span } from '#lib/themes/terminal.ts';
</script>

<!-- The track record as `git log --graph` would print it. -->
<ol>
	{#each record as job, i (job.place)}
		<li>
			<div class="when">
				<p>{job.years}{#if i === 0}<span class="head" aria-hidden="true">(HEAD)</span>{/if}</p>
				<p class="bar" aria-hidden="true">
					{#each span(job.years).split(/(#+)/) as piece, k (k)}{#if piece[0] === '#'}<b>{piece}</b>{:else}{piece}{/if}{/each}
				</p>
			</div>
			<div class="what">
				<h3>{job.place}</h3>
				<p class="role">{job.role}</p>
				<p>{job.text}</p>
			</div>
		</li>
	{/each}
</ol>

<style>
	li {
		position: relative;
		display: flex;
		flex-wrap: wrap;
		gap: 0.2rem clamp(1rem, 3vw, 3rem);
		padding: 0 0 2rem 2ch;
		line-height: 1.2;
	}
	/* The line of the graph, and the commit on it. */
	li::before {
		content: '';
		position: absolute;
		left: 0.32ch;
		top: 1.2em;
		bottom: -0.1em;
		border-left: 2px dashed var(--dim);
	}
	li:last-child::before {
		display: none;
	}
	li::after {
		content: '*';
		position: absolute;
		left: 0;
		top: 0;
		font-size: 1.4em;
		line-height: 1;
		color: var(--hi);
	}
	.when {
		flex: 0 1 25ch;
		color: var(--ink);
	}
	.head {
		padding-left: 1ch;
		color: var(--hi);
	}
	.bar {
		white-space: pre;
		color: var(--dim);
	}
	b {
		font-weight: 400;
		color: var(--hi);
	}
	.what {
		flex: 1 1 min(100%, 22rem);
		max-width: 46em;
	}
	h3 {
		font-size: 1.5em;
		line-height: 0.95;
		color: var(--hi);
	}
	.role {
		color: var(--dim);
	}
</style>
