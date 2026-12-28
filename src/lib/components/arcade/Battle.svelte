<script lang="ts">
	import Stack from '#lib/components/Stack.svelte';
	import { bug, gear, heart, robot } from '#lib/themes/arcade-pixels.ts';
	import { Trial } from '#lib/trial.svelte.ts';
	import { voice } from '#lib/voices/arcade.ts';
	import Sprite from './Sprite.svelte';

	/** A battle in five turns. The gear worn decides which hits get through. */
	const trial = new Trial(voice.harness);
	const flag = { ok: 'Good move', saved: 'Blocked', failed: 'Hit taken' };
	const hearts = $derived(5 - trial.result.failures);
</script>

<div class="window">
	<div class={['field', { won: hearts === 5, lost: hearts === 0 }]}>
		<div class="plate">
			<p>Agent</p>
			<p class="hearts">
				<span class="sr-only">{hearts} of 5 hearts left</span>
				{#each [1, 2, 3, 4, 5] as n (n)}<span class={['heart', { gone: n > hearts }]}><Sprite rows={heart} /></span>{/each}
			</p>
		</div>
		<div class="plate foe"><p>Bug</p></div>
		{#key trial.missing}<div class={['flash', { hit: hearts < 5 }]} aria-hidden="true"></div>{/key}
		<div class="agent">
			<div class="fighter"><Sprite rows={robot} /></div>
			{#each trial.parts as part (part.id)}
				<span class={['worn', part.id, { off: !trial.on[part.id] }]}><Sprite rows={gear[part.id]} /></span>
			{/each}
		</div>
		<div class="bug"><Sprite rows={bug[0]} /></div>
	</div>

	<p class="task">{voice.harness.task}</p>

	<div class="lower">
		<fieldset>
			<legend>Equipment</legend>
			{#each trial.parts as part (part.id)}
				<label>
					<input type="checkbox" role="switch" bind:checked={trial.on[part.id]} />
					<span class="slot" aria-hidden="true"><Sprite rows={gear[part.id]} /></span>
					<span class="what">
						<strong>{part.name} <span class="state">{trial.on[part.id] ? 'On' : 'Off'}</span></strong>
						{part.text}
					</span>
				</label>
			{/each}
		</fieldset>

		<div class="log">
			<h3>Battle log</h3>
			<ol>
				{#each trial.result.steps as step, i (i)}
					<li class={step.outcome}>
						<div class="head">
							<span>Turn {i + 1}</span>
							<span class="flag">{flag[step.outcome]}</span>
							<span class="bag">
								<span class="cells" aria-hidden="true" style:--full="{Math.round(step.context / 10) * 10}%"></span>
								Bag {String(step.context).padStart(2, '0')}% full
							</span>
						</div>
						<Stack options={step.options} value={step.text} />
					</li>
				{/each}
			</ol>
		</div>
	</div>
	<div class="verdict" aria-live="polite"><Stack options={trial.verdicts} value={trial.result.verdict} /></div>
</div>
<p class="small">
	This battle is scripted, and the hits are the usual ones. The bag is the context window: everything the
	model has to keep in mind at once.
</p>

<style>
	.window {
		margin: clamp(2rem, 4vw, 3.5rem) 4px 0;
		color: #fff;
		background: var(--ink);
		box-shadow: var(--edge-white);
	}
	.field {
		position: relative;
		height: clamp(17rem, 30vw, 25rem);
		overflow: hidden;
		background:
			linear-gradient(#1f7a2e, #1f7a2e) 0 100% / 100% 12% no-repeat,
			linear-gradient(#3cb043, #3cb043) 0 100% / 100% 30% no-repeat,
			linear-gradient(#8be07f, #8be07f) 0 71% / 100% 6px no-repeat,
			linear-gradient(#f7a35c 0 34%, #fbc06a 34% 60%, #fcdc8a 60%);
	}
	.plate {
		position: absolute;
		z-index: 2;
		left: 1rem;
		top: 1rem;
		display: grid;
		gap: 0.4rem;
		padding: 0.5rem 0.8rem;
		line-height: 1.2;
		background: var(--ink);
	}
	.foe {
		left: auto;
		right: 1rem;
	}
	.hearts {
		display: flex;
		gap: 0.2rem;
	}
	.heart {
		width: clamp(1rem, 5vw, 1.4rem);
	}
	.gone {
		filter: grayscale(1) brightness(0.55);
	}
	.agent {
		position: absolute;
		bottom: 9%;
		left: clamp(1.5rem, 14%, 16rem);
		width: clamp(4rem, 24%, 10rem);
	}
	.fighter {
		animation: bob 0.8s steps(2, jump-none) infinite alternate;
	}
	.lost .fighter {
		transform: rotate(-90deg);
		filter: grayscale(1) brightness(0.8);
		animation: none;
	}
	.bug {
		position: absolute;
		bottom: 10%;
		right: clamp(0.8rem, 13%, 16rem);
		width: clamp(4.5rem, 30%, 13rem);
		animation: bob 0.6s steps(2, jump-none) infinite alternate;
	}
	/* Beaten: on his back, legs in the air. */
	.won .bug {
		transform: scaleY(-1);
		filter: brightness(0.75);
		animation: none;
	}
	@keyframes bob {
		to {
			transform: translateY(-6px);
		}
	}
	.worn {
		position: absolute;
		width: 42%;
	}
	.worn.off {
		visibility: hidden;
	}
	.worn.verification {
		right: -30%;
		bottom: 2%;
		width: 52%;
	}
	.worn.context {
		left: -24%;
		bottom: 6%;
	}
	.worn.permissions {
		left: -34%;
		top: -18%;
		width: 34%;
	}
	.worn.evals {
		right: -34%;
		top: -18%;
		width: 34%;
	}
	.flash {
		position: absolute;
		inset: 0;
		opacity: 0;
		background: #fff;
	}
	.flash.hit {
		background: #e03a3a;
		animation: hit 0.5s steps(1);
	}
	@keyframes hit {
		0%,
		40% {
			opacity: 0.55;
		}
		20%,
		60%,
		100% {
			opacity: 0;
		}
	}
	.task {
		padding: 1rem clamp(1rem, 2.5vw, 2rem);
		font-size: var(--text-lead);
		line-height: 1.35;
		color: var(--coin);
		border-block: 4px solid #fff;
	}
	.lower {
		display: flex;
		flex-wrap: wrap;
	}
	fieldset,
	.log {
		min-width: 0;
		padding: 1.4rem clamp(1rem, 2.5vw, 2rem);
	}
	fieldset {
		flex: 1 1 20rem;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		gap: 1.1rem;
	}
	.log {
		flex: 1.7 1 26rem;
	}
	legend,
	h3 {
		float: left;
		width: 100%;
		margin-bottom: 0.3rem;
		font-family: var(--loud);
		font-size: 1rem;
		line-height: 1.6;
	}
	h3 {
		float: none;
	}
	label {
		position: relative;
		display: flex;
		gap: clamp(0.5rem, 2.5vw, 1.1rem);
		align-items: flex-start;
		line-height: 1.35;
		cursor: pointer;
	}
	input {
		position: absolute;
		opacity: 0;
	}
	.slot {
		flex: none;
		display: grid;
		place-items: center;
		width: clamp(3rem, 14vw, 4.2rem);
		aspect-ratio: 1;
		margin: 4px;
		padding: 0.6rem;
		background: #4a5fd0;
		box-shadow:
			inset 4px 4px #8fa0f5,
			inset -4px -4px #2c3470,
			var(--edge-white);
	}
	label:hover .slot {
		background: #6377e2;
	}
	input:not(:checked) + .slot {
		background: #2c2938;
		box-shadow:
			inset 4px 4px #14121f,
			var(--edge-grey);
	}
	input:not(:checked) + .slot :global(svg) {
		opacity: 0.35;
		filter: grayscale(1);
	}
	input:focus-visible + .slot {
		outline: 4px solid var(--coin);
		outline-offset: 6px;
	}
	.what {
		flex: 1;
		min-width: 0;
	}
	strong {
		display: flex;
		justify-content: space-between;
		gap: 0 0.6rem;
		font-size: 1.2em;
		font-weight: 600;
	}
	.state {
		flex: none;
		width: 1.8em;
		text-align: right;
		color: #8be07f;
	}
	input:not(:checked) ~ .what .state {
		color: #ff8f8f;
	}
	ol {
		display: grid;
	}
	li {
		padding-block: 0.7rem;
		line-height: 1.35;
	}
	li + li {
		border-top: 4px dotted #4a4757;
	}
	.head {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.2rem 1rem;
		margin-bottom: 0.25rem;
		color: #cfcbe0;
	}
	.flag {
		width: 7.6rem;
		white-space: nowrap;
		text-align: center;
		color: var(--ink);
		background: #8be07f;
	}
	.saved .flag {
		background: var(--coin);
	}
	.failed .flag {
		background: #ff8f8f;
	}
	.bag {
		display: flex;
		align-items: center;
		gap: 0.6rem;
		font-variant-numeric: tabular-nums;
	}
	/* Ten cells, filled in whole ones. */
	.cells {
		width: 100px;
		height: 0.8rem;
		background:
			repeating-linear-gradient(90deg, transparent 0 8px, var(--ink) 8px 10px),
			linear-gradient(90deg, #9db4ff var(--full), #3c394a var(--full));
	}
	.verdict {
		padding: 1.2rem clamp(1rem, 2.5vw, 2rem);
		font-family: var(--loud);
		font-size: clamp(0.85rem, 0.7rem + 0.6vw, 1.25rem);
		line-height: 1.7;
		color: var(--coin);
		border-top: 4px solid #fff;
	}
	.small {
		margin-top: 1.4rem;
		max-width: 44em;
	}
	@media (prefers-reduced-motion: reduce) {
		.fighter,
		.bug,
		.flash.hit {
			animation: none;
		}
	}
</style>
