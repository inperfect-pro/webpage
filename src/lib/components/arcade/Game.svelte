<script lang="ts">
	import Scene from '#lib/components/Scene.svelte';
	import Stack from '#lib/components/Stack.svelte';
	import { profile } from '#lib/data/content.ts';
	import { Run, type Hud } from '#lib/themes/arcade-run.ts';

	/** The title screen, which is also a game. It plays itself until the visitor jumps. */
	let play: HTMLElement;
	let floor: HTMLElement;
	let run: Run | undefined;
	let hud = $state.raw<Hud>({ score: 0, coins: 0, level: 1, boss: false, driving: false });
	let paused = $state(false);

	const hints = {
		paused: 'Paused. Press play, or jump right in.',
		auto: 'It’s playing by itself. Jump, and the controls are yours.',
		you: 'You’re playing. Jump over the bugs, and hit the blocks from below.',
		boss: 'Boss! Jump over his TODOs, straight into the green block. Each tick is a test that hurts him.'
	};
	const hint = $derived(paused ? hints.paused : hud.boss ? hints.boss : hud.driving ? hints.you : hints.auto);
	const digits = (n: number, size: number) => String(n).padStart(size, '0').slice(-size);

	function ready(stage: Run) {
		run = stage;
		stage.onhud = (h) => (hud = h);
		// With reduced motion there is a still picture until someone asks for the game.
		paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
		stage.room = () => ({ play: play.clientHeight, floor: floor.clientHeight });
	}
	function toggle() {
		paused = !paused;
		if (!run) return;
		run.paused = paused;
		run.start();
	}
	function jump() {
		if (paused) toggle();
		run?.jump();
	}
	// The space bar jumps the moment it goes down. Everything else about the buttons stays as usual.
	function space(e: KeyboardEvent) {
		if (e.key !== ' ') return;
		e.preventDefault();
		if (e.type === 'keydown' && !e.repeat) jump();
	}
	const press = {
		onpointerdown: (e: PointerEvent) => e.button === 0 && jump(),
		onclick: (e: MouseEvent) => e.detail === 0 && jump(),
		onkeydown: space,
		onkeyup: space
	};
</script>

<header>
	<div class="bar">
		<p class="name">{profile.name}</p>
		<nav aria-label="Sections">
			<a href="/">Change flavour</a>
			<a href="#jobs">Jobs</a>
			<a href="#harness">Harness</a>
			<a href="#stack">Stack</a>
			<a href="#record">Track record</a>
			<a href="#contact">Contact</a>
		</nav>
	</div>
	<div class="world">
		<div class="canvas"><Scene stage={Run} font="8px 'Press Start 2P'" onready={ready} /></div>
		<p class="hud" aria-hidden="true">
			<span>Score {digits(hud.score, 6)}</span>
			<span>Coins {digits(hud.coins, 3)}</span>
			<span>World 1-{((hud.level - 1) % 4) + 1}</span>
		</p>
		<div class="pitch">
			<h1 class="logo">
				I put AI agents to work inside the systems you already run.
				<span>Jaro, forward deployed engineer</span>
			</h1>
			<p class="lead">
				I join your team’s game, wherever you’re stuck. I connect agents to what you already have, and
				I stay until the level is clear.
			</p>
		</div>
		<button type="button" class="play" bind:this={play} aria-label="The game. Press to jump" {...press}></button>
		<div class="floor" bind:this={floor}>
			<button type="button" class="key jump" {...press}>Jump</button>
			<button type="button" class="key" onclick={toggle}><Stack options={['Pause', 'Play']} value={paused ? 'Play' : 'Pause'} /></button>
			<div class="hint"><Stack options={Object.values(hints)} value={hint} /></div>
		</div>
	</div>
</header>

<style>
	header {
		display: flex;
		flex-direction: column;
		min-height: 100svh;
		background: #5c94fc;
	}
	.bar {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: 0.2rem 2rem;
		padding: 0.5rem var(--spacing-gutter) 0.3rem;
		background: var(--ink);
		color: #fff;
	}
	nav {
		display: flex;
		flex-wrap: wrap;
		gap: 0 1.4rem;
	}
	nav a {
		padding-block: 0.15rem;
	}
	nav a:hover {
		color: var(--coin);
	}
	.world {
		position: relative;
		flex: 1;
		display: flex;
		flex-direction: column;
		isolation: isolate;
		overflow: clip;
	}
	.canvas {
		position: absolute;
		inset: 0;
		z-index: -1;
	}
	.hud {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 0.3rem 1.5rem;
		padding: 0.2rem var(--spacing-gutter) 0.7rem;
		font-family: var(--loud);
		font-size: clamp(0.62rem, 0.5rem + 0.5vw, 0.95rem);
		line-height: 1.6;
		color: var(--coin);
		background: var(--ink);
	}
	.pitch {
		padding: clamp(1.2rem, 2.4vw, 2.4rem) var(--spacing-gutter) 0;
	}
	h1 {
		max-width: 30em;
		font-size: clamp(1.05rem, 0.7rem + 1.55vw, 2.5rem);
	}
	h1 span {
		display: block;
		margin-top: 0.9em;
		font-size: 0.72em;
		color: var(--coin);
	}
	.lead {
		width: fit-content;
		max-width: 50em;
		margin: 1.2rem 0 0 4px;
		padding: 0.7rem 1rem;
		color: #fff;
		background: var(--ink);
		box-shadow: var(--edge-white);
	}
	.play {
		flex: 1;
		width: 100%;
		min-height: 15.5rem;
		touch-action: manipulation;
	}
	.play:focus-visible {
		outline: 4px solid #fff;
		outline-offset: -8px;
	}
	.floor {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.9rem 1.4rem;
		padding: 2.6rem var(--spacing-gutter) 1.4rem;
	}
	.hint {
		flex: 1 1 14rem;
		max-width: 44rem;
		padding: 0.45rem 0.9rem;
		line-height: 1.35;
		color: #fff;
		background: var(--ink);
	}
</style>
