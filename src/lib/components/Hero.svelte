<script lang="ts">
	import { onMount } from 'svelte';
	import { profile, scenarios, type Scenario } from '#lib/data/content.ts';
	import { Show } from '#lib/fireworks/show.ts';

	const STEP_MS = 2800;

	let hero: HTMLElement;
	let stage: HTMLElement;
	let canvas: HTMLCanvasElement;
	let show: Show | undefined;
	let still = false;

	// Raw, because the buttons compare it by identity and a proxy would never match.
	let active = $state.raw<Scenario | null>(null);
	let reached = $state(-1);
	let timers: ReturnType<typeof setTimeout>[] = [];

	const stop = () => {
		timers.forEach(clearTimeout);
		timers = [];
	};

	function goTo(scenario: Scenario, step: number) {
		reached = step;
		if (step < scenario.steps.length) show?.light(scenario.steps[step].lights);
		else show?.finale(scenario);
	}

	function pick(scenario: Scenario) {
		stop();
		if (active === scenario) return release();
		active = scenario;
		reached = -1;
		show?.assemble(scenario);
		if (still) goTo(scenario, 0);
		else
			for (let i = 0; i <= scenario.steps.length; i++)
				timers.push(setTimeout(() => goTo(scenario, i), 1000 + i * STEP_MS));
		// On a narrow screen the sky can be below the fold. Bring it into view.
		const { top, bottom } = stage.getBoundingClientRect();
		if (bottom > window.innerHeight + 80 || top < 0)
			stage.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
	}

	/** Choosing a step by hand stops the run there, to read at leisure. */
	function revisit(scenario: Scenario, step: number) {
		stop();
		goTo(scenario, step);
	}

	function release() {
		stop();
		active = null;
		reached = -1;
		show?.release();
	}

	/** Clicking the sky sets off a firework. It is decoration, so it has no keyboard equivalent. */
	function launch(event: MouseEvent) {
		if ((event.target as Element).closest('a, button, h1, p, li')) return;
		const r = hero.getBoundingClientRect();
		show?.launch(event.clientX - r.left, event.clientY - r.top);
	}

	onMount(() => {
		still = matchMedia('(prefers-reduced-motion: reduce)').matches;
		show = new Show(canvas, still);
		const measure = () => {
			const h = hero.getBoundingClientRect();
			const s = stage.getBoundingClientRect();
			show?.resize(h.width, h.height, { x: s.left - h.left, y: s.top - h.top, w: s.width, h: s.height });
		};
		measure();
		show.open();
		const size = new ResizeObserver(measure);
		size.observe(hero);
		size.observe(stage);
		const seen = new IntersectionObserver(([entry]) => show?.setVisible(entry.isIntersecting));
		seen.observe(hero);
		hero.addEventListener('click', launch);
		return () => {
			stop();
			size.disconnect();
			seen.disconnect();
			show?.destroy();
		};
	});
</script>

<header bind:this={hero} class="hero bg-dusk text-white">
	<canvas bind:this={canvas} aria-hidden="true"></canvas>

	<div class="bar">
		<p class="font-bold">{profile.name}</p>
		<nav aria-label="Sections">
			<a href="#harness">Harness</a>
			<a href="#technologies">Technologies</a>
			<a href="#record">Track record</a>
			<a href="#contact">Contact</a>
		</nav>
	</div>

	<div class="body">
		<div class="copy">
			<h1>I put AI agents to work inside the systems you already run.</h1>
			<p class="text-lead">
				I’m a forward deployed engineer. I bring ten years of distributed systems to your team, and
				stay until the agents earn their place in it.
			</p>
			<div class="ask">
				<p id="ask" class="font-bold">Pick a problem and watch a system come together.</p>
				<ul aria-labelledby="ask">
					{#each scenarios as scenario (scenario.id)}
						<li>
							<button
								type="button"
								aria-pressed={active === scenario}
								aria-controls="caption"
								onclick={() => pick(scenario)}>{scenario.problem}</button
							>
						</li>
					{/each}
				</ul>
			</div>
		</div>
		<div class="stage" bind:this={stage}></div>
	</div>

	<div class="caption bg-dusk" id="caption">
		{#if active}
			<div class="progress">
				{#each active.steps as step, i (step.text)}
					<button
						type="button"
						class={{ reached: reached >= i }}
						aria-label="Step {i + 1} of {active.steps.length}"
						aria-current={reached === i ? 'step' : undefined}
						onclick={() => revisit(active!, i)}
					></button>
				{/each}
			</div>
		{/if}
		<div class="line">
			<p class="text-lead" aria-live="polite">
				{#if !active}
					Each star is a technology I work with. Click the sky to launch one.
				{:else if reached < 0}
					{active.problem}? Here’s one way in.
				{:else if reached < active.steps.length}
					{active.steps[reached].text}
				{:else}
					And it’s live. This is an example design, not a client’s system.
				{/if}
			</p>
			{#if active}
				<button type="button" class="back" onclick={release}>Back to the fireworks</button>
			{/if}
		</div>
	</div>
</header>

<style>
	.hero {
		position: relative;
		display: flex;
		flex-direction: column;
		min-height: 100svh;
		/* Not hidden: that would make the hero a scroll container and stop the caption sticking. */
		overflow: clip;
		isolation: isolate;
	}
	canvas {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		z-index: -1;
	}
	.bar {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: 0.25rem 2rem;
		padding: 1.25rem var(--spacing-gutter);
	}
	nav {
		display: flex;
		flex-wrap: wrap;
		gap: 0 1.5rem;
	}
	nav a {
		padding-block: 0.25rem;
		text-underline-offset: 0.3em;
	}
	nav a:hover {
		text-decoration: underline;
	}
	.body {
		flex: 1;
		display: flex;
		flex-wrap: wrap;
		gap: 1rem 2.5rem;
		padding-inline: var(--spacing-gutter);
	}
	.copy {
		flex: 1 1 27rem;
		min-width: min(100%, 17rem);
		align-self: center;
		padding-block: clamp(0.75rem, 1.6svh, 3rem);
		container-type: inline-size;
	}
	.stage {
		flex: 1.35 1 30rem;
		min-width: min(100%, 17rem);
		min-height: min(34rem, 64svh);
	}
	h1 {
		font-size: clamp(2.1rem, min(9.6cqi, 13svh), 4.6rem);
		max-width: 15em;
	}
	.copy .text-lead {
		margin-top: 1.4rem;
		max-width: 34em;
		line-height: 1.45;
	}
	.ask {
		margin-top: 2rem;
	}
	.ask ul {
		display: flex;
		flex-wrap: wrap;
		gap: 0.6rem;
		margin-top: 0.8rem;
	}
	.ask button {
		padding: 0.6rem 1.05rem;
		border-radius: 999px;
		background: #fff;
		color: var(--color-deep);
		font-weight: 600;
		text-align: left;
		transition: background-color 0.15s;
	}
	.ask button:not([aria-pressed='true']):hover {
		background: var(--color-sky);
	}
	.ask button:focus-visible {
		outline-color: #fff;
	}
	.ask button[aria-pressed='true'] {
		background: var(--color-sodium);
	}
	/* Sticks to the bottom of the window, so the story stays beside the system it explains. */
	.caption {
		position: sticky;
		bottom: 0;
		display: flex;
		flex-direction: column;
		justify-content: flex-end;
		gap: 0.4rem;
		min-height: 6.5rem;
		padding: 0.25rem var(--spacing-gutter) 1.4rem;
	}
	.progress {
		display: flex;
		gap: 0.6rem;
	}
	.progress button {
		flex: 1;
		padding-block: 0.75rem;
	}
	.progress button::before {
		content: '';
		display: block;
		height: 5px;
		background: rgb(255 255 255 / 0.32);
		transition: background-color 0.4s;
	}
	.progress button:hover::before {
		background: #fff;
	}
	.progress .reached::before {
		background: var(--color-sodium);
	}
	.line {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: 0.3rem 2rem;
	}
	.line p {
		margin: 0;
		flex: 1 1 20rem;
		min-width: min(100%, 15rem);
	}
	.back {
		text-decoration: underline;
		text-underline-offset: 0.25em;
	}
</style>
