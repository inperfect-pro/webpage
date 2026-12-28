<script lang="ts">
	import Battle from '#lib/components/arcade/Battle.svelte';
	import Game from '#lib/components/arcade/Game.svelte';
	import Portrait from '#lib/components/arcade/Portrait.svelte';
	import WorldMap from '#lib/components/arcade/WorldMap.svelte';
	import Worlds from '#lib/components/arcade/Worlds.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import Stack from '#lib/components/Stack.svelte';
	import Steps from '#lib/components/Steps.svelte';
	import SystemScene from '#lib/components/SystemScene.svelte';
	import { profile, record } from '#lib/data/content.ts';
	import { Desk } from '#lib/runner.svelte.ts';
	import { Pipes } from '#lib/themes/arcade-pipes.ts';
	import { voice } from '#lib/voices/arcade.ts';

	const desk = new Desk(voice);
	const ranks = ['1st', '2nd', '3rd', '4th', '5th', '6th'];
</script>

<Seo path="/arcade" color="#14121f" />

<div class="arcade">
	<Game />

	<main id="main" tabindex="-1">
		<section id="jobs">
			<div class="top">
				<h2 class="logo">Pick a level</h2>
				<p>Four problems I’d gladly take on. Pick one, and watch how I’d play it.</p>
			</div>
			<WorldMap {desk} />
			<div class="level"><SystemScene stage={Pipes} font="600 19px 'Pixelify Sans'" {desk} /></div>
			<div class="talk">
				<div class="dialogue">
					<div class="face"><Portrait side={40} /></div>
					<div class="says">
						<p class="who">Jaro</p>
						<div class="line" aria-live="polite"><Stack options={desk.lines} value={desk.line} /></div>
						<div class="next"><Steps {desk} word="Step" /><span class="marker" aria-hidden="true"></span></div>
					</div>
				</div>
			</div>
		</section>

		<section id="harness">
			<div class="inner">
				<h2 class="logo">Same hero, better gear</h2>
				<p class="text-lead">
					A model alone is a hero with empty pockets. The harness is the gear around it: what it gets to
					see, what it may do, and how anyone notices a mistake. Take a piece off and see which hits land.
				</p>
				<Battle />
			</div>
		</section>

		<section id="stack">
			<div class="top">
				<h2 class="logo">Five worlds I know my way around</h2>
				<p>These are the tools I work with. Give any block a bump.</p>
			</div>
			<Worlds />
		</section>

		<section id="record">
			<div class="inner">
				<h2 class="logo">High scores</h2>
				<p>My track record, latest first. No points here, only what got built.</p>
				<ol>
					{#each record as job, i (job.place)}
						<li>
							<span class="rank" aria-hidden="true">{ranks[i]}</span>
							<div class="entry">
								<div class="row">
									<p class="years">{job.years}</p>
									<h3>{job.place}</h3>
									<p class="role">{job.role}</p>
								</div>
								<p class="text">{job.text}</p>
							</div>
						</li>
					{/each}
				</ol>
			</div>
		</section>

		<section id="contact">
			<div class="continue">
				<div class="picture"><Portrait side={56} alt={profile.name} /></div>
				<div class="words">
					<h2 class="logo">
						Continue?
						<span class="count" aria-hidden="true"
							><span>{#each [9, 8, 7, 6, 5, 4, 3, 2, 1, 0] as n (n)}<i>{n}</i>{/each}</span></span
						>
					</h2>
					<p class="text-lead">
						To insert a coin, send me a message on LinkedIn. Tell me which level you’re stuck on, and
						we’ll look at it together.
					</p>
					<p>
						I’m Jarosław, or Jaro for short. I started in Java more than ten years ago, and have since
						built production systems for banks, startups and most sizes in between.
					</p>
					<p>
						I’m still levelling up. My <a href={profile.links.Udemy}>Udemy profile</a> shows what I’m
						studying.
					</p>
					<p class="actions">
						<a class="key jump" href={profile.links.LinkedIn}>Insert coin on LinkedIn</a>
						<a class="key" href={profile.links.GitHub}>GitHub</a>
						<a class="key" href={profile.links.Facebook}>Facebook</a>
					</p>
				</div>
			</div>
		</section>
	</main>
</div>

<style>
	:global(body:has(.arcade)) {
		background: #14121f;
	}
	.arcade {
		--ink: #14121f;
		--brick: #b5482a;
		--coin: #fcc419;
		--loud: 'Press Start 2P', monospace;
		/* Borders made of four straight pieces, so the corners stay open like in old games. */
		--edge: 0 -4px #14121f, 0 4px #14121f, -4px 0 #14121f, 4px 0 #14121f;
		--edge-white: 0 -4px #fff, 0 4px #fff, -4px 0 #fff, 4px 0 #fff;
		--edge-grey: 0 -4px #858194, 0 4px #858194, -4px 0 #858194, 4px 0 #858194;
		font-family: 'Pixelify Sans', system-ui, sans-serif;
		font-size: clamp(1.15rem, 1.05rem + 0.35vw, 1.4rem);
		line-height: 1.45;
		/* The joined fi and fl of this font read as an A. */
		font-variant-ligatures: none;
		color: #fff;
	}
	/* White letters with a hard black edge, readable on any of the skies. */
	.arcade :global(.logo) {
		--e: max(3px, 0.11em);
		font-family: var(--loud);
		letter-spacing: 0;
		line-height: 1.55;
		color: #fff;
		text-shadow:
			calc(-1 * var(--e)) calc(-1 * var(--e)) var(--ink),
			0 calc(-1 * var(--e)) var(--ink),
			var(--e) calc(-1 * var(--e)) var(--ink),
			calc(-1 * var(--e)) 0 var(--ink),
			var(--e) 0 var(--ink),
			calc(-1 * var(--e)) var(--e) var(--ink),
			0 var(--e) var(--ink),
			var(--e) var(--e) var(--ink),
			var(--e) calc(2 * var(--e)) var(--ink),
			0 calc(2 * var(--e)) var(--ink);
	}
	h2 {
		font-size: clamp(1.2rem, 0.85rem + 1.6vw, 2.5rem);
	}
	/* Fat buttons that go down when pressed. */
	.arcade :global(.key) {
		display: inline-block;
		margin: 4px;
		padding: 0.7rem 1.1rem;
		font-family: var(--loud);
		font-size: 0.85rem;
		line-height: 1.5;
		text-align: center;
		color: var(--ink);
		background: #e4e1ef;
		box-shadow:
			inset 4px 4px #fff,
			inset -4px -4px #a5a1b6,
			var(--edge);
	}
	.arcade :global(.key.jump) {
		background: var(--coin);
		box-shadow:
			inset 4px 4px #fff0a8,
			inset -4px -4px #c98a00,
			var(--edge);
	}
	.arcade :global(.key:hover) {
		background: #fff;
	}
	.arcade :global(.key:active) {
		transform: translateY(4px);
	}
	.arcade :global(.key:focus-visible) {
		outline: 4px solid #fff;
		outline-offset: 6px;
	}
	.inner {
		max-width: 80rem;
		margin-inline: auto;
	}
	.top {
		padding: clamp(3rem, 6vw, 5.5rem) var(--spacing-gutter) 1.6rem;
	}
	.top p {
		margin-top: 1rem;
		max-width: 40em;
		font-size: var(--text-lead);
		line-height: 1.4;
	}
	.text-lead {
		margin-top: 1.2rem;
		max-width: 38em;
		line-height: 1.42;
	}

	/* The map: a meadow of tiles in two greens. */
	#jobs {
		color: var(--ink);
		background: conic-gradient(#3cb043 25%, #46b94d 0 50%, #3cb043 0 75%, #46b94d 0) 50% 0 / 6rem 6rem;
	}
	.level {
		/* Taller when it is narrow, because the pipes then run downwards. */
		height: clamp(36rem, max(40vw, 52rem - 20vw), 48rem);
		border-block: 8px solid var(--ink);
	}
	.talk {
		padding: 1.6rem var(--spacing-gutter) 2.4rem;
		color: #fff;
		background: var(--ink);
	}
	.dialogue {
		display: flex;
		flex-wrap: wrap;
		gap: 1.1rem 1.6rem;
		max-width: 66rem;
		margin: 4px auto;
		padding: clamp(1rem, 2vw, 1.6rem);
		background: #26308c;
		box-shadow: var(--edge-white);
	}
	.face {
		flex: none;
		width: clamp(5rem, 11vw, 9rem);
		align-self: flex-start;
		margin: 4px;
		box-shadow: var(--edge-white);
	}
	.says {
		flex: 1 1 17rem;
		min-width: 0;
	}
	.who {
		font-family: var(--loud);
		font-size: 0.9rem;
		color: var(--coin);
	}
	.line {
		margin-block: 0.5rem 1rem;
		font-size: var(--text-lead);
		line-height: 1.35;
	}
	.next {
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
		gap: 1rem;
	}
	.next :global(.steps button) {
		padding: 0.3rem 0.8rem;
		font-weight: 600;
		color: #fff;
		background: var(--ink);
	}
	.next :global(.steps button:hover) {
		background: #4a4757;
	}
	.next :global(.steps .done) {
		color: var(--ink);
		background: #8be07f;
	}
	.next :global(.steps .done:hover) {
		background: #c4f5bc;
	}
	.next :global(.steps [aria-current]) {
		background: var(--coin);
	}
	/* The little triangle that asks you to read on. */
	.marker {
		flex: none;
		width: 20px;
		height: 12px;
		background:
			linear-gradient(#fff, #fff) 0 0 / 20px 4px no-repeat,
			linear-gradient(#fff, #fff) 4px 4px / 12px 4px no-repeat,
			linear-gradient(#fff, #fff) 8px 8px / 4px 4px no-repeat;
		animation: blink 1s steps(1) infinite;
	}
	@keyframes blink {
		50% {
			opacity: 0;
		}
	}

	/* The battle takes place in a brick castle. */
	#harness {
		padding: var(--spacing-section) var(--spacing-gutter);
		background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='64'%3E%3Cpath fill='%23a23e22' d='M0 0h64v4H0zM0 32h64v4H0zM0 4h4v28H0zM32 36h4v28h-4z'/%3E%3C/svg%3E") var(--brick);
	}

	#stack {
		background: var(--ink);
	}

	/* High scores, one colour per line. */
	#record {
		padding: var(--spacing-section) var(--spacing-gutter);
		background: #000;
	}
	#record .inner > p {
		margin-top: 1rem;
	}
	ol {
		margin-top: clamp(2rem, 4vw, 3.5rem);
		display: grid;
		gap: 2.2rem;
	}
	ol li {
		--c: #ff8f8f;
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem 2rem;
	}
	ol li:nth-child(2) {
		--c: #ffb066;
	}
	ol li:nth-child(3) {
		--c: #fcc419;
	}
	ol li:nth-child(4) {
		--c: #8be07f;
	}
	ol li:nth-child(5) {
		--c: #7fd8ff;
	}
	ol li:nth-child(6) {
		--c: #d3b4ff;
	}
	.rank,
	.years,
	#record h3 {
		font-family: var(--loud);
		line-height: 1.6;
		color: var(--c);
	}
	.rank {
		flex: none;
		width: 4em;
		font-size: clamp(1rem, 0.8rem + 0.8vw, 1.6rem);
	}
	.entry {
		flex: 1 1 18rem;
		min-width: 0;
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0.1rem 2rem;
		padding-bottom: 0.5rem;
		border-bottom: 4px dotted #4a4757;
	}
	.years {
		flex: 0 0 13em;
		font-size: 0.85rem;
	}
	#record h3 {
		flex: 1 1 13em;
		min-width: 0;
		font-size: clamp(0.9rem, 0.8rem + 0.4vw, 1.15rem);
	}
	.role {
		flex: 1 1 15em;
	}
	.text {
		margin-top: 0.6rem;
		max-width: 48em;
	}

	#contact {
		padding: var(--spacing-section) var(--spacing-gutter);
		/* A night sky, with a few square stars */
		background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='320' height='280'%3E%3Cpath fill='%237d88e0' d='M24 40h4v4h-4zM136 20h4v4h-4zM260 84h4v4h-4zM76 148h4v4h-4zM196 196h4v4h-4zM300 244h4v4h-4zM36 236h4v4h-4zM168 112h4v4h-4z'/%3E%3C/svg%3E") #26308c;
	}
	.continue {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 2.5rem clamp(2rem, 6vw, 6rem);
		max-width: 80rem;
		margin-inline: auto;
	}
	.picture {
		flex: 1 1 17rem;
		max-width: 27rem;
		margin: 8px;
		box-shadow:
			0 -8px #fff,
			0 8px #fff,
			-8px 0 #fff,
			8px 0 #fff;
	}
	.words {
		flex: 1.5 1 21rem;
		min-width: 0;
	}
	.words p {
		margin-top: 1.1rem;
		max-width: 36em;
	}
	.words p a:not(:global(.key)) {
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}
	/* A strip of digits that jumps up one line every second, and starts over after 0. */
	.count {
		display: inline-block;
		height: 1.55em;
		overflow: hidden;
		vertical-align: bottom;
		padding-inline: 0.2em;
		color: var(--coin);
	}
	.count span {
		display: block;
		animation: count 10s steps(10) infinite;
	}
	.count i {
		display: block;
		font-style: normal;
	}
	@keyframes count {
		to {
			transform: translateY(-100%);
		}
	}
	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.9rem;
	}
	@media (prefers-reduced-motion: reduce) {
		.marker,
		.count span {
			animation: none;
		}
	}
</style>
