<script lang="ts">
	import { onMount } from 'svelte';
	import Boiler from '#lib/components/steampunk/Boiler.svelte';
	import Cogs from '#lib/components/steampunk/Cogs.svelte';
	import Levers from '#lib/components/steampunk/Levers.svelte';
	import Plates from '#lib/components/steampunk/Plates.svelte';
	import Scene from '#lib/components/Scene.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import Stack from '#lib/components/Stack.svelte';
	import Steps from '#lib/components/Steps.svelte';
	import SystemScene from '#lib/components/SystemScene.svelte';
	import { profile } from '#lib/data/content.ts';
	import photo from '#lib/jaro.webp';
	import { Desk } from '#lib/runner.svelte.ts';
	import { Engine } from '#lib/themes/steampunk.ts';
	import { PipeWorks } from '#lib/themes/steampunk-pipes.ts';
	import { voice } from '#lib/voices/steampunk.ts';

	const desk = new Desk(voice);
	const orders = ['Dead slow', 'Half speed', 'Full steam'];

	let hero: HTMLElement;
	let bay: HTMLElement;
	let engine: Engine | undefined;
	let steam = $state(25);
	let running = $state(true);
	let still = $state(true);
	const order = $derived(orders[steam < 34 ? 0 : steam < 75 ? 1 : 2]);

	/** The engine stands in the empty bay beside the words, or below them when there is no room. */
	function ready(e: Engine) {
		engine = e;
		e.measure = () => {
			const [h, b] = [hero.getBoundingClientRect(), bay.getBoundingClientRect()];
			return { x: b.left - h.left, y: b.top - h.top, w: b.width, h: b.height };
		};
	}

	onMount(() => {
		still = matchMedia('(prefers-reduced-motion: reduce)').matches;
		let y = scrollY;
		const turn = () => {
			engine?.nudge(scrollY - y);
			y = scrollY;
		};
		addEventListener('scroll', turn, { passive: true });
		return () => removeEventListener('scroll', turn);
	});
</script>

<Seo path="/steampunk" color="#12332f" />

<div class="steam">
	<header bind:this={hero}>
		<div class="scene"><Scene stage={Engine} font="900 20px Besley" onready={ready} /></div>
		<div class="bar">
			<p>{profile.name}</p>
			<nav aria-label="Sections">
				<a href="/">Change flavour</a>
				<a href="#jobs">Machines</a>
				<a href="#harness">Boiler</a>
				<a href="#stack">Cogs</a>
				<a href="#record">Works built</a>
				<a href="#contact">Telegram</a>
			</nav>
		</div>
		<div class="hall">
			<div class="pitch">
				<h1>I put AI agents to work inside the systems you already run.</h1>
				<p class="text-lead">
					I’m a forward deployed engineer. I come down to your engine room with ten years of
					distributed systems behind me, couple the new machinery to the old, and stay until both run
					true.
				</p>
				<div class="controls">
					<label class="lever">
						<span class="sr-only">Engine speed</span>
						<input
							type="range"
							min="0"
							max="100"
							step="5"
							bind:value={steam}
							aria-valuetext={order}
							oninput={() => {
								if (!running) engine?.run((running = true));
								engine?.pull(steam / 100);
							}}
						/>
						<svg viewBox="0 0 220 150" aria-hidden="true">
							<path d="M10 146A104 104 0 0 1 210 146Z" fill="#070d0c" />
							<path d="M24 138A90 90 0 0 1 196 138" fill="none" stroke="#c9923e" stroke-width="12" />
							<path d="M163 74A90 90 0 0 1 196 138" fill="none" stroke="#b9552e" stroke-width="12" />
							<path d="M24 138A90 90 0 0 1 196 138" fill="none" stroke="#070d0c" stroke-width="4" stroke-dasharray="2 9" />
							<g class="arm" style:transform="rotate({-62 + steam * 1.24}deg)">
								<path d="M104 140L107 52H113L116 140Z" fill="#84989a" stroke="#070d0c" stroke-width="2" />
								<path d="M108 60V34H112V60Z" fill="#dfeae8" />
								<circle cx="110" cy="24" r="15" fill="#c23b22" stroke="#070d0c" stroke-width="3" />
								<circle cx="105" cy="19" r="4" fill="#ffc9b4" />
							</g>
							<circle cx="110" cy="140" r="15" fill="#c9923e" stroke="#070d0c" stroke-width="3" />
							<circle cx="110" cy="140" r="5" fill="#070d0c" />
						</svg>
					</label>
					<div class="said">
						<p class="hint">Pull the lever.</p>
						<p class="order"><Stack options={orders} value={order} /></p>
						{#if !still}
							<button
								type="button"
								onclick={() => {
									running = !running;
									engine?.run(running);
								}}><Stack options={['Stop the engine', 'Start the engine']} value={running ? 'Stop the engine' : 'Start the engine'} /></button
							>
						{/if}
					</div>
				</div>
			</div>
			<div class="bay" bind:this={bay}></div>
		</div>
	</header>

	<main id="main" tabindex="-1">
		<section id="jobs">
			<div class="inner">
				<h2>Four levers, four broken machines</h2>
				<p class="text-lead">
					Throw one, and the engine that mends it bolts itself together. These are example designs, not
					clients’ systems.
				</p>
				<div class="cabin">
					<Levers {desk} />
					<div class="works"><SystemScene stage={PipeWorks} font="700 15px Besley" {desk} /></div>
					<div class="plate">
						<i></i><i></i><i></i><i></i>
						<Steps {desk} word="Stage" />
						<div class="line" aria-live="polite"><Stack options={desk.lines} value={desk.line} /></div>
					</div>
				</div>
				<p class="legend">
					Each gauge is a technology, and its needle climbs once it is under steam. What runs through the
					glass is data, on its way from one to the next.
				</p>
			</div>
		</section>

		<section id="harness">
			<div class="inner">
				<h2>An agent without a harness is a boiler without valves</h2>
				<p class="text-lead">
					The harness is everything fitted around an AI model that decides what it sees, what it may do,
					and how anyone learns it was wrong. Shut a valve and watch the needle.
				</p>
				<Boiler />
			</div>
		</section>

		<section id="stack">
			<div class="inner">
				<h2>Thirty-seven cogs I know by touch</h2>
				<Cogs />
			</div>
		</section>

		<section id="record">
			<div class="inner">
				<h2>Engines I helped build</h2>
				<Plates />
			</div>
		</section>

		<section id="contact">
			<div class="inner wire">
				<div class="porthole">
					<img src={photo} alt={profile.name} width="900" height="900" loading="lazy" />
					{#each [0, 45, 90, 135, 180, 225, 270, 315] as a (a)}<i style:--a="{a}deg" aria-hidden="true"></i>{/each}
				</div>
				<div class="telegram">
					<h2>Telegram</h2>
					<p class="from"><span>From Jaro, engine room</span> <span>To you, wherever the noise is</span></p>
					<div class="strips">
						<p><span>Jarosław Krzemiński here, Jaro is quicker, stop.</span></p>
						<p><span>Took up Java more than ten years ago, stop.</span></p>
						<p><span>Production systems built since for banks, startups and most sizes between, stop.</span></p>
						<p>
							<span>Still an apprentice at heart, see <a href={profile.links.Udemy}>my Udemy profile</a> for what I’m studying, stop.</span>
						</p>
						<p><span>If your machine knocks, send word, I never stop.</span></p>
					</div>
					<p class="reply">
						<a class="main" href={profile.links.LinkedIn}>Wire me on LinkedIn</a>
						<a href={profile.links.GitHub}>GitHub</a>
						<a href={profile.links.Facebook}>Facebook</a>
					</p>
				</div>
			</div>
		</section>
	</main>
</div>

<style>
	:global(body:has(.steam)) {
		background: #0d1716;
	}
	.steam {
		--cream: #f5ead0;
		--soot: #0d1716;
		--copper: #b9552e;
		--brass-flat: #c9923e;
		--brass: linear-gradient(#efc478, #d09a45 45%, #c08a38);
		font-family: 'Besley', Georgia, serif;
		color: var(--cream);
	}
	h1,
	h2,
	.steam :global(h3) {
		font-family: 'Besley', Georgia, serif;
		font-weight: 900;
		letter-spacing: -0.02em;
		text-wrap: balance;
	}
	h1 {
		font-size: clamp(2.05rem, min(11.5cqi, 9.5svh), 4.9rem);
		line-height: 1.02;
	}
	h2 {
		font-size: clamp(1.95rem, 1.2rem + 3.3vw, 4.1rem);
		line-height: 1.04;
	}
	.steam :global(h3) {
		font-size: clamp(1.35rem, 1.15rem + 0.8vw, 1.8rem);
		line-height: 1.15;
	}
	.text-lead {
		max-width: 36em;
		margin-top: 1.1rem;
		font-size: clamp(1.12rem, 1.02rem + 0.45vw, 1.4rem);
		line-height: 1.45;
	}
	a {
		text-underline-offset: 0.22em;
	}
	header {
		position: relative;
		display: flex;
		flex-direction: column;
		min-height: 100svh;
		overflow: clip;
		isolation: isolate;
		background: #12332f;
	}
	.scene {
		position: absolute;
		inset: 0;
		z-index: -1;
	}
	.bar {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: 0.1rem 2rem;
		padding: 0.75rem var(--spacing-gutter) 0.85rem;
		background: linear-gradient(#1a2927, #0d1716);
		border-bottom: 4px solid var(--copper);
	}
	.bar p {
		font-weight: 800;
	}
	nav {
		display: flex;
		flex-wrap: wrap;
		gap: 0 1.4rem;
	}
	nav a {
		padding-block: 0.2rem;
	}
	nav a:hover {
		color: #f3cf85;
		text-decoration: underline;
	}
	.hall {
		flex: 1;
		display: flex;
		flex-wrap: wrap;
		gap: 1.5rem;
		padding: clamp(1.5rem, 4svh, 3.5rem) var(--spacing-gutter) 2.6rem;
	}
	.pitch {
		flex: 1.15 1 33rem;
		align-self: center;
		min-width: 0;
		max-width: 46rem;
		/* Keeps the words off the rail along the floor. */
		padding-bottom: 1.8rem;
		container-type: inline-size;
	}
	.bay {
		flex: 1 1 25rem;
		min-width: 0;
		min-height: clamp(19rem, 104vw, 36rem);
		margin-right: calc(-0.75 * var(--spacing-gutter));
	}
	.controls {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		gap: 0.75rem 1.75rem;
		margin-top: 1.6rem;
	}
	.lever {
		position: relative;
		width: 13.5rem;
		border-radius: 7rem 7rem 0.5rem 0.5rem;
	}
	.lever:has(:focus-visible) {
		outline: 4px solid var(--cream);
		outline-offset: 4px;
	}
	/* The real slider lies over the drawing, as tall as the lever is. */
	.lever input {
		position: absolute;
		inset: 0;
		z-index: 1;
		width: 100%;
		height: 100%;
		margin: 0;
		opacity: 0;
		cursor: grab;
	}
	.lever input:active {
		cursor: grabbing;
	}
	.lever svg {
		display: block;
		width: 100%;
		overflow: visible;
	}
	.arm {
		transform-origin: 110px 140px;
		transition: transform 0.25s cubic-bezier(0.3, 0, 0.3, 1.4);
	}
	.said {
		line-height: 1.3;
	}
	.order {
		font-size: 1.5rem;
		font-weight: 900;
		color: #f3cf85;
	}
	.said button {
		margin-top: 0.5rem;
		padding: 0.45rem 1rem 0.55rem;
		font-weight: 700;
		background: #0d1716;
		border: 2px solid var(--brass-flat);
		border-radius: 0.4rem;
	}
	.said button:hover {
		background: #275b53;
	}
	section {
		position: relative;
		padding: clamp(4.5rem, 9vw, 8rem) var(--spacing-gutter) clamp(3.5rem, 8vw, 7rem);
	}
	/* An iron girder between one room and the next */
	section::before {
		content: '';
		position: absolute;
		inset: 0 0 auto;
		height: 1.7rem;
		background:
			radial-gradient(circle at 45% 42%, #f2a37c 0 1.5px, #b9552e 2px 5px, #2c0f05 5.5px 6.5px, transparent 7px) 0 50% / 2.6rem 1.7rem repeat-x,
			linear-gradient(#cf6b41 0 3px, #7d3417 3px calc(100% - 4px), #3a1508 calc(100% - 4px));
	}
	.inner {
		max-width: 82rem;
		margin-inline: auto;
	}
	#jobs {
		background: #0d1716;
	}
	/* The signal box: levers above, pipework on the wall, and a plate that says what happens */
	.cabin {
		margin-top: 2.2rem;
	}
	.works {
		/* Taller when narrow, because the system then runs from top to bottom. */
		height: clamp(39rem, 56rem - 30vw, 50rem);
		margin-top: 1rem;
		background:
			radial-gradient(circle, #2b625a 0 2px, #091513 2.5px 3.5px, transparent 4px) 0 0 / 2.4rem 9rem,
			linear-gradient(rgb(0 0 0 / 0.35) 2px, transparent 2px) 0 4rem / 100% 9rem,
			radial-gradient(ellipse at 50% 40%, #1d4a44, #12332f 75%);
		border: 5px solid #33504b;
		border-bottom: 0;
		border-radius: 0.8rem 0.8rem 0 0;
	}
	.plate {
		position: relative;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 1rem 2rem;
		padding: 1.5rem clamp(2.1rem, 4vw, 3rem) 1.7rem;
		color: #17100a;
		background:
			repeating-linear-gradient(0deg, rgb(255 255 255 / 0.05) 0 1px, transparent 1px 3px),
			linear-gradient(100deg, #cf9c48, #edc67e 28%, #d5a350 55%, #e6b968 80%, #c9963f);
		border-radius: 0 0 0.8rem 0.8rem;
	}
	.plate > i {
		position: absolute;
		width: 0.85rem;
		height: 0.85rem;
		border-radius: 50%;
		background:
			linear-gradient(40deg, transparent 42%, #2f1c06 43% 57%, transparent 58%),
			radial-gradient(circle at 35% 30%, #fff0cc, #a5701f);
	}
	.plate > i:nth-of-type(odd) {
		left: 0.7rem;
	}
	.plate > i:nth-of-type(even) {
		right: 0.7rem;
	}
	.plate > i:nth-of-type(-n + 2) {
		top: 0.7rem;
	}
	.plate > i:nth-of-type(n + 3) {
		bottom: 0.7rem;
	}
	.line {
		flex: 1 1 24rem;
		min-width: min(100%, 11rem);
		font-size: clamp(1.1rem, 1rem + 0.5vw, 1.4rem);
		font-weight: 700;
		line-height: 1.3;
		text-shadow: 0 1px 0 rgb(255 240 204 / 0.6);
	}
	.plate :global(.steps button) {
		padding: 0.4rem 0.85rem 0.5rem;
		font-weight: 700;
		border: 2px solid #17100a;
		border-radius: 0.35rem;
	}
	.plate :global(.steps .done) {
		color: var(--cream);
		background: #1d4a44;
	}
	.plate :global(.steps [aria-current]) {
		background: #8f2f12;
	}
	.legend {
		max-width: 44em;
		margin-top: 1.2rem;
	}
	#harness {
		background:
			linear-gradient(rgb(255 180 100 / 0.06), transparent 40%),
			#17211f
				url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='96' height='64' fill='none' stroke='%230d1716' stroke-width='3'%3E%3Cpath d='M0 1H96M0 33H96M24 1V33M72 33V64'/%3E%3C/svg%3E");
	}
	#stack {
		background: linear-gradient(#1d4a44, #12332f);
	}
	/* White tiles, as in a works entrance, so that the dark plates stand out. */
	#record {
		color: var(--soot);
		background:
			linear-gradient(rgb(29 74 68 / 0.14) 2px, transparent 2px) 0 1.7rem / 100% 3.4rem,
			repeating-linear-gradient(90deg, rgb(29 74 68 / 0.14) 0 2px, transparent 2px 6.8rem),
			#e8ebe0;
	}
	#contact {
		background: radial-gradient(ellipse at 25% 45%, #1d4a44, #0d1716 70%);
	}
	.wire {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 2.5rem clamp(2rem, 5vw, 5rem);
	}
	.porthole {
		position: relative;
		flex: 0 1 25rem;
		width: min(100%, 25rem);
		aspect-ratio: 1;
		padding: clamp(1.8rem, 8%, 2.7rem);
		border-radius: 50%;
		background: conic-gradient(from 210deg, #c9923e, #ffe6b0, #c9923e, #80521a, #c9923e, #ffe0a0, #b07c2e, #80521a, #c9923e);
		box-shadow:
			inset 0 0 0 3px #80521a,
			0 0 0 5px #070d0c,
			0 14px 30px rgb(0 0 0 / 0.5);
	}
	.porthole img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
		border-radius: 50%;
		box-shadow: 0 0 0 6px #070d0c;
	}
	/* Bolts, turned round the rim */
	.porthole i {
		position: absolute;
		inset: 0 auto 0 calc(50% - 0.6rem);
		width: 1.2rem;
		pointer-events: none;
		rotate: var(--a);
	}
	.porthole i::before {
		content: '';
		position: absolute;
		top: 1.9%;
		width: 1.2rem;
		height: 1.2rem;
		background: #80521a;
		clip-path: polygon(25% 5%, 75% 5%, 100% 50%, 75% 95%, 25% 95%, 0 50%);
	}
	.telegram {
		flex: 1 1 26rem;
		min-width: 0;
		max-width: 42rem;
		padding: clamp(1.4rem, 4vw, 2.75rem);
		color: #17211f;
		background: #cfdcd2;
		box-shadow:
			inset 0 0 0 0.5rem #cfdcd2,
			inset 0 0 0 calc(0.5rem + 2px) #1d4a44,
			0 14px 30px rgb(0 0 0 / 0.45);
	}
	.from {
		display: flex;
		flex-wrap: wrap;
		gap: 0.2rem 2rem;
		margin-top: 0.7rem;
		padding-bottom: 0.7rem;
		font-weight: 600;
		border-bottom: 2px solid #1d4a44;
	}
	/* The message comes off the machine as tape, and is cut and pasted down. */
	.strips {
		display: grid;
		gap: 0.75rem;
		margin-top: 1.3rem;
		font-size: 1.08em;
		font-weight: 600;
		line-height: 1.95;
	}
	.strips > p > span {
		padding: 0.16em 0.55em 0.22em;
		background: #fffdf4;
		box-shadow: 0 1px 2px rgb(13 23 22 / 0.4);
		box-decoration-break: clone;
		-webkit-box-decoration-break: clone;
	}
	.strips p:nth-child(even) {
		transform: rotate(-0.5deg);
	}
	.strips a,
	.reply a:not(.main) {
		text-decoration: underline;
	}
	.reply {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.9rem 1.6rem;
		margin-top: 1.7rem;
		font-weight: 700;
	}
	.main {
		padding: 0.85rem 1.6rem 1rem;
		font-size: 1.12em;
		font-weight: 800;
		color: #fff;
		background: #a34320;
		border-radius: 0.5rem;
		box-shadow:
			inset 0 0 0 2px #f2a37c,
			0 5px 0 #4d1b0b;
	}
	.main:hover {
		background: #8f3716;
	}
	.main:active {
		transform: translateY(4px);
		box-shadow:
			inset 0 0 0 2px #f2a37c,
			0 1px 0 #4d1b0b;
	}
	@media (prefers-reduced-motion: reduce) {
		/* The site shortens transitions rather than dropping them, which makes type settle level by level after a resize. */
		.steam,
		.steam :global(*) {
			transition-property: none !important;
		}
	}
</style>
