<script lang="ts">
	import Scene from '#lib/components/Scene.svelte';
	import Brand from '#lib/components/void/Brand.svelte';
	import Courses from '#lib/components/void/Courses.svelte';
	import Eternity from '#lib/components/void/Eternity.svelte';
	import Friday from '#lib/components/void/Friday.svelte';
	import Pager from '#lib/components/void/Pager.svelte';
	import Pile from '#lib/components/void/Pile.svelte';
	import Query from '#lib/components/void/Query.svelte';
	import Rack from '#lib/components/void/Rack.svelte';
	import Straps from '#lib/components/void/Straps.svelte';
	import Wheel from '#lib/components/void/Wheel.svelte';
	import { profile, techs } from '#lib/data/content.ts';
	import { Pit } from '#lib/themes/pit.ts';
</script>

<!-- It isn't a flavour, so it has no name, and search engines are asked to keep out. -->
<svelte:head>
	<title>There was no sign on the door</title>
	<meta name="robots" content="noindex" />
	<meta name="theme-color" content="#000000" />
</svelte:head>

<div class="void">
	<main id="main" tabindex="-1">
		<header>
			<div class="intro">
				<h1>Tonight, and every night, we roast {profile.name}</h1>
				<p class="big">Don’t clap. He’ll put it on his CV.</p>
			</div>
			<div class="pit"><Scene stage={Pit} /></div>
		</header>

		<section>
			<div class="rant">
				<h2>You saw a dark vortex with no sign on it, and you walked in</h2>
				<p>
					Congratulations. That’s how he picks his projects. Sit anywhere. The seats are hot, the drinks are hot, and
					the man in the chair is medium rare.
				</p>
				<p>
					He’s a principal engineer. Principal! When I was at school, the principal was who they sent you to when
					something had gone wrong and nobody would say who did it. And it’s the same job! Same office. Same faces.
				</p>
			</div>
			<Rack />
		</section>

		<section>
			<div class="rant">
				<h2>Let’s take him round, one job at a time</h2>
				<p>Over a decade of this. Other people get less for armed robbery.</p>
			</div>
			<Wheel />
		</section>

		<section>
			<div class="rant">
				<h2>There’s a word missing</h2>
				<p>
					Five letters. WHERE. You’d think a man would remember it, it’s the first thing everybody asks him
					afterwards. Where? Where are the customers? Where is he going? Where did he put the backup?
				</p>
			</div>
			<Query />
		</section>

		<section>
			<div class="rant">
				<h2>It’s always Friday here</h2>
				<p>
					Five days in a working week, and which one does he pick? The one with the pub at the end of it. Never at
					nine in the morning, either. One minute to five, with his coat on.
				</p>
			</div>
			<Friday />
		</section>

		<section>
			<div class="rant">
				<h2>Listen to how these people talk</h2>
				<p>They’ve got a nice clean phrase for every filthy thing they do. Pick one, and we’ll put the iron on it.</p>
			</div>
			<Brand />
		</section>

		<section>
			<div class="rant">
				<h2>He knows {techs.length} tools</h2>
				<p>
					{techs.length}! And when it all goes wrong, he types “here”. Then he types “here 2”. That’s the whole method.
				</p>
				<p>
					One of them is called Kafka. They named it after a writer whose people wait forever for an answer that never
					comes, and he said: lovely, let’s put the payments through it.
				</p>
			</div>
			<Pile />
		</section>

		<section>
			<div class="rant">
				<h2>And he’s still learning</h2>
				<p>
					Over a decade in the trade, and he pays a stranger with a ring light to explain it to him again. It used to
					cost 200, today it’s 12, and the sale ends tonight. It’s ended tonight every night for years.
				</p>
				<p>He buys them the way other people buy running shoes. So we got him a funnel. It saves time.</p>
			</div>
			<Courses />
		</section>

		<section>
			<div class="rant">
				<h2>Now he builds harnesses</h2>
				<p>
					The machines got clever, so he straps them down. They can’t lie, they can’t wander off, they can’t delete a
					thing without asking first. He tests them every single day. Did anybody ever do that for him? Over a decade
					at work with no evals, no guardrails and a coffee.
				</p>
				<p>So we thought he’d like to try one on.</p>
			</div>
			<Straps />
		</section>

		<section>
			<div class="rant">
				<h2>That’s for you, by the way</h2>
				<p>Somebody has to answer it. You wanted to know what on call is like. No, you did. You came through the door.</p>
			</div>
			<Pager />
		</section>

		<section class="last"><Eternity /></section>
	</main>
</div>

<style>
	:global(body:has(.void)) {
		background: #000;
	}
	/* The vortex goes on in here. It gets brighter on the way down, until somebody turns the lights off. */
	.void {
		overflow: clip;
		color: #ece8fb;
		background: linear-gradient(#000, #0d0a1a 7%, #241d47 45%, #43357f 80%, #0d0a1a 90%, #000 96%);
	}
	h1,
	.void :global(h2) {
		font-family: 'Chango', sans-serif;
		letter-spacing: 0;
		line-height: 1.12;
	}
	h1 {
		max-width: 17em;
		margin-inline: auto;
		font-size: clamp(1.8rem, 1rem + 3.7vw, 4.6rem);
		color: #cfc4ff;
	}
	.void :global(h2) {
		font-size: clamp(1.7rem, 1.1rem + 2.7vw, 3.6rem);
	}
	header {
		display: flex;
		flex-direction: column;
		min-height: 100svh;
		text-align: center;
	}
	/* Spat out on the other side */
	.intro {
		padding: clamp(1.75rem, 5svh, 4rem) var(--spacing-gutter) 1.5rem;
		animation: arrive 1.1s cubic-bezier(0.1, 0.8, 0.2, 1) backwards;
	}
	@keyframes arrive {
		from {
			opacity: 0;
			transform: rotate(70deg) scale(0.1);
		}
	}
	.intro .big {
		margin-top: 0.8rem;
	}
	.pit {
		position: relative;
		flex: 1;
		min-height: 24rem;
	}
	.pit > :global(div) {
		position: absolute;
		inset: 0;
	}
	section {
		max-width: 84rem;
		margin-inline: auto;
		padding: var(--spacing-section) var(--spacing-gutter);
	}
	.rant {
		display: grid;
		gap: 1rem;
		max-width: 50rem;
		margin-bottom: clamp(2rem, 5vw, 3.5rem);
	}
	.rant p {
		max-width: 38em;
		font-size: 1.12em;
	}
	/* The set drifts from one side of the stage to the other. */
	section:nth-of-type(even) .rant {
		margin-left: auto;
	}
	.void :global(.big) {
		font-size: clamp(1.2rem, 1.05rem + 0.9vw, 1.75rem);
		font-weight: 600;
		line-height: 1.4;
	}
	.void :global(.reply) {
		font-size: 1.12em;
		font-weight: 600;
	}
	.void :global(.act) {
		min-height: 3rem;
		padding: 0.5rem 1.3rem;
		font-family: 'Chango', sans-serif;
		color: #0d0a1a;
		background: #cfc4ff;
		transition: transform 0.12s;
	}
	.void :global(.act.plain) {
		color: #ece8fb;
		background: #07050f;
	}
	.void :global(.act:hover:enabled) {
		transform: rotate(-2deg) scale(1.04);
	}
	.void :global(.act:active:enabled) {
		transform: translateY(3px);
	}
	.void :global(.act:disabled) {
		cursor: not-allowed;
		opacity: 0.45;
	}
	.void :global(.talk .act),
	.void :global(.friday .act) {
		margin-top: 1.4rem;
	}
	.last {
		padding-top: clamp(8rem, 24vw, 18rem);
	}
</style>
