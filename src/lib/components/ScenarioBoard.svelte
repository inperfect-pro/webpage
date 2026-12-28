<script lang="ts">
	import { onMount } from 'svelte';
	import { groups, scenarios, techs, type Scenario } from '#lib/data/content.ts';
	import { icons } from '#lib/data/icons.ts';
	import { placeSystem } from '#lib/fireworks/layout.ts';
	import { caption, captions, Runner } from '#lib/runner.svelte.ts';
	import Stack from './Stack.svelte';

	/**
	 * Problems to pick from, and the system that answers each one. The flavour
	 * sets the look through custom properties, and how the links are drawn.
	 */
	let { links, hint }: { links: 'trail' | 'circuit'; hint: string } = $props();

	const runner = new Runner();
	const lines = $derived([hint, ...captions(scenarios)]);
	// Before anyone picks, the first system is on show, finished.
	const shown = $derived(runner.active ?? scenarios[0]);
	const lights = $derived(runner.active ? runner.lights : shown.layers.flat());

	let w = $state(640);
	let h = $state(480);
	let map: HTMLElement;
	let still = false;
	const system = $derived(placeSystem({ x: 0, y: 0, w, h }, shown.layers));

	const nodes = $derived(shown.layers.flat().map((id) => ({ id, ...system.at.get(id)!, live: lights.includes(id) })));
	const wires = $derived(
		shown.edges.map(([from, to]) => ({
			d: path(from, to),
			key: from + to,
			live: lights.includes(from) || lights.includes(to)
		}))
	);

	const colour = (id: string) => groups.find((g) => g.id === techs.find((t) => t.id === id)!.group)!.color;
	const label = (id: string) => (id === 'mcp' ? 'MCP' : techs.find((t) => t.id === id)!.name);

	function path(from: string, to: string) {
		const a = system.at.get(from)!;
		const b = system.at.get(to)!;
		const [dx, dy] = [b.x - a.x, b.y - a.y];
		if (links === 'trail') {
			// A path nobody surveyed: it wanders off to one side.
			const mx = a.x + dx / 2 - dy * 0.14;
			const my = a.y + dy / 2 + dx * 0.14;
			return `M${a.x} ${a.y}Q${mx} ${my} ${b.x} ${b.y}`;
		}
		const cut = Math.min(14, Math.abs(dx) / 2, Math.abs(dy) / 2);
		const [sx, sy] = [Math.sign(dx) * cut, Math.sign(dy) * cut];
		if (system.vertical) {
			const m = a.y + dy / 2;
			return `M${a.x} ${a.y}V${m - sy}L${a.x + sx} ${m}H${b.x - sx}L${b.x} ${m + sy}V${b.y}`;
		}
		const m = a.x + dx / 2;
		return `M${a.x} ${a.y}H${m - sx}L${m} ${a.y + sy}V${b.y - sy}L${m + sx} ${b.y}H${b.x}`;
	}

	function pick(scenario: Scenario) {
		runner.play(scenario, still);
		const { top, bottom } = map.getBoundingClientRect();
		if (bottom > innerHeight + 40 || top < 0) map.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'center' });
	}

	onMount(() => {
		still = matchMedia('(prefers-reduced-motion: reduce)').matches;
		return () => runner.stop();
	});
</script>

<div class="board">
	<ul class="problems">
		{#each scenarios as scenario (scenario.id)}
			<li>
				<button type="button" aria-pressed={runner.active === scenario} onclick={() => pick(scenario)}
					>{scenario.problem}</button
				>
			</li>
		{/each}
	</ul>

	<div class="sheet">
		<div class="map {links}" bind:this={map} bind:clientWidth={w} bind:clientHeight={h}>
			{#key shown}
				<svg width={w} height={h} aria-hidden="true">
					{#each wires as wire, i (wire.key)}
						<path d={wire.d} pathLength="1" class={['link', { live: wire.live }]} style:--i={i} />
						{#if links === 'circuit'}
							<path d={wire.d} pathLength="1" class={['pulse', { live: wire.live }]} style:--i={i} />
						{/if}
					{/each}
				</svg>
				{#each nodes as { id, x, y, live }, i (id)}
					<div
						class={['node', { live }]}
						style:left="{x}px"
						style:top="{y}px"
						style:--r="{system.r}px"
						style:--c={colour(id)}
						style:--i={i}
					>
						<span class="badge"
							><svg viewBox="0 0 {icons[id].size} {icons[id].size}" aria-hidden="true"
								><path d={icons[id].path} /></svg
							></span
						>
						<span class="label">{label(id)}</span>
					</div>
				{/each}
			{/key}
		</div>
		<div class="steps">
			{#each shown.steps as step, i (i)}
				<button
					type="button"
					class={{ reached: runner.reached >= i }}
					disabled={!runner.active}
					aria-label="Step {i + 1} of {shown.steps.length}"
					onclick={() => runner.revisit(i)}
				></button>
			{/each}
		</div>
		<div class="said text-lead" aria-live="polite">
			<Stack options={lines} value={runner.active ? caption(runner.active, runner.reached) : hint} />
		</div>
	</div>
</div>

<style>
	.board {
		display: flex;
		flex-wrap: wrap;
		gap: 1.5rem clamp(1.5rem, 4vw, 4rem);
	}
	.problems {
		flex: 1 1 17rem;
		display: flex;
		flex-direction: column;
		gap: 0.8rem;
	}
	.problems button {
		width: 100%;
		padding: 0.9rem 1.2rem;
		text-align: left;
		font: var(--board-font);
		line-height: 1.2;
		color: var(--board-ink);
		background: var(--board-button);
		border: var(--board-border);
		clip-path: var(--board-clip, none);
		transition: background-color 0.15s;
	}
	.problems button:hover {
		background: var(--board-hover);
	}
	.problems button[aria-pressed='true'] {
		background: var(--board-active);
		color: var(--board-active-ink);
	}
	.sheet {
		flex: 2.4 1 28rem;
		min-width: min(100%, 15rem);
		padding: clamp(0.75rem, 2vw, 1.75rem);
		background: var(--sheet);
		color: var(--sheet-ink);
		border: var(--sheet-border);
		clip-path: var(--sheet-clip, none);
	}
	.map {
		position: relative;
		height: clamp(27rem, 62svh, 38rem);
	}
	.map > svg {
		position: absolute;
		inset: 0;
		overflow: visible;
	}
	.link,
	.pulse {
		fill: none;
		stroke: var(--link);
		stroke-width: 2.5;
		opacity: 0.45;
	}
	.link.live {
		opacity: 1;
	}
	/* Dots would vanish under a dash animation, so a trail fades in and a circuit draws itself. */
	.trail .link {
		stroke-width: 4;
		stroke-linecap: round;
		stroke-dasharray: 0.001 0.055;
		animation: appear 0.6s calc(0.35s + var(--i) * 0.09s) backwards;
	}
	.circuit .link {
		stroke-dasharray: 1;
		animation: trace 0.55s calc(0.3s + var(--i) * 0.08s) backwards;
	}
	.pulse {
		opacity: 0;
		stroke: var(--pulse);
		stroke-width: 5;
		stroke-dasharray: 0.07 0.93;
		animation: travel 1.6s calc(var(--i) * -0.23s) linear infinite;
	}
	.pulse.live {
		opacity: 1;
	}
	.node {
		position: absolute;
		display: grid;
		justify-items: center;
		width: max-content;
		/* Centred on its point. Kept apart from transform, which the landing animates. */
		translate: -50% 0;
		animation: land 0.5s calc(var(--i) * 0.07s) cubic-bezier(0.2, 1.5, 0.4, 1) backwards;
	}
	.badge {
		display: grid;
		place-items: center;
		width: calc(var(--r) * 2);
		height: calc(var(--r) * 2);
		margin-top: calc(var(--r) * -1);
		background: var(--badge, var(--c));
		clip-path: var(--badge-clip, circle());
		color: var(--badge-ink, #1d1420);
		transition: scale 0.3s;
	}
	.live .badge {
		scale: 1.18;
	}
	.badge svg {
		width: 54%;
		height: 54%;
		fill: currentColor;
	}
	.label {
		margin-top: calc(var(--r) * 0.22 + 2px);
		padding-inline: 0.35em;
		font-weight: 600;
		font-size: 1rem;
		line-height: 1.15;
		white-space: nowrap;
		background: var(--sheet-solid);
	}
	.steps {
		display: flex;
		gap: 0.6rem;
	}
	.steps button {
		flex: 1;
		padding-block: 0.7rem;
	}
	.steps button:disabled {
		cursor: default;
	}
	.steps button::before {
		content: '';
		display: block;
		height: 6px;
		background: currentColor;
		opacity: 0.25;
	}
	.steps .reached::before {
		opacity: 1;
		background: var(--step);
	}
	.said {
		line-height: 1.35;
	}
	@keyframes appear {
		from {
			opacity: 0;
		}
	}
	@keyframes trace {
		from {
			stroke-dashoffset: 1;
		}
		to {
			stroke-dashoffset: 0;
		}
	}
	@keyframes travel {
		from {
			stroke-dashoffset: 1;
		}
		to {
			stroke-dashoffset: 0;
		}
	}
	@keyframes land {
		from {
			opacity: 0;
			transform: scale(0.3);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.link,
		.node {
			animation: none;
		}
		.pulse {
			display: none;
		}
	}
</style>
