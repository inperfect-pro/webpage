<script lang="ts">
	import { onMount } from 'svelte';
	import HarnessDemo from '#lib/components/HarnessDemo.svelte';
	import ScenarioBoard from '#lib/components/ScenarioBoard.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import { groups, profile, record, techs } from '#lib/data/content.ts';
	import { icons } from '#lib/data/icons.ts';
	import photo from '#lib/jaro.webp';
	import { drawKnight, fullArmour } from '#lib/themes/knight.ts';
	import { Quest } from '#lib/themes/quest.ts';

	let hero: HTMLElement;
	let scene: HTMLCanvasElement;
	let mirror: HTMLCanvasElement;
	let quest: Quest | undefined = $state.raw();
	let slain = $state(0);
	let paused = $state(false);
	let still = $state(true);

	let armour = $state({ ...fullArmour });

	/** Each group of technologies has a heraldic tincture close to its own colour. */
	const guilds: Record<string, string> = {
		agents: 'Guild of the Summoned',
		backend: 'Guild of Masons',
		data: 'Guild of Rivers',
		interface: 'Guild of Glaziers',
		platform: 'Guild of the Watch'
	};
	const tincture: Record<string, string> = {
		agents: '#a3222a',
		backend: '#d99a1c',
		data: '#2f7a4d',
		interface: '#2a5fa8',
		platform: '#6f3f94'
	};

	/** The knight in the armoury wears whatever is switched on. */
	function dress(time: number) {
		const ctx = mirror.getContext('2d')!;
		const side = mirror.clientWidth;
		const tall = mirror.clientHeight;
		const dpr = Math.min(2, devicePixelRatio || 1);
		if (mirror.width !== Math.round(side * dpr)) {
			mirror.width = Math.round(side * dpr);
			mirror.height = Math.round(tall * dpr);
		}
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		ctx.clearRect(0, 0, side, tall);
		const missing = Object.values(armour).filter((on) => !on).length;
		// He shivers a little more with every piece he goes without.
		const shiver = still ? 0 : Math.sin(time * 40) * missing * 0.35;
		const k = Math.min(tall / 172, side / 130);
		ctx.translate(side * 0.46 + shiver, tall - 14 * k);
		ctx.scale(k, k);
		ctx.fillStyle = 'rgb(0 0 0 / 0.35)';
		ctx.beginPath();
		ctx.ellipse(0, 3, 34, 6, 0, 0, 7);
		ctx.fill();
		drawKnight(ctx, { stride: 0, walking: 0, swing: 0, guard: 0, time }, armour);
	}

	$effect(() => {
		if (still) {
			void Object.values(armour);
			dress(0);
		}
	});

	onMount(() => {
		still = matchMedia('(prefers-reduced-motion: reduce)').matches;
		const q = new Quest(scene, still);
		quest = q;
		q.onslain = (total) => (slain = total);
		const size = new ResizeObserver(() => {
			q.resize(hero.clientWidth, hero.clientHeight);
			dress(0);
		});
		size.observe(hero);
		// The canvas text needs its font, which nothing else on screen may have asked for yet.
		document.fonts.load('600 17px Grenze').then(() => q.resize(hero.clientWidth, hero.clientHeight));

		let frame = 0;
		const idle = (now: number) => {
			frame = requestAnimationFrame(idle);
			dress(now / 1000);
		};
		const seen = new IntersectionObserver((entries) => {
			for (const e of entries) {
				if (e.target === hero) q.setVisible(e.isIntersecting);
				else {
					cancelAnimationFrame(frame);
					if (e.isIntersecting && !still) frame = requestAnimationFrame(idle);
				}
			}
		});
		seen.observe(hero);
		seen.observe(mirror);
		return () => {
			q.stop();
			cancelAnimationFrame(frame);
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
				<a href="#contact">Contact</a>
			</nav>
		</div>
		<div class="scroll">
			<h1>I put AI agents to work inside the systems you already run.</h1>
			<p class="text-lead">
				I’m a forward deployed engineer. I ride out to where the trouble is, with ten years of
				distributed systems behind me, and stay until bad quality is off your land.
			</p>
			{#if !still}
				<div class="help">
					<button type="button" onclick={() => quest?.strike()}>Swing the sword</button>
					<button
						type="button"
						class="quiet"
						onclick={() => {
							paused = !paused;
							quest?.setPaused(paused);
						}}>{paused ? 'Carry on' : 'Rest the knight'}</button
					>
					<p>Foes slain: <strong>{slain}</strong></p>
				</div>
			{/if}
		</div>
	</header>

	<main id="main" tabindex="-1">
		<section id="quests" class="wood">
			<div class="inner">
				<h2>Pick a quest</h2>
				<p class="text-lead">Four troubles that villages everywhere report. Choose one to see the party I would bring.</p>
				<ScenarioBoard links="trail" hint="This is the party for piled-up support tickets. Pick any quest to follow it." />
			</div>
		</section>

		<section id="harness" class="stone">
			<div class="inner">
				<div class="armoury">
					<div>
						<h2>No knight goes out without a harness</h2>
						<p class="text-lead">
							A full suit of plate armour was called a harness. An AI agent needs one too: whatever
							decides what it sees, what it may do, and how anyone finds out it was wrong. Take a piece
							off and see how the same agent fares.
						</p>
					</div>
					<canvas class="mirror" bind:this={mirror} aria-hidden="true"></canvas>
				</div>
				<HarnessDemo
					bind:on={armour}
					legend="The armour"
					names={{
						context: 'Helm: context management',
						permissions: 'Shield: permissions',
						verification: 'Breastplate: verification',
						evals: 'Sword: evals'
					}}
				/>
			</div>
		</section>

		<section id="guilds" class="parchment">
			<div class="inner">
				<h2>The guilds I call on</h2>
				{#each groups as group (group.id)}
					<div class="guild" style:--t={tincture[group.id]}>
						<div class="about">
							<h3>{guilds[group.id]}</h3>
							<p><strong>{group.name}.</strong> {group.note}</p>
						</div>
						<ul>
							{#each techs.filter((t) => t.group === group.id) as tech (tech.id)}
								<li>
									<svg class="arms" viewBox="0 0 80 96" aria-hidden="true">
										<path
											d="M4 6Q40 -3 76 6Q80 62 40 93Q0 62 4 6Z"
											fill="var(--t)"
											stroke="#e0ab2f"
											stroke-width="5"
										/>
										<path d="M40 3V90Q3 60 6.5 8Q24 3 40 3Z" fill="#fff" opacity=".12" />
										<svg x="21" y="19" width="38" height="38" viewBox="0 0 {icons[tech.id].size} {icons[tech.id].size}"
											><path d={icons[tech.id].path} fill="#fff6de" /></svg
										>
									</svg>
									{tech.name}
								</li>
							{/each}
						</ul>
					</div>
				{/each}
			</div>
		</section>

		<section id="record" class="wood">
			<div class="inner">
				<h2>The chronicle so far</h2>
				<ol>
					{#each record as job (job.place)}
						<li>
							<h3>{job.place}</h3>
							<p class="when">{job.years}, {job.role.toLowerCase().replace('java', 'Java')}</p>
							<p>{job.text}</p>
						</li>
					{/each}
				</ol>
			</div>
		</section>

		<section id="contact" class="stone">
			<div class="inner envoy">
				<div class="portrait"><img src={photo} alt={profile.name} width="900" height="900" loading="lazy" /></div>
				<div class="letter">
					<h2>Send for me</h2>
					<p class="text-lead">
						I’m Jarosław, or Jaro. I started in Java more than ten years ago, and have since built
						production systems for banks, startups and most sizes in between.
					</p>
					<p>
						I never stopped training. My <a href={profile.links.Udemy}>Udemy profile</a> shows what I’m
						studying.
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

		--demo-panel: var(--paper);
		--demo-ink: var(--ink);
		--demo-off: #2c2a33;
		--demo-on: #a3222a;
		--demo-knob: #e0ab2f;
		--demo-knob-on: #ffe08a;
		--demo-quiet: #cdb57f;
		--demo-good: #7fae5a;
		--demo-bad: #dd6a55;

		--board-font: 600 1.25em/1.2 'Grenze', serif;
		--board-ink: var(--ink);
		--board-button: var(--paper);
		--board-hover: #fff1c4;
		--board-active: var(--blood);
		--board-active-ink: #fff1c4;
		--board-border: 3px solid var(--gold);
		--sheet: radial-gradient(circle at 20% 15%, #f3e4bd, transparent 60%), #dfc78f;
		--sheet-solid: #e4cf99;
		--sheet-ink: var(--ink);
		--sheet-border: 10px ridge #b5832a;
		--link: #7d2a1c;
		--step: #8f1d22;
		--badge-ink: #1d1420;
		--badge-clip: polygon(6% 4%, 50% 0, 94% 4%, 96% 45%, 82% 76%, 50% 100%, 18% 76%, 4% 45%);
	}
	h1,
	h2,
	h3 {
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
	h3 {
		font-size: clamp(1.8rem, 1.4rem + 1.2vw, 2.5rem);
		font-weight: 600;
		line-height: 1;
	}
	.text-lead {
		font-size: 1.17em;
		line-height: 1.32;
	}
	strong {
		font-weight: 600;
	}
	header {
		position: relative;
		display: flex;
		flex-direction: column;
		min-height: 100svh;
		isolation: isolate;
		/* Room at the bottom for the fight, in proportion to how big the knight is drawn. */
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
	.help button,
	.primary {
		padding: 0.5rem 1.2rem 0.6rem;
		font-weight: 600;
		color: #fff1c4;
		background: linear-gradient(#b12a30, #741419);
		box-shadow:
			inset 0 0 0 2px var(--gold),
			0 3px 0 #4c2b12;
	}
	.help button:hover,
	.primary:hover {
		background: linear-gradient(#c9383e, #8f1d22);
	}
	.help button:active {
		transform: translateY(3px);
		box-shadow: inset 0 0 0 2px var(--gold);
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
	.parchment {
		background: radial-gradient(circle at 15% 10%, #f6e8c4, transparent 55%), #e6d09a;
		border-top: 6px solid var(--gold);
	}
	.inner > :global(.board) {
		margin-top: clamp(1.75rem, 4vw, 3rem);
	}
	.armoury {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		gap: 1.5rem 4rem;
	}
	.armoury > div {
		flex: 1.6 1 24rem;
		min-width: min(100%, 15rem);
	}
	.mirror {
		flex: 1 1 15rem;
		width: 100%;
		min-width: 0;
		max-width: 24rem;
		height: clamp(16rem, 28vw, 24rem);
		margin-inline: auto;
	}
	.guild {
		display: flex;
		flex-wrap: wrap;
		gap: 1.25rem 3.5rem;
		margin-top: clamp(2.25rem, 4vw, 3.5rem);
	}
	.about {
		flex: 1 1 17rem;
	}
	.about h3 {
		color: var(--t);
		filter: brightness(0.72);
	}
	.about p {
		margin-top: 0.4rem;
	}
	.guild ul {
		flex: 2.6 1 26rem;
		min-width: min(100%, 15rem);
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(6.8rem, 1fr));
		gap: 1.4rem 0.6rem;
	}
	.guild li {
		display: grid;
		justify-items: center;
		align-content: start;
		gap: 0.35rem;
		text-align: center;
		font-weight: 600;
		line-height: 1.1;
	}
	.arms {
		width: 5rem;
		filter: drop-shadow(0 4px 0 rgb(42 23 16 / 0.35));
		transform-origin: 50% 0;
	}
	.guild li:hover .arms {
		animation: sway 0.9s ease-out;
	}
	@keyframes sway {
		20% {
			transform: rotate(11deg);
		}
		45% {
			transform: rotate(-8deg);
		}
		70% {
			transform: rotate(4deg);
		}
	}
	ol {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 21rem), 1fr));
		gap: 1.5rem;
		margin-top: clamp(1.75rem, 4vw, 3rem);
	}
	ol li {
		padding: 1.6rem 1.7rem 1.7rem;
		color: var(--ink);
		background: var(--sheet);
		box-shadow: var(--gilt);
	}
	.when {
		margin-block: 0.25rem 0.6rem;
		color: #7d1a1e;
		font-weight: 600;
	}
	.envoy {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 2.5rem clamp(2rem, 6vw, 6rem);
	}
	.portrait {
		flex: 0 1 23rem;
		min-width: min(100%, 13rem);
		padding: 1.1rem;
		background: #7a4a24;
		border: 10px ridge #d39c2c;
	}
	img {
		display: block;
		width: 100%;
		height: auto;
	}
	.letter {
		flex: 1 1 25rem;
		min-width: min(100%, 15rem);
	}
	.letter p {
		margin-top: 1rem;
	}
	.letter a {
		text-decoration: underline;
	}
	.actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.9rem 1.75rem;
	}
	.letter .primary {
		text-decoration: none;
	}
</style>
