<script lang="ts">
	import Cabin from '#lib/components/deepsea/Cabin.svelte';
	import Chest from '#lib/components/deepsea/Chest.svelte';
	import Colony from '#lib/components/deepsea/Colony.svelte';
	import Sea from '#lib/components/deepsea/Sea.svelte';
	import Sonar from '#lib/components/deepsea/Sonar.svelte';
	import Wrecks from '#lib/components/deepsea/Wrecks.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import Stack from '#lib/components/Stack.svelte';
	import Steps from '#lib/components/Steps.svelte';
	import SystemScene from '#lib/components/SystemScene.svelte';
	import { profile } from '#lib/data/content.ts';
	import { Desk } from '#lib/runner.svelte.ts';
	import { Currents } from '#lib/themes/deepsea-currents.ts';
	import { voice } from '#lib/voices/deepsea.ts';

	const desk = new Desk(voice);
	let calm = $state(false);
</script>

<Seo path="/deepsea" color="#0a5c80" />

<!-- One dive from top to bottom. `data-depth` tells the water how many metres down each part is. -->
<div class={['dive', { calm }]}>
	<Sea bind:calm />
	<header>
		<div class="sky">
			<p>{profile.name}</p>
			<nav aria-label="Sections">
				<a href="/">Change flavour</a>
				<a href="#jobs">Sonar</a>
				<a href="#harness">Harness</a>
				<a href="#stack">Creatures</a>
				<a href="#record">Wrecks</a>
				<a href="#contact">Contact</a>
			</nav>
		</div>
		<div class="under" data-depth="0">
			<h1>I put AI agents to work inside the systems you already run.</h1>
			<p class="lead">
				I’m a forward deployed engineer. I dive to where the trouble is, with ten years of distributed systems in my
				tanks, and stay down until it’s fixed.
			</p>
			<a class="down" href="#jobs"><span aria-hidden="true"></span>Scroll to dive</a>
		</div>
	</header>

	<main id="main" tabindex="-1">
		<div class="open" data-sight="whale"></div>

		<section id="jobs" data-depth="200">
			<h2>Four pings on the sonar</h2>
			<p class="lead">
				Something is in trouble down there. Pick a contact, and see how I’d send help. Every bubble is a technology, and the
				shoals are your data: follow the fish and you know where it goes.
			</p>
			<div class="post">
				<div class="sonar"><Sonar {desk} /></div>
				<div class="chart">
					<div class="currents"><SystemScene stage={Currents} font="700 18px 'Bellota Text'" {desk} /></div>
					<Steps {desk} word="Stop" />
					<div class="log" aria-live="polite"><Stack options={desk.lines} value={desk.line} /></div>
				</div>
			</div>
		</section>

		<div class="open" data-sight="jellies"></div>

		<section id="harness" data-depth="1000">
			<h2>At this depth, the harness is your hull</h2>
			<p class="lead">
				A harness is everything built around an AI model: what it gets to see, what it may do, and how its mistakes are
				caught. Switch an instrument off and watch where the water comes in.
			</p>
			<Cabin />
		</section>

		<div class="open" data-sight="angler"></div>

		<section id="stack" data-depth="4000">
			<h2>What glows in the dark</h2>
			<p class="lead">
				No sunlight gets here, so everything I work with makes its own. Five colours, five kinds of creature. Bring your
				light closer.
			</p>
			<Colony />
		</section>

		<div class="open" data-sight="octopus"></div>

		<section id="record" data-depth="6000">
			<h2>The deeper, the older</h2>
			<p class="lead">My past work, in the order it settled. The marks on the line are years.</p>
			<Wrecks />
		</section>

		<section id="contact" data-depth="9500">
			<Chest />
		</section>
	</main>
</div>

<style>
	:global(body:has(.dive)) {
		background: #0a4a78;
	}
	.dive {
		/* A strip on the right stays clear of text. The submarine goes down there. */
		--rail: clamp(3.15rem, 11.6vw, 12rem);
		--edge: clamp(1rem, 5vw, 5rem);
		position: relative;
		isolation: isolate;
		font-family: 'Bellota Text', system-ui, sans-serif;
		font-size: clamp(1.08rem, 1rem + 0.35vw, 1.3rem);
		line-height: 1.42;
		color: #fff;
		/* What there is to see until the canvas starts. */
		background: linear-gradient(#a9e4e4, #ffe2a6 11rem, #0b6f84 13rem, #0a4a78 60rem, #020814);
	}
	h1,
	.dive :global(h2),
	.dive :global(h3) {
		font-family: 'Bellota', cursive;
		font-weight: 700;
		letter-spacing: 0;
		text-wrap: balance;
	}
	h1 {
		max-width: 13em;
		font-size: clamp(2.35rem, 1.2rem + 5vw, 7.6rem);
		line-height: 1;
	}
	.dive :global(h2) {
		max-width: 16em;
		font-size: clamp(2.1rem, 1.4rem + 3.2vw, 4.4rem);
		line-height: 1.04;
	}
	.lead {
		max-width: 35em;
		margin-top: 1rem;
		font-size: 1.12em;
	}
	header {
		display: flex;
		flex-direction: column;
		min-height: 88svh;
	}
	/* Above the water there is daylight, so the ink is dark. */
	.sky {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: 0.2rem 2rem;
		padding: 1rem var(--edge) clamp(4.5rem, 13svh, 8.5rem);
		font-weight: 700;
		color: #03304a;
	}
	nav {
		display: flex;
		flex-wrap: wrap;
		gap: 0 1.4rem;
	}
	nav a {
		padding-block: 0.25rem;
		text-underline-offset: 0.25em;
	}
	nav a:hover {
		text-decoration: underline;
	}
	.under {
		flex: 1;
		display: flex;
		flex-direction: column;
		justify-content: center;
		align-items: flex-start;
		padding: clamp(3.6rem, 9svh, 6rem) var(--rail) 2rem var(--edge);
	}
	.down {
		display: inline-flex;
		align-items: center;
		gap: 0.8rem;
		margin-top: 1.8rem;
		padding: 0.6rem 1.4rem 0.7rem 0.8rem;
		font-family: 'Bellota', cursive;
		font-size: 1.2em;
		font-weight: 700;
		line-height: 1.2;
		color: #3a2600;
		background: #ffc21a;
		border-radius: 3rem;
	}
	.down:hover {
		background: #ffd766;
	}
	/* A porthole with a bubble sinking through it, because this one goes down. */
	.down span {
		position: relative;
		overflow: hidden;
		width: 1.9rem;
		height: 1.9rem;
		border-radius: 50%;
		background: #0a4a78;
		box-shadow: inset 0 0 0 3px #7a5200;
	}
	.down span::before {
		content: '';
		position: absolute;
		left: calc(50% - 0.25rem);
		top: calc(50% - 0.25rem);
		width: 0.5rem;
		height: 0.5rem;
		border-radius: 50%;
		background: #d6fff4;
		animation: sink 2.4s ease-in infinite;
	}
	@keyframes sink {
		from {
			transform: translateY(-1.5rem);
		}
		to {
			transform: translateY(1.5rem);
		}
	}
	/* Nothing but water and whatever swims by. */
	.open {
		height: clamp(15rem, 46svh, 27rem);
	}
	section {
		max-width: calc(84rem + var(--edge) + var(--rail));
		margin-inline: auto;
		padding: clamp(2rem, 5vw, 4rem) var(--rail) clamp(2rem, 5vw, 4rem) var(--edge);
	}
	section > :global(*) {
		container-type: inline-size;
	}
	section > :is(h2, p) {
		container-type: normal;
	}
	.post {
		margin-top: 1.8rem;
		container-type: normal;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 2rem clamp(1.5rem, 3vw, 3.5rem);
	}
	.sonar {
		flex: 1 1 21rem;
		min-width: min(100%, 13rem);
		container-type: inline-size;
	}
	.chart {
		flex: 2 1 30rem;
		min-width: min(100%, 13rem);
		container-type: inline-size;
	}
	.currents {
		/* Wider than tall as soon as there is room, so the currents get long. */
		height: clamp(29rem, 70cqi, 36rem);
	}
	.log {
		margin-top: 0.9rem;
		font-size: 1.2em;
		font-weight: 700;
		line-height: 1.3;
	}
	.chart :global(.steps) {
		margin-top: 0.8rem;
	}
	.chart :global(.steps button) {
		padding: 0.35rem 0.95rem 0.42rem;
		font-weight: 700;
		border: 2px solid #6ff5d6;
		border-radius: 2rem;
		background: #053660;
	}
	.chart :global(.steps .done) {
		color: #03203c;
		background: #6ff5d6;
	}
	.chart :global(.steps [aria-current]) {
		color: #2a1a00;
		background: #ffc21a;
		border-color: #ffc21a;
	}
	#contact {
		padding-top: clamp(5rem, 12vw, 9rem);
		padding-bottom: clamp(2.5rem, 4vw, 3.5rem);
	}
	.calm :global(*),
	.calm :global(*::before),
	.calm :global(*::after) {
		animation-play-state: paused !important;
	}
	@media (prefers-reduced-motion: reduce) {
		.down span::before {
			animation: none;
		}
		/* Otherwise a new window size reaches nested text one frame at a time. */
		.dive,
		.dive :global(*) {
			transition-property: none !important;
		}
	}
</style>
