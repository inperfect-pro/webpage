<script lang="ts">
	import HarnessDemo from './HarnessDemo.svelte';
</script>

<section id="harness" class="bg-sky">
	<div class="intro">
		<h2>The model is the easy part. The harness makes it useful.</h2>
		<p class="text-lead">
			A harness is everything around the model that decides what it sees, what it may do, and how
			anyone finds out it was wrong. Take a part away and see what the same agent does.
		</p>
	</div>

	<HarnessDemo />
</section>

<style>
	section {
		padding: var(--spacing-section) var(--spacing-gutter);
	}
	.intro {
		max-width: 82rem;
		margin-inline: auto;
	}
	h2 {
		font-size: var(--text-title);
		max-width: 17em;
	}
	.intro .text-lead {
		margin-top: 1.25rem;
		max-width: 38em;
		line-height: 1.45;
	}
</style>
