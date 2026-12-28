<script lang="ts">
	import { tick } from 'svelte';
	import { goto } from '$app/navigation';
	import Seo from '#lib/components/Seo.svelte';
	import Banner from '#lib/components/terminal/Banner.svelte';
	import Contact from '#lib/components/terminal/Contact.svelte';
	import Harness from '#lib/components/terminal/Harness.svelte';
	import Jobs from '#lib/components/terminal/Jobs.svelte';
	import Line from '#lib/components/terminal/Line.svelte';
	import Log from '#lib/components/terminal/Log.svelte';
	import Output from '#lib/components/terminal/Output.svelte';
	import Prompt from '#lib/components/terminal/Prompt.svelte';
	import Shape from '#lib/components/terminal/Shape.svelte';
	import Tree from '#lib/components/terminal/Tree.svelte';
	import Whoami from '#lib/components/terminal/Whoami.svelte';
	import { profile, techs } from '#lib/data/content.ts';
	import { colours, parse, type Colour, type Command } from '#lib/themes/terminal-agent.ts';
	import { motion } from '#lib/themes/terminal-motion.svelte.ts';
	import { shapes } from '#lib/themes/terminal-shape.ts';
	import { Trial } from '#lib/trial.svelte.ts';
	import { voice } from '#lib/voices/terminal.ts';

	const boot = ['over a decade of distributed systems', `${techs.length} tools`, 'one agent harness, four parts'];
	const trial = new Trial(voice.harness);

	const starters = ['help', 'run 2', 'off permissions', 'what did you do at UBS?'];
	interface Entry {
		id: number;
		typed: string;
		command: Command;
		snapshot: Trial['result'];
	}
	let entries = $state.raw<Entry[]>([]);
	let colour = $state<Colour>('green');
	let pane: HTMLElement | undefined = $state();
	let shape = $state<(typeof shapes)[number]>('knot');
	/** Read out politely: a short version of the newest output, never the transcript. */
	let spoken = $state('');
	let id = 0;

	function summary(c: Command): string {
		switch (c.kind) {
			case 'say':
				return c.lines.join(' ');
			case 'switch':
				return `${c.part} is ${c.on ? 'on' : 'off'}. ${trial.result.verdict}`;
			case 'run':
				return `Job ${c.job + 1} is running.`;
			case 'colour':
				return `The screen is ${c.colour} now.`;
			case 'spin':
				return `The shape is a ${c.shape} now.`;
			case 'open':
				return `Opening ${c.link} in a new tab.`;
			default:
				return `${c.kind}: printed just above the prompt.`;
		}
	}

	async function run(typed: string) {
		let command = parse(typed);
		if (command.kind === 'empty') return;
		if (command.kind === 'exit') return goto('/');
		if (command.kind === 'clear') {
			entries = [];
			spoken = 'Answers closed.';
			return;
		}
		if (command.kind === 'switch') trial.on[command.part] = command.on;
		if (command.kind === 'open') window.open(profile.links[command.link], '_blank', 'noopener');
		if (command.kind === 'colour') colour = command.colour;
		if (command.kind === 'spin') {
			const wanted = command.shape;
			shape = shapes.find((s) => s === wanted) ?? shapes[(shapes.indexOf(shape) + 1) % shapes.length];
			command = { kind: 'spin', shape };
		}
		// A pane this long is enough. Older output scrolls off, as it does in a real one.
		entries = [...entries.slice(-19), { id: ++id, typed: typed.trim(), command, snapshot: trial.result }];
		spoken = summary(command);
		await tick();
		const newest = document.getElementById(`out-${id}`);
		if (pane && newest) pane.scrollTop = newest.offsetTop;
	}

	// The colour sits on the body, so it has to go when the page does.
	$effect(() => {
		document.body.dataset.colour = colour;
		return () => delete document.body.dataset.colour;
	});
</script>

<Seo path="/terminal" color="#050b07" />
<svelte:head>
	<noscript>
		<style>
			#prompt {
				display: none;
			}
		</style>
	</noscript>
</svelte:head>

<div class={['term', { held: motion.held }]}>
	<header>
		<div class="bar">
			<p>inperfect.pro</p>
			<nav aria-label="Sections">
				<a href="/">Change flavour</a>
				{#each ['jobs', 'harness', 'stack', 'record', 'contact'] as name (name)}
					<a href="#{name}">{name === 'record' ? 'log' : name}</a>
				{/each}
			</nav>
			<div class="tubes" role="group" aria-label="Screen colour">
				{#each colours as c (c)}<button type="button" class={c} aria-pressed={colour === c} onclick={() => (colour = c)}>{c}</button>{/each}
			</div>
		</div>
		<div class="hero">
			<div class="intro">
				<ul class="boot">
					{#each boot as line, i (line)}<li style:--i={i}><span>[ ok ]</span> loaded {line}</li>{/each}
				</ul>
				<Banner />
				<h1><span>Principal Engineer.</span> I put AI agents to work inside the systems you already run.</h1>
				<div class="usage">
					<p><b>usage:</b> press a command, or type one at the bottom and press Enter</p>
					<div class="keys">
						{#each starters as line (line)}<button type="button" onclick={() => run(line)}>{line}</button>{/each}
					</div>
					<p>No typing needed. Everything is also on this page: just scroll.</p>
				</div>
			</div>
			<div class="solid"><Shape bind:shape /></div>
		</div>
	</header>

	<main id="main" tabindex="-1">
		<section id="whoami">
			<Line command="whoami" />
			<Whoami />
		</section>
		<section id="jobs">
			<Line command="jobs" note="four things people get stuck on, and a way in" />
			<Jobs />
		</section>
		<section id="harness">
			<Line command="harness" note="the part that isn’t the model" />
			<Harness {trial} />
		</section>
		<section id="stack">
			<Line command="stack" note="everything installed on this machine" />
			<Tree />
		</section>
		<section id="record">
			<Line command="log" note="where I’ve worked, latest first" />
			<Log />
		</section>
		<section id="contact">
			<Line command="contact" note="a person reads these" />
			<Contact />
		</section>
		<noscript><p>The prompt needs JavaScript. Everything worth printing is already above.</p></noscript>
	</main>

	<Prompt onrun={run}>
		{#if entries.length}
			<div class="answers">
				<div class="top">
					<p>Answers</p>
					<button type="button" onclick={() => run('clear')}>close</button>
				</div>
				<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
				<div class="pane" bind:this={pane} tabindex="0" role="region" aria-label="Answers">
					{#each entries as entry (entry.id)}
						<section class="entry" id="out-{entry.id}" aria-label="Output of {entry.typed}">
							<Output typed={entry.typed} command={entry.command} snapshot={entry.snapshot} {trial} onrun={run} />
						</section>
					{/each}
				</div>
			</div>
		{/if}
	</Prompt>
	<p class="sr" role="status">{spoken}</p>
	<div class="glass" aria-hidden="true"></div>
</div>

<style>
	/* The whole screen is mixed from one colour: `colour amber` only swaps that. */
	:global(body:has(.term)) {
		--ink: #4dff88;
		--bg: color-mix(in oklab, var(--ink) 5%, #030504);
		--hi: color-mix(in oklab, var(--ink) 28%, #fff);
		--dim: color-mix(in oklab, var(--ink) 74%, var(--bg));
		--faint: color-mix(in oklab, var(--ink) 20%, var(--bg));
		background: var(--bg);
	}
	:global(body[data-colour='amber']:has(.term)) {
		--ink: #ffb52e;
	}
	:global(body[data-colour='ice']:has(.term)) {
		--ink: #7fd8ff;
	}
	/* Whatever gets focus or is linked to stays clear of the prompt. */
	:global(html:has(.term)) {
		scroll-padding: 1.5rem 0 9rem;
	}
	.term {
		--edge: clamp(1rem, 4vw, 4.5rem);
		display: flex;
		flex-direction: column;
		min-height: 100vh;
		min-height: 100dvh;
		font-family: 'VT323', 'Courier New', monospace;
		font-size: clamp(1.4rem, 1.28rem + 0.42vw, 1.85rem);
		/* Joined letters would push the columns out of line. */
		font-variant-ligatures: none;
		line-height: 1.25;
		color: var(--ink);
	}
	main {
		flex: 1;
	}
	.bar {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 0 2rem;
		padding: 0.35rem var(--edge);
		line-height: 1.2;
		color: var(--bg);
		background: var(--ink);
	}
	nav {
		display: flex;
		flex-wrap: wrap;
		gap: 0 0.3rem;
		margin-inline: -0.5rem;
	}
	nav a {
		padding: 0.15rem 0.5rem;
		text-decoration: none;
	}
	nav a:hover {
		color: var(--ink);
		background: var(--bg);
	}
	.hero {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 1.5rem clamp(1.5rem, 4vw, 5rem);
		padding: clamp(1rem, 2.4vw, 2.5rem) var(--edge);
	}
	.intro {
		flex: 1.25 1 min(100%, 30rem);
		display: grid;
		gap: clamp(0.9rem, 1.6vw, 1.5rem);
	}
	.solid {
		flex: 1 1 min(100%, 22rem);
		min-width: 0;
	}
	.boot {
		line-height: 1.15;
		color: var(--dim);
	}
	.boot span {
		color: var(--ink);
	}
	.boot li {
		animation: appear 0.01s calc(var(--i) * 0.22s) backwards;
	}
	@keyframes appear {
		from {
			opacity: 0;
		}
	}
	h1 {
		font: inherit;
		font-size: clamp(2.1rem, 1.3rem + 2.7vw, 4.6rem);
		line-height: 0.92;
		letter-spacing: 0;
		color: var(--hi);
	}
	h1 span {
		display: block;
		color: var(--ink);
	}
	.intro p {
		max-width: 38em;
	}
	section {
		padding: clamp(2rem, 4vw, 4rem) var(--edge);
	}
	section > :global(.line) {
		margin-bottom: clamp(1.2rem, 2vw, 2rem);
	}
	/* The answers open right above the prompt, over the page, so nothing on it moves. */
	.answers {
		position: absolute;
		inset: auto 0 100%;
		background: var(--bg);
		border-top: 2px solid var(--ink);
	}
	.top {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 0.1rem var(--edge);
		color: var(--bg);
		background: var(--ink);
	}
	.top button {
		padding: 0.1rem 0.7rem;
	}
	.top button:hover {
		color: var(--ink);
		background: var(--bg);
	}
	.pane {
		position: relative;
		height: min(52dvh, 40rem);
		overflow-y: auto;
		overscroll-behavior: contain;
		scrollbar-color: var(--ink) var(--faint);
	}
	/* The newest answer always starts at the top of the pane. */
	.entry {
		padding-block: 1rem;
	}
	.entry:last-child {
		min-height: 100%;
	}
	.usage {
		padding: 0.5rem 1rem 0.6rem;
		border: 2px solid var(--ink);
	}
	.usage b {
		font-weight: 400;
		color: var(--hi);
	}
	.usage .keys {
		display: flex;
		flex-wrap: wrap;
		gap: 0 0.6rem;
		margin: 0.3rem 0 0.3rem -0.5rem;
	}
	.tubes {
		display: flex;
		align-items: center;
		gap: 0.3rem;
	}
	.tubes button {
		padding: 0.05rem 0.6rem;
		color: #050b07;
		border: 2px solid #050b07;
	}
	.tubes .green {
		background: #4dff88;
	}
	.tubes .amber {
		background: #ffb52e;
	}
	.tubes .ice {
		background: #7fd8ff;
	}
	.tubes [aria-pressed='true'] {
		color: #fff;
		background: #050b07;
	}
	noscript p {
		padding: 1.5rem var(--edge);
	}

	/* Nothing here fades. This also stops the reduced motion rule in app.css, which gives
	   everything a 0.01ms transition, from passing a new font size down one level per frame. */
	.term :global(*) {
		transition-property: none;
	}
	/* Shared by every part of the page. */
	.term :global(.sr) {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
	.term :global(kbd) {
		font: inherit;
		color: var(--hi);
		white-space: nowrap;
	}
	.term :global(:focus-visible) {
		outline-color: var(--hi);
	}
	.term :global(p a) {
		color: var(--hi);
		text-decoration: underline;
		text-underline-offset: 0.18em;
	}
	/* Small keys are written the way a terminal would: [ like this ]. */
	.term :global(:is(.keys, .chips, form, .photo) button) {
		padding: 0.25rem 0.5rem;
		font: inherit;
		line-height: 1.2;
		color: var(--ink);
		background: none;
		border: 0;
	}
	.term :global(:is(.keys, .chips, form, .photo) button)::before {
		content: '[ ';
	}
	.term :global(:is(.keys, .chips, form, .photo) button)::after {
		content: ' ]';
	}
	.term :global(:is(.keys, .chips, form, .photo) button:hover) {
		color: var(--hi);
		background: var(--faint);
	}
	.term :global(:is(.keys, .photo) button:is([aria-pressed='true'], [aria-current='step'])) {
		color: var(--bg);
		background: var(--ink);
	}

	/* The glass of the tube: scanlines, darker corners and a flicker now and then. */
	.glass {
		position: fixed;
		inset: 0;
		z-index: 10;
		pointer-events: none;
		border-radius: clamp(0.8rem, 2vw, 2rem);
		background:
			radial-gradient(120% 120% at 50% 50%, transparent 72%, rgb(0 0 0 / 0.55)),
			repeating-linear-gradient(transparent 0 2px, rgb(0 0 0 / 0.16) 2px 4px);
		box-shadow: 0 0 0 4rem #000;
		animation: flicker 13s linear infinite;
	}
	.held .glass {
		animation: none;
	}
	@keyframes flicker {
		0%,
		96.9%,
		97.6%,
		98.2%,
		100% {
			background-color: transparent;
		}
		97.2%,
		97.9% {
			background-color: rgb(0 0 0 / 0.14);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.glass,
		.boot li {
			animation: none;
		}
	}
</style>
