<script lang="ts">
	import Stack from '#lib/components/Stack.svelte';
	import { panels, spill, treasures } from '#lib/themes/ink-scenes.ts';
	import { Trial } from '#lib/trial.svelte.ts';
	import { voice } from '#lib/voices/ink.ts';
	import Ink from './Ink.svelte';
	import { flaws, stone } from './seal.ts';

	/** The four treasures are the switches, and the folding screen shows what comes of them. */
	const trial = new Trial(voice.harness);
	const word = { ok: 'Clean', saved: 'Caught', failed: 'Blotted' };
	const words = Object.values(word);
</script>

<fieldset>
	<legend class="sr-only">The four treasures of the study</legend>
	{#each trial.parts as part, i (part.id)}
		<label>
			<input type="checkbox" role="switch" bind:checked={trial.on[part.id]} />
			<span class="treasure">
				<span class="picture"><Ink scene={treasures[part.id]} pace={2.2} /></span>
				<span class="name">
					<svg viewBox="0 0 100 100" aria-hidden="true">
						<path class="empty" d={stone(i + 60)} />
						<g class="print">
							<path d={stone(i + 60)} fill="#d5321f" />
							<path d="M27 52L44 70L75 31" fill="none" stroke="#fff" stroke-width="11" />
							{#each flaws(i + 60, 5) as f, n (n)}<circle cx={f.x} cy={f.y} r={f.r} fill="#e6e9e6" />{/each}
						</g>
					</svg>
					<strong>{part.name}</strong>
				</span>
				<span class="text">{part.text}</span>
				<em><Stack options={['On the desk', 'Put away']} value={trial.on[part.id] ? 'On the desk' : 'Put away'} /></em>
			</span>
		</label>
	{/each}
</fieldset>

<p class="task"><strong>What the agent is asked.</strong> {voice.harness.task}</p>

<ol>
	{#each trial.result.steps as step, i (i)}
		<li class={step.outcome}>
			<div class="paper">
				<div class="scene">
					<Ink scene={panels[i]} pace={2.4} />
					<div class="spill"><Ink scene={spill} pace={0.1} /></div>
				</div>
				<p class="outcome"><Stack options={words} value={word[step.outcome]} /></p>
				<div class="step"><Stack options={step.options} value={step.text} /></div>
				<p class="context">
					<span class="bar" aria-hidden="true"><i style:transform="scaleX({step.context / 100})"></i></span>
					Context used: {step.context}%
				</p>
			</div>
		</li>
	{/each}
</ol>

<div class="verdict" aria-live="polite"><Stack options={trial.verdicts} value={trial.result.verdict} /></div>
<p class="small">This run is scripted. The mistakes are the ones agents usually make.</p>

<style>
	fieldset {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 14.5rem), 1fr));
		gap: 2.5rem clamp(1.5rem, 3.5vw, 3.5rem);
		margin-top: clamp(2.5rem, 5vw, 4rem);
	}
	label {
		position: relative;
		display: block;
		cursor: pointer;
	}
	input {
		position: absolute;
		opacity: 0;
	}
	.treasure {
		display: block;
	}
	.picture {
		display: block;
		max-width: 15rem;
		height: 12.5rem;
		transition:
			opacity 0.5s,
			filter 0.5s;
	}
	.name {
		display: flex;
		align-items: center;
		gap: 0.7rem;
		margin-top: 0.6rem;
	}
	.name svg {
		flex: none;
		width: 2.1rem;
		rotate: -4deg;
	}
	.empty {
		fill: none;
		stroke: #4d565e;
		stroke-width: 4;
	}
	.print {
		transform-origin: 50px 50px;
		transition:
			opacity 0.2s,
			transform 0.3s;
	}
	.name strong {
		font-family: 'Yuji Boku', serif;
		font-size: 1.75em;
		font-weight: 400;
		line-height: 1.15;
	}
	.text {
		display: block;
		margin-top: 0.4rem;
		line-height: 1.5;
	}
	em {
		display: block;
		margin-top: 0.4rem;
		font-style: normal;
		font-weight: 700;
		color: #2b4a6f;
	}
	input:not(:checked) + .treasure .picture {
		opacity: 0.16;
		filter: blur(1.5px);
	}
	input:not(:checked) + .treasure .print {
		opacity: 0;
		transform: scale(1.5);
	}
	label:hover .picture {
		opacity: 0.8;
	}
	input:focus-visible + .treasure {
		outline: 3px solid #2b4a6f;
		outline-offset: 0.7rem;
	}
	.task {
		max-width: 36em;
		margin-top: clamp(3rem, 7vw, 5.5rem);
		font-size: 1.12em;
	}
	/* A folding screen: every other panel leans away, so the edges meet in a zigzag. */
	ol {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 13.75rem), 1fr));
		gap: 1.25rem 0;
		margin-top: 2rem;
		filter: drop-shadow(0 16px 14px rgb(20 24 28 / 0.16));
	}
	li {
		--fold: 1.15rem;
		display: grid;
		padding: 0.5rem;
		background: #26333f;
		clip-path: polygon(0 0, 100% var(--fold), 100% calc(100% - var(--fold)), 0 100%);
	}
	li:nth-child(even) {
		background: #2f3f4d;
		clip-path: polygon(0 var(--fold), 100% 0, 100% 100%, 0 calc(100% - var(--fold)));
	}
	.paper {
		display: flex;
		flex-direction: column;
		padding: calc(var(--fold) + 0.6rem) 1.05rem calc(var(--fold) + 0.7rem);
		clip-path: polygon(0 0, 100% var(--fold), 100% calc(100% - var(--fold)), 0 100%);
		line-height: 1.45;
		background: linear-gradient(90deg, #f2f4f2, #dfe4e2);
	}
	li:nth-child(even) .paper {
		clip-path: polygon(0 var(--fold), 100% 0, 100% 100%, 0 calc(100% - var(--fold)));
		background: linear-gradient(90deg, #d9dfde, #eceeed);
	}
	.scene {
		position: relative;
		height: 10.5rem;
	}
	.spill {
		position: absolute;
		inset: -0.5rem -0.6rem -0.3rem;
		opacity: 0;
		transform: scale(0.15);
	}
	.failed .spill {
		opacity: 1;
		transform: none;
		transition:
			transform 0.28s cubic-bezier(0.1, 0.8, 0.3, 1.15),
			opacity 0.08s;
	}
	.outcome {
		margin-top: 0.5rem;
		font-family: 'Yuji Boku', serif;
		font-size: 1.4em;
		line-height: 1.2;
	}
	.saved .outcome {
		color: #2b4a6f;
	}
	.failed .outcome {
		color: #a82313;
	}
	.step {
		margin: 0.45rem 0 1rem;
	}
	.context {
		margin-top: auto;
		font-size: 0.92em;
		white-space: nowrap;
		font-variant-numeric: tabular-nums;
	}
	.bar {
		display: block;
		height: 0.4rem;
		margin-bottom: 0.45rem;
		background: rgb(20 24 28 / 0.13);
		border-radius: 0.2rem 0.4rem 0.3rem 0.1rem;
		overflow: hidden;
	}
	.bar i {
		display: block;
		height: 100%;
		background: #14181c;
		transform-origin: 0 0;
		transition: transform 0.5s;
	}
	.verdict {
		max-width: 26em;
		margin-top: 2.25rem;
		font-family: 'Yuji Boku', serif;
		font-size: clamp(1.6rem, 1.3rem + 1.4vw, 2.5rem);
		line-height: 1.2;
	}
	.small {
		margin-top: 0.7rem;
	}
</style>
