<script lang="ts">
	import { onMount } from 'svelte';
	import Stack from '#lib/components/Stack.svelte';
	import { drawKnight } from '#lib/themes/knight.ts';
	import { Trial } from '#lib/trial.svelte.ts';
	import { voice } from '#lib/voices/medieval.ts';

	/** The paladin wears whatever is switched on, and five blows are struck at him below. */
	const trial = new Trial(voice.harness);
	const seal = { ok: 'Held', saved: 'Turned', failed: 'Struck' };
	let mirror: HTMLCanvasElement;
	let still = $state(true);

	function dress(time: number) {
		const ctx = mirror.getContext('2d')!;
		const side = mirror.clientWidth;
		const tall = mirror.clientHeight;
		const dpr = Math.min(2, devicePixelRatio || 1);
		if (mirror.width !== Math.round(side * dpr) || mirror.height !== Math.round(tall * dpr)) {
			mirror.width = Math.round(side * dpr);
			mirror.height = Math.round(tall * dpr);
		}
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		ctx.clearRect(0, 0, side, tall);
		// He shivers a little more with every piece he goes without.
		const shiver = still ? 0 : Math.sin(time * 40) * trial.missing * 0.35;
		const k = Math.min(tall / 172, side / 130);
		ctx.translate(side * 0.46 + shiver, tall - 14 * k);
		ctx.scale(k, k);
		ctx.fillStyle = 'rgb(0 0 0 / 0.35)';
		ctx.beginPath();
		ctx.ellipse(0, 3, 34, 6, 0, 0, 7);
		ctx.fill();
		// The light believes in tests. It fades with every missing piece.
		const grace = 0.5 * (1 - trial.missing / trial.parts.length);
		drawKnight(ctx, { stride: 0, walking: 0, swing: 0, guard: 0, time, grace }, trial.on);
	}

	$effect(() => {
		if (still) dress(0);
	});

	onMount(() => {
		still = matchMedia('(prefers-reduced-motion: reduce)').matches;
		const size = new ResizeObserver(() => dress(0));
		size.observe(mirror);
		let frame = 0;
		const idle = (now: number) => {
			frame = requestAnimationFrame(idle);
			dress(now / 1000);
		};
		const seen = new IntersectionObserver(([e]) => {
			cancelAnimationFrame(frame);
			if (e.isIntersecting && !still) frame = requestAnimationFrame(idle);
		});
		seen.observe(mirror);
		return () => {
			cancelAnimationFrame(frame);
			size.disconnect();
			seen.disconnect();
		};
	});
</script>

<fieldset>
	<legend class="sr-only">The armour</legend>
	<canvas bind:this={mirror} aria-hidden="true"></canvas>
	<div class="pieces">
		{#each trial.parts as part (part.id)}
			<label>
				<input type="checkbox" role="switch" bind:checked={trial.on[part.id]} />
				<span class="piece">
					<strong>{part.name}</strong>
					<span>{part.text}</span>
					<em><Stack options={['Worn. Take it off.', 'Off. Put it back on.']} value={trial.on[part.id] ? 'Worn. Take it off.' : 'Off. Put it back on.'} /></em>
				</span>
			</label>
		{/each}
	</div>
</fieldset>

<div class="trial">
	<p class="order"><strong>His orders.</strong> {voice.harness.task}</p>
	<ol>
		{#each trial.result.steps as step, i (i)}
			<li class={step.outcome}>
				<span class="wax">{seal[step.outcome]}</span>
				<Stack options={step.options} value={step.text} />
				<span class="satchel">Satchel {step.context}% full (context)</span>
			</li>
		{/each}
	</ol>
	<div class="verdict" aria-live="polite"><Stack options={trial.verdicts} value={trial.result.verdict} /></div>
	<p class="small">The duel is staged, but these are the blows that usually land.</p>
</div>

<style>
	/* The paladin stands beside his armour when there is room, and above it when there isn't. */
	fieldset {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 1.25rem 2.5rem;
		margin-top: 2rem;
	}
	canvas {
		flex: 1 1 16rem;
		width: 100%;
		min-width: 0;
		height: clamp(17rem, 34vw, 28rem);
	}
	.pieces {
		flex: 2.4 1 22rem;
		min-width: min(100%, 15rem);
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
		gap: 1.25rem 1.5rem;
	}
	label {
		position: relative;
		display: grid;
		cursor: pointer;
	}
	input {
		position: absolute;
		opacity: 0;
	}
	.piece {
		display: block;
		padding: 1.1rem 1.3rem 1.2rem;
		color: var(--ink);
		background: var(--sheet);
		box-shadow: var(--gilt);
		transition: filter 0.3s;
	}
	.piece > span {
		display: block;
		line-height: 1.3;
	}
	.piece strong {
		font-family: 'Grenze Gotisch', serif;
		font-size: 1.7em;
		font-weight: 600;
		line-height: 1;
	}
	em {
		display: block;
		margin-top: 0.4rem;
		font-style: normal;
		font-weight: 600;
		color: #7d1a1e;
	}
	input:not(:checked) + .piece {
		filter: grayscale(0.9) brightness(0.72);
	}
	input:focus-visible + .piece {
		outline: 4px solid #fff1c4;
		outline-offset: 4px;
	}
	.trial {
		margin-top: clamp(2.5rem, 5vw, 4rem);
	}
	.order {
		max-width: 38em;
	}
	ol {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 13.5rem), 1fr));
		gap: 0.9rem;
		margin-top: 1.5rem;
	}
	/* Stone tablets, each with a wax seal that turns dark red and cracks when the blow lands. */
	li {
		display: flex;
		flex-direction: column;
		gap: 0.7rem;
		padding: 1.2rem 1.1rem 1rem;
		line-height: 1.28;
		color: #1f1d26;
		background: #b9b5c0;
		border-radius: 50% 50% 0 0 / 2.6rem 2.6rem 0 0;
		box-shadow:
			inset 0 0 0 4px #8b8894,
			inset 0 -8px 0 #6d6a72;
		transition: background-color 0.3s;
	}
	.failed {
		background: #d8a39b;
	}
	.wax {
		display: grid;
		place-items: center;
		width: 4.6rem;
		height: 4.6rem;
		margin-inline: auto;
		font-weight: 600;
		color: #fff6de;
		background: #2f7a4d;
		border-radius: 48% 52% 55% 45% / 52% 46% 54% 48%;
		box-shadow:
			inset 0 0 0 6px rgb(0 0 0 / 0.16),
			0 3px 0 rgb(0 0 0 / 0.25);
		transition:
			background-color 0.3s,
			transform 0.3s;
	}
	.saved .wax {
		background: #a06a08;
	}
	.failed .wax {
		background: #a3222a;
		transform: rotate(-14deg);
	}
	.satchel {
		margin-top: auto;
		font-weight: 600;
		font-variant-numeric: tabular-nums;
	}
	.verdict {
		margin-top: 1.5rem;
		font-family: 'Grenze Gotisch', serif;
		font-size: clamp(1.7rem, 1.3rem + 1.6vw, 2.7rem);
		font-weight: 600;
		line-height: 1.05;
	}
	.small {
		margin-top: 0.5rem;
	}
</style>
