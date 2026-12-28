<script lang="ts">
	import { onMount } from 'svelte';
	import Patches from '#lib/components/space/Patches.svelte';
	import Poll from '#lib/components/space/Poll.svelte';
	import StarChart from '#lib/components/space/StarChart.svelte';
	import Scene from '#lib/components/Scene.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import Stack from '#lib/components/Stack.svelte';
	import SystemScene from '#lib/components/SystemScene.svelte';
	import { groups, profile } from '#lib/data/content.ts';
	import photo from '#lib/jaro.webp';
	import { Desk } from '#lib/runner.svelte.ts';
	import { Orbits, paint } from '#lib/themes/space-orbits.ts';
	import { calls, Launch } from '#lib/themes/space.ts';
	import { voice } from '#lib/voices/space.ts';

	let hero: HTMLElement;
	let words: HTMLElement;
	let pad: HTMLElement;
	let flight: Launch | undefined = $state.raw();
	let call = $state(calls[0]);
	let held = $state(false);
	let still = $state(true);
	let seconds = $state(0);
	const clock = $derived(
		[seconds / 3600, (seconds / 60) % 60, seconds % 60].map((n) => String(Math.floor(n)).padStart(2, '0')).join(':')
	);

	const desk = new Desk(voice);
	/** The line under the log frames the story; the log itself tells the steps. */
	const frames = [...desk.jobs.map((j) => voice.frame.intro(j.problem)), voice.frame.outro];
	const frame = $derived(
		desk.reached !== null && desk.reached >= desk.job.steps.length ? voice.frame.outro : voice.frame.intro(desk.job.problem)
	);
	const lit = $derived(desk.reached === null || desk.reached >= desk.job.steps.length);

	/** The shape of each caller's voice on its channel. */
	const waves = [
		[3, 7, 12, 6, 14, 9, 4, 11, 5],
		[6, 4, 9, 14, 8, 13, 6, 9, 3],
		[12, 5, 8, 11, 4, 9, 14, 6, 10],
		[4, 10, 6, 13, 11, 5, 12, 7, 4]
	];

	function relaunch() {
		held = false;
		flight?.hold(false);
		flight?.again();
	}

	onMount(() => {
		still = matchMedia('(prefers-reduced-motion: reduce)').matches;
		const frame = () => {
			const [h, p] = [hero.getBoundingClientRect(), pad.getBoundingClientRect()];
			flight?.setArea({ x: p.left - h.left, y: p.top - h.top, w: p.width, h: p.height });
		};
		const size = new ResizeObserver(frame);
		[hero, words, pad].forEach((el) => size.observe(el));
		frame();
		const start = Date.now();
		const tick = setInterval(() => (seconds = Math.floor((Date.now() - start) / 1000)), 1000);
		return () => {
			size.disconnect();
			clearInterval(tick);
		};
	});
</script>

<Seo path="/space" color="#0b1026" />

<div class="orbit">
	<header bind:this={hero}>
		<div class="scene">
			<Scene
				stage={Launch}
				font="16px Michroma"
				onready={(d) => {
					d.oncall = (c) => (call = c);
					flight = d;
				}}
			/>
		</div>
		<div class="bar">
			<p class="name">{profile.name}</p>
			<nav aria-label="Sections">
				<a href="/">Change flavour</a>
				<a href="#jobs">Distress calls</a>
				<a href="#harness">Go or no go</a>
				<a href="#stack">Star map</a>
				<a href="#record">Missions</a>
				<a href="#contact">Contact</a>
			</nav>
			<p class="clock" title="Time since you opened this page">Mission time <span>{clock}</span></p>
		</div>
		<div class="lift">
			<div class="words" bind:this={words}>
				<h1>I’m a forward deployed engineer. I put AI agents to work inside the systems you already run.</h1>
				<p class="text-lead">
					I join your crew, dock agents to what is already in orbit, and stay on the line until they fly
					steadily. Ten years of distributed systems came along as ballast.
				</p>
				{#if !still}
					<div class="controls">
						<button type="button" class="key" onclick={relaunch}>Launch again</button>
						<button
							type="button"
							class="key quiet"
							onclick={() => {
								held = !held;
								flight?.hold(held);
							}}><Stack options={['Hold', 'Resume']} value={held ? 'Resume' : 'Hold'} /></button
						>
						<p class="call"><Stack options={calls} value={call} /></p>
					</div>
				{/if}
			</div>
			<div class="pad" bind:this={pad}></div>
		</div>
	</header>

	<main id="main" tabindex="-1">
		<section id="jobs">
			<div class="inner">
				<h2>Four distress calls on the line</h2>
				<p class="text-lead">
					Pick a channel and follow the rescue on the big screen. These are training flights: example
					designs, not client work.
				</p>
				<div class="console">
					<div class="upper">
						<div class="channels">
							{#each desk.jobs as job, i (job.id)}
								<button type="button" aria-pressed={desk.job === job} onclick={() => desk.pick(job)}>
									<span>{job.problem}</span>
									<svg viewBox="0 0 54 32" aria-hidden="true">
										{#each waves[i] as tall, k (k)}
											<rect x={k * 6} y={16 - tall} width="3.6" height={tall * 2} rx="1.8" style:--k={k} />
										{/each}
									</svg>
								</button>
							{/each}
						</div>
						<div class="screen"><SystemScene stage={Orbits} font="600 16px 'Instrument Sans'" {desk} /></div>
					</div>
					<ul class="key-list">
						{#each groups as g (g.id)}<li style:--c={paint[g.id]}>{g.name}</li>{/each}
						<li class="cargo">Rockets carry the data, trailing the colour of the planet they left</li>
					</ul>
					<div class="log">
						<h3>Mission log</h3>
						<ol>
							{#each desk.job.steps as step, i (i)}
								<li>
									<button
										type="button"
										class={{ done: lit || (desk.reached ?? 0) >= i }}
										aria-current={desk.reached === i ? 'step' : undefined}
										onclick={() => desk.revisit(i)}
									>
										<span class="count">{i + 1}</span>
										<Stack options={desk.jobs.map((j) => j.steps[i].text)} value={step.text} />
									</button>
								</li>
							{/each}
						</ol>
						<div class="frame"><Stack options={frames} value={frame} /></div>
						<p class="sr-only" aria-live="polite">{desk.reached === null ? '' : desk.line}</p>
					</div>
				</div>
			</div>
		</section>

		<section id="harness">
			<div class="inner">
				<h2>Go or no go?</h2>
				<p class="text-lead">
					Before a launch, every flight controller has a say. An AI agent needs the same around it. That
					is its harness: whatever decides what the agent sees, what it may do, and how anyone finds out
					it was wrong. Flip a controller to no go, and watch the agent fly without them.
				</p>
				<Poll />
			</div>
		</section>

		<section id="stack">
			<div class="inner wide">
				<h2>The stars I steer by</h2>
				<StarChart />
			</div>
		</section>

		<section id="record">
			<div class="inner">
				<h2>Missions flown</h2>
				<Patches />
			</div>
		</section>

		<section id="contact">
			<div class="inner hail">
				<div class="hello">
					<h2>Do you copy?</h2>
					<p class="text-lead">
						Jaro here, or Jarosław for the flight records. I started in Java more than ten years ago, and
						have built production systems for banks, startups and most sizes in between.
					</p>
					<p>
						Between missions I keep training. My <a href={profile.links.Udemy}>Udemy profile</a> shows what
						I’m studying.
					</p>
					<p class="links">
						<a class="key dark" href={profile.links.LinkedIn}>Call me on LinkedIn</a>
						<a href={profile.links.GitHub}>GitHub</a>
						<a href={profile.links.Facebook}>Facebook</a>
					</p>
				</div>
				<div class="helmet">
					<svg viewBox="0 0 440 440" aria-hidden="true">
						<!-- Collar and shoulders -->
						<path d="M40 440Q50 372 120 356H320Q390 372 400 440Z" fill="#f4efe2" />
						<path d="M40 440Q50 372 120 356H150Q96 380 92 440Z" fill="#3fb8af" />
						<path d="M320 356Q390 372 400 440H348Q344 380 290 356Z" fill="#c9bd9c" />
						<rect x="98" y="340" width="244" height="34" rx="17" fill="#0b1026" />
						<path d="M124 357H316" stroke="#f2b134" stroke-width="6" stroke-dasharray="6 14" stroke-linecap="round" />
						<!-- Shell -->
						<path d="M220 12C338 12 404 92 404 192C404 276 366 338 322 350H118C74 338 36 276 36 192C36 92 102 12 220 12Z" fill="#f4efe2" />
						<path d="M262 16C352 32 404 104 404 192C404 276 366 338 322 350H270C340 320 372 260 372 192C372 110 330 44 262 16Z" fill="#d9cfb4" />
						<path d="M204 13H236V60H204Z" fill="#c8412f" />
						<!-- Ear pads and aerial -->
						<rect x="18" y="150" width="40" height="92" rx="18" fill="#3fb8af" /><rect x="382" y="150" width="40" height="92" rx="18" fill="#2b8f88" />
						<path d="M402 150V70" stroke="#0b1026" stroke-width="6" /><circle cx="402" cy="64" r="10" fill="#f2b134" />
						<circle cx="220" cy="194" r="150" fill="#0b1026" />
						<circle cx="220" cy="194" r="142" fill="none" stroke="#f2b134" stroke-width="6" />
					</svg>
					<img src={photo} alt={profile.name} width="900" height="900" loading="lazy" />
					<!-- Light on the edge of the glass, clear of the face -->
					<svg viewBox="0 0 440 440" aria-hidden="true">
						<path d="M102 156A124 124 0 0 1 160 86" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="11" stroke-linecap="round" />
						<path d="M95 184A124 124 0 0 1 96 178" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="11" stroke-linecap="round" />
					</svg>
				</div>
			</div>
		</section>
	</main>
</div>

<style>
	:global(body:has(.orbit)) {
		background: #0b1026;
	}
	.orbit {
		--navy: #0b1026;
		--cream: #f4efe2;
		--orange: #ff6b2c;
		--mustard: #f2b134;
		--teal: #3fb8af;
		color: var(--cream);
	}
	/* Michroma is very wide, so it stays small. */
	h1,
	h2,
	.orbit :global(h3) {
		font-family: 'Michroma', sans-serif;
		font-weight: 400;
		letter-spacing: -0.02em;
		text-wrap: balance;
	}
	h1 {
		font-size: clamp(1.2rem, 0.75rem + 2.1cqi, 2.5rem);
		line-height: 1.32;
	}
	h2 {
		font-size: clamp(1.45rem, 1rem + 2.1vw, 2.9rem);
		line-height: 1.25;
	}
	.orbit :global(h3) {
		font-size: clamp(1.05rem, 0.98rem + 0.35vw, 1.3rem);
		line-height: 1.35;
	}
	.text-lead {
		max-width: 38em;
		margin-top: 1.1rem;
		line-height: 1.45;
	}
	.orbit a {
		text-underline-offset: 0.25em;
	}

	/* Hero */
	header {
		position: relative;
		display: flex;
		flex-direction: column;
		min-height: 100svh;
		isolation: isolate;
		overflow: clip;
		container-type: inline-size;
	}
	.scene {
		position: absolute;
		inset: 0;
		z-index: -1;
	}
	.bar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0.2rem 2rem;
		padding: 0.8rem var(--spacing-gutter);
		background: var(--navy);
	}
	.name,
	.clock span {
		font-family: 'Michroma', sans-serif;
		font-size: 0.95rem;
	}
	nav {
		display: flex;
		flex-wrap: wrap;
		gap: 0 1.4rem;
	}
	nav a {
		padding-block: 0.25rem;
	}
	nav a:hover {
		color: var(--mustard);
	}
	.clock span {
		display: inline-block;
		min-width: 6.6rem;
		margin-left: 0.4rem;
		color: var(--mustard);
	}
	/* Words and rocket share the row when both fit, otherwise the rocket goes below. */
	.lift {
		flex: 1;
		display: flex;
		flex-wrap: wrap;
		padding-inline: var(--spacing-gutter);
	}
	.words {
		flex: 1.35 1 min(100%, 34rem);
		min-width: 0;
		max-width: 52rem;
		align-self: center;
		padding-block: clamp(1.75rem, 5svh, 4rem) 1.5rem;
	}
	.pad {
		flex: 1 1 min(100%, 24rem);
		min-height: 27rem;
	}
	.controls {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.8rem 1rem;
		margin-top: 1.75rem;
	}
	.key {
		display: inline-block;
		padding: 0.75rem 1.4rem;
		font-weight: 700;
		line-height: 1.3;
		text-align: center;
		color: var(--navy);
		background: var(--orange);
		border-radius: 0.7rem;
		box-shadow: 0 5px 0 #a83d10;
	}
	.key:hover {
		background: #ff8650;
	}
	.key:active {
		transform: translateY(5px);
		box-shadow: none;
	}
	.quiet {
		background: var(--cream);
		box-shadow: 0 5px 0 #a89f85;
	}
	.quiet:hover {
		background: #fff;
	}
	.call {
		color: var(--mustard);
		font-weight: 600;
	}

	section {
		padding: var(--spacing-section) var(--spacing-gutter);
		overflow: clip;
	}
	.inner {
		max-width: 82rem;
		margin-inline: auto;
	}
	.wide {
		max-width: 108rem;
	}

	/* The desk */
	#jobs {
		color: var(--navy);
		background: var(--cream);
	}
	.console {
		margin-top: clamp(2rem, 4vw, 3rem);
		padding: clamp(0.75rem, 1.8vw, 1.6rem);
		color: var(--cream);
		background: #14555c;
		border-radius: clamp(1.2rem, 2.5vw, 2.2rem);
		border-bottom: 0.8rem solid #0d3b41;
	}
	.upper {
		display: flex;
		flex-wrap: wrap;
		gap: clamp(0.75rem, 1.6vw, 1.4rem);
	}
	.channels {
		flex: 1 1 min(100%, 17rem);
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr));
		gap: 0.75rem;
	}
	.channels button {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		padding: 0.8rem 1.1rem;
		text-align: left;
		font-weight: 600;
		line-height: 1.3;
		color: var(--navy);
		background: var(--cream);
		border-radius: 0.9rem;
		box-shadow: 0 5px 0 #a89f85;
	}
	.channels button:hover {
		background: #fff;
	}
	.channels [aria-pressed='true'],
	.channels [aria-pressed='true']:hover {
		background: var(--orange);
		box-shadow: 0 1px 0 #a83d10;
		transform: translateY(4px);
	}
	.channels svg {
		flex: none;
		width: 3.4rem;
		padding: 0.35rem 0.4rem;
		box-sizing: content-box;
		background: var(--navy);
		border-radius: 0.5rem;
	}
	.channels rect {
		fill: #56c9c0;
		transform: scaleY(0.4);
		transform-origin: 50% 50%;
	}
	.channels [aria-pressed='true'] rect {
		fill: var(--mustard);
		animation: speak 0.9s calc(var(--k) * -0.23s) ease-in-out infinite alternate;
	}
	@keyframes speak {
		from {
			transform: scaleY(0.25);
		}
		to {
			transform: scaleY(1);
		}
	}
	/* A picture tube, with its thick rounded surround */
	.screen {
		flex: 3.4 1 min(100%, 36rem);
		min-width: 0;
		height: 40rem;
		overflow: hidden;
		background: var(--navy);
		border: clamp(6px, 1vw, 12px) solid #0d3b41;
		border-radius: clamp(1.2rem, 3vw, 2.6rem);
	}
	.key-list {
		display: flex;
		flex-wrap: wrap;
		gap: 0.2rem 1.4rem;
		padding: 1rem 0.4rem;
		font-size: 1rem;
	}
	.key-list li::before {
		content: '';
		display: inline-block;
		width: 0.8em;
		height: 0.8em;
		margin-right: 0.5em;
		background: var(--c);
		border-radius: 50%;
	}
	.key-list .cargo::before {
		width: 1.6em;
		height: 0.55em;
		background: var(--cream);
		border-radius: 0 50% 50% 0 / 0 100% 100% 0;
	}
	.log {
		padding: clamp(1rem, 2.4vw, 1.8rem);
		color: var(--navy);
		background: var(--cream);
		border-radius: 0.9rem;
	}
	.log ol {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 14.5rem), 1fr));
		gap: 0.75rem;
		margin-top: 0.9rem;
	}
	.log button {
		display: grid;
		grid-template-columns: auto 1fr;
		align-items: start;
		gap: 0.8rem;
		width: 100%;
		height: 100%;
		padding: 0.9rem 1rem 1rem;
		text-align: left;
		font-size: 1.05rem;
		line-height: 1.4;
		background: #e6dec8;
		border-radius: 0.6rem;
	}
	.log button:hover {
		background: #dbd1b5;
	}
	.count {
		display: grid;
		place-items: center;
		width: 2.1rem;
		height: 2.1rem;
		font-family: 'Michroma', sans-serif;
		font-size: 0.9rem;
		background: #c9bd9c;
		border-radius: 50%;
	}
	.done .count {
		background: var(--teal);
	}
	.log [aria-current],
	.log [aria-current]:hover {
		background: var(--mustard);
	}
	.log [aria-current] .count {
		color: var(--cream);
		background: var(--navy);
	}
	.frame {
		margin-top: 1.2rem;
		font-size: var(--text-lead);
		font-weight: 600;
		line-height: 1.35;
	}

	#harness {
		background:
			radial-gradient(circle, #48538a 1.2px, transparent 1.8px) 0 0 / 137px 151px,
			radial-gradient(circle, #48538a 1px, transparent 1.6px) 61px 83px / 211px 173px,
			var(--navy);
	}
	#stack {
		background: #0f434c;
	}
	#record {
		color: var(--navy);
		background: var(--mustard);
	}

	/* Contact */
	#contact {
		color: var(--navy);
		background: var(--orange);
	}
	.hail {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 2.5rem clamp(2rem, 6vw, 6rem);
	}
	.helmet {
		position: relative;
		flex: 1 1 min(100%, 20rem);
		max-width: 32rem;
		aspect-ratio: 1;
		/* Stands on the section's lower edge. It comes last, so that holds when it wraps too. */
		margin-bottom: calc(-1 * var(--spacing-section));
	}
	.helmet svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}
	/* The photo fills the glass: a circle of 139 around 220, 194 in the drawing. */
	.helmet img {
		position: absolute;
		left: 18.4%;
		top: 12.5%;
		width: 63.2%;
		height: 63.2%;
		object-fit: cover;
		border-radius: 50%;
	}
	.hello {
		flex: 1.3 1 min(100%, 26rem);
		min-width: 0;
	}
	.hello p:not(.text-lead) {
		margin-top: 1.1rem;
	}
	.hello p > a:not(.key) {
		text-decoration: underline;
		font-weight: 600;
	}
	.links {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 1rem 1.6rem;
	}
	.dark {
		color: var(--cream);
		background: var(--navy);
		box-shadow: 0 5px 0 #a83d10;
	}
	.dark:hover {
		background: #1d2757;
	}
	@media (prefers-reduced-motion: reduce) {
		.channels [aria-pressed='true'] rect {
			animation: none;
			transform: none;
		}
	}
</style>
