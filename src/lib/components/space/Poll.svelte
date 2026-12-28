<script lang="ts">
	import { onMount } from 'svelte';
	import Stack from '#lib/components/Stack.svelte';
	import { Trial } from '#lib/trial.svelte.ts';
	import { voice } from '#lib/voices/space.ts';

	/** Four controllers are polled, and the flight path below follows from their answers. */
	const trial = new Trial(voice.harness);
	const word = { ok: 'On course', saved: 'Caught in time', failed: 'Off course' };
	const words = Object.values(word);
	const sign = {
		ok: 'M-6 0.5L-2 5L7 -5',
		saved: 'M0 -7V1M0 6V6.2',
		failed: 'M-5.5 -5.5L5.5 5.5M5.5 -5.5L-5.5 5.5'
	};

	interface Spot {
		x: number;
		y: number;
	}
	let sky: HTMLElement;
	let list: HTMLElement;
	let still = $state(true);
	let size = $state({ w: 0, h: 0 });
	/** Where each waypoint belongs, measured from the texts it is tied to. */
	let spots: Spot[] = $state.raw([]);
	let across = $state(true);

	function measure() {
		const box = sky.getBoundingClientRect();
		const items = [...list.children].map((li) => li.getBoundingClientRect());
		across = items[1].top < items[0].bottom - 4;
		size = { w: box.width, h: box.height };
		const climb = [0.62, 0.43, 0.3, 0.23, 0.2];
		const room = items[0].top - box.top;
		spots = items.map((r, i) =>
			across
				? { x: r.left - box.left + r.width / 2, y: room * climb[i] }
				: { x: 34, y: r.top - box.top + 26 }
		);
	}

	const start = $derived(across ? { x: 0, y: size.h ? spots[0].y + 60 : 0 } : { x: 34, y: 30 });
	const moon = $derived(
		across ? { x: size.w - 6, y: spots.length ? spots[4].y - 14 : 0 } : { x: 34, y: size.h - 44 }
	);

	/** A failed step pushes its waypoint away from the planned line. */
	const flown = $derived(
		spots.map((p, i) =>
			trial.result.steps[i].outcome !== 'failed'
				? p
				: across
					? { x: p.x, y: p.y + (i % 2 ? 62 : 84) }
					: { x: p.x + (i % 2 ? 22 : 30), y: p.y }
		)
	);

	const curve = (a: Spot, b: Spot) => {
		const [mx, my] = [(a.x + b.x) / 2, (a.y + b.y) / 2];
		return across ? `C${mx} ${a.y} ${mx} ${b.y} ${b.x} ${b.y}` : `C${a.x} ${my} ${b.x} ${my} ${b.x} ${b.y}`;
	};
	/** Off course means sharp corners instead of a curve. */
	const kink = (a: Spot, b: Spot) => {
		const at = (t: number, off: number) =>
			across
				? `L${a.x + (b.x - a.x) * t} ${a.y + (b.y - a.y) * t + off}`
				: `L${a.x + (b.x - a.x) * t + off} ${a.y + (b.y - a.y) * t}`;
		const k = across ? 1 : 0.4;
		return `${at(0.34, -26 * k)}${at(0.52, 34 * k)}${at(0.72, -12 * k)}L${b.x} ${b.y}`;
	};

	const planned = $derived(
		spots.length ? `M${start.x} ${start.y}${[...spots, moon].map((p, i, all) => curve(i ? all[i - 1] : start, p)).join('')}` : ''
	);
	const legs = $derived(
		flown.map((p, i) => {
			const from = i ? flown[i - 1] : start;
			const off = trial.result.steps[i].outcome === 'failed';
			return { off, d: (off ? kink : curve)(from, p), from };
		})
	);
	/** The last leg reaches the Moon, unless the last step went wrong. Then it sails past. */
	const missed = $derived(trial.result.steps[4].outcome === 'failed');
	const end = $derived(!missed ? moon : across ? { x: moon.x + 50, y: moon.y + 130 } : { x: moon.x + 110, y: moon.y + 10 });
	const last = $derived(flown.length ? { from: flown[4], d: curve(flown[4], end) } : null);
	const whole = $derived(last ? `M${start.x} ${start.y}${legs.map((l) => l.d).join('')}${last.d}` : '');

	onMount(() => {
		still = matchMedia('(prefers-reduced-motion: reduce)').matches;
		const watch = new ResizeObserver(measure);
		watch.observe(sky);
		return () => watch.disconnect();
	});
</script>

<fieldset>
	<legend class="sr-only">Go or no go for each flight controller</legend>
	{#each trial.parts as part (part.id)}
		<label>
			<input type="checkbox" role="switch" bind:checked={trial.on[part.id]} />
			<span class="lamps" aria-hidden="true">
				<span class="go">Go</span>
				<span class="no">No go</span>
			</span>
			<span class="plate">
				<strong>{part.name}</strong>
				<span>{part.text}</span>
			</span>
		</label>
	{/each}
</fieldset>

<p class="order"><strong>Mission orders.</strong> {voice.harness.task}</p>

<div class="sky" bind:this={sky}>
	<svg class="path" aria-hidden="true" width={size.w} height={size.h}>
		{#if spots.length}
			<!-- Earth, only partly in the picture when it is seen from the side -->
			<g transform={across ? `translate(-34 ${start.y - 24}) scale(0.86)` : 'translate(34 30) scale(0.28)'}>
				<circle r="100" fill="#3fb8af" />
				<path d="M-60 -60Q-10 -96 40 -74Q56 -40 14 -34Q8 0 -30 -8Q-70 -20 -60 -60ZM20 20Q66 0 84 30Q70 76 30 84Q0 60 20 20Z" fill="#f2b134" />
				<path d="M-6 -2H58A7 7 0 0 1 58 12H-6A7 7 0 0 1 -6 -2ZM-50 40H6A7 7 0 0 1 6 54H-50A7 7 0 0 1 -50 40Z" fill="#f4efe2" />
			</g>
			<path d={planned} class="planned" />
			<!-- The Moon -->
			<g transform="translate({moon.x} {moon.y}) scale({across ? 0.46 : 0.3})">
				<circle r="100" fill="#e8dfc6" />
				<circle cx="-34" cy="-22" r="24" fill="#c9bd9c" /><circle cx="30" cy="36" r="30" fill="#c9bd9c" /><circle cx="38" cy="-44" r="13" fill="#c9bd9c" />
			</g>
			{#each legs as leg, i (i)}
				<path d="M{leg.from.x} {leg.from.y}{leg.d}" class={leg.off ? 'off' : 'flown'} />
			{/each}
			{#if last}<path d="M{last.from.x} {last.from.y}{last.d}" class={missed ? 'off' : 'flown'} />{/if}
			{#if !still}
				{#key whole}
					<g>
						<path d="M16 0Q6 -8 -8 -6L-15 -11V11L-8 6Q6 8 16 0Z" fill="#f4efe2" stroke="#0b1026" stroke-width="3" paint-order="stroke" />
						<circle cx="1" r="3" fill="#ff6b2c" />
						<animateMotion dur="11s" repeatCount="indefinite" rotate="auto" path={whole} />
					</g>
				{/key}
			{/if}
			{#each flown as p, i (i)}
				<g transform="translate({p.x} {p.y})" class={trial.result.steps[i].outcome}>
					<circle r={across ? 19 : 16} />
					<path d={sign[trial.result.steps[i].outcome]} />
				</g>
			{/each}
		{/if}
	</svg>
	<ol bind:this={list}>
		{#each trial.result.steps as step, i (i)}
			<li class={step.outcome}>
				<strong><Stack options={words} value={word[step.outcome]} /></strong>
				<span class="text"><Stack options={step.options} value={step.text} /></span>
				<span class="load">
					<span class="gauge" aria-hidden="true"><span style:width="{step.context}%"></span></span>
					Console {step.context}% full (context)
				</span>
			</li>
		{/each}
	</ol>
</div>

<div class={['verdict', { bad: trial.result.failures > 0 }]} aria-live="polite">
	<Stack options={trial.verdicts} value={trial.result.verdict} />
</div>
<p class="small">This flight is scripted, but these are the ways it usually goes wrong. The dots mark the planned route.</p>

<style>
	fieldset {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr));
		gap: 1.25rem;
		margin-top: clamp(2rem, 4vw, 3rem);
	}
	/* A desk each: the lamps stand on top, the name plate slopes towards you. */
	label {
		position: relative;
		display: flex;
		flex-direction: column;
		color: var(--navy);
		cursor: pointer;
	}
	input {
		position: absolute;
		opacity: 0;
	}
	.lamps {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 0.5rem;
		margin-inline: 1rem;
		padding: 0.8rem 0.8rem 1rem;
		background: #2b8f88;
		border-radius: 1.4rem 1.4rem 0 0;
	}
	.lamps span {
		display: grid;
		place-items: center;
		min-height: 5rem;
		font-family: 'Michroma', sans-serif;
		font-size: 1.15rem;
		line-height: 1.2;
		text-align: center;
		color: #aab3dc;
		background: #1a2148;
		border: 4px solid var(--navy);
		border-radius: 0.7rem;
		transition:
			background-color 0.12s,
			color 0.12s,
			transform 0.12s;
	}
	input:checked + .lamps .go {
		color: var(--navy);
		background: #7fe3c4;
		transform: translateY(3px);
	}
	input:not(:checked) + .lamps .no {
		color: var(--navy);
		background: var(--orange);
		transform: translateY(3px);
	}
	label:hover .lamps {
		background: var(--teal);
	}
	input:focus-visible + .lamps {
		outline: 3px solid var(--mustard);
		outline-offset: 4px;
	}
	.plate {
		flex: 1;
		display: grid;
		align-content: start;
		gap: 0.35rem;
		padding: 1.1rem 1.3rem 1.3rem;
		font-size: 1.02rem;
		line-height: 1.42;
		background: var(--cream);
		border-bottom: 0.7rem solid #c9bd9c;
		border-radius: 0.8rem 0.8rem 0.4rem 0.4rem;
	}
	.plate strong {
		font-family: 'Michroma', sans-serif;
		font-size: 1.05rem;
		font-weight: 400;
	}
	.order {
		max-width: 44rem;
		margin-top: 2.5rem;
		font-size: var(--text-lead);
		line-height: 1.4;
	}
	.order strong {
		color: var(--mustard);
	}
	.sky {
		position: relative;
		margin-top: 1rem;
	}
	.path {
		position: absolute;
		inset: 0;
		overflow: visible;
		pointer-events: none;
	}
	.path > path {
		fill: none;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.planned {
		stroke: #8e99cc;
		stroke-width: 3;
		stroke-dasharray: 0.1 10;
	}
	.flown {
		stroke: var(--teal);
		stroke-width: 5;
	}
	.off {
		stroke: var(--orange);
		stroke-width: 5;
		stroke-dasharray: 14 12;
	}
	g circle {
		stroke: none;
	}
	g.ok > circle,
	g.saved > circle,
	g.failed > circle {
		stroke: var(--navy);
		stroke-width: 5;
	}
	g.ok > circle {
		fill: var(--teal);
	}
	g.saved > circle {
		fill: var(--mustard);
	}
	g.failed > circle {
		fill: var(--orange);
	}
	g.ok > path,
	g.saved > path,
	g.failed > path {
		fill: none;
		stroke: var(--navy);
		stroke-width: 3.6;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	/*
	 * The five steps stand side by side, or all under each other when that is too
	 * tight. The huge factor makes it one or the other, never three and two.
	 */
	ol {
		display: flex;
		flex-wrap: wrap;
		gap: 1.6rem 1.5rem;
		/* Sky above the columns, or room for Earth and Moon above and below the rows */
		padding-top: max(clamp(0px, (58rem - 100%) * 999, 5.5rem), min(21rem, (100% - 58rem) * 999));
		padding-bottom: clamp(0px, (58rem - 100%) * 999, 5.5rem);
	}
	li {
		flex: 1 1 max(9.5rem, (58rem - 100%) * 999);
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 0.45rem;
		padding-left: clamp(0px, (58rem - 100%) * 999, 5.4rem);
		line-height: 1.42;
	}
	li strong {
		font-family: 'Michroma', sans-serif;
		font-size: 1.02rem;
		font-weight: 400;
		color: #7fd6cf;
	}
	.saved strong {
		color: var(--mustard);
	}
	.failed strong {
		color: #ff9364;
	}
	.load {
		margin-top: auto;
		font-size: 0.95rem;
		color: #c3cbea;
		font-variant-numeric: tabular-nums;
	}
	.gauge {
		display: block;
		width: 100%;
		max-width: 12rem;
		height: 0.5rem;
		margin-bottom: 0.35rem;
		background: #28316a;
	}
	.gauge span {
		display: block;
		height: 100%;
		background: currentColor;
		transition: width 0.3s;
	}
	.verdict {
		margin-top: 2.75rem;
		font-family: 'Michroma', sans-serif;
		font-size: clamp(1.15rem, 0.95rem + 0.9vw, 1.75rem);
		line-height: 1.4;
		color: #7fd6cf;
	}
	.verdict.bad {
		color: #ff9364;
	}
	.small {
		margin-top: 0.8rem;
		color: #c3cbea;
	}
</style>
