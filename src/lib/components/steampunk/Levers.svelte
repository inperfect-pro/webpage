<script lang="ts">
	import type { Desk } from '#lib/runner.svelte.ts';

	/** The lever frame of a signal box: one lever for each job, and only one can be over. */
	let { desk }: { desk: Desk } = $props();
	const paint = ['#c23b22', '#e3b462', '#3f8fb5', '#e9e4d2'];
	const pairs = $derived([desk.jobs.slice(0, 2), desk.jobs.slice(2)]);
</script>

<div class="frame">
	{#each pairs as pair, p (p)}
		<div class="pair">
			{#each pair as job, i (job.id)}
				<button type="button" aria-pressed={desk.job === job} onclick={() => desk.pick(job)}>
					<svg viewBox="0 0 120 150" aria-hidden="true">
						<!-- The quadrant the lever swings over -->
						<path d="M8 146V120A66 66 0 0 1 112 120V146Z" fill="#070d0c" />
						<path d="M18 121A58 58 0 0 1 102 121" fill="none" stroke="#c9923e" stroke-width="7" />
						<path d="M18 121A58 58 0 0 1 102 121" fill="none" stroke="#070d0c" stroke-width="2" stroke-dasharray="2 6" />
						<g class="arm">
							<path d="M55 138L57 58H63L65 138Z" fill={paint[p * 2 + i]} stroke="#070d0c" stroke-width="2" />
							<path d="M57 60V12Q57 6 60 6Q63 6 63 12V60Z" fill="#dfeae8" stroke="#070d0c" stroke-width="2" />
							<path d="M68 22Q74 34 67 52L64 88" fill="none" stroke="#84989a" stroke-width="3" />
						</g>
						<circle cx="60" cy="138" r="9" fill="#c9923e" stroke="#070d0c" stroke-width="2" />
						<path d="M0 144H120V150H0Z" fill="#c9923e" />
					</svg>
					<span>{job.problem}</span>
				</button>
			{/each}
		</div>
	{/each}
</div>

<style>
	.frame {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 26rem), 1fr));
		gap: 1rem clamp(0.5rem, 1.2vw, 1rem);
	}
	.pair {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: clamp(0.5rem, 1.2vw, 1rem);
	}
	button {
		display: grid;
		grid-template-rows: auto 1fr;
		min-width: 0;
		text-align: center;
	}
	svg {
		width: min(100%, 9.5rem);
		margin-inline: auto;
		overflow: visible;
	}
	.arm {
		transform-origin: 60px 138px;
		transform: rotate(-21deg);
		transition: transform 0.55s cubic-bezier(0.5, -0.1, 0.3, 1.35);
	}
	button:hover .arm {
		transform: rotate(-12deg);
	}
	[aria-pressed='true'] .arm,
	[aria-pressed='true']:hover .arm {
		transform: rotate(21deg);
	}
	span {
		display: grid;
		place-items: center;
		padding: 0.8rem clamp(0.4rem, 1.2vw, 1.1rem) 0.9rem;
		font-size: clamp(0.95rem, 0.85rem + 0.4vw, 1.15rem);
		font-weight: 700;
		line-height: 1.25;
		color: var(--cream);
		background: #1d4a44;
		border-radius: 0 0 0.5rem 0.5rem;
		box-shadow: inset 0 0 0 2px #070d0c, inset 0 0 0 4px #3d756c;
		transition: background-color 0.3s, color 0.3s;
	}
	button:hover span {
		background: #275b53;
	}
	[aria-pressed='true'] span,
	[aria-pressed='true']:hover span {
		color: var(--soot);
		background: var(--brass);
		box-shadow: inset 0 0 0 2px #070d0c, inset 0 0 0 4px #ffe0a0;
	}
	@media (prefers-reduced-motion: reduce) {
		.arm {
			transition: none;
		}
	}
</style>
