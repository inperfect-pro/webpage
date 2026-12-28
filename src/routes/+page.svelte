<script lang="ts">
	import { profile } from '#lib/data/content.ts';
	import Hero from '#lib/components/Hero.svelte';
	import Harness from '#lib/components/Harness.svelte';
	import Technologies from '#lib/components/Technologies.svelte';
	import Method from '#lib/components/Method.svelte';
	import TrackRecord from '#lib/components/TrackRecord.svelte';
	import About from '#lib/components/About.svelte';

	const title = `${profile.name}, forward deployed engineer`;
	const description =
		'I put AI agents to work inside the systems you already run. Ten years of distributed systems, now with agents, harnesses and evals.';
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	<link rel="canonical" href={profile.url} />
	<meta property="og:type" content="website" />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:url" content={profile.url} />
	<meta property="og:image" content="{profile.url}/og.png" />
	<meta name="twitter:card" content="summary_large_image" />
</svelte:head>

<a class="skip" href="#main">Skip to content</a>
<Hero />
<main id="main" tabindex="-1">
	<Harness />
	<Technologies />
	<Method />
	<TrackRecord />
	<About />
</main>

<style>
	.skip {
		position: absolute;
		left: 1rem;
		top: -5rem;
		z-index: 30;
		padding: 0.6rem 1rem;
		background: #fff;
		color: var(--color-deep);
	}
	.skip:focus {
		top: 1rem;
	}
	main {
		outline: none;
	}
</style>
