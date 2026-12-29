<script lang="ts">
	import { onMount } from 'svelte';
	import Armoury from '#lib/components/medieval/Armoury.svelte';
	import Chronicle from '#lib/components/medieval/Chronicle.svelte';
	import Tower from '#lib/components/medieval/Tower.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import Stack from '#lib/components/Stack.svelte';
	import Steps from '#lib/components/Steps.svelte';
	import SystemScene from '#lib/components/SystemScene.svelte';
	import { groups, profile, techs } from '#lib/data/content.ts';
	import { icons } from '#lib/data/icons.ts';
	import photo from '#lib/jaro.webp';
	import { Desk } from '#lib/runner.svelte.ts';
	import { Quest } from '#lib/themes/quest.ts';
	import { QuestMap, tincture } from '#lib/themes/questmap.ts';
	import { voice } from '#lib/voices/medieval.ts';

	let hero: HTMLElement;
	let scene: HTMLCanvasElement;
	let quest: Quest | undefined = $state.raw();
	let slain = $state(0);
	let paused = $state(false);
	let still = $state(true);

	const desk = new Desk(voice);

	const guilds: Record<string, string> = {
		agents: 'Guild of the Summoned',
		backend: 'Guild of Masons',
		data: 'Guild of Rivers',
		frontend: 'Guild of Glaziers',
		platform: 'Guild of the Watch'
	};

	onMount(() => {
		still = matchMedia('(prefers-reduced-motion: reduce)').matches;
		const q = new Quest(scene, still);
		quest = q;
		q.onslain = (total) => (slain = total);
		const size = new ResizeObserver(() => {
			q.resize(hero.clientWidth, hero.clientHeight);
		});
		size.observe(hero);
		// The canvas text needs its font, which nothing else on screen may have asked for yet.
		document.fonts.load('600 17px Grenze').then(() => q.resize(hero.clientWidth, hero.clientHeight));

		const seen = new IntersectionObserver(([e]) => q.setVisible(e.isIntersecting));
		seen.observe(hero);
		return () => {
			q.stop();
			size.disconnect();
			seen.disconnect();
		};
	});
</script>

<Seo path="/medieval" color="#234a6b" />

<div class="realm">
	<header bind:this={hero}>
		<canvas class="scene" bind:this={scene} aria-hidden="true"></canvas>
		<div class="bar">
			<p>{profile.name}</p>
			<nav aria-label="Sections">
				<a href="/">Change flavour</a>
				<a href="#quests">Quests</a>
				<a href="#harness">Armoury</a>
				<a href="#guilds">Guilds</a>
				<a href="#record">Chronicle</a>
				<a href="#tower">Tower</a>
				<a href="#contact">Contact</a>
			</nav>
		</div>
		<div class="scroll">
			<h1>I put AI agents to work inside the systems you already run.</h1>
			<p class="text-lead">
				Hail! I’m a principal engineer, and a paladin by oath. I ride out to where the trouble is, with
				over a decade of distributed systems in the saddlebags, and stay until Bad Quality is driven off
				your land.
			</p>
			{#if !still}
				<div class="help">
					<button type="button" onclick={() => quest?.strike()}>Strike</button>
					<button type="button" class="holy" onclick={() => quest?.smite()}>Smite</button>
					<button type="button" class="holy" onclick={() => quest?.raiseWard()}>Raise a ward</button>
					<button
						type="button"
						class="quiet"
						onclick={() => {
							paused = !paused;
							quest?.setPaused(paused);
						}}>{paused ? 'Carry on' : 'Rest'}</button
					>
					<p>Foes slain: <strong>{slain}</strong></p>
				</div>
			{/if}
		</div>
	</header>

	<main id="main" tabindex="-1">
		<section id="quests" class="wood">
			<div class="inner">
				<h2>Hear ye, four villages in peril</h2>
				<p class="text-lead">Tear a notice off the board and watch the campaign unfold on the map.</p>
				<div class="notices">
					{#each desk.jobs as job (job.id)}
						<button type="button" aria-pressed={desk.job === job} onclick={() => desk.pick(job)}>{job.problem}</button>
					{/each}
				</div>
				<div class="map">
					<div class="land"><SystemScene stage={QuestMap} font="600 19px Grenze" {desk} /></div>
					<div class="tale">
						<Steps {desk} word="Day" />
						<div class="text-lead" aria-live="polite"><Stack options={desk.lines} value={desk.line} /></div>
					</div>
				</div>
				<p class="legend">
					Each shield is a technology. The wagons are data, and they wear the colours of the place they set out from.
				</p>
			</div>
		</section>

		<section id="harness" class="stone">
			<div class="inner">
				<h2>No paladin rides out without a harness</h2>
				<p class="text-lead">
					A full suit of plate was called a harness. An AI agent needs one too: whatever decides what it
					sees, what it may do, and how anyone learns it was wrong. Take a piece off and see how the same
					champion fares.
				</p>
				<Armoury />
			</div>
		</section>

		<section id="guilds" class="hall">
			<div class="inner">
				<h2>Five guilds answer my horn</h2>
			</div>
			<div class="beam" aria-hidden="true"></div>
			<div class="banners">
				{#each groups as group, g (group.id)}
					<article style:--t={tincture[group.id]} style:--g={g}>
						<h3>{guilds[group.id]}</h3>
						<p><strong>{group.name}.</strong> {group.note}</p>
						<ul>
							{#each techs.filter((t) => t.group === group.id) as tech (tech.id)}
								<li>
									<svg viewBox="0 0 {icons[tech.id].size} {icons[tech.id].size}" aria-hidden="true"
										><path d={icons[tech.id].path} /></svg
									>{tech.name}
								</li>
							{/each}
						</ul>
					</article>
				{/each}
			</div>
		</section>

		<section id="record" class="wood">
			<div class="inner">
				<h2>The chronicle of deeds</h2>
				<Chronicle />
			</div>
		</section>

		<section id="tower"><Tower /></section>

		<section id="contact" class="stone">
			<div class="letter">
				<img src={photo} alt={profile.name} width="900" height="900" loading="lazy" />
				<h2>Send a raven</h2>
				<p>
					I’m Jarosław, or Jaro. I took up Java over a decade ago, and have since raised production
					systems for banks, startups and most keeps in between.
				</p>
				<a class="wax" href={profile.links.LinkedIn}>Message me on LinkedIn</a>
				<p class="others">
					<a href={profile.links.GitHub}>GitHub</a>
					<a href={profile.links.Facebook}>Facebook</a>
				</p>
			</div>
		</section>
	</main>
</div>

<style>
	:global(body:has(.realm)) {
		background: #2c2a33;
	}
	.realm {
		--ink: #2a1710;
		--paper: #ecd9ab;
		--gold: #e0ab2f;
		--blood: #8f1d22;
		--gilt: inset 0 0 0 3px #7a4a24, inset 0 0 0 6px var(--gold), inset 0 0 0 9px #4c2b12;
		font-family: 'Grenze', Georgia, serif;
		font-size: clamp(1.2rem, 1.1rem + 0.4vw, 1.4rem);
		line-height: 1.42;
		color: var(--ink);

		--sheet: radial-gradient(circle at 20% 15%, #f3e4bd, transparent 60%), #dfc78f;
	}
	h1,
	h2,
	.realm :global(h3) {
		font-family: 'Grenze Gotisch', serif;
		letter-spacing: 0;
		text-wrap: balance;
	}
	h1 {
		font-size: clamp(2.5rem, 9.5cqi, 4.4rem);
		font-weight: 650;
		line-height: 0.95;
	}
	h2 {
		font-size: clamp(2.6rem, 1.6rem + 4.4vw, 5.2rem);
		font-weight: 600;
		line-height: 0.95;
	}
	.realm :global(h3) {
		font-size: clamp(1.8rem, 1.4rem + 1.2vw, 2.5rem);
		font-weight: 600;
		line-height: 1;
	}
	.text-lead {
		font-size: 1.17em;
		line-height: 1.32;
	}
	.realm :global(strong) {
		font-weight: 600;
	}
	header {
		position: relative;
		display: flex;
		flex-direction: column;
		min-height: 100svh;
		isolation: isolate;
		/* Room at the bottom for the fight, in proportion to how big the paladin is drawn. */
		padding-bottom: clamp(17rem, 31vw, 23rem);
	}
	.scene {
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
		gap: 0.2rem 2rem;
		padding: 0.7rem var(--spacing-gutter);
		color: #fff1c4;
		background: linear-gradient(#5e3718, #3d230f);
		border-bottom: 4px solid var(--gold);
	}
	.bar p {
		font-weight: 600;
	}
	nav {
		display: flex;
		flex-wrap: wrap;
		gap: 0 1.4rem;
	}
	a {
		text-underline-offset: 0.2em;
	}
	nav a {
		padding-block: 0.2rem;
	}
	nav a:hover {
		text-decoration: underline;
	}
	.scroll {
		width: min(46rem, 100% - 2 * var(--spacing-gutter));
		margin: clamp(0.75rem, 2.5svh, 3rem) var(--spacing-gutter) auto;
		padding: clamp(1.5rem, 3.5vw, 2.75rem);
		background: var(--sheet);
		box-shadow:
			var(--gilt),
			0 14px 30px rgb(29 20 32 / 0.35);
		container-type: inline-size;
	}
	.scroll .text-lead {
		margin-top: 1rem;
	}
	.help {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.6rem 1.1rem;
		margin-top: 1.2rem;
	}
	.help button {
		padding: 0.5rem 1.2rem 0.6rem;
		font-weight: 600;
		color: #fff1c4;
		background: linear-gradient(#b12a30, #741419);
		box-shadow:
			inset 0 0 0 2px var(--gold),
			0 3px 0 #4c2b12;
	}
	.help button:hover {
		background: linear-gradient(#c9383e, #8f1d22);
	}
	.help button:active {
		transform: translateY(3px);
		box-shadow: inset 0 0 0 2px var(--gold);
	}
	.help .holy {
		color: var(--ink);
		background: linear-gradient(#ffedb0, #e3b23a);
	}
	.help .holy:hover {
		background: linear-gradient(#fff6d2, #f0c556);
	}
	.help .quiet {
		background: linear-gradient(#6d6a72, #45424b);
	}
	.help p {
		font-variant-numeric: tabular-nums;
	}
	section {
		padding: clamp(3.5rem, 8vw, 7rem) var(--spacing-gutter);
	}
	.inner {
		max-width: 82rem;
		margin-inline: auto;
	}
	section .text-lead {
		max-width: 34em;
		margin-top: 0.9rem;
	}
	.wood {
		color: #fff1c4;
		background:
			linear-gradient(90deg, #2b170a 3px, transparent 3px) 0 0 / 11rem 100%,
			linear-gradient(90deg, rgb(255 220 150 / 0.05), transparent 40%, rgb(0 0 0 / 0.18)) 0 0 / 11rem 100%,
			#54301a;
		border-top: 6px solid var(--gold);
	}
	.stone {
		color: #f4efe2;
		background: #45434e
			url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='144' fill='none' stroke='%233a3843' stroke-width='4'%3E%3Cpath d='M0 2H180M0 74H180M46 2V74M136 74V144'/%3E%3C/svg%3E");
		border-top: 6px solid var(--gold);
	}
	/* Notices are nailed up a little crooked, and the chosen one is torn straight. */
	.notices {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 13rem), 1fr));
		gap: 1.6rem 1.3rem;
		margin-top: 2.5rem;
	}
	.notices button {
		position: relative;
		padding: 2rem 1.1rem 1.3rem;
		font-size: 1.15em;
		font-weight: 600;
		line-height: 1.2;
		color: var(--ink);
		background: var(--sheet);
		clip-path: polygon(0 2%, 12% 0, 38% 2%, 71% 0, 100% 3%, 98% 46%, 100% 97%, 80% 100%, 63% 97%, 34% 100%, 9% 97%, 1% 100%);
		transform: rotate(-2deg);
		transition: transform 0.3s;
	}
	.notices button:nth-child(2n) {
		transform: rotate(1.6deg);
	}
	.notices button::before {
		content: '';
		position: absolute;
		top: 0.7rem;
		left: calc(50% - 0.45rem);
		width: 0.9rem;
		height: 0.9rem;
		border-radius: 50%;
		background: radial-gradient(circle at 35% 30%, #b8b5c0, #2b2a30);
	}
	.notices button:hover {
		transform: translateY(-4px);
	}
	.notices button[aria-pressed='true'] {
		color: #fff1c4;
		background: var(--blood);
		transform: none;
	}
	.map {
		margin-top: 1.75rem;
		color: var(--ink);
		background:
			radial-gradient(circle at 12% 10%, #f6e8c4, transparent 45%),
			radial-gradient(circle at 92% 88%, #c9a868, transparent 38%), #e6d09a;
		border: clamp(6px, 1vw, 12px) ridge #b5832a;
	}
	.land {
		height: clamp(30rem, 58vw, 40rem);
	}
	.tale {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 1rem 2rem;
		padding: 1.2rem clamp(1rem, 3vw, 2rem) 1.4rem;
		border-top: 4px double #7a4a24;
	}
	.tale > .text-lead {
		flex: 1 1 24rem;
		min-width: min(100%, 13rem);
		margin: 0;
		font-weight: 600;
	}
	.tale :global(.steps button) {
		padding: 0.35rem 0.8rem 0.45rem;
		border: 2px solid #7a4a24;
		font-weight: 600;
	}
	.tale :global(.steps .done) {
		background: #7a4a24;
		color: #fff1c4;
	}
	.tale :global(.steps [aria-current]) {
		background: var(--blood);
		border-color: var(--blood);
	}
	.legend {
		margin-top: 1rem;
	}
	.hall {
		overflow: clip;
		color: #fff1c4;
		background: linear-gradient(#24314a, #162033);
		border-top: 6px solid var(--gold);
	}
	.beam {
		height: 1.5rem;
		margin: 2.25rem calc(-1 * var(--spacing-gutter)) 0;
		background: linear-gradient(#8a5a2c, #4c2b12);
	}
	.banners {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
		gap: 1.5rem clamp(0.75rem, 1.5vw, 1.5rem);
		max-width: 96rem;
		margin-inline: auto;
	}
	.banners article {
		padding: 1.75rem 1.4rem 5.5rem;
		background:
			linear-gradient(90deg, rgb(255 255 255 / 0.1), transparent 22%, rgb(0 0 0 / 0.16) 48%, transparent 70%, rgb(0 0 0 / 0.2)),
			var(--t);
		border-inline: 5px solid var(--gold);
		clip-path: polygon(0 0, 100% 0, 100% 100%, 50% calc(100% - 3.6rem), 0 100%);
		transform-origin: 50% 0;
		animation: drift 6s calc(var(--g) * -1.3s) ease-in-out infinite alternate;
	}
	.banners p {
		margin-top: 0.6rem;
		line-height: 1.3;
	}
	.banners ul {
		display: grid;
		gap: 0.35rem;
		margin-top: 1.2rem;
	}
	.banners li {
		display: flex;
		align-items: center;
		gap: 0.7rem;
		font-size: 1.12em;
		font-weight: 600;
		line-height: 1.15;
	}
	.banners svg {
		flex: none;
		width: 1.5em;
		height: 1.5em;
		padding: 0.1em;
		fill: #ffe08a;
	}
	@keyframes drift {
		from {
			transform: skewX(-1.1deg);
		}
		to {
			transform: skewX(1.1deg);
		}
	}
	#tower {
		color: #f4ecd2;
		background: radial-gradient(circle at 30% 45%, #343a78, #1a1c42 60%, #121330);
		border-top: 6px solid var(--gold);
	}
	.letter {
		max-width: 44rem;
		margin-inline: auto;
		padding: clamp(1.75rem, 6vw, 4rem);
		text-align: center;
		color: var(--ink);
		background:
			linear-gradient(transparent 32.8%, rgb(74 43 18 / 0.16) 33%, transparent 34.5%, transparent 65.8%, rgb(74 43 18 / 0.16) 66%, transparent 67.5%),
			#efe0b8;
		box-shadow: 0 18px 34px rgb(0 0 0 / 0.45);
	}
	.letter img {
		display: block;
		width: min(100%, 13rem);
		height: auto;
		margin: 0 auto 1.4rem;
		border: 8px ridge #d39c2c;
		border-radius: 50%;
	}
	.letter p {
		margin-top: 1rem;
	}
	.letter p a {
		text-decoration: underline;
	}
	.wax {
		display: inline-grid;
		place-items: center;
		width: 10.5rem;
		height: 10.5rem;
		margin-top: 1.75rem;
		padding: 1.4rem;
		font-weight: 600;
		line-height: 1.15;
		color: #fff1c4;
		background: #9c1f26;
		border-radius: 47% 53% 55% 45% / 53% 46% 54% 47%;
		box-shadow:
			inset 0 0 0 0.8rem rgb(0 0 0 / 0.15),
			inset 0.3rem 0.3rem 0.6rem rgb(255 255 255 / 0.25),
			0 5px 0 #5d0f14;
	}
	.wax:hover {
		background: #b92a32;
	}
	.others {
		display: flex;
		justify-content: center;
		gap: 1.75rem;
	}
	@media (prefers-reduced-motion: reduce) {
		.banners article {
			animation: none;
		}
	}
</style>
