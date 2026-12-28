<script lang="ts">
	import { record } from '#lib/data/content.ts';

	/** An open book. Every spread lies in the same place, so turning a page moves nothing else. */
	const spreads = [0, 1, 2].map((i) => record.slice(i * 2, i * 2 + 2));
	let open = $state(0);
</script>

<div class="book">
	{#each spreads as spread, i (i)}
		<div class={['spread', { turned: i < open, waiting: i > open }]} inert={i !== open}>
			{#each spread as job (job.place)}
				<article>
					<h3>{job.place}</h3>
					<p class="when">{job.years}</p>
					<p><strong>{job.role}.</strong> {job.text}</p>
				</article>
			{/each}
		</div>
	{/each}
</div>
<div class="turn">
	<button type="button" disabled={open === 0} onclick={() => open--}>Turn back</button>
	<p aria-live="polite">Leaf {open + 1} of {spreads.length}</p>
	<button type="button" disabled={open === spreads.length - 1} onclick={() => open++}>Turn the page</button>
</div>

<style>
	.book {
		display: grid;
		margin-top: 2rem;
		padding: clamp(0.6rem, 1.4vw, 1.1rem);
		background: #6b1a1e;
		border-radius: 0.6rem;
		box-shadow:
			inset 0 0 0 4px #e0ab2f,
			0 18px 34px rgb(0 0 0 / 0.45);
		perspective: 2200px;
	}
	.spread {
		grid-area: 1 / 1;
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 19rem), 1fr));
		color: var(--ink);
		transform-origin: left;
		transition:
			transform 0.7s cubic-bezier(0.5, 0, 0.2, 1),
			visibility 0s;
	}
	.turned {
		transform: rotateY(-94deg);
		visibility: hidden;
		transition:
			transform 0.7s cubic-bezier(0.5, 0, 0.2, 1),
			visibility 0s 0.7s;
	}
	.turned,
	.spread:not(.waiting) {
		z-index: 1;
	}
	article {
		padding: clamp(1.5rem, 4vw, 3.25rem);
		background:
			linear-gradient(90deg, rgb(74 43 18 / 0.35), transparent 9%, transparent 93%, rgb(74 43 18 / 0.22)),
			repeating-linear-gradient(transparent 0 calc(1.42em - 1px), rgb(122 74 36 / 0.16) calc(1.42em - 1px) 1.42em),
			#f0dfb4;
	}
	h3::first-letter {
		font-size: 1.9em;
		color: #a3222a;
	}
	.when {
		margin-block: 0.3rem 0.8rem;
		font-weight: 600;
		color: #7d1a1e;
	}
	.turn {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 0.75rem 1.75rem;
		margin-top: 1.4rem;
	}
	button {
		padding: 0.45rem 1.1rem 0.55rem;
		font-weight: 600;
		background: linear-gradient(#b12a30, #741419);
		box-shadow: inset 0 0 0 2px #e0ab2f;
	}
	button:disabled {
		filter: grayscale(1) brightness(0.7);
		cursor: default;
	}
</style>
