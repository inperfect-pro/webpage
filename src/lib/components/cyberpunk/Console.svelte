<script lang="ts">
	import Stack from '#lib/components/Stack.svelte';
	import { Trial } from '#lib/trial.svelte.ts';
	import { voice } from '#lib/voices/cyberpunk.ts';

	/** A breaker panel wired to a terminal. Every breaker thrown shows up in the log and on the pulse. */
	let { breached = $bindable(0) }: { breached?: number } = $props();
	const trial = new Trial(voice.harness);
	const flag = { ok: 'OK', saved: 'CAUGHT', failed: 'BREACH' };
	$effect(() => {
		breached = trial.missing;
	});

	/** The agent's pulse: calm beats while a step holds, spikes where it fails. */
	const pulse = $derived(
		'M0 50' +
			trial.result.steps
				.map((s, i) => {
					const x = i * 200;
					return s.outcome === 'failed'
						? `L${x + 40} 50L${x + 56} 4L${x + 74} 96L${x + 92} 8L${x + 108} 92L${x + 126} 14L${x + 146} 50L${x + 200} 50`
						: `L${x + 80} 50L${x + 90} 34L${x + 102} 62L${x + 112} 50L${x + 200} 50`;
				})
				.join('')
	);
</script>

<fieldset>
	<legend class="sr-only">Breakers</legend>
	{#each trial.parts as part (part.id)}
		<label>
			<input type="checkbox" role="switch" bind:checked={trial.on[part.id]} />
			<span class="breaker" aria-hidden="true"><span></span></span>
			<strong>{part.name}</strong>
			<span class="what">{part.text}</span>
		</label>
	{/each}
</fieldset>

<div class={['screen', { bad: trial.result.failures > 0 }]}>
	<svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true"><path d={pulse} /></svg>
	<p class="order">{voice.harness.task}</p>
	<ol>
		{#each trial.result.steps as step, i (i)}
			<li class={step.outcome}>
				<span class="flag">{flag[step.outcome]}</span>
				<span class="text"><Stack options={step.options} value={step.text} /></span>
				<span class="load">mem {String(step.context).padStart(2, '0')}%</span>
			</li>
		{/each}
	</ol>
	<div class="verdict" aria-live="polite"><Stack options={trial.verdicts} value={trial.result.verdict} /></div>
	<p class="small">Scripted run. The breaches are the usual ones. “mem” is how full the context window gets.</p>
</div>

<style>
	fieldset {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
		gap: 3px;
		margin-top: clamp(2rem, 4vw, 3.5rem);
		background: #0f0620;
		border: 3px solid #0f0620;
	}
	label {
		position: relative;
		display: grid;
		grid-template-columns: auto 1fr;
		align-content: start;
		gap: 0.3rem 1.1rem;
		padding: 1.3rem 1.2rem;
		background: #35206a;
		cursor: pointer;
		line-height: 1.35;
	}
	input {
		position: absolute;
		opacity: 0;
	}
	.breaker {
		grid-row: span 2;
		width: 3.3rem;
		height: 5.6rem;
		padding: 0.35rem;
		background: #0f0620;
		box-shadow: inset 0 0 0 2px #7a5bd6;
	}
	.breaker span {
		display: block;
		height: 50%;
		background: linear-gradient(#fff 0 4px, var(--cyan) 4px);
		box-shadow: 0 0 1.2rem var(--cyan);
		transition: transform 0.14s cubic-bezier(0.6, 0, 0.3, 1.5);
	}
	input:not(:checked) + .breaker span {
		transform: translateY(100%);
		background: linear-gradient(#ffb3cb 0 4px, var(--pink) 4px);
		box-shadow: 0 0 1.2rem var(--pink);
	}
	input:focus-visible + .breaker {
		outline: 3px solid #fff;
		outline-offset: 3px;
	}
	strong {
		font-family: 'Tektur', sans-serif;
		font-size: 1.35em;
	}
	.screen {
		margin-top: 1.25rem;
		padding: 0 clamp(1rem, 3vw, 2.25rem) 1.6rem;
		background: repeating-linear-gradient(transparent 0 3px, rgb(0 0 0 / 0.22) 3px 4px), #0f0620;
		clip-path: var(--cut);
		font-family: 'Tektur', sans-serif;
	}
	svg {
		display: block;
		width: calc(100% + 2 * clamp(1rem, 3vw, 2.25rem));
		height: clamp(5rem, 11vw, 9rem);
		margin-inline: calc(-1 * clamp(1rem, 3vw, 2.25rem));
		background: rgb(25 227 255 / 0.07);
	}
	path {
		fill: none;
		stroke: var(--cyan);
		stroke-width: 3;
		vector-effect: non-scaling-stroke;
		stroke-dasharray: 60 6;
		animation: beat 1.6s linear infinite;
	}
	.bad path {
		stroke: var(--pink);
		animation-duration: 0.7s;
	}
	@keyframes beat {
		to {
			stroke-dashoffset: -66;
		}
	}
	.order {
		margin-top: 1.3rem;
		color: var(--cyan);
	}
	ol {
		margin-top: 0.8rem;
	}
	li {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0.2rem 1.2rem;
		padding-block: 0.6rem;
		line-height: 1.35;
	}
	.flag {
		width: 5.6rem;
		text-align: center;
		font-weight: 700;
		color: #0f0620;
		background: var(--cyan);
	}
	.saved .flag {
		background: var(--yellow);
	}
	.failed .flag {
		background: var(--pink);
	}
	.text {
		flex: 1 1 16rem;
	}
	.load {
		min-width: 5.2rem;
		font-variant-numeric: tabular-nums;
		color: #b9a8f0;
	}
	.verdict {
		margin-top: 0.9rem;
		font-size: var(--text-lead);
		font-weight: 700;
		line-height: 1.3;
		color: var(--yellow);
	}
	.bad .verdict {
		color: #ff6f9c;
	}
	.small {
		margin-top: 0.6rem;
		font-family: 'Saira', sans-serif;
	}
	@media (prefers-reduced-motion: reduce) {
		path {
			animation: none;
		}
	}
</style>
