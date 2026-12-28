<script lang="ts">
	import { profile } from '#lib/data/content.ts';
	let { path, color }: { path: string; color: string } = $props();
	const title = `${profile.name}, forward deployed engineer`;
	const description =
		'I put AI agents to work inside the systems you already run. Ten years of distributed systems, now with agents, harnesses and evals.';
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	<meta name="theme-color" content={color} />
	<link rel="canonical" href="{profile.url}{path}" />
	<meta property="og:type" content="website" />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:url" content="{profile.url}{path}" />
	<meta property="og:image" content="{profile.url}/og.png" />
	<meta name="twitter:card" content="summary_large_image" />
</svelte:head>
