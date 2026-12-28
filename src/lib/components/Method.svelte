<script lang="ts">
	import { method } from '#lib/data/content.ts';
</script>

<section class="bg-white">
	<h2>How an engagement goes</h2>
	<ol>
		{#each method as step, i (step.title)}
			<li>
				<span class="number" aria-hidden="true">{i + 1}</span>
				<h3>{step.title}</h3>
				<p>{step.text}</p>
			</li>
		{/each}
	</ol>
</section>

<style>
	section {
		padding: var(--spacing-section) var(--spacing-gutter);
		max-width: calc(82rem + 2 * var(--spacing-gutter));
		margin-inline: auto;
	}
	h2 {
		font-size: var(--text-title);
	}
	ol {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
		gap: 2.5rem clamp(1.5rem, 3vw, 3rem);
		margin-top: clamp(2.5rem, 5vw, 4rem);
	}
	.number {
		display: block;
		font-family: var(--font-display);
		font-size: clamp(3rem, 6vw, 5rem);
		line-height: 1;
		color: var(--color-dusk);
	}
	h3 {
		margin-top: 0.9rem;
		font-size: var(--text-lead);
		font-weight: 700;
		line-height: 1.25;
		text-wrap: balance;
	}
	p {
		margin-top: 0.6rem;
	}
</style>
