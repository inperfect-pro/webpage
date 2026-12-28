<script lang="ts">
	import { onMount } from 'svelte';
	import Ink from '#lib/components/ink/Ink.svelte';
	import Portrait from '#lib/components/ink/Portrait.svelte';
	import { stone } from '#lib/components/ink/seal.ts';
	import Seals from '#lib/components/ink/Seals.svelte';
	import Stalk from '#lib/components/ink/Stalk.svelte';
	import Study from '#lib/components/ink/Study.svelte';
	import Scene from '#lib/components/Scene.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import Stack from '#lib/components/Stack.svelte';
	import Steps from '#lib/components/Steps.svelte';
	import SystemScene from '#lib/components/SystemScene.svelte';
	import { profile } from '#lib/data/content.ts';
	import { Desk } from '#lib/runner.svelte.ts';
	import { InkPond } from '#lib/themes/ink-pond.ts';
	import { branch, farewell, flourish, orchid, stream, twig } from '#lib/themes/ink-scenes.ts';
	import { Landscape } from '#lib/themes/ink.ts';
	import { voice } from '#lib/voices/ink.ts';

	const desk = new Desk(voice);
	let header: HTMLElement;
	let words: HTMLElement;
	let view = $state.raw<Landscape>();
	let still = $state(true);

	onMount(() => {
		still = matchMedia('(prefers-reduced-motion: reduce)').matches;
	});

	/** Tells the painter where the words end. */
	function begin(landscape: Landscape) {
		landscape.clear = () => {
			const home = header.getBoundingClientRect();
			const box = words.getBoundingClientRect();
			return { right: box.right - home.left, bottom: box.bottom - home.top };
		};
		view = landscape;
		document.fonts.load('40px "Yuji Boku"').then(() => landscape.settle());
	}
</script>

<Seo path="/ink" color="#e6e9e6" />

<div class="washi">
	<header bind:this={header}>
		<div class="view"><Scene stage={Landscape} onready={begin} /></div>
		<div class="bar">
			<p>{profile.name}</p>
			<nav aria-label="Sections">
				<a href="/">Change flavour</a>
				<a href="#jobs">Pond</a>
				<a href="#harness">Study</a>
				<a href="#stack">Seals</a>
				<a href="#record">Bamboo</a>
				<a href="#contact">Letter</a>
			</nav>
		</div>
		<div class="words" bind:this={words}>
			<h1>I put AI agents to work inside the systems you already run.</h1>
			<p class="lead">
				I’m a forward deployed engineer. I sit down where the work is done, look for a long time, and then
				make few strokes. Ten years of distributed systems guide the hand.
			</p>
			{#if !still}<button class="again" type="button" onclick={() => view?.again()}>Paint it again</button>{/if}
		</div>
	</header>

	<main id="main" tabindex="-1">
		<section id="jobs">
			<div class="opening">
				<div class="say">
					<h2>Four gardens that need tending</h2>
					<p class="lead">
						Take down a slip. The pond below shows the whole system, one brush stroke at a time.
					</p>
				</div>
				<div class="beside stream"><Ink scene={stream} /></div>
			</div>

			<div class="twig"><Ink scene={twig} pace={3} /></div>
			<div class="slips">
				{#each desk.jobs as job, i (job.id)}
					<!-- Earlier slips lie on top, so threads from a second row pass behind them. -->
					<button type="button" style:z-index={4 - i} aria-pressed={desk.job === job} onclick={() => desk.pick(job)}>
						<span>{job.problem}</span>
						<svg viewBox="0 0 100 100" aria-hidden="true"
							><path d={stone(i + 80)} fill="#d5321f" /><path d="M27 52L44 70L75 31" fill="none" stroke="#fff" stroke-width="10" /></svg
						>
					</button>
				{/each}
			</div>

			<div class="pond"><SystemScene stage={InkPond} font={'700 18px "Shippori Mincho"'} {desk} /></div>
			<div class="tale">
				<div class="line" aria-live="polite"><Stack options={desk.lines} value={desk.line} /></div>
				<Steps {desk} word="Stroke" />
			</div>
			<p class="note">
				Each circle is a technology, and each stroke is a connection. The koi are data. They always swim the way
				the data goes.
			</p>
		</section>

		<div class="branch" aria-hidden="true"><Ink scene={branch} /></div>

		<section id="harness" class="under">
			<h2>Four treasures on the desk</h2>
			<p class="lead">
				A painter has paper, brush, inkstone and ink stick. An AI agent has a harness: everything around the model
				that decides what it sees, what it may do, and how anyone finds out it was wrong. Put a treasure away and see
				what the same hand paints.
			</p>
			<Study />
		</section>

		<section id="stack">
			<div class="opening turned">
				<div class="say">
					<h2>Thirty-seven seals</h2>
					<p class="lead">A seal says: I have worked with this, and I put my name to it.</p>
				</div>
				<div class="beside"><Ink scene={orchid} /></div>
			</div>
			<Seals />
		</section>

		<section id="record">
			<div class="say">
				<h2>Bamboo grows by the segment</h2>
				<p class="lead">Each joint is a place I worked, with the newest at the top.</p>
			</div>
			<Stalk />
		</section>

		<section id="contact">
			<div class="letter">
				<div class="face"><Portrait /></div>
				<div class="say">
					<h2>A letter, with room for yours</h2>
					<p>
						I’m Jarosław, or Jaro. I picked up Java more than ten years ago, and have built production systems for
						banks, startups and much in between ever since.
					</p>
					<p>
						A hand that stops practising forgets. My <a href={profile.links.Udemy}>Udemy profile</a> shows what I’m
						studying now.
					</p>
					<p>If something in your garden has stopped growing, write to me.</p>
					<div class="sign">
						<p>Jaro</p>
						<svg viewBox="0 0 100 100" aria-hidden="true">
							<path d={stone(7)} fill="#d5321f" />
							<path d={stone(8)} fill="none" stroke="#eef1ef" stroke-width="3" transform="translate(9 9) scale(0.82)" />
							<path d="M36 28H66M56 28V60Q56 74 42 73Q31 72 31 60" fill="none" stroke="#fff" stroke-width="9" />
						</svg>
						<div class="flourish"><Ink scene={flourish} pace={1.2} /></div>
					</div>
					<div class="links">
						<a class="main" href={profile.links.LinkedIn}>
							<svg viewBox="0 0 320 100" preserveAspectRatio="none" aria-hidden="true"><path d={stone(12, 320)} fill="#d5321f" /></svg>
							<span>Write to me on LinkedIn</span>
						</a>
						<a href={profile.links.GitHub}>GitHub</a>
						<a href={profile.links.Facebook}>Facebook</a>
					</div>
				</div>
			</div>
		</section>
		<div class="farewell" aria-hidden="true"><Ink scene={farewell} /></div>
	</main>
</div>

<style>
	:global(body:has(.washi)) {
		/* Washi: a cool sheet with the faint grain of its fibres */
		background: #e6e9e6
			url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='420' height='420'%3E%3Cfilter id='p' x='0' y='0' width='100%25' height='100%25'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.018 .28' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .08 0 0 0 0 .12 0 0 0 0 .14 0 0 0 .15 -.05'/%3E%3C/filter%3E%3Crect width='420' height='420' filter='url(%23p)'/%3E%3C/svg%3E");
	}
	.washi {
		font-family: 'Shippori Mincho', Georgia, serif;
		font-size: clamp(1.13rem, 1.03rem + 0.4vw, 1.34rem);
		font-weight: 500;
		line-height: 1.62;
		color: #14181c;
		overflow-x: clip;
	}
	h1,
	h2,
	.washi :global(h3) {
		font-family: 'Yuji Boku', serif;
		font-weight: 400;
		letter-spacing: -0.025em;
		text-wrap: balance;
	}
	h1 {
		font-size: clamp(2.15rem, 1.35rem + 3.3vw, 4.4rem);
		line-height: 1.12;
	}
	h2 {
		font-size: clamp(2.1rem, 1.5rem + 2.7vw, 4rem);
		line-height: 1.12;
	}
	.washi :global(h3) {
		font-size: clamp(1.55rem, 1.35rem + 0.9vw, 2.1rem);
		line-height: 1.2;
	}
	.lead {
		max-width: 32em;
		margin-top: 1.1rem;
		font-size: 1.1em;
	}
	a {
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.25em;
	}
	a:hover {
		text-decoration-thickness: 2px;
	}
	header {
		position: relative;
		display: flex;
		flex-direction: column;
		min-height: 100svh;
		/* Room below the words for the water and the boat, or for the whole view on a phone. */
		padding-bottom: clamp(11.5rem, 33rem - 23vw, 25rem);
		isolation: isolate;
	}
	.view {
		position: absolute;
		inset: 0;
		z-index: -1;
	}
	.bar {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 0.2rem 2rem;
		padding: 1.2rem var(--spacing-gutter);
	}
	.bar p {
		font-weight: 700;
	}
	nav {
		display: flex;
		flex-wrap: wrap;
		gap: 0 1.5rem;
	}
	nav a {
		padding-block: 0.15rem;
		text-decoration: none;
	}
	nav a:hover {
		text-decoration: underline;
	}
	.words {
		width: min(41rem + 5vw, 100% - 2 * var(--spacing-gutter));
		margin: clamp(0.75rem, 5.5svh, 6rem) var(--spacing-gutter) 0;
	}
	.again {
		margin-top: 1.4rem;
		padding: 0.35rem 0.1rem;
		font-weight: 700;
		border-bottom: 2px solid #14181c;
	}
	.again:hover {
		color: #2b4a6f;
		border-color: #2b4a6f;
	}
	section {
		max-width: 92rem;
		margin-inline: auto;
		padding: clamp(3rem, 7vw, 7rem) var(--spacing-gutter);
	}
	.opening {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 1rem clamp(2rem, 6vw, 6rem);
	}
	.turned {
		flex-direction: row-reverse;
		margin-bottom: clamp(2.5rem, 6vw, 5rem);
	}
	/* The waterfall runs on past the margin. */
	.stream {
		margin-right: calc(-1 * var(--spacing-gutter));
	}
	.opening .say {
		flex: 1 1 24rem;
		min-width: min(100%, 15rem);
	}
	.beside {
		flex: 1.25 1 20rem;
		min-width: min(100%, 15rem);
		height: clamp(14rem, 28vw, 25rem);
	}
	#jobs {
		padding-top: clamp(1rem, 3vw, 3rem);
	}
	.twig {
		height: 4.5rem;
		margin: clamp(2rem, 5vw, 4rem) calc(-1 * var(--spacing-gutter)) 0;
	}
	/* Paper slips on threads. The chosen one carries a seal. */
	.slips {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 9.5rem), 1fr));
		gap: 0 clamp(1rem, 4vw, 4rem);
		max-width: 74rem;
		margin-inline: auto;
	}
	.slips button {
		position: relative;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		gap: 1rem;
		min-height: 13.5rem;
		margin-top: 2.6rem;
		padding: 1.9rem 1.15rem 1rem;
		text-align: left;
		font-size: 1.1em;
		font-weight: 700;
		line-height: 1.38;
		background: linear-gradient(100deg, #f7f9f7, #eceeed);
		box-shadow: 0 10px 16px -8px rgb(20 24 28 / 0.35);
		transform-origin: 50% -4.5rem;
		rotate: -0.9deg;
		transition: rotate 0.6s;
	}
	.slips button:nth-child(2n) {
		margin-top: 4.2rem;
		rotate: 0.8deg;
	}
	/* The thread, and the hole it goes through */
	.slips button::before {
		content: '';
		position: absolute;
		left: 50%;
		bottom: calc(100% - 0.8rem);
		width: 1.5px;
		height: 5.8rem;
		background: #14181c;
	}
	.slips button:nth-child(2n)::before {
		height: 7.4rem;
	}
	.slips button::after {
		content: '';
		position: absolute;
		left: calc(50% - 0.25rem);
		top: 0.6rem;
		width: 0.55rem;
		height: 0.55rem;
		border-radius: 50%;
		background: #14181c;
	}
	.slips button:hover {
		rotate: 1.6deg;
	}
	.slips svg {
		align-self: flex-end;
		width: 2.9rem;
		opacity: 0;
		transform: scale(1.5) rotate(9deg);
		transition:
			opacity 0.15s,
			transform 0.3s;
	}
	.slips [aria-pressed='true'] svg {
		opacity: 1;
		transform: rotate(4deg);
	}
	.pond {
		height: clamp(34rem, 58vw, 44rem);
		margin: clamp(1.5rem, 4vw, 3rem) calc(-0.75 * var(--spacing-gutter)) 0;
	}
	.tale {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 1.25rem 3rem;
		margin-top: 1.25rem;
	}
	.line {
		flex: 1 1 24rem;
		min-width: min(100%, 14rem);
		max-width: 34em;
		font-size: 1.18em;
		font-weight: 700;
		line-height: 1.5;
	}
	.tale :global(.steps) {
		gap: 0.4rem 1.4rem;
	}
	.tale :global(.steps button) {
		padding: 0.3rem 0.1rem;
		border-bottom: 3px solid rgb(20 24 28 / 0.25);
	}
	.tale :global(.steps .done) {
		border-color: #14181c;
	}
	.tale :global(.steps [aria-current]) {
		font-weight: 700;
		color: #b32413;
		border-color: #d5321f;
	}
	.note {
		max-width: 38em;
		margin-top: 1.5rem;
	}
	.branch {
		height: clamp(15rem, 34vw, 36rem);
	}
	.under {
		padding-top: clamp(1rem, 3vw, 3rem);
	}
	#record {
		padding-bottom: 0;
	}
	.letter {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		gap: 2.5rem clamp(2.5rem, 9vw, 9rem);
		padding-top: clamp(1rem, 5vw, 5rem);
	}
	.face {
		flex: 0 1 25rem;
	}
	.letter .say {
		flex: 1 1 24rem;
		min-width: min(100%, 15rem);
		max-width: 38rem;
	}
	.letter .say > p {
		margin-top: 1.3rem;
	}
	.sign {
		display: grid;
		grid-template-columns: auto auto;
		justify-content: start;
		align-items: center;
		column-gap: 1.6rem;
		margin-top: 2.4rem;
	}
	.sign p {
		font-family: 'Yuji Boku', serif;
		font-size: clamp(3.6rem, 3rem + 2.5vw, 5.4rem);
		line-height: 1;
		rotate: -4deg;
	}
	.sign svg {
		width: 4rem;
		rotate: 5deg;
	}
	.flourish {
		grid-column: 1 / -1;
		width: min(100%, 18rem);
		height: 3rem;
		margin-top: -0.4rem;
	}
	.links {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 1rem 2rem;
		margin-top: 2rem;
	}
	.main {
		position: relative;
		display: block;
		padding: 1.15rem 1.9rem 1.25rem;
		font-weight: 700;
		color: #fff;
		text-decoration: none;
	}
	.main svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		transition: filter 0.2s;
	}
	.main:hover svg {
		filter: brightness(0.88);
	}
	.main span {
		position: relative;
	}
	.farewell {
		height: clamp(13rem, 30vw, 26rem);
	}
	/* The base styles shorten every transition; here there should be none at all. */
	@media (prefers-reduced-motion: reduce) {
		.washi,
		.washi :global(*),
		.washi :global(*::before),
		.washi :global(*::after) {
			transition-property: none !important;
		}
	}
</style>
