<script lang="ts">
	import type { Desk } from '#lib/runner.svelte.ts';

	/** Four contacts on a round scope. Picking one sends the dive there. */
	let { desk }: { desk: Desk } = $props();
</script>

<div class="scope">
	<svg viewBox="0 0 400 400" aria-hidden="true">
		<circle cx="200" cy="200" r="196" fill="#042a4c" fill-opacity="0.72" />
		<g fill="none" stroke="#6ff5d6">
			<circle cx="200" cy="200" r="196" stroke-width="4" />
			<g stroke-opacity="0.3" stroke-width="1.5">
				<circle cx="200" cy="200" r="147" />
				<circle cx="200" cy="200" r="98" />
				<circle cx="200" cy="200" r="49" />
				<path d="M200 4V396M4 200H396" />
			</g>
			<path
				d="M200 12V26M200 374V388M12 200H26M374 200H388M106 37L112 48M294 37L288 48M37 106L48 112M363 106L352 112M37 294L48 288M363 294L352 288M106 363L112 352M294 363L288 352"
				stroke-width="3"
			/>
		</g>
	</svg>
	<div class="sweep" aria-hidden="true"></div>
	<div class="contacts">
		{#each desk.jobs as job, i (job.id)}
			<button type="button" aria-pressed={desk.job === job} style:--i={i} onclick={() => desk.pick(job)}>
				<span class="blip" aria-hidden="true"></span>
				{job.problem}
			</button>
		{/each}
	</div>
</div>

<style>
	.scope {
		position: relative;
		display: grid;
		align-items: center;
		width: min(100%, 31rem);
		min-height: min(31rem, 100cqi);
		margin-inline: auto;
	}
	svg,
	.sweep {
		position: absolute;
		top: 50%;
		left: 0;
		width: 100%;
		aspect-ratio: 1;
		transform: translateY(-50%);
	}
	.sweep {
		border-radius: 50%;
		background: conic-gradient(rgb(111 245 214 / 0) 74%, rgb(111 245 214 / 0.34) 99.6%, rgb(111 245 214 / 0.9) 100%);
		mask: radial-gradient(closest-side, #000 97%, transparent 98%);
		animation: sweep 5s linear infinite;
	}
	@keyframes sweep {
		from {
			transform: translateY(-50%);
		}
		to {
			transform: translateY(-50%) rotate(360deg);
		}
	}
	.contacts {
		position: relative;
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 7rem), 1fr));
		gap: clamp(0.6rem, 4cqi, 1.6rem) clamp(0.4rem, 3cqi, 1.2rem);
		padding: 9% clamp(0.4rem, 9cqi, 3.1rem);
	}
	button {
		display: grid;
		justify-items: center;
		align-content: start;
		gap: 0.35rem;
		padding: 0.5rem 0.45rem 0.7rem;
		font-size: clamp(0.95rem, 4.7cqi, 1em);
		font-weight: 700;
		line-height: 1.18;
		text-align: center;
		text-wrap: balance;
		text-shadow: 0 0 4px #042a4c, 0 0 4px #042a4c, 0 0 8px #042a4c;
		border-radius: 1.4rem;
	}
	button:hover,
	button[aria-pressed='true'] {
		color: #ffe08f;
		background: rgb(2 22 44 / 0.75);
	}
	.blip {
		position: relative;
		width: 1.1rem;
		height: 1.1rem;
		margin: clamp(0.35rem, 2cqi, 0.7rem);
		border-radius: 50%;
		background: #6ff5d6;
	}
	.blip::before,
	.blip::after {
		content: '';
		position: absolute;
		inset: -0.7rem;
		border: 2px solid #6ff5d6;
		border-radius: 50%;
		animation: ping 5s calc(var(--i) * 1.25s) ease-out infinite both;
	}
	.blip::after {
		inset: -0.35rem;
		animation: none;
	}
	[aria-pressed='true'] .blip {
		background: #ffc21a;
	}
	[aria-pressed='true'] .blip::before,
	[aria-pressed='true'] .blip::after {
		border-color: #ffc21a;
	}
	@keyframes ping {
		from {
			transform: scale(0.4);
			opacity: 1;
		}
		50%,
		to {
			transform: scale(1.7);
			opacity: 0;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.sweep,
		.blip::before {
			animation: none;
		}
	}
</style>
