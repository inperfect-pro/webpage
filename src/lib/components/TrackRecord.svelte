<script lang="ts">
	import { record } from '#lib/data/content.ts';
</script>

<section id="record" class="bg-sky">
	<div class="inner">
		<h2>Where I’ve done it</h2>
		<ul>
			{#each record as job (job.place)}
				<li>
					<p class="years">{job.years}</p>
					<div class="who">
						<h3>{job.place}</h3>
						<p>{job.role}</p>
					</div>
					<p class="what">{job.text}</p>
				</li>
			{/each}
		</ul>
	</div>
</section>

<style>
	section {
		padding: var(--spacing-section) var(--spacing-gutter);
	}
	.inner {
		max-width: 82rem;
		margin-inline: auto;
	}
	h2 {
		font-size: var(--text-title);
	}
	ul {
		margin-top: clamp(2rem, 4vw, 3.5rem);
	}
	li {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem 2.5rem;
		padding-block: 1.6rem;
		border-top: 2px solid var(--color-deep);
	}
	.years {
		flex: 0 1 9rem;
		font-variant-numeric: tabular-nums;
	}
	.who {
		flex: 1 1 15rem;
	}
	h3 {
		font-size: var(--text-lead);
		font-weight: 700;
		line-height: 1.25;
	}
	.what {
		flex: 2 1 24rem;
		min-width: min(100%, 15rem);
	}
</style>
