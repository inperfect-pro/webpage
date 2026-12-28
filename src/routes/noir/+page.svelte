<script lang="ts">
	import { onMount } from 'svelte';
	import FrontPage from '#lib/components/noir/FrontPage.svelte';
	import Lineup from '#lib/components/noir/Lineup.svelte';
	import OfficeDoor from '#lib/components/noir/OfficeDoor.svelte';
	import Polygraph from '#lib/components/noir/Polygraph.svelte';
	import Scene from '#lib/components/Scene.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import Stack from '#lib/components/Stack.svelte';
	import Steps from '#lib/components/Steps.svelte';
	import SystemScene from '#lib/components/SystemScene.svelte';
	import { profile } from '#lib/data/content.ts';
	import { Desk } from '#lib/runner.svelte.ts';
	import { Evidence } from '#lib/themes/noir-board.ts';
	import { Office, SLOPE, slats } from '#lib/themes/noir.ts';
	import { voice } from '#lib/voices/noir.ts';

	const desk = new Desk(voice);
	const story =
		'The name’s Jaro. I’m a forward deployed engineer. When a system’s in trouble I go where it lives, put an agent on the case, and stay until the story checks out. Ten years of distributed systems taught me that much. They all leave a trail.';

	let hero: HTMLElement;
	let copy: HTMLElement;
	let title: HTMLElement;
	let stop: HTMLElement;
	let voiceOver: HTMLElement;
	let office = $state.raw<Office>();
	let still = $state(true);
	let raining = $state(true);
	/** How much of the voice-over has been typed. The rest is there already, unseen, so nothing moves. */
	let typed = $state(story.length);

	/** Lines the bars on the title up with the ones on the wall, and tells the string where to go. */
	function measure() {
		const box = hero.getBoundingClientRect();
		const from = (el: HTMLElement) => {
			const r = el.getBoundingClientRect();
			return { x: r.left - box.left, y: r.top - box.top, w: r.width, h: r.height };
		};
		const [c, t, d, v] = [from(copy), from(title), from(stop), from(voiceOver)];
		const gap = slats(box.height);
		title.style.setProperty('--gap', `${gap}px`);
		title.style.setProperty('--long', `${gap / SLOPE}px`);
		title.style.setProperty('--left', `${-t.x}px`);
		title.style.setProperty('--top', `${-t.y}px`);
		const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
		const gutter = c.x;
		office?.around({
			right: c.x + Math.max(t.w, v.w),
			bottom: c.y + c.h,
			dot: { x: d.x + d.w * 0.5, y: d.y + d.h * 0.74 },
			margin: c.x / 2,
			thread: box.width - Math.max(gutter, box.width / 2 - 41 * rem) + gutter / 2
		});
	}

	$effect(() => {
		if (office) measure();
	});

	onMount(() => {
		still = matchMedia('(prefers-reduced-motion: reduce)').matches;
		const size = new ResizeObserver(measure);
		size.observe(hero);
		size.observe(copy);
		document.fonts.ready.then(measure);
		const steer = (e: PointerEvent) => office?.steer((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
		addEventListener('pointermove', steer, { passive: true });
		let typing = 0;
		if (!still) {
			typed = 0;
			const start = performance.now();
			typing = setInterval(() => {
				typed = Math.min(story.length, Math.round((performance.now() - start) / 22));
				if (typed >= story.length) clearInterval(typing);
			}, 33) as unknown as number;
		}
		return () => {
			clearInterval(typing);
			size.disconnect();
			removeEventListener('pointermove', steer);
		};
	});
</script>

<Seo path="/noir" color="#0b0b0b" />

<div class="noir">
	<header bind:this={hero}>
		<div class="office">
			<Scene
				stage={Office}
				font="400 40px 'League Gothic'"
				onready={(o) => {
					o.onshift = (y) => title.style.setProperty('--shift', `${y.toFixed(1)}px`);
					office = o;
				}}
			/>
		</div>
		<div class="bar">
			<p>{profile.name}</p>
			<nav aria-label="Sections">
				<a href="/">Change flavour</a>
				<a href="#jobs">Cases</a>
				<a href="#harness">Interrogation</a>
				<a href="#stack">Line-up</a>
				<a href="#record">Front page</a>
				<a href="#contact">Contact</a>
			</nav>
		</div>
		<div class="copy" bind:this={copy}>
			<h1 bind:this={title}>I put AI agents to work inside the systems you already run<span bind:this={stop}>.</span></h1>
			<p class="voice" bind:this={voiceOver}>
				<span class="sr-only">{story}</span>
				<span aria-hidden="true">{story.slice(0, typed)}<span class="unsaid">{story.slice(typed)}</span></span>
			</p>
			{#if !still}
				<button
					type="button"
					class="weather"
					onclick={() => {
						raining = !raining;
						office?.rain(raining);
					}}><Stack options={['Stop the rain', 'Let it rain']} value={raining ? 'Stop the rain' : 'Let it rain'} /></button
				>
			{/if}
		</div>
	</header>

	<main id="main" tabindex="-1">
		<section id="jobs">
			<div class="inner">
				<h2>Four cases nobody else would take</h2>
				<p class="text-lead">Open a file. The board shows who was talking to whom, and what they passed along.</p>
				<div class="folders">
					{#each desk.jobs as job, i (job.id)}
						<button type="button" aria-pressed={desk.job === job} onclick={() => desk.pick(job)}>
							<span class="tab">Case {i + 1}</span>
							<span class="sheet" aria-hidden="true"></span>
							<span class="cover">{job.problem}</span>
						</button>
					{/each}
				</div>
				<div class="board"><SystemScene stage={Evidence} font="400 20px 'League Gothic'" {desk} /></div>
				<div class="tale">
					<div class="line" aria-live="polite"><Stack options={desk.lines} value={desk.line} /></div>
					<Steps {desk} word="Clue" />
				</div>
				<p class="legend">
					Every card is a technology. The notes on the string are data, and the red arrow says which way they’re going.
				</p>
			</div>
		</section>

		<section id="harness">
			<svg class="lamp" viewBox="0 0 200 150" aria-hidden="true"
				><path d="M100 -20V74" stroke="#5c5c5c" stroke-width="3" /><path
					d="M86 74H114L118 88Q160 98 168 128H32Q40 98 82 88Z"
					fill="#101010"
					stroke="#8a8a8a"
					stroke-width="1.5"
				/><ellipse cx="100" cy="129" rx="62" ry="7" fill="#fff" /></svg
			>
			<div class="inner">
				<h2>Put the agent under the lamp</h2>
				<p class="text-lead">
					The harness is everything wired up around an AI agent: what it gets to see, what it may touch, and how
					anyone finds out it’s wrong. Pull a lead and ask the same agent again.
				</p>
				<Polygraph />
			</div>
		</section>

		<section id="stack">
			<div class="inner">
				<h2>Round up the usual suspects</h2>
				<p class="text-lead">Thirty-seven technologies in five line-ups. I’d know any of them in the dark.</p>
				<Lineup />
			</div>
		</section>

		<section id="record">
			<div class="inner">
				<h2>It made the papers</h2>
				<FrontPage />
			</div>
		</section>

		<section id="contact">
			<div class="inner"><OfficeDoor /></div>
		</section>
	</main>
</div>

<style>
	:global(body:has(.noir)) {
		background: #0b0b0b;
	}
	.noir {
		--red: #c8102e;
		font-family: 'Courier Prime', 'Courier New', monospace;
		font-size: clamp(1.06rem, 1rem + 0.3vw, 1.25rem);
		line-height: 1.5;
		color: #ededed;
	}
	h1,
	.noir :global(h2) {
		font-family: 'League Gothic', 'Arial Narrow', sans-serif;
		letter-spacing: -0.01em;
		text-wrap: balance;
	}
	.noir :global(h2) {
		font-size: clamp(3.4rem, 1.8rem + 7.4vw, 9rem);
		line-height: 0.88;
	}
	header {
		position: relative;
		isolation: isolate;
		overflow: clip;
		display: flex;
		flex-direction: column;
		min-height: 100svh;
		/* On a narrow screen the window stands below the words, and needs room for it. */
		padding-bottom: clamp(2rem, (64rem - 100vw) * 9, 27rem);
	}
	.office {
		position: absolute;
		inset: 0;
		z-index: -1;
		background: #121212;
	}
	.bar {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: 0 2rem;
		padding: 0.6rem var(--spacing-gutter);
		background: #050505;
		border-bottom: 1px solid #4a4a4a;
	}
	.bar p {
		font-weight: 700;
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
		text-decoration: underline;
		text-underline-offset: 0.25em;
	}
	.copy {
		--big: clamp(4.4rem, min(12vw, 17.4svh), 14rem);
		width: min(62rem, 100% - 2 * var(--spacing-gutter));
		margin: auto var(--spacing-gutter) 0;
		padding-block: clamp(1.4rem, 4svh, 3rem);
	}
	/* The title stands in the same bars of light as the wall behind it. */
	h1 {
		width: fit-content;
		max-width: 4.2em;
		padding-bottom: 0.13em;
		font-size: var(--big);
		line-height: 0.86;
		text-wrap: wrap;
		color: transparent;
		background: linear-gradient(to bottom right, #fff 0 23%, #a6a6a6 27% 48%, #fff 52% 73%, #a6a6a6 77% 98%, #fff) var(--left, 0)
			calc(var(--top, 0px) + var(--shift, 0px)) / var(--long, 380px) var(--gap, 76px);
		background-clip: text;
	}
	h1 span {
		color: var(--red);
	}
	.voice {
		display: grid;
		/* As wide as the title beside the window, and wider when it stands above it */
		max-width: clamp(min(100%, 18rem), max(4.2 * var(--big), (64rem - 100vw) * 9), 37em);
		margin-top: clamp(0.9rem, 2.4svh, 1.6rem);
		text-wrap: wrap;
		text-shadow: 0 0 6px #000;
	}
	.unsaid {
		opacity: 0;
	}
	.weather {
		margin-top: 1rem;
		padding: 0.35rem 0.9rem;
		background: #0b0b0b;
		border: 1px solid #9a9a9a;
	}
	.weather:hover {
		color: #0b0b0b;
		background: #ededed;
	}
	section {
		position: relative;
		overflow: clip;
		padding: clamp(4rem, 9vw, 8rem) var(--spacing-gutter);
	}
	/* The string that starts at the title runs down the whole page. */
	section::before {
		content: '';
		position: absolute;
		top: 0;
		bottom: 0;
		right: calc(max(var(--spacing-gutter), 50% - 41rem) - var(--spacing-gutter) / 2 - 1.3px);
		width: 2.6px;
		background: repeating-linear-gradient(transparent 0 5px, rgb(255 255 255 / 0.35) 5px 7px), var(--red);
		box-shadow: 3px 4px 3px rgb(0 0 0 / 0.45);
	}
	.inner {
		position: relative;
		max-width: 82rem;
		margin-inline: auto;
	}
	.text-lead {
		max-width: 40em;
		margin-top: 1.1rem;
		font-size: 1.13em;
	}
	#jobs {
		background:
			radial-gradient(ellipse 60% 26rem at 50% 24rem, rgb(255 255 255 / 0.13), transparent),
			repeating-linear-gradient(0.6deg, #161616 0 5px, #1b1b1b 5px 8px, #131313 8px 15px);
	}
	/* Case files. The cover of the open one lifts, and the string goes round it. */
	.folders {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
		gap: 1.6rem 1.5rem;
		margin-top: 2.6rem;
	}
	.folders button {
		position: relative;
		display: grid;
		padding-top: 2.1rem;
		perspective: 50rem;
		text-align: left;
		color: #111;
		transform: rotate(-1.3deg);
		transition: transform 0.3s;
	}
	.folders button:nth-child(2n) {
		transform: rotate(1deg);
	}
	.folders button:hover {
		transform: translateY(-0.3rem);
	}
	.folders button[aria-pressed='true'] {
		transform: none;
	}
	.tab {
		position: absolute;
		top: 0;
		left: 0;
		padding: 0.4rem 1.7rem 0.6rem 0.9rem;
		line-height: 1.3;
		background: #a3a3a3;
		clip-path: polygon(0 0, calc(100% - 1rem) 0, 100% 100%, 0 100%);
	}
	.folders button:nth-child(2) .tab {
		left: 18%;
	}
	.folders button:nth-child(3) .tab {
		left: 36%;
	}
	.folders button:nth-child(4) .tab {
		left: 54%;
	}
	.sheet {
		position: absolute;
		inset: 2.1rem 0 0;
		background:
			repeating-linear-gradient(transparent 0 0.5rem, #9b9b9b 0.5rem 0.6rem) 0.9rem 0.7rem / 60% 1.9rem no-repeat,
			linear-gradient(#fff, #fff) 0.4rem 0.3rem / calc(100% - 0.8rem) 100% no-repeat,
			#a3a3a3;
	}
	.cover {
		position: relative;
		display: flex;
		align-items: flex-end;
		min-height: 7.6rem;
		padding: 1.6rem 1rem 1.1rem;
		font-family: 'League Gothic', sans-serif;
		font-size: 1.85rem;
		line-height: 1.02;
		text-wrap: balance;
		background: linear-gradient(160deg, #dedede, #b9b9b9);
		box-shadow: 0 0.9rem 1.4rem rgb(0 0 0 / 0.6);
		transform-origin: 50% 100%;
		transition: transform 0.4s cubic-bezier(0.4, 0, 0.2, 1);
	}
	[aria-pressed='true'] .cover {
		transform: rotateX(-26deg);
		background:
			linear-gradient(90deg, transparent calc(100% - 1.8rem), var(--red) 0 calc(100% - 1.62rem), transparent 0),
			linear-gradient(160deg, #fff, #dcdcdc);
	}
	.board {
		/* Taller again when narrow, where the system runs downwards */
		height: clamp(31rem, max(54vw, 54rem - 40vw), 43rem);
		margin-top: 2.2rem;
		border: clamp(7px, 1vw, 14px) solid #0a0a0a;
		outline: 1px solid #6a6a6a;
		box-shadow: 0 2rem 3rem #000;
	}
	/* The caption is a strip of typing, pinned up under the board. */
	.tale {
		position: relative;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 1rem 2rem;
		width: calc(100% - clamp(0rem, 4vw, 4rem));
		margin: -1.6rem auto 0;
		padding: 1.3rem clamp(1rem, 3vw, 2rem);
		color: #111;
		background: #ececec;
		box-shadow: 0 1rem 2rem rgb(0 0 0 / 0.7);
		transform: rotate(-0.35deg);
	}
	.line {
		flex: 1 1 24rem;
		min-width: min(100%, 12rem);
		font-size: 1.15em;
		font-weight: 700;
		line-height: 1.35;
	}
	.line :global(.stack) {
		align-items: center;
	}
	.tale :global(.steps button) {
		padding: 0.35rem 0.75rem 0.3rem;
		border: 1px solid #111;
	}
	.tale :global(.steps .done) {
		color: #fff;
		background: #111;
	}
	.tale :global(.steps [aria-current]) {
		background: var(--red);
		border-color: var(--red);
	}
	.legend {
		max-width: 44em;
		margin-top: 1.6rem;
	}
	#harness {
		padding-top: clamp(11rem, 16vw, 15rem);
		isolation: isolate;
		background:
			radial-gradient(ellipse 50% 9rem at 50% 6.6rem, rgb(255 255 255 / 0.2), transparent), #0b0b0b;
	}
	#harness::after {
		content: '';
		position: absolute;
		inset: 0 0 auto;
		z-index: -1;
		height: 70rem;
		background: conic-gradient(from 142deg at 50% 6.4rem, transparent, rgb(255 255 255 / 0.2) 14deg 62deg, transparent 76deg);
		mask-image: linear-gradient(#000 20%, transparent);
	}
	.lamp {
		position: absolute;
		top: 0;
		left: calc(50% - 7rem);
		width: 14rem;
	}
	/* In front of the wall, behind nobody */
	#stack::before {
		z-index: 1;
	}
	/* Here the string turns in to the button instead of running on. */
	#contact::before {
		display: none;
	}
	#stack {
		padding-bottom: 0;
		color: #0b0b0b;
		background: linear-gradient(#e3e3e3, #c2c2c2);
	}
	#record {
		background: radial-gradient(ellipse at 50% 40%, #3a3a3a, #101010 75%);
	}
	#contact {
		padding-bottom: 0;
		background: linear-gradient(90deg, rgb(0 0 0 / 0.6), transparent 30% 80%, rgb(0 0 0 / 0.6)), linear-gradient(#232323 calc(100% - 3.5rem), #0c0c0c 0);
	}
	@media (prefers-reduced-motion: reduce) {
		/* The shared rule leaves a very short transition on everything, which makes text settle in steps. */
		.noir,
		.noir :global(*),
		.noir :global(*::before),
		.noir :global(*::after) {
			transition: none !important;
		}
	}
</style>
