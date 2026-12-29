<script lang="ts">
	import Scene from '#lib/components/Scene.svelte';
	import Stack from '#lib/components/Stack.svelte';
	import { profile } from '#lib/data/content.ts';
	import { Funnel } from '#lib/themes/funnel.ts';
	import { courses } from '#lib/themes/void.ts';

	/** Every course goes in, and none of it stays. After the last comes the first. */
	let funnel: Funnel | undefined;
	let n = $state(0);
	const texts = ['Go on, open wide. This one’s only 48 hours long.', ...courses];
	const text = $derived(n ? courses[(n - 1) % courses.length] : texts[0]);

	function pour() {
		funnel?.pour();
		n++;
	}
</script>

<div class="courses">
	<div class="man"><Scene stage={Funnel} onready={(s) => (funnel = s)} /></div>
	<div>
		<div class="big" aria-live="polite"><Stack options={texts} value={text} /></div>
		<button type="button" class="act" onclick={pour}>Pour in a course</button>
		<p class="note">Courses in: {n}. Knowledge left: 0%</p>
		<p class="note"><a href={profile.links.Udemy}>See what went in, on his Udemy profile</a></p>
	</div>
</div>

<style>
	.courses {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr));
		align-items: center;
		gap: 2.5rem clamp(2rem, 6vw, 6rem);
	}
	.man {
		height: clamp(22rem, 44vw, 32rem);
	}
	.act {
		margin-top: 1.4rem;
	}
	.note {
		margin-top: 1rem;
		font-variant-numeric: tabular-nums;
	}
	a {
		display: inline-block;
		padding-block: 0.6rem;
		font-weight: 700;
		text-decoration: underline;
		text-underline-offset: 0.25em;
	}
	a:hover {
		color: #cfc4ff;
	}
</style>
