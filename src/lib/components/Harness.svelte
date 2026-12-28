<script lang="ts">
	import { parts, run, task, type PartId } from '#lib/harness.ts';

	let on = $state<Record<PartId, boolean>>({ context: true, permissions: true, verification: true, evals: true });
	const result = $derived(run(on));
	const word = { ok: 'Fine', saved: 'Caught', failed: 'Failed' };
</script>

<section id="harness" class="bg-sky">
	<div class="intro">
		<h2>The model is the easy part. The harness makes it useful.</h2>
		<p class="text-lead">
			A harness is everything around the model that decides what it sees, what it may do, and how
			anyone finds out it was wrong. Take a part away and see what the same agent does.
		</p>
	</div>

	<div class="demo">
		<fieldset>
			<legend class="font-bold">Parts of the harness</legend>
			{#each parts as part (part.id)}
				<label>
					<input type="checkbox" role="switch" bind:checked={on[part.id]} />
					<span class="track" aria-hidden="true"></span>
					<span><strong>{part.name}</strong><br />{part.text}</span>
				</label>
			{/each}
		</fieldset>

		<div class="run">
			<p class="task"><strong>The task</strong><br />{task}</p>
			<ol>
				{#each result.steps as step, i (i)}
					<li class={step.outcome}>
						<span class="mark">{word[step.outcome]}</span>
						<span>{step.text}</span>
						{#if step.context}
							<span class="meter">
								<span class="bar" aria-hidden="true"
									><span style:transform="scaleX({step.context / 100})"></span></span
								>
								{step.context}% of context used
							</span>
						{/if}
					</li>
				{/each}
			</ol>
			<p class={['verdict text-lead', { bad: result.failures > 0 }]} aria-live="polite">{result.verdict}</p>
			<p>This run is scripted, but the failures are the usual ones.</p>
		</div>
	</div>
</section>

<style>
	section {
		padding: var(--spacing-section) var(--spacing-gutter);
	}
	.intro,
	.demo {
		max-width: 82rem;
		margin-inline: auto;
	}
	h2 {
		font-size: var(--text-title);
		max-width: 17em;
	}
	.intro .text-lead {
		margin-top: 1.25rem;
		max-width: 38em;
		line-height: 1.45;
	}
	.demo {
		display: flex;
		flex-wrap: wrap;
		gap: 2.5rem clamp(2rem, 5vw, 5rem);
		margin-top: clamp(2.5rem, 5vw, 4rem);
	}
	fieldset {
		flex: 1 1 19rem;
		min-width: min(100%, 15rem);
	}
	label {
		display: flex;
		gap: 1rem;
		padding-block: 1.1rem;
		cursor: pointer;
		line-height: 1.4;
	}
	input {
		position: absolute;
		opacity: 0;
	}
	.track {
		flex: none;
		width: 3.4rem;
		height: 1.9rem;
		margin-top: 0.1rem;
		border-radius: 99px;
		background: #fff;
		box-shadow: inset 0 0 0 2px var(--color-deep);
		transition: background-color 0.2s;
	}
	.track::after {
		content: '';
		display: block;
		width: 1.2rem;
		height: 1.2rem;
		margin: 0.35rem;
		border-radius: 50%;
		background: var(--color-deep);
		transition:
			transform 0.2s,
			background-color 0.2s;
	}
	input:checked + .track {
		background: var(--color-dusk);
	}
	input:checked + .track::after {
		transform: translateX(1.5rem);
		background: #fff;
	}
	input:focus-visible + .track {
		outline: 3px solid var(--color-deep);
		outline-offset: 3px;
	}
	.run {
		flex: 1.7 1 26rem;
		min-width: min(100%, 15rem);
		padding: clamp(1.25rem, 3vw, 2.5rem);
		background: #fff;
	}
	ol {
		margin-top: 1.5rem;
	}
	li {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0.3rem 1rem;
		padding-block: 0.8rem;
		line-height: 1.4;
	}
	li > span:nth-child(2) {
		flex: 1 1 15rem;
	}
	.mark {
		flex: none;
		width: 5.2rem;
		padding: 0.15rem 0;
		text-align: center;
		font-weight: 700;
		background: var(--color-sky);
		transition: background-color 0.2s;
	}
	.saved .mark {
		background: var(--color-barium);
	}
	.failed .mark {
		background: var(--color-strontium);
	}
	.meter {
		display: flex;
		align-items: center;
		gap: 0.7rem;
		flex: 0 1 15rem;
		font-size: 0.95rem;
		font-variant-numeric: tabular-nums;
	}
	.bar {
		flex: 1;
		min-width: 3rem;
		height: 0.6rem;
		background: var(--color-sky);
		overflow: hidden;
	}
	.bar span {
		display: block;
		height: 100%;
		background: var(--color-dusk);
		transform-origin: left;
		transition: transform 0.5s cubic-bezier(0.2, 0.8, 0.2, 1);
	}
	.verdict {
		margin-block: 1.25rem 0.5rem;
		padding-left: 1rem;
		border-left: 6px solid var(--color-barium);
		font-weight: 700;
		line-height: 1.35;
	}
	.verdict.bad {
		border-color: var(--color-strontium);
	}
</style>
