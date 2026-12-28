<script lang="ts">
	import { onMount } from 'svelte';
	import Console from '#lib/components/cyberpunk/Console.svelte';
	import Deck from '#lib/components/cyberpunk/Deck.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import Stack from '#lib/components/Stack.svelte';
	import Steps from '#lib/components/Steps.svelte';
	import Sweep from '#lib/components/Sweep.svelte';
	import SystemScene from '#lib/components/SystemScene.svelte';
	import { profile, record, techs } from '#lib/data/content.ts';
	import photo from '#lib/jaro.webp';
	import { Desk } from '#lib/runner.svelte.ts';
	import { Block } from '#lib/themes/block.ts';
	import { voice } from '#lib/voices/cyberpunk.ts';
	import type { City } from '#lib/themes/city.ts';

	let hero: HTMLElement;
	let view: HTMLCanvasElement;
	let city: City | undefined;
	let running = $state(false);
	let paused = $state(false);

	let breached = $state(0);
	const desk = new Desk(voice);
	const ticker = techs.map((t) => t.name);

	onMount(() => {
		const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
		let gone = false;
		const cleanup: (() => void)[] = [];

		(async () => {
			// The 3D library is only fetched here, so the other flavours never pay for it.
			const [{ City }] = await Promise.all([import('#lib/themes/city.ts'), document.fonts.load('700 46px Tektur')]);
			if (gone) return;
			try {
				city = new City(view, still);
			} catch {
				return; // No WebGL. The painted skyline behind the canvas stays.
			}
			const c = city;
			const size = new ResizeObserver(() => c.resize(hero.clientWidth, hero.clientHeight));
			size.observe(hero);
			const seen = new IntersectionObserver(([e]) => c.setVisible(e.isIntersecting));
			seen.observe(hero);
			const steer = (e: PointerEvent) => c.steer((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
			let y = scrollY;
			const push = () => {
				c.push(Math.abs(scrollY - y) / 160);
				y = scrollY;
			};
			addEventListener('pointermove', steer, { passive: true });
			addEventListener('scroll', push, { passive: true });
			view.classList.add('on');
			running = !still;
			cleanup.push(() => {
				size.disconnect();
				seen.disconnect();
				removeEventListener('pointermove', steer);
				removeEventListener('scroll', push);
				c.destroy();
			});
		})();

		return () => {
			gone = true;
			cleanup.forEach((fn) => fn());
		};
	});
</script>

<Seo path="/cyberpunk" color="#160a2b" />

<div class="cyber">
	<header bind:this={hero}>
		<svg class="skyline" viewBox="0 0 1200 600" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
			<rect width="1200" height="600" fill="#1c0838" />
			<rect y="260" width="1200" height="340" fill="#a8155a" />
			<circle cx="600" cy="300" r="120" fill="#ffb01f" />
			<path
				d="M0 600V210H90V290H150V130H240V330H300V240H380V390H460V320H520V420H680V330H740V380H830V200H900V310H970V120H1070V270H1200V600Z"
				fill="#160a2b"
			/>
		</svg>
		<canvas bind:this={view} aria-hidden="true"></canvas>
		<div class="bar">
			<p>{profile.name}</p>
			<nav aria-label="Sections">
				<a href="/">Change flavour</a>
				<a href="#jobs">Jobs</a>
				<a href="#harness">Harness</a>
				<a href="#stack">Stack</a>
				<a href="#record">Track record</a>
				<a href="#contact">Contact</a>
			</nav>
		</div>
		<div class="pitch">
			<h1><span class="glitch" data-text="I put AI agents to work inside the systems you already run."
					>I put AI agents to work inside the systems you already run.</span
				></h1>
			<div class="lead">
				<p class="text-lead">
					I’m a forward deployed engineer. I go in where the wiring is ten years deep, connect agents
					to what’s already there, and stay until they hold.
				</p>
				{#if running}
					<button
						type="button"
						onclick={() => {
							paused = !paused;
							city?.setPaused(paused);
						}}>{paused ? 'Resume the flight' : 'Hold the flight'}</button
					>
				{/if}
			</div>
		</div>
		<div class="tape" aria-hidden="true">
			<div class={{ paused }}>
				{#each [0, 1] as copy (copy)}
					<span>{#each ticker as name (name)}<i>{name}</i>{/each}</span>
				{/each}
			</div>
		</div>
	</header>

	<main id="main" tabindex="-1">
		<section id="jobs">
			<h2>Four calls on hold</h2>
			<div class="calls">
				{#each desk.jobs as job (job.id)}
					<button type="button" aria-pressed={desk.job === job} onclick={() => desk.pick(job)}>
						<svg viewBox="0 0 24 24" aria-hidden="true"
							><path
								d="M5 3L9 3L11 8L8.5 10Q10.5 14 14 15.5L16 13L21 15V19Q21 21 19 21Q3 20 3 5Q3 3 5 3Z"
							/></svg
						>{job.problem}
					</button>
				{/each}
			</div>
			<div class="block"><SystemScene stage={Block} font="600 16px Tektur" {desk} /></div>
			<div class="subtitle">
				<Steps {desk} />
				<div class="line" aria-live="polite"><Stack options={desk.lines} value={desk.line} /></div>
			</div>
		</section>

		<section id="harness" class={['guard', { breached: breached > 0 }]} style:--breach={breached}>
			<div class="inner">
				<h2>Kill the harness. See what gets out.</h2>
				<p class="text-lead">
					The harness is everything around a model that decides what it sees, what it may do, and how
					anyone finds out it was wrong. Throw a breaker and run the same agent without it.
				</p>
				{#key breached}
					<div class="siren" aria-hidden="true"></div>
				{/key}
				<Console bind:breached />
			</div>
		</section>

		<section id="stack">
			<div class="inner">
				<h2>My deck, fully loaded</h2>
				<Deck />
			</div>
		</section>

		<section id="record" class="yellow">
			<h2>Stops on the line so far</h2>
			<Sweep label="Track record, latest first">
				<ol>
					{#each record as job (job.place)}
						<li>
							<p class="years">{job.years}</p>
							<span class="stop" aria-hidden="true"></span>
							<h3>{job.place}</h3>
							<p class="role">{job.role}</p>
							<p>{job.text}</p>
						</li>
					{/each}
				</ol>
			</Sweep>
		</section>

		<section id="contact">
			<div class="call">
				<img src={photo} alt={profile.name} width="900" height="900" loading="lazy" />
				<div class="hud">
					<h2>Jaro is calling</h2>
					<p class="text-lead">
						Jarosław, if you want it in full. I started in Java more than ten years ago, and have since
						built production systems for banks, startups and most sizes in between.
					</p>
					<p>
						I keep my own firmware current too. My <a href={profile.links.Udemy}>Udemy profile</a> shows
						what I’m studying.
					</p>
					<p class="actions">
						<a class="primary" href={profile.links.LinkedIn}>Pick up on LinkedIn</a>
						<a href={profile.links.GitHub}>GitHub</a>
						<a href={profile.links.Facebook}>Facebook</a>
					</p>
				</div>
			</div>
		</section>
	</main>
</div>

<style>
	:global(body:has(.cyber)) {
		background: #160a2b;
	}
	.cyber {
		--night: #160a2b;
		--plum: #24124a;
		--yellow: #fcee0a;
		--pink: #ff2a6d;
		--cyan: #19e3ff;
		--cut: polygon(0 0, calc(100% - 1.4rem) 0, 100% 1.4rem, 100% 100%, 1.4rem 100%, 0 calc(100% - 1.4rem));
		font-family: 'Saira', system-ui, sans-serif;
		color: #eee9ff;
	}
	h1,
	h2,
	h3 {
		font-family: 'Tektur', sans-serif;
		letter-spacing: 0;
	}
	h1 {
		font-size: clamp(1.9rem, min(8.4cqi, 11svh), 4.7rem);
		font-weight: 800;
		line-height: 1.2;
	}
	h2 {
		font-size: var(--text-title);
		font-weight: 800;
	}
	h3 {
		font-size: var(--text-lead);
		font-weight: 700;
		line-height: 1.2;
	}
	.text-lead {
		line-height: 1.42;
	}
	header {
		position: relative;
		display: flex;
		flex-direction: column;
		min-height: 100svh;
		overflow: clip;
		isolation: isolate;
	}
	.skyline,
	canvas {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		z-index: -2;
	}
	canvas {
		z-index: -1;
		opacity: 0;
		transition: opacity 0.8s;
	}
	canvas:global(.on) {
		opacity: 1;
	}
	.bar {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: 0.2rem 2rem;
		padding: 0.9rem var(--spacing-gutter);
		background: rgb(22 10 43 / 0.82);
	}
	.bar p {
		font-family: 'Tektur', sans-serif;
		font-weight: 700;
	}
	nav {
		display: flex;
		flex-wrap: wrap;
		gap: 0 1.5rem;
	}
	nav a {
		padding-block: 0.2rem;
	}
	nav a:hover {
		color: var(--yellow);
	}
	.pitch {
		margin-top: auto;
		padding: 12rem var(--spacing-gutter) 1.75rem;
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		gap: 1.25rem 2.5rem;
	}
	h1 {
		flex: 2 1 30rem;
		min-width: min(100%, 15rem);
	}
	.pitch {
		container-type: inline-size;
	}
	.glitch {
		position: relative;
		padding: 0.02em 0.28em 0.08em;
		background: var(--yellow);
		color: var(--night);
		box-decoration-break: clone;
		-webkit-box-decoration-break: clone;
	}
	h1 {
		animation: tear 7s 0.2s infinite steps(1);
	}
	/* Slices of the headline jump sideways for a moment, then it holds still for seconds. */
	@keyframes tear {
		0%,
		5%,
		100% {
			transform: none;
			clip-path: none;
			filter: none;
		}
		1% {
			transform: translateX(-14px) skewX(-6deg);
			clip-path: polygon(0 0, 100% 0, 100% 34%, 0 34%, 0 52%, 100% 52%, 100% 100%, 0 100%);
			filter: drop-shadow(10px 0 0 #ff2a6d) drop-shadow(-10px 0 0 #19e3ff);
		}
		2% {
			transform: translateX(10px);
			clip-path: polygon(0 0, 100% 0, 100% 12%, 0 12%, 0 26%, 100% 26%, 100% 78%, 0 78%);
			filter: drop-shadow(-14px 0 0 #ff2a6d);
		}
		3% {
			transform: translateX(-4px) skewX(3deg);
			filter: drop-shadow(6px 0 0 #19e3ff);
			clip-path: none;
		}
		4% {
			transform: translateX(3px);
			clip-path: polygon(0 18%, 100% 18%, 100% 100%, 0 100%);
			filter: none;
		}
	}
	.lead {
		flex: 1 1 21rem;
		min-width: min(100%, 15rem);
		padding: 1.1rem 1.4rem 1.3rem;
		background: rgb(22 10 43 / 0.88);
		clip-path: var(--cut);
	}
	.lead button {
		margin-top: 0.8rem;
		color: var(--cyan);
		text-decoration: underline;
		text-underline-offset: 0.25em;
	}
	.tape {
		overflow: hidden;
		background: var(--pink);
		color: var(--night);
		font-family: 'Tektur', sans-serif;
		font-weight: 700;
		white-space: nowrap;
	}
	.tape div {
		display: flex;
		width: max-content;
		animation: roll 60s linear infinite;
	}
	.tape .paused {
		animation-play-state: paused;
	}
	.tape span {
		display: flex;
		padding-block: 0.4rem;
	}
	.tape i {
		font-style: normal;
		padding-inline: 1.1rem;
		border-right: 0.5rem solid var(--night);
	}
	@keyframes roll {
		to {
			transform: translateX(-50%);
		}
	}
	section {
		position: relative;
		padding: var(--spacing-section) var(--spacing-gutter);
	}
	.inner {
		position: relative;
		max-width: 82rem;
		margin-inline: auto;
	}
	section .text-lead {
		margin-top: 1rem;
		max-width: 38em;
	}
	/* The jobs: the city block fills the window, with calls above and subtitles below. */
	#jobs {
		padding-inline: 0;
		padding-bottom: 0;
		background: radial-gradient(circle at 50% 60%, #3d1470, #160a2b 65%);
	}
	#jobs h2 {
		padding-inline: var(--spacing-gutter);
		color: var(--cyan);
	}
	.calls {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
		gap: 0.6rem;
		padding: 1.75rem var(--spacing-gutter) 0;
	}
	.calls button {
		display: flex;
		align-items: center;
		gap: 0.9rem;
		padding: 0.9rem 1.1rem;
		text-align: left;
		font-family: 'Tektur', sans-serif;
		font-weight: 600;
		line-height: 1.25;
		background: #35206a;
		clip-path: polygon(0 0, calc(100% - 0.9rem) 0, 100% 0.9rem, 100% 100%, 0 100%);
	}
	.calls svg {
		flex: none;
		width: 1.5rem;
		fill: var(--cyan);
		animation: ring 2.4s infinite;
	}
	.calls button:not([aria-pressed='true']):hover {
		background: #4b2f91;
	}
	.calls [aria-pressed='true'] {
		color: var(--night);
		background: var(--yellow);
	}
	.calls [aria-pressed='true'] svg {
		fill: var(--night);
		animation: none;
	}
	@keyframes ring {
		0%,
		24%,
		100% {
			transform: none;
		}
		4%,
		12%,
		20% {
			transform: rotate(-16deg);
		}
		8%,
		16% {
			transform: rotate(16deg);
		}
	}
	.block {
		height: clamp(20rem, 56vw, 46rem);
	}
	.subtitle {
		position: relative;
		display: grid;
		justify-items: center;
		gap: 0.9rem;
		padding: 1.3rem var(--spacing-gutter) 2.2rem;
		text-align: center;
		background: #0f0620;
	}
	.line {
		max-width: 40em;
		font-size: var(--text-lead);
		font-weight: 500;
		line-height: 1.35;
		color: var(--yellow);
	}
	.subtitle :global(.steps button) {
		width: 3.2rem;
		height: 2.2rem;
		font-family: 'Tektur', sans-serif;
		font-weight: 700;
		background: #35206a;
		transform: skewX(-14deg);
	}
	.subtitle :global(.steps .done) {
		background: var(--cyan);
		color: var(--night);
	}
	.subtitle :global(.steps [aria-current]) {
		background: var(--yellow);
	}

	/* The harness: calm while every breaker is on, alarmed in proportion once any is off. */
	.guard {
		background: var(--plum);
		overflow: clip;
	}
	.guard::before {
		content: '';
		position: absolute;
		inset: 0 0 auto;
		height: 1.1rem;
		background: repeating-linear-gradient(-55deg, var(--yellow) 0 1.4rem, var(--night) 1.4rem 2.8rem);
		background-size: 3.42rem 100%;
	}
	.breached::before {
		animation: march 0.7s linear infinite;
	}
	.guard::after {
		content: '';
		position: absolute;
		inset: 0;
		pointer-events: none;
		background: radial-gradient(circle at 50% 40%, transparent 35%, rgb(255 42 109 / 0.5));
		opacity: calc(var(--breach) * 0.24);
		transition: opacity 0.4s;
	}
	.guard .inner {
		z-index: 1;
	}
	@keyframes march {
		to {
			background-position-x: 3.42rem;
		}
	}
	.siren {
		position: absolute;
		inset: 0 -100vw;
		pointer-events: none;
		opacity: 0;
		background: repeating-linear-gradient(transparent 0 5px, rgb(255 42 109 / 0.55) 5px 8px);
	}
	.breached .siren {
		animation: jolt 0.4s steps(1);
	}
	@keyframes jolt {
		0% {
			opacity: 1;
			transform: translateX(-20px);
		}
		30% {
			opacity: 0.4;
			transform: translateX(16px);
		}
		60% {
			opacity: 0.8;
			transform: translateY(8px);
		}
		100% {
			opacity: 0;
		}
	}
	#stack h2 {
		color: var(--pink);
	}

	/* The track record: a line with stops, longer than most windows. */
	.yellow {
		padding-inline: 0;
		background: var(--yellow);
		color: var(--night);
	}
	.yellow h2 {
		padding-inline: var(--spacing-gutter);
	}
	ol {
		display: flex;
		width: max-content;
		min-width: 100%;
		padding: 2.5rem var(--spacing-gutter) 1.5rem;
	}
	ol li {
		flex: 1 0 min(19rem, 78vw);
		width: min(19rem, 78vw);
		padding-right: 2rem;
		scroll-snap-align: start;
	}
	.years {
		font-family: 'Tektur', sans-serif;
		font-weight: 700;
		font-variant-numeric: tabular-nums;
	}
	.stop {
		position: relative;
		display: block;
		height: 2.4rem;
		margin: 0.7rem -2rem 1rem 0;
		background: linear-gradient(var(--night), var(--night)) no-repeat 0 50% / 100% 0.7rem;
	}
	.stop::before {
		content: '';
		position: absolute;
		width: 2.4rem;
		height: 2.4rem;
		border: 0.55rem solid var(--night);
		border-radius: 50%;
		background: var(--yellow);
	}
	li:first-child .stop::before {
		background: var(--pink);
	}
	/* A train runs the line, one carriage of light per stretch. */
	.stop::after {
		content: '';
		position: absolute;
		top: calc(50% - 0.12rem);
		left: 2.4rem;
		right: 0;
		height: 0.24rem;
		background: linear-gradient(90deg, transparent 40%, var(--cyan) 60% 80%, transparent 80%) 0 0 / 200% 100%;
		animation: train 2.6s linear infinite;
	}
	@keyframes train {
		from {
			background-position-x: 0;
		}
		to {
			background-position-x: 200%;
		}
	}
	.role {
		margin-block: 0.15rem 0.5rem;
		font-weight: 600;
	}

	/* Contact: a video call. The picture is the panel, and the words are its overlay. */
	#contact {
		padding: 0;
	}
	.call {
		position: relative;
		display: grid;
		align-items: end;
		overflow: clip;
		background: #0d5c78;
	}
	.call > * {
		grid-area: 1 / 1;
	}
	.call::after {
		content: '';
		position: absolute;
		inset: -100% 0 0;
		pointer-events: none;
		background:
			linear-gradient(transparent 45%, rgb(25 227 255 / 0.25) 50%, transparent 50.5%),
			repeating-linear-gradient(rgb(15 6 32 / 0.26) 0 2px, transparent 2px 5px);
		animation: scan 7s linear infinite;
	}
	@keyframes scan {
		to {
			transform: translateY(50%);
		}
	}
	img {
		align-self: start;
		justify-self: end;
		width: min(100%, 46rem);
		height: auto;
	}
	.hud {
		position: relative;
		z-index: 1;
		max-width: 38rem;
		/* Low enough to leave the face clear when the window is narrow. */
		margin: min(72vw, 9rem) var(--spacing-gutter) clamp(1.5rem, 5vw, 4rem);
		padding: clamp(1.4rem, 3vw, 2.4rem);
		background: rgb(15 6 32 / 0.9);
		clip-path: var(--cut);
	}
	.hud h2 {
		color: var(--yellow);
	}
	.hud p {
		margin-top: 1rem;
	}
	.hud a {
		text-decoration: underline;
		text-underline-offset: 0.25em;
	}
	.actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.9rem 1.75rem;
	}
	.hud .primary {
		padding: 0.75rem 1.5rem;
		background: var(--yellow);
		color: var(--night);
		font-weight: 700;
		text-decoration: none;
		clip-path: polygon(0 0, calc(100% - 0.8rem) 0, 100% 0.8rem, 100% 100%, 0.8rem 100%, 0 calc(100% - 0.8rem));
	}
	.hud .primary:hover {
		background: var(--cyan);
	}
	@media (prefers-reduced-motion: reduce) {
		h1,
		.tape div,
		.breached::before,
		.breached .siren,
		.calls svg,
		.stop::after,
		.call::after {
			animation: none;
		}
	}
</style>
