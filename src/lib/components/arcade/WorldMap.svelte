<script lang="ts">
	import type { Desk } from '#lib/runner.svelte.ts';
	import { engineer, torch, tree, cactus, robot } from '#lib/themes/arcade-pixels.ts';
	import Sprite from './Sprite.svelte';

	/** The overworld: one path, four levels. The engineer stands on the one that was picked. */
	let { desk }: { desk: Desk } = $props();
	const pairs = $derived([desk.jobs.slice(0, 2), desk.jobs.slice(2)]);
	const scenery = [tree, torch, cactus, robot];
</script>

<div class="map">
	{#each pairs as pair, p (p)}
		<div class="pair">
			{#each pair as job, i (job.id)}
				<button type="button" aria-pressed={desk.job === job} onclick={() => desk.pick(job)}>
					<span class="land">
						<span class="deco left"><Sprite rows={scenery[p * 2 + i]} /></span>
						<span class="deco right"><Sprite rows={scenery[p * 2 + i]} /></span>
						<span class="node">1-{p * 2 + i + 1}</span>
						<span class="walker"><Sprite rows={engineer.stand} /></span>
					</span>
					<span class="title">{job.problem}</span>
				</button>
			{/each}
		</div>
	{/each}
</div>

<style>
	.map {
		display: flex;
		flex-wrap: wrap;
	}
	/* Two and two, so a level never ends up alone on a row. */
	.pair {
		flex: 1 1 30rem;
		min-width: 0;
		display: grid;
		grid-template-columns: 1fr 1fr;
	}
	button {
		display: flex;
		flex-direction: column;
		align-items: center;
		min-width: 0;
		padding-bottom: 1.4rem;
	}
	.land {
		position: relative;
		display: grid;
		place-items: center;
		width: 100%;
		height: 10.5rem;
	}
	/* The path runs through every node and meets its neighbours at the edges. */
	.land::before {
		content: '';
		position: absolute;
		inset: auto 0 1.4rem;
		height: 1.5rem;
		background: repeating-linear-gradient(90deg, #f3e3b8 0 1.25rem, #d9bd84 1.25rem 1.5rem);
		border-block: 4px solid var(--ink);
	}
	.node {
		position: absolute;
		bottom: 0.4rem;
		display: grid;
		place-items: center;
		width: 4.6rem;
		height: 3.4rem;
		font-family: var(--loud);
		font-size: 1rem;
		color: #fff;
		background: var(--brick);
		box-shadow:
			inset 0 4px #e8835f,
			inset 0 -4px #7e2c17,
			var(--edge);
	}
	button:hover .node {
		background: #96391f;
	}
	[aria-pressed='true'] .node,
	[aria-pressed='true']:hover .node {
		color: var(--ink);
		background: var(--coin);
		box-shadow:
			inset 0 4px #fff0a8,
			inset 0 -4px #c98a00,
			var(--edge);
	}
	.walker {
		position: absolute;
		bottom: 3.75rem;
		width: 3.9rem;
		visibility: hidden;
		animation: wait 0.9s steps(2, jump-none) infinite alternate;
	}
	[aria-pressed='true'] .walker {
		visibility: visible;
	}
	@keyframes wait {
		to {
			transform: translateY(-4px);
		}
	}
	.deco {
		position: absolute;
		width: 2.6rem;
		bottom: 3.5rem;
		left: 12%;
	}
	.deco.right {
		left: auto;
		right: 9%;
		bottom: 4.7rem;
		width: 2rem;
	}
	.title {
		width: calc(100% - 1rem);
		max-width: 17rem;
		flex: 1;
		display: grid;
		place-items: center;
		margin-top: 0.7rem;
		padding: 0.4rem 0.6rem;
		line-height: 1.25;
		color: #fff;
		background: var(--ink);
	}
	[aria-pressed='true'] .title {
		color: var(--coin);
	}
	@media (prefers-reduced-motion: reduce) {
		.walker {
			animation: none;
		}
	}
</style>
