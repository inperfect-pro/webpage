<script lang="ts">
	import Scene from '#lib/components/Scene.svelte';
	import Stack from '#lib/components/Stack.svelte';
	import { profile } from '#lib/data/content.ts';
	import { Loop } from '#lib/themes/pit.ts';
	import { escapes, failures } from '#lib/themes/void.ts';

	/** The voice turns out to be his own, and the exit leads back to the chair. */
	let loop: Loop | undefined;
	let tries = $state(0);
	const text = $derived(escapes[tries === 0 ? 0 : ((tries - 1) % (escapes.length - 1)) + 1]);

	function ready(stage: Loop) {
		loop = stage;
		stage.onback = () => tries++;
	}
</script>

<div class="end">
	<h2>It’s me. I’ve been holding the microphone.</h2>
	<div class="words">
		<p>There’s no devil down here. No host, no band. There’s only me, {profile.name}, and I do two shows a night.</p>
		<p>
			I came in the way you did. I saw a dark vortex with no sign on it and no documentation, and I thought: how bad
			can it be? I’ve thought that about every system I ever opened.
		</p>
		<p>So I went through the door once. That’s all it takes. Now I sit here with my failures, and they know my name.</p>
	</div>
	<ul>
		{#each failures as failure (failure)}<li>{failure}</li>{/each}
	</ul>
	<p class="big">They take turns. Then they start again from the top. I can’t leave, and it goes on for eternity.</p>
	<div class="scene"><Scene stage={Loop} onready={ready} /></div>
	<div class="acts">
		<button type="button" class="act" onclick={() => loop?.run()}>Let me out</button>
		<p>Escapes tried: {tries}. Escaped: 0</p>
	</div>
	<div class="reply" aria-live="polite"><Stack options={escapes} value={text} /></div>
	<div class="bye">
		<p>You can still go. The door only keeps the people it has already met.</p>
		<p>
			<a href="/">Leave me here</a>
			<a href={profile.links.LinkedIn}>Write to me on LinkedIn, the post gets through</a>
		</p>
		<p class="small">The jobs and the numbers are real. The disasters are borrowed from the whole industry.</p>
	</div>
</div>

<style>
	.end {
		text-align: center;
	}
	.words {
		display: grid;
		gap: 1rem;
		max-width: 38em;
		margin: 2rem auto;
		font-size: 1.15em;
	}
	ul {
		display: grid;
		gap: 0.7rem;
		max-width: 46rem;
		margin: 3rem auto;
		font-family: 'Chango', sans-serif;
		font-size: clamp(1.1rem, 0.9rem + 1vw, 1.6rem);
		line-height: 1.3;
		color: #b8a6ff;
	}
	.scene {
		height: clamp(24rem, 52vw, 38rem);
		margin-top: 2rem;
	}
	.acts {
		display: grid;
		justify-items: center;
		gap: 0.8rem;
		margin-top: 1rem;
	}
	.reply {
		margin-top: 1rem;
	}
	.bye {
		display: grid;
		gap: 1rem;
		margin-top: clamp(4rem, 10vw, 8rem);
	}
	a {
		display: inline-block;
		margin: 0.4rem 1rem;
		font-weight: 700;
		text-decoration: underline;
		text-underline-offset: 0.25em;
	}
	a:hover {
		color: #cfc4ff;
	}
	.small {
		color: #aaa0d2;
	}
</style>
