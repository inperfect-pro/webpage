<script lang="ts">
	import Seo from '#lib/components/Seo.svelte';
	import Hero from '#lib/components/Hero.svelte';
	import Harness from '#lib/components/Harness.svelte';
	import Technologies from '#lib/components/Technologies.svelte';
	import TrackRecord from '#lib/components/TrackRecord.svelte';
	import About from '#lib/components/About.svelte';
</script>

<Seo path="/modern" color="#1a2f9c" />
<div class="bg-white">
	<Hero />
	<main id="main" tabindex="-1">
		<Harness />
		<Technologies />
		<TrackRecord />
		<About />
	</main>
</div>
