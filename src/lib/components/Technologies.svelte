<script lang="ts">
	import { onMount } from 'svelte';
	import { groups, techs, type Tech } from '#lib/data/content.ts';
	import { icons } from '#lib/data/icons.ts';
	import { Sparks } from '#lib/fireworks/sparks.ts';

	let canvas: HTMLCanvasElement;
	let sparks: Sparks | undefined;
	let frame = 0;

	/** One canvas over the whole window, drawn only while something is in the air. */
	function play() {
		if (frame) return;
		const ctx = canvas.getContext('2d')!;
		const dpr = Math.min(2, devicePixelRatio || 1);
		canvas.width = innerWidth * dpr;
		canvas.height = innerHeight * dpr;
		ctx.scale(dpr, dpr);
		let last = performance.now();
		const tick = (now: number) => {
			sparks!.step(Math.min(0.033, (now - last) / 1000));
			last = now;
			ctx.clearRect(0, 0, innerWidth, innerHeight);
			sparks!.draw(ctx);
			frame = sparks!.busy ? requestAnimationFrame(tick) : 0;
		};
		frame = requestAnimationFrame(tick);
	}

	function launch(event: MouseEvent, tech: Tech) {
		if (!sparks) return;
		const r = (event.currentTarget as HTMLElement).getBoundingClientRect();
		const side = Math.min(240, innerWidth * 0.5);
		const x = Math.min(innerWidth - side / 2 - 12, Math.max(side / 2 + 12, r.left + r.width / 2));
		const y = Math.max(side / 2 + 20, r.top - side * 0.62);
		sparks.rocket({ x: r.left + r.width / 2, y: r.top }, { x, y }, '#0b1650', () =>
			sparks!.logo(x, y, icons[tech.id], '#0b1650', side)
		);
		play();
	}

	onMount(() => {
		if (!matchMedia('(prefers-reduced-motion: reduce)').matches) sparks = new Sparks();
		return () => cancelAnimationFrame(frame);
	});
</script>

<canvas bind:this={canvas} aria-hidden="true"></canvas>

<section id="technologies">
	<div class="intro">
		<h2>What I build with</h2>
		<p class="text-lead">
			Fireworks get their colour from the metal inside. These get theirs from the job they do. Press
			a name to launch it.
		</p>
	</div>
	{#each groups as group (group.id)}
		<div class="band" style:background-color={group.color}>
			<div class="inner">
				<div class="about">
					<h3>{group.name}</h3>
					<p>{group.note}</p>
				</div>
				<ul>
					{#each techs.filter((t) => t.group === group.id) as tech (tech.id)}
						<li>
							<button type="button" onclick={(e) => launch(e, tech)}>
								<svg viewBox="0 0 {icons[tech.id].size} {icons[tech.id].size}" aria-hidden="true"
									><path d={icons[tech.id].path} /></svg
								>{tech.name}
							</button>
						</li>
					{/each}
				</ul>
			</div>
		</div>
	{/each}
</section>

<style>
	canvas {
		position: fixed;
		inset: 0;
		width: 100%;
		height: 100%;
		z-index: 20;
		pointer-events: none;
	}
	.intro {
		padding: var(--spacing-section) var(--spacing-gutter) clamp(2.5rem, 5vw, 4rem);
		max-width: calc(82rem + 2 * var(--spacing-gutter));
		margin-inline: auto;
	}
	h2 {
		font-size: var(--text-title);
	}
	.intro .text-lead {
		margin-top: 1.25rem;
		max-width: 36em;
		line-height: 1.45;
	}
	.band {
		padding: clamp(2rem, 4.5vw, 4rem) var(--spacing-gutter);
	}
	.inner {
		display: flex;
		flex-wrap: wrap;
		gap: 1.5rem clamp(2rem, 5vw, 5rem);
		max-width: 82rem;
		margin-inline: auto;
	}
	.about {
		flex: 1 1 15rem;
	}
	h3 {
		font-weight: 700;
		font-size: var(--text-lead);
		line-height: 1.25;
	}
	.about p {
		margin-top: 0.5rem;
		max-width: 34em;
	}
	ul {
		flex: 3.2 1 28rem;
		min-width: min(100%, 15rem);
		display: flex;
		flex-wrap: wrap;
		align-content: flex-start;
		gap: 0.35em 0.95em;
		font-size: clamp(1.45rem, 0.9rem + 2.2vw, 2.9rem);
	}
	button {
		display: inline-flex;
		align-items: center;
		gap: 0.32em;
		font-family: var(--font-display);
		line-height: 1.2;
		text-align: left;
		text-decoration: underline transparent 0.09em;
		text-underline-offset: 0.18em;
		transition: text-decoration-color 0.15s;
	}
	button:hover {
		text-decoration-color: currentColor;
	}
	button:active {
		transform: translateY(2px);
	}
	svg {
		flex: none;
		width: 0.95em;
		height: 0.95em;
		fill: currentColor;
	}
</style>
