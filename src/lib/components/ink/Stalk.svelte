<script lang="ts">
	import { record } from '#lib/data/content.ts';
	import { bamboo } from '#lib/themes/ink-scenes.ts';
	import Ink from './Ink.svelte';
</script>

<div class="stalk">
	<div class="painted"><Ink scene={bamboo} /></div>
	<ol>
		{#each record as job (job.place)}
			<li>
				<article>
					<h3>{job.place}</h3>
					<p class="when">{job.years}</p>
					<p><strong>{job.role}.</strong> {job.text}</p>
				</article>
			</li>
		{/each}
	</ol>
</div>

<style>
	.stalk {
		/* How far across the stalk stands, as a share of the width. The painter reads this too. */
		--stem: 0.085;
		position: relative;
		margin-top: clamp(2rem, 5vw, 4rem);
	}
	.painted {
		position: absolute;
		/* Starts a little higher, so that the first leaves aren't cut off */
		inset: -4rem 0 0;
	}
	ol {
		position: relative;
	}
	/* Facts stand near the stalk or further out, wherever there is width to spare. */
	li {
		padding-left: calc(8.5% + 2.4rem + max(0px, (100vw - 44rem) * var(--out)));
		padding-bottom: clamp(3rem, 7vw, 6rem);
		--out: 0.08;
	}
	li:nth-child(2n) {
		--out: 0.38;
	}
	li:nth-child(3n) {
		--out: 0.2;
	}
	article {
		max-width: 31em;
	}
	.when {
		margin-block: 0.2rem 0.6rem;
		font-weight: 700;
		color: #2b4a6f;
	}
</style>
