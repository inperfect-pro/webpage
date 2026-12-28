<script lang="ts">
	import Stack from '#lib/components/Stack.svelte';
	import { rnd } from '#lib/themes/noir.ts';
	import { Trial } from '#lib/trial.svelte.ts';
	import { voice } from '#lib/voices/noir.ts';

	/** Four leads run into the machine. What comes out is a strip of paper, with a line that can't keep a secret. */
	const trial = new Trial(voice.harness);
	const stamp = { ok: 'True', saved: 'Caught in time', failed: 'Lie' };
	const stamps = Object.values(stamp);

	/** One statement's worth of trace, drawn downwards. Both ends sit in the middle, so the pieces join up. */
	function trace(i: number, wild: boolean) {
		const beats = wild ? 15 : 9;
		let d = 'M50 0';
		for (let k = 1; k <= beats; k++) {
			const y = (k / beats) * 100;
			const side = k % 2 ? 1 : -1;
			const reach = wild ? 22 + rnd(i * 20 + k) * 25 : 3 + rnd(i * 20 + k) * 7;
			const x = k === beats ? 50 : 50 + side * reach;
			d += wild ? `L${x.toFixed(1)} ${y.toFixed(1)}` : `Q${x.toFixed(1)} ${(y - 50 / beats).toFixed(1)} 50 ${y.toFixed(1)}`;
		}
		return d;
	}
</script>

<div class="room">
	<div class="side">
		<fieldset>
			<legend>The machine</legend>
			{#each trial.parts as part (part.id)}
				<label>
					<input type="checkbox" role="switch" bind:checked={trial.on[part.id]} />
					<svg viewBox="0 0 60 84" aria-hidden="true">
						<rect x="3" y="3" width="54" height="42" rx="4" fill="#0a0a0a" stroke="#8a8a8a" stroke-width="2" />
						<circle cx="30" cy="24" r="12" fill="#2c2c2c" stroke="#d6d6d6" stroke-width="3" />
						<circle cx="30" cy="24" r="4.5" fill="#000" />
						<g class="plug">
							<path d="M30 46C30 62 44 60 42 84" fill="none" stroke="#c8102e" stroke-width="4" />
							<rect x="22" y="17" width="16" height="32" rx="3" fill="#f0f0f0" stroke="#0a0a0a" stroke-width="2" />
							<path d="M22 25H38M22 31H38" stroke="#0a0a0a" stroke-width="2" />
						</g>
					</svg>
					<span class="lead">
						<strong>{part.name}</strong>
						<span>{part.text}</span>
						<em
							><Stack
								options={['Attached. Pull the lead.', 'Pulled out. Put it back.']}
								value={trial.on[part.id] ? 'Attached. Pull the lead.' : 'Pulled out. Put it back.'}
							/></em
						>
					</span>
				</label>
			{/each}
		</fieldset>
	</div>

	<div class={['feed', { bad: trial.result.failures > 0 }]}>
		<div class="slot" aria-hidden="true">
			<svg viewBox="0 0 100 60" preserveAspectRatio="none"><path class="needle" d="M50 12L50 62" /></svg>
		</div>
		<div class="strip">
			<p class="order">
				<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d={trace(7, false)} /></svg>
				<strong>The job it was given.</strong> {voice.harness.task}
			</p>
			<ol>
				{#each trial.result.steps as step, i (i)}
					<li class={step.outcome}>
						<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
							{#key step.outcome === 'failed'}
								<path d={trace(i, step.outcome === 'failed')} style:animation-delay="{(i % 3) * 0.12}s" />
							{/key}
						</svg>
						<div class="said">
							<Stack options={step.options} value={step.text} />
							<span class="head">Its head is {String(step.context).padStart(2, '0')}% full (context)</span>
						</div>
						<span class="stamp"><Stack options={stamps} value={stamp[step.outcome]} /></span>
					</li>
				{/each}
			</ol>
			<div class="verdict" aria-live="polite"><Stack options={trial.verdicts} value={trial.result.verdict} /></div>
			<p class="small">The interview is scripted. The lies are the usual ones.</p>
		</div>
	</div>
</div>

<style>
	.room {
		display: flex;
		flex-wrap: wrap;
		gap: 2.5rem clamp(1.5rem, 4vw, 4rem);
		margin-top: clamp(2rem, 4vw, 3.5rem);
	}
	.side {
		flex: 1 1 19rem;
		min-width: 0;
	}
	/* The machine stays in reach while the strip runs past, when they stand side by side. */
	fieldset {
		position: sticky;
		top: 1rem;
		min-width: 0;
		padding: 0 clamp(0.9rem, 2vw, 1.5rem) 0.6rem;
		color: #f0f0f0;
		background: linear-gradient(150deg, #3b3b3b, #1c1c1c 60%);
		border: 1px solid #7a7a7a;
		box-shadow:
			inset 0 0 0 5px #141414,
			0 1.4rem 2.5rem #000;
	}
	legend {
		padding: 0 0.7rem;
		margin-left: -0.3rem;
		font-family: 'League Gothic', sans-serif;
		font-size: 1.7rem;
		line-height: 1.2;
		color: #0b0b0b;
		background: #d6d6d6;
	}
	label {
		position: relative;
		display: grid;
		grid-template-columns: 3.4rem 1fr;
		gap: 1.1rem;
		padding-block: 1rem 0.5rem;
		line-height: 1.3;
		cursor: pointer;
	}
	label + label {
		border-top: 1px solid #5c5c5c;
	}
	input {
		position: absolute;
		opacity: 0;
	}
	label svg {
		width: 100%;
		overflow: hidden;
	}
	.plug {
		transition: transform 0.22s cubic-bezier(0.5, 0, 0.3, 1.4);
	}
	input:not(:checked) + svg .plug {
		transform: translate(7px, 30px) rotate(14deg);
	}
	input:focus-visible + svg {
		outline: 3px solid #fff;
		outline-offset: 3px;
	}
	.lead,
	.lead > span {
		display: block;
	}
	.lead strong {
		display: block;
		font-family: 'League Gothic', sans-serif;
		font-weight: 400;
		font-size: 1.75em;
		line-height: 1.05;
	}
	em {
		display: block;
		margin-top: 0.3rem;
		font-style: normal;
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}
	.feed {
		--trace: clamp(3.2rem, 13vw, 9.5rem);
		flex: 1.9 1 26rem;
		min-width: min(100%, 14rem);
	}
	.slot {
		position: relative;
		z-index: 1;
		height: 3.4rem;
		margin-inline: clamp(-0.9rem, -1vw, -0.3rem);
		background: linear-gradient(#4a4a4a, #161616 70%, #000 72%);
		border: 1px solid #7a7a7a;
	}
	.slot svg {
		position: absolute;
		left: calc(clamp(0.3rem, 1vw, 0.9rem));
		bottom: -0.8rem;
		width: var(--trace);
		height: 3.6rem;
		overflow: visible;
	}
	.needle {
		stroke: #f4f4f4;
		stroke-width: 3;
		vector-effect: non-scaling-stroke;
		transform-origin: 50px 12px;
		animation: scratch 1.5s ease-in-out infinite alternate;
	}
	.bad .needle {
		animation: swing 0.34s ease-in-out infinite alternate;
	}
	@keyframes scratch {
		from {
			transform: rotate(-3deg);
		}
		to {
			transform: rotate(3deg);
		}
	}
	@keyframes swing {
		from {
			transform: rotate(-20deg);
		}
		to {
			transform: rotate(20deg);
		}
	}
	.strip {
		color: #111;
		background:
			linear-gradient(90deg, transparent calc(var(--trace) - 1px), #8b8b8b 0 var(--trace), transparent 0),
			linear-gradient(90deg, rgb(0 0 0 / 0.13) 1px, transparent 1px) 0 0 / calc(var(--trace) / 8) 100% no-repeat,
			linear-gradient(rgb(0 0 0 / 0.1) 1px, transparent 1px) 0 0 / 100% 1.1rem,
			linear-gradient(#a9a9a9, #ececec 5rem);
		/* Torn off by hand at the bottom */
		clip-path: polygon(0 0, 100% 0, 100% calc(100% - 9px), 91% 100%, 78% calc(100% - 7px), 63% calc(100% - 1px), 49% calc(100% - 10px), 34% calc(100% - 2px), 17% calc(100% - 8px), 6% 100%, 0 calc(100% - 6px));
		padding-bottom: 2.2rem;
	}
	.order,
	.verdict,
	.small {
		padding: 1.4rem clamp(0.8rem, 2vw, 1.6rem) 0 calc(var(--trace) + clamp(0.8rem, 2vw, 1.6rem));
	}
	.order {
		position: relative;
		padding-bottom: 1rem;
	}
	li {
		position: relative;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.6rem 1.2rem;
		padding: 1.15rem clamp(0.8rem, 2vw, 1.6rem) 1.15rem calc(var(--trace) + clamp(0.8rem, 2vw, 1.6rem));
		line-height: 1.35;
	}
	.order svg,
	li svg {
		position: absolute;
		left: 0;
		top: 0;
		width: var(--trace);
		height: 100%;
	}
	.order path,
	li path {
		fill: none;
		stroke: #c8102e;
		stroke-width: 2.4;
		stroke-linejoin: round;
		vector-effect: non-scaling-stroke;
		animation: feed 0.9s both ease-out;
	}
	@keyframes feed {
		from {
			clip-path: inset(0 0 100% 0);
		}
		to {
			clip-path: inset(0 -10px 0 -10px);
		}
	}
	.said {
		flex: 1 1 13rem;
		min-width: 0;
	}
	.head {
		display: block;
		margin-top: 0.35rem;
		font-size: 0.9em;
		color: #444;
	}
	.stamp {
		flex: none;
		padding: 0.2rem 0.7rem 0.25rem;
		font-family: 'League Gothic', sans-serif;
		font-size: 1.6rem;
		line-height: 1.15;
		text-align: center;
		color: #222;
		border: 3px double currentColor;
		transform: rotate(-4deg);
	}
	li:nth-child(even) .stamp {
		transform: rotate(3deg);
	}
	.saved .stamp {
		color: #f2f2f2;
		background: #222;
	}
	.failed .stamp {
		color: #fff;
		background: #c8102e;
	}
	.verdict {
		font-family: 'League Gothic', sans-serif;
		font-size: clamp(1.7rem, 1.3rem + 1.5vw, 2.6rem);
		line-height: 1.1;
	}
	@media (prefers-reduced-motion: reduce) {
		.needle,
		.bad .needle,
		li path {
			animation: none;
		}
	}
</style>
