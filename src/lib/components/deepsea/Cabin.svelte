<script lang="ts">
	import Stack from '#lib/components/Stack.svelte';
	import type { PartId } from '#lib/harness.ts';
	import { Trial } from '#lib/trial.svelte.ts';
	import { voice } from '#lib/voices/deepsea.ts';

	/** The submarine cut open. Its instruments are the harness, and every mistake lets water in. */
	const trial = new Trial(voice.harness);
	const word = { ok: 'Dry', saved: 'Sealed', failed: 'Leaking' };
	/** How much of the cabin is under water after so many leaks. */
	const flood = [0, 22, 38, 55, 74, 92];
</script>

{#snippet instrument(id: PartId)}
	<svg viewBox="0 0 100 100" aria-hidden="true">
		<circle cx="50" cy="50" r="46" fill="#a8740a" />
		<circle cx="50" cy="50" r="46" fill="none" stroke="#ffd766" stroke-width="3" />
		<circle cx="50" cy="50" r="36" class="face" />
		{#if id === 'context'}
			<path class="glow" d="M52 50L18 30A38 38 0 0 0 18 70Z" fill="#fff3b8" />
			<path d="M50 34H66Q76 50 66 66H50Q42 50 50 34Z" fill="#ffc21a" stroke="#5e3f00" stroke-width="3" />
			<ellipse class="lit" cx="50" cy="50" rx="5" ry="16" />
		{:else if id === 'permissions'}
			<g class="turn" fill="none" stroke="#ffc21a" stroke-width="6" stroke-linecap="round">
				<circle cx="50" cy="50" r="22" />
				<path d="M50 21V79M25 35.500L75 64.500M25 64.500L75 35.500" stroke-width="4.500" />
			</g>
			<circle class="lit" cx="50" cy="50" r="6" />
		{:else if id === 'verification'}
			<path d="M26 64A28 28 0 1 1 74 64" fill="none" stroke="#6ff5d6" stroke-width="6" />
			<path d="M69 32A28 28 0 0 1 74 64" fill="none" stroke="#ff8f7a" stroke-width="6" />
			<path class="needle" d="M47 54L50 26L53 54Z" fill="#fff" />
			<circle class="lit" cx="50" cy="54" r="6" />
		{:else}
			<rect x="29" y="28" width="42" height="46" rx="6" fill="none" stroke="#c9fff2" stroke-width="4" />
			<path class="tank" d="M31 46Q40 41 50 46T69 46V68Q69 72 65 72H35Q31 72 31 68Z" fill="#2fa8b8" />
			<path class="glow" d="M58 58Q50 50 42 57L36 53V63L42 59Q50 66 58 58Z" fill="#ffd166" />
		{/if}
	</svg>
{/snippet}

<div class="boat">
	<svg class="bow" viewBox="0 0 60 200" preserveAspectRatio="none" aria-hidden="true">
		<path d="M60 0Q2 14 2 100T60 200Z" fill="#ffc21a" />
		<path d="M60 128Q30 136 9 142Q22 190 60 200Z" fill="#e29c08" />
		<path d="M50 24Q14 40 12 92" fill="none" stroke="#fff0b8" stroke-width="5" stroke-linecap="round" />
	</svg>
	<svg class="stern" viewBox="0 0 60 200" preserveAspectRatio="none" aria-hidden="true">
		<path d="M0 40L34 10V190L0 160Z" fill="#e29c08" />
		<path d="M34 92H46V108H34Z" fill="#7a5200" />
		<ellipse cx="50" cy="62" rx="8" ry="38" fill="#c98a12" />
		<ellipse cx="50" cy="138" rx="8" ry="38" fill="#a86f00" />
	</svg>
	<div class="hull">
		<svg class="tower" viewBox="0 0 260 90" aria-hidden="true">
			<path d="M150 40V10H126" fill="none" stroke="#e29c08" stroke-width="10" stroke-linejoin="round" />
			<path d="M20 90L38 44Q41 36 50 36H196Q205 36 208 44L240 90Z" fill="#ffc21a" />
			<path d="M20 90L27 72H227L240 90Z" fill="#e29c08" />
			<g fill="#7a5200"><circle cx="80" cy="60" r="12" /><circle cx="122" cy="60" r="12" /><circle cx="164" cy="60" r="12" /></g>
			<g fill="#c9fff2"><circle cx="80" cy="60" r="8" /><circle cx="122" cy="60" r="8" /><circle cx="164" cy="60" r="8" /></g>
		</svg>
		<div class="cabin">
			<div class="water" style:--level="{flood[trial.result.failures]}%" aria-hidden="true"><i></i></div>
			<p class="orders"><strong>The mission.</strong> {voice.harness.task}</p>
			<fieldset>
				<legend class="sr-only">Instruments, which together are the harness</legend>
				{#each trial.parts as part (part.id)}
					<label>
						<input type="checkbox" role="switch" bind:checked={trial.on[part.id]} />
						<span class="instrument">
							{@render instrument(part.id)}
							<span class="lever" aria-hidden="true"
								><b></b><Stack options={['On', 'Off']} value={trial.on[part.id] ? 'On' : 'Off'} /></span
							>
						</span>
						<span><strong>{part.name}</strong>{part.text}</span>
					</label>
				{/each}
			</fieldset>
			<ol>
				{#each trial.result.steps as step, i (i)}
					<li class={step.outcome}>
						<div class="port">
							<svg viewBox="0 0 120 120" aria-hidden="true">
								<circle cx="60" cy="60" r="57" fill="#c98a12" />
								<circle cx="60" cy="60" r="57" fill="none" stroke="#ffdf85" stroke-width="3" />
								{#each [0, 1, 2, 3, 4, 5, 6, 7] as k (k)}
									<circle cx="60" cy="9.500" r="3" fill="#6b4700" transform="rotate({k * 45 + 22} 60 60)" />
								{/each}
								<circle cx="60" cy="60" r="43" fill="#04203f" stroke="#6b4700" stroke-width="3" />
								<clipPath id="glass-{i}"><circle cx="60" cy="60" r="41.500" /></clipPath>
								<g clip-path="url(#glass-{i})">
									<path
										class="fill"
										style:transform="translateY({101 - step.context * 0.82}px)"
										d="M-20 0Q-5 -6 10 0T40 0T70 0T100 0T130 0V120H-20Z"
									/>
								</g>
								<path class="crack" d="M98 41L88 38L82 26L74 28M88 38L90 24M88 38L99 52" />
								<path class="jet" d="M89 37Q114 34 121 74M89 37Q106 44 107 88M89 37Q122 22 134 54" />
							</svg>
							<span class="context"><strong>{step.context}%</strong>context</span>
						</div>
						<span class="word">{word[step.outcome]}</span>
						<Stack options={step.options} value={step.text} />
					</li>
				{/each}
			</ol>
		</div>
	</div>
	<div class="plate" aria-live="polite"><Stack options={trial.verdicts} value={trial.result.verdict} /></div>
</div>
<p class="small">
	The water behind each porthole shows how full the agent’s memory (its context window) is. The run is scripted, but
	these are the leaks that usually open.
</p>

<style>
	.boat {
		position: relative;
		margin-top: 1.5rem;
		padding: clamp(3rem, 6cqi, 4.6rem) clamp(1.1rem, 4cqi, 3.4rem) 0 clamp(0.6rem, 4vw, 3.6rem);
	}
	.tower {
		position: absolute;
		bottom: calc(100% - 3px);
		left: 34%;
		height: clamp(3.2rem, 6.2cqi, 4.8rem);
	}
	.bow {
		position: absolute;
		left: 0;
		top: 24%;
		width: clamp(1.4rem, 7vw, 6rem);
		height: 52%;
	}
	.stern {
		position: absolute;
		right: 0;
		top: 34%;
		width: clamp(1.8rem, 6cqi, 5rem);
		height: 34%;
	}
	.hull {
		position: relative;
		padding: clamp(0.8rem, 1.8cqi, 1.5rem);
		background: linear-gradient(#ffd350, #ffc21a 22%, #e29c08);
		border-radius: clamp(2.2rem, 11cqi, 9rem) clamp(1.8rem, 6cqi, 5rem) clamp(1.8rem, 6cqi, 5rem) clamp(2.2rem, 11cqi, 9rem);
	}
	.cabin {
		position: relative;
		overflow: clip;
		isolation: isolate;
		padding: clamp(1.6rem, 4cqi, 3rem) clamp(0.9rem, 5cqi, 4.5rem) clamp(1.8rem, 4.5cqi, 3.4rem);
		border-radius: clamp(1.5rem, 9.4cqi, 7.6rem) clamp(1.1rem, 4.4cqi, 3.8rem) clamp(1.1rem, 4.4cqi, 3.8rem)
			clamp(1.5rem, 9.4cqi, 7.6rem);
		background:
			radial-gradient(ellipse at 50% 0, rgb(255 214 120 / 0.2), transparent 60%),
			linear-gradient(90deg, rgb(255 255 255 / 0.05) 2px, transparent 2px) 0 0 / 9rem 100%, #0d2a40;
		box-shadow: inset 0 0 0 5px #7a5200;
	}
	/* It is always as tall as the cabin and only slides, so a leak resizes nothing. */
	.water {
		position: absolute;
		inset: 0;
		z-index: -1;
		background: linear-gradient(#0b6c84, #07405f);
		transform: translateY(calc(101% - var(--level)));
		transition: transform 1.4s cubic-bezier(0.3, 0, 0.2, 1);
	}
	.water i {
		position: absolute;
		inset: -13px -80px auto;
		height: 14px;
		background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='14'%3E%3Cpath d='M0 7Q20 -5 40 7T80 7V14H0Z' fill='%230b6c84'/%3E%3Cpath d='M0 7Q20 -5 40 7T80 7' fill='none' stroke='%23a8fff0' stroke-opacity='.55' stroke-width='2.500'/%3E%3C/svg%3E")
			repeat-x;
		animation: lap 4s linear infinite;
	}
	@keyframes lap {
		to {
			transform: translateX(80px);
		}
	}
	.orders {
		max-width: 36em;
		margin-inline: auto;
		padding-inline: 4%;
		text-align: center;
		text-wrap: balance;
	}
	.orders strong {
		color: #ffd766;
	}
	fieldset {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 24rem), 1fr));
		gap: 1.2rem 2.4rem;
		margin-top: 1.6rem;
	}
	label {
		display: flex;
		align-items: center;
		gap: 0.9rem;
		line-height: 1.28;
		cursor: pointer;
	}
	label > span > strong {
		display: block;
		font-family: 'Bellota', cursive;
		font-size: 1.2em;
	}
	input {
		position: absolute;
		opacity: 0;
	}
	.instrument {
		position: relative;
		flex: none;
		width: 5.2rem;
		border-radius: 3rem;
	}
	.instrument svg {
		display: block;
		transition: transform 0.2s;
	}
	label:hover .instrument svg {
		transform: scale(1.06);
	}
	input:focus-visible + .instrument {
		outline: 3px solid #fff;
		outline-offset: 4px;
	}
	.face {
		fill: #0a4a63;
		transition: fill 0.4s;
	}
	.lit {
		fill: #6ff5d6;
		transition: fill 0.4s;
	}
	.glow {
		transition: opacity 0.4s;
	}
	.turn,
	.needle {
		transform-origin: 50px 50px;
		transition: transform 0.7s;
	}
	.needle {
		transform-origin: 50px 54px;
		transform: rotate(-38deg);
	}
	.tank {
		transition: transform 0.6s;
	}
	input:not(:checked) + .instrument {
		& .face {
			fill: #101c26;
		}
		& .lit {
			fill: #ff8f7a;
		}
		& .glow {
			opacity: 0.12;
		}
		& .turn {
			transform: rotate(150deg);
		}
		& .needle {
			transform: rotate(112deg);
		}
		& .tank {
			transform: translateY(20px);
		}
		& .lever {
			text-indent: 0.6rem;
			color: #fff;
			background: #7c2130;
		}
		& .lever b {
			transform: translateX(2.15rem);
			background: #ffb3a6;
		}
	}
	.lever {
		position: relative;
		display: block;
		width: 3.7rem;
		margin: 0.4rem auto 0;
		padding: 0.05rem 0;
		font-size: 0.9rem;
		font-weight: 700;
		text-indent: 1.75rem;
		color: #03203c;
		background: #6ff5d6;
		border-radius: 1rem;
		transition: background-color 0.3s;
	}
	.lever b {
		position: absolute;
		top: 0.2rem;
		left: 0.25rem;
		width: 1.05rem;
		height: 1.05rem;
		border-radius: 50%;
		background: #03203c;
		transition: transform 0.3s;
	}
	ol {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 10.5rem), 1fr));
		gap: 1.6rem 1.1rem;
		margin-top: 2.2rem;
	}
	li {
		display: grid;
		justify-items: center;
		align-content: start;
		gap: 0.5rem;
		line-height: 1.28;
		text-align: center;
	}
	.port {
		position: relative;
		width: 9rem;
	}
	.port svg {
		display: block;
		overflow: visible;
	}
	.fill {
		fill: #0f7088;
		stroke: #8ff5e4;
		stroke-width: 2;
		transition: transform 1.2s cubic-bezier(0.3, 0, 0.2, 1);
	}
	.context {
		position: absolute;
		inset: 0;
		display: grid;
		place-content: center;
		font-size: 0.9rem;
		line-height: 1.05;
	}
	.context strong {
		font-size: 1.65rem;
		font-variant-numeric: tabular-nums;
	}
	.crack,
	.jet {
		fill: none;
		stroke: #fff;
		stroke-width: 2;
		stroke-linecap: round;
		opacity: 0;
		transition: opacity 0.3s;
	}
	.jet {
		stroke: #8fe9f5;
		stroke-width: 4;
		stroke-dasharray: 11 7;
		animation: spray 0.7s linear infinite;
	}
	@keyframes spray {
		to {
			stroke-dashoffset: -36;
		}
	}
	.failed :is(.crack, .jet) {
		opacity: 1;
	}
	.word {
		min-width: 5.2rem;
		padding: 0.08rem 0.8rem 0.14rem;
		font-weight: 700;
		color: #03203c;
		background: #6ff5d6;
		border-radius: 1rem;
	}
	.saved .word {
		background: #ffd166;
	}
	.failed .word {
		color: #fff;
		background: #a3243b;
	}
	/* The brass plate riveted under the hull. */
	.plate {
		position: relative;
		width: min(88%, 46rem);
		margin: -0.6rem auto 0;
		padding: 1rem clamp(1.6rem, 4cqi, 2.8rem) 1.15rem;
		font-family: 'Bellota', cursive;
		font-size: clamp(1.3rem, 1.05rem + 1.1vw, 1.9rem);
		font-weight: 700;
		line-height: 1.15;
		text-align: center;
		color: #2a1a00;
		background:
			radial-gradient(circle at 0.8rem 0.8rem, #6b4700 0.2rem, transparent 0.24rem),
			radial-gradient(circle at calc(100% - 0.8rem) 0.8rem, #6b4700 0.2rem, transparent 0.24rem),
			radial-gradient(circle at 0.8rem calc(100% - 0.8rem), #6b4700 0.2rem, transparent 0.24rem),
			radial-gradient(circle at calc(100% - 0.8rem) calc(100% - 0.8rem), #6b4700 0.2rem, transparent 0.24rem),
			linear-gradient(#ffe49a, #f0b63a);
		border-radius: 0.6rem;
	}
	.small {
		max-width: 38em;
		margin: 1.2rem auto 0;
		text-align: center;
	}
	@media (prefers-reduced-motion: reduce) {
		.water i,
		.jet {
			animation: none;
		}
	}
</style>
