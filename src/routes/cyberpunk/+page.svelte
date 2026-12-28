<script lang="ts">
	import { onMount } from 'svelte';
	import HarnessDemo from '#lib/components/HarnessDemo.svelte';
	import ScenarioBoard from '#lib/components/ScenarioBoard.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import { groups, profile, record, techs } from '#lib/data/content.ts';
	import { icons } from '#lib/data/icons.ts';
	import photo from '#lib/jaro.webp';
	import type { City } from '#lib/themes/city.ts';

	let hero: HTMLElement;
	let view: HTMLCanvasElement;
	let board: HTMLElement;
	let city: City | undefined;
	let running = $state(false);
	let paused = $state(false);
	let lit = $state(false);

	let guards = $state({ context: true, permissions: true, verification: true, evals: true });
	const breached = $derived(Object.values(guards).filter((on) => !on).length);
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

		// The signs strike up when they come into view.
		const signs = new IntersectionObserver(([e]) => e.isIntersecting && (lit = true), { rootMargin: '-15% 0px' });
		signs.observe(board);
		cleanup.push(() => signs.disconnect());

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
			<div class="inner">
				<h2>Take a job</h2>
				<p class="text-lead">Four calls that keep coming in. Pick one and watch the system wire itself up.</p>
				<ScenarioBoard links="circuit" hint="This is the wiring for piled-up support tickets. Pick any job to trace it." />
			</div>
		</section>

		<section id="harness" class={['guard', { breached: breached > 0 }]} style:--breach={breached}>
			<div class="inner">
				<h2>Cut the harness and see what gets out</h2>
				<p class="text-lead">
					The harness is everything around a model that decides what it sees, what it may do, and how
					anyone finds out it was wrong. Flip a breaker and run the same agent without it.
				</p>
				{#key breached}
					<div class="siren" aria-hidden="true"></div>
				{/key}
				<HarnessDemo bind:on={guards} legend="Breakers" />
			</div>
		</section>

		<section id="stack" bind:this={board} class={{ lit }}>
			<div class="inner">
				<h2>Everything I’m wired for</h2>
				{#each groups as group, g (group.id)}
					<div class="block" style:--c={group.color} style:--g={g}>
						<div class="about">
							<h3>{group.name}</h3>
							<p>{group.note}</p>
						</div>
						<ul>
							{#each techs.filter((t) => t.group === group.id) as tech, i (tech.id)}
								<li style:--i={i}>
									<svg viewBox="0 0 {icons[tech.id].size} {icons[tech.id].size}" aria-hidden="true"
										><path d={icons[tech.id].path} /></svg
									>{tech.name}
								</li>
							{/each}
						</ul>
					</div>
				{/each}
			</div>
		</section>

		<section id="record" class="yellow">
			<div class="inner">
				<h2>Jobs I’ve closed</h2>
				<ol>
					{#each record as job (job.place)}
						<li>
							<p class="years">{job.years}</p>
							<div>
								<h3>{job.place}</h3>
								<p>{job.role}</p>
							</div>
							<p class="what">{job.text}</p>
						</li>
					{/each}
				</ol>
			</div>
		</section>

		<section id="contact">
			<div class="inner call">
				<div class="holo"><img src={photo} alt={profile.name} width="900" height="900" loading="lazy" /></div>
				<div class="words">
					<h2>Open a channel</h2>
					<p class="text-lead">
						I’m Jarosław, or Jaro. I started in Java more than ten years ago, and have since built
						production systems for banks, startups and most sizes in between.
					</p>
					<p>
						I keep my own firmware current too. My <a href={profile.links.Udemy}>Udemy profile</a> shows
						what I’m studying.
					</p>
					<p class="actions">
						<a class="primary" href={profile.links.LinkedIn}>Message me on LinkedIn</a>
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

		--demo-panel: #0f0620;
		--demo-ink: #eee9ff;
		--demo-off: #3a0d24;
		--demo-on: var(--cyan);
		--demo-knob: var(--pink);
		--demo-knob-on: #0f0620;
		--demo-round: 0;
		--demo-quiet: #3b2670;
		--demo-good: var(--yellow);
		--demo-bad: var(--pink);

		--board-font: 600 1.1em/1.25 'Tektur', sans-serif;
		--board-ink: var(--cyan);
		--board-button: #24124a;
		--board-hover: #35206a;
		--board-active: var(--yellow);
		--board-active-ink: #160a2b;
		--board-border: 0;
		--board-clip: polygon(0 0, calc(100% - 0.9rem) 0, 100% 0.9rem, 100% 100%, 0 100%);
		--sheet: linear-gradient(rgb(25 227 255 / 0.07) 1px, transparent 1px) 0 0 / 2rem 2rem,
			linear-gradient(90deg, rgb(25 227 255 / 0.07) 1px, transparent 1px) 0 0 / 2rem 2rem, #0f0620;
		--sheet-solid: #0f0620;
		--sheet-ink: #eee9ff;
		--sheet-border: 0;
		--sheet-clip: var(--cut);
		--link: #7a5bd6;
		--pulse: var(--yellow);
		--step: var(--yellow);
		--badge-ink: #0f0620;
		--badge-clip: polygon(26% 0, 100% 0, 100% 74%, 74% 100%, 0 100%, 0 26%);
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
	#jobs h2 {
		color: var(--cyan);
	}
	.inner > :global(.board) {
		margin-top: clamp(2rem, 4vw, 3.5rem);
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
	.guard :global(.run) {
		clip-path: var(--cut);
	}
	.guard :global(.mark) {
		color: #0f0620;
	}
	.guard :global(.ok .mark) {
		color: #eee9ff;
	}

	/* The stack: neon signs that strike up one after another. */
	#stack h2 {
		color: var(--pink);
	}
	.block {
		display: flex;
		flex-wrap: wrap;
		gap: 1.25rem 3.5rem;
		margin-top: clamp(2.5rem, 5vw, 4rem);
	}
	.about {
		flex: 1 1 17rem;
	}
	.about h3 {
		color: var(--c);
	}
	.about p {
		margin-top: 0.4rem;
	}
	.block ul {
		flex: 2.8 1 27rem;
		min-width: min(100%, 15rem);
		display: flex;
		flex-wrap: wrap;
		align-content: flex-start;
		gap: 0.9rem;
	}
	.block li {
		position: relative;
		display: flex;
		align-items: center;
		gap: 0.6rem;
		padding: 0.6rem 1.05rem;
		font-family: 'Tektur', sans-serif;
		font-weight: 600;
		font-size: clamp(1.15rem, 0.95rem + 0.8vw, 1.6rem);
		line-height: 1.2;
		color: #fff;
		border: 2px solid var(--c);
		box-shadow:
			0 0 1.1rem -0.2rem var(--c),
			inset 0 0 1.1rem -0.4rem var(--c);
		text-shadow: 0 0 0.7em var(--c);
	}
	.block svg {
		flex: none;
		width: 1.25em;
		height: 1.25em;
		fill: var(--c);
	}
	.lit li {
		animation: strike 0.7s calc(var(--g) * 0.32s + var(--i) * 0.07s) steps(1) backwards;
	}
	.block li:hover {
		background: var(--c);
		color: var(--night);
		text-shadow: none;
	}
	.block li:hover svg {
		fill: var(--night);
	}
	@keyframes strike {
		0%,
		30%,
		55% {
			opacity: 0.12;
		}
		20%,
		45%,
		100% {
			opacity: 1;
		}
	}

	.yellow {
		background: var(--yellow);
		color: var(--night);
	}
	ol {
		margin-top: clamp(2rem, 4vw, 3.5rem);
	}
	.yellow li {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem 2.5rem;
		padding: 1.4rem 1rem;
		margin-inline: -1rem;
		border-top: 4px solid var(--night);
		background: linear-gradient(var(--night), var(--night)) no-repeat 0 0 / 0 100%;
		transition:
			background-size 0.35s cubic-bezier(0.7, 0, 0.2, 1),
			color 0.2s 0.05s;
	}
	.yellow li:hover {
		background-size: 100% 100%;
		color: var(--yellow);
	}
	.years {
		flex: 0 1 9rem;
		font-variant-numeric: tabular-nums;
	}
	.yellow li div {
		flex: 1 1 15rem;
	}
	.what {
		flex: 2 1 24rem;
		min-width: min(100%, 15rem);
	}

	.call {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 2.5rem clamp(2rem, 6vw, 6rem);
	}
	.holo {
		position: relative;
		flex: 0 1 24rem;
		min-width: min(100%, 13rem);
		clip-path: var(--cut);
		background: var(--cyan);
	}
	img {
		display: block;
		width: 100%;
		height: auto;
	}
	.holo::after {
		content: '';
		position: absolute;
		inset: -100% 0 0;
		background:
			linear-gradient(transparent 45%, rgb(25 227 255 / 0.4) 50%, transparent 50.5%),
			repeating-linear-gradient(rgb(15 6 32 / 0.26) 0 2px, transparent 2px 5px);
		animation: scan 5s linear infinite;
	}
	@keyframes scan {
		to {
			transform: translateY(50%);
		}
	}
	.words {
		flex: 1 1 26rem;
		min-width: min(100%, 15rem);
	}
	.words h2 {
		color: var(--yellow);
	}
	.words p {
		margin-top: 1.1rem;
	}
	.words a {
		text-decoration: underline;
		text-underline-offset: 0.25em;
	}
	.actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.9rem 1.75rem;
	}
	.words .primary {
		padding: 0.75rem 1.5rem;
		background: var(--yellow);
		color: var(--night);
		font-weight: 700;
		text-decoration: none;
		clip-path: polygon(0 0, calc(100% - 0.8rem) 0, 100% 0.8rem, 100% 100%, 0.8rem 100%, 0 calc(100% - 0.8rem));
	}
	.words .primary:hover {
		background: var(--cyan);
	}
	@media (prefers-reduced-motion: reduce) {
		h1,
		.tape div,
		.breached::before,
		.breached .siren,
		.lit li,
		.holo::after {
			animation: none;
		}
	}
</style>
