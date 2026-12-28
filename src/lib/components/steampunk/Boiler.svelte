<script lang="ts">
	import Stack from '#lib/components/Stack.svelte';
	import { Trial } from '#lib/trial.svelte.ts';
	import { voice } from '#lib/voices/steampunk.ts';

	/** Four valves keep the boiler safe. Shut one, and its seam lets go. */
	const trial = new Trial(voice.harness);
	const stamp = { ok: 'Sound', saved: 'Caught', failed: 'Burst' };
	const states = ['Open and working. Shut it.', 'Shut. Open it again.'];
	const spokes = [0, 72, 144, 216, 288];
	const faults = $derived(trial.result.failures);
	const point = (deg: number, r: number) => {
		const a = ((deg - 90) * Math.PI) / 180;
		return `${(100 + Math.cos(a) * r).toFixed(1)} ${(100 + Math.sin(a) * r).toFixed(1)}`;
	};
	/** Where the needle stands for a number of faults. */
	const bearing = (n: number) => -120 + n * 48;
</script>

<div class="works">
	<div class="stacks" aria-hidden="true">
		<i class="funnel"></i>
		<i class={['relief', { on: faults > 0 }]}><b></b><b></b><b></b><b></b></i>
		<i class="dome"></i>
	</div>
	<fieldset style:--faults={faults}>
		<legend class="sr-only">The four valves</legend>
		{#key faults}<div class={['shell', { loose: faults > 0 }]} aria-hidden="true"></div>{/key}
		<div class="dial" aria-hidden="true">
			<svg viewBox="0 0 200 200" class={{ frantic: faults > 2 }}>
				<circle cx="100" cy="100" r="98" fill="#070d0c" />
				<circle cx="100" cy="100" r="94" fill="#c9923e" />
				<circle cx="100" cy="100" r="86" fill="#80521a" />
				<circle cx="100" cy="100" r="83" fill="#f5ead0" />
				<path d="M{point(-120, 57)}A57 57 0 0 1 {point(-24, 57)}" fill="none" stroke="#2f7d6d" stroke-width="9" />
				<path d="M{point(-24, 57)}A57 57 0 0 1 {point(24, 57)}" fill="none" stroke="#d99a2b" stroke-width="9" />
				<path d="M{point(24, 57)}A57 57 0 0 1 {point(120, 57)}" fill="none" stroke="#b3321a" stroke-width="9" />
				{#each [0, 1, 2, 3, 4, 5] as n (n)}
					<path d="M{point(bearing(n), 62)}L{point(bearing(n), 50)}" stroke="#0d1716" stroke-width="3" />
					<text x={point(bearing(n), 72).split(' ')[0]} y={+point(bearing(n), 72).split(' ')[1] + 6}>{n}</text>
				{/each}
				<text x="100" y="150" class="word">faults</text>
				<g class="needle" style:transform="rotate({bearing(faults)}deg)">
					<path d="M97 118L98.4 52L100 45L101.6 52L103 118Z" fill="#0d1716" />
				</g>
				<circle cx="100" cy="100" r="9" fill="#c9923e" stroke="#0d1716" stroke-width="3" />
			</svg>
		</div>
		<div class="valves">
			{#each trial.parts as part (part.id)}
				<label class={{ shut: !trial.on[part.id] }}>
					<input type="checkbox" role="switch" bind:checked={trial.on[part.id]} />
					<span class="fitting" aria-hidden="true">
						<svg viewBox="-50 -50 100 100">
							<g class="wheel">
								<circle r="38" fill="none" stroke="#070d0c" stroke-width="15" />
								{#each spokes as a (a)}<path d="M0 0L0 -36" transform="rotate({a})" stroke="#070d0c" stroke-width="11" />{/each}
								{#each spokes as a (a)}<path d="M0 0L0 -36" transform="rotate({a})" stroke="var(--rim)" stroke-width="6" />{/each}
								<circle r="38" fill="none" stroke="var(--rim)" stroke-width="10" />
								<circle r="40" fill="none" stroke="#fff" stroke-opacity="0.35" stroke-width="2" />
								{#each spokes as a (a)}<circle cy="-38" r="5.4" transform="rotate({a})" fill="var(--rim)" stroke="#070d0c" stroke-width="1.5" />{/each}
							</g>
							<circle r="11" fill="#c9923e" stroke="#070d0c" stroke-width="3" />
							<circle r="4" fill="#070d0c" />
						</svg>
						<i class="jet left"><b></b><b></b><b></b></i>
						<i class="jet right"><b></b><b></b><b></b></i>
					</span>
					<strong>{part.name}</strong>
					<span class="does">{part.text}</span>
					<em><Stack options={states} value={trial.on[part.id] ? states[0] : states[1]} /></em>
				</label>
			{/each}
		</div>
	</fieldset>
	<div class="grate" aria-hidden="true"></div>
</div>

<div class="report">
	<div class="order">
		<h3>The work order</h3>
		<p>{voice.harness.task}</p>
		<div class="verdict" aria-live="polite"><Stack options={trial.verdicts} value={trial.result.verdict} /></div>
		<p class="small">This run is scripted. The faults are the ones agents commonly make.</p>
	</div>
	<div class="printer">
		<div class="slot" aria-hidden="true"></div>
		<ol>
			{#each trial.result.steps as step, i (i)}
				<li class={step.outcome}>
					<span class="stamp"><Stack options={Object.values(stamp)} value={stamp[step.outcome]} /></span>
					<div class="entry">
						<Stack options={step.options} value={step.text} />
						<span class="fuel" style:--fill="{step.context}%">
							<span>Firebox {step.context}% full (context)</span>
							<i aria-hidden="true"></i>
						</span>
					</div>
				</li>
			{/each}
		</ol>
	</div>
</div>

<style>
	.works {
		margin-top: 1.5rem;
	}
	/* What stands on top of the boiler. The relief valve is the one that blows. */
	.stacks {
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
		height: 8rem;
		padding-inline: 12%;
	}
	.stacks i {
		position: relative;
		display: block;
	}
	.funnel {
		width: clamp(2.6rem, 6vw, 5rem);
		height: 7rem;
		background: linear-gradient(90deg, #070d0c, #33504b 35%, #0d1716 80%);
		border-top: 0.8rem solid var(--copper);
	}
	.relief {
		width: 1.6rem;
		height: 3.4rem;
		background: linear-gradient(90deg, #80521a, #ffe0a0 35%, #c9923e 60%, #80521a);
		border-radius: 0.8rem 0.8rem 0 0;
	}
	.dome {
		width: clamp(4rem, 10vw, 8rem);
		height: 4.2rem;
		background: linear-gradient(90deg, #80521a, #f3cf85 30%, #c9923e 55%, #6d4214);
		border-radius: 50% 50% 0 0 / 80% 80% 0 0;
	}
	b {
		position: absolute;
		width: 2.4rem;
		height: 2.4rem;
		border-radius: 50%;
		background: radial-gradient(circle, rgb(250 248 236 / 0.85), rgb(236 240 228 / 0.35) 50%, transparent 70%);
		opacity: 0;
	}
	.relief b {
		left: -0.4rem;
		top: -1.4rem;
	}
	.relief.on b {
		animation: rise 1s linear infinite;
	}
	.relief b:nth-child(2) {
		animation-delay: -0.25s !important;
	}
	.relief b:nth-child(3) {
		animation-delay: -0.5s !important;
	}
	.relief b:nth-child(4) {
		animation-delay: -0.75s !important;
	}
	@keyframes rise {
		0% {
			opacity: 0;
			transform: scale(0.4);
		}
		15% {
			opacity: 0.95;
		}
		100% {
			opacity: 0;
			transform: translate(calc(var(--faults, 1) * 0.3rem), -5rem) scale(2.6);
		}
	}
	fieldset {
		position: relative;
		isolation: isolate;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 1.5rem 2.5rem;
		padding: clamp(1.6rem, 4vw, 3rem) clamp(1rem, 4.5vw, 4rem);
	}
	/* The shell shivers when a seam goes. The words on it keep still. */
	.shell {
		position: absolute;
		inset: 0;
		z-index: -1;
		border-radius: clamp(1.5rem, 5vw, 5rem) / clamp(2rem, 12vw, 11rem);
		background:
			radial-gradient(circle, #e8b765 0 2.5px, #070d0c 3px 4px, transparent 4.5px) 0 0.55rem / 1.7rem 100% repeat-x,
			radial-gradient(circle, #e8b765 0 2.5px, #070d0c 3px 4px, transparent 4.5px) 0 -0.55rem / 1.7rem 100% repeat-x,
			linear-gradient(#0f2a27, #28625a 16%, #1d4a44 38%, #143a35 70%, #0a1c1a);
		background-size:
			1.7rem 1.4rem,
			1.7rem 1.4rem,
			auto;
		background-position:
			0 0,
			0 100%,
			0 0;
		box-shadow:
			inset 0 0 0 5px var(--copper),
			inset 0 0 0 7px #070d0c;
	}
	.shell.loose {
		animation: shiver 0.09s linear 9 alternate;
	}
	@keyframes shiver {
		from {
			transform: translate(calc(var(--faults) * -0.8px), 1px);
		}
		to {
			transform: translate(calc(var(--faults) * 0.8px), -1px);
		}
	}
	.dial {
		flex: 1 1 14rem;
	}
	.dial svg {
		display: block;
		width: min(100%, 19rem);
		margin-inline: auto;
	}
	text {
		font: 800 17px 'Besley', serif;
		text-anchor: middle;
		fill: #0d1716;
	}
	.word {
		font-size: 15px;
		font-weight: 600;
	}
	.needle {
		transform-origin: 100px 100px;
		transition: transform 0.9s cubic-bezier(0.3, 1.7, 0.5, 1);
	}
	.frantic .needle path {
		transform-origin: 100px 100px;
		animation: quiver 0.12s linear infinite alternate;
	}
	@keyframes quiver {
		from {
			transform: rotate(-1.6deg);
		}
		to {
			transform: rotate(1.6deg);
		}
	}
	.valves {
		flex: 4 1 30rem;
		min-width: min(100%, 12rem);
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, max(14rem, 36%)), 1fr));
		gap: 1.75rem 1.5rem;
	}
	label {
		--rim: #c93b20;
		position: relative;
		display: grid;
		grid-template-rows: auto auto 1fr auto;
		justify-items: center;
		text-align: center;
		cursor: pointer;
	}
	input {
		position: absolute;
		opacity: 0;
	}
	.fitting {
		position: relative;
		width: 100%;
		margin-bottom: 0.7rem;
	}
	.fitting svg {
		position: relative;
		z-index: 1;
		display: block;
		width: 7.5rem;
		margin-inline: auto;
		border-radius: 50%;
	}
	.wheel {
		transition: transform 0.9s cubic-bezier(0.4, 0, 0.2, 1);
	}
	.shut .wheel {
		transform: rotate(-252deg);
	}
	label:hover .wheel {
		transform: rotate(24deg);
	}
	label.shut:hover .wheel {
		transform: rotate(-228deg);
	}
	.shut {
		--rim: #8b9a98;
	}
	input:focus-visible + .fitting svg {
		outline: 4px solid var(--cream);
		outline-offset: 3px;
	}
	/* Steam from both sides of a shut valve. It stays level with the wheel, clear of the words. */
	.jet {
		position: absolute;
		inset: 0;
		overflow: hidden;
	}
	.jet b {
		top: calc(50% - 1.2rem);
		left: calc(50% - 1.2rem);
	}
	.shut .jet b {
		animation: spurt 0.8s linear infinite;
	}
	.shut .left b {
		--way: -1;
	}
	.jet b:nth-child(2) {
		animation-delay: -0.27s !important;
	}
	.jet b:nth-child(3) {
		animation-delay: -0.54s !important;
	}
	@keyframes spurt {
		0% {
			opacity: 0;
			transform: translateX(calc(var(--way, 1) * 2.8rem)) scale(0.35);
		}
		15% {
			opacity: 1;
		}
		100% {
			opacity: 0;
			transform: translate(calc(var(--way, 1) * 7rem), -1.4rem) scale(1.9);
		}
	}
	label strong {
		font-size: 1.25em;
		font-weight: 900;
		line-height: 1.2;
	}
	.does {
		line-height: 1.4;
	}
	em {
		margin-top: 0.6rem;
		padding: 0.25rem 0.8rem 0.35rem;
		font-size: 0.92em;
		font-style: normal;
		font-weight: 700;
		line-height: 1.3;
		color: var(--soot);
		background: var(--brass);
		border-radius: 0.3rem;
		transition: background-color 0.3s;
	}
	.shut em {
		background: #ffb59a;
	}
	/* The firebox door under the boiler */
	.grate {
		width: 78%;
		height: 2.6rem;
		margin-inline: auto;
		background:
			repeating-linear-gradient(90deg, #070d0c 0 0.7rem, transparent 0.7rem 1.6rem),
			linear-gradient(#ffd071, #ee7a2c 55%, #8f2f12);
		border-bottom: 0.7rem solid #070d0c;
		animation: flicker 2.3s ease-in-out infinite alternate;
	}
	@keyframes flicker {
		0%,
		40% {
			filter: brightness(1);
		}
		20%,
		70% {
			filter: brightness(0.82);
		}
		100% {
			filter: brightness(1.12);
		}
	}
	.report {
		display: flex;
		flex-wrap: wrap;
		gap: 2rem clamp(2rem, 5vw, 5rem);
		margin-top: clamp(2.5rem, 5vw, 4rem);
	}
	.order {
		flex: 1 1 18rem;
	}
	.order p {
		margin-top: 0.6rem;
	}
	.verdict {
		margin-top: 1.6rem;
		font-size: clamp(1.4rem, 1.1rem + 1.3vw, 2.1rem);
		font-weight: 900;
		line-height: 1.2;
		color: #f0b45c;
	}
	.printer {
		flex: 2 1 32rem;
		min-width: min(100%, 14rem);
	}
	.slot {
		position: relative;
		z-index: 1;
		height: 1.7rem;
		border-radius: 0.5rem;
		background: linear-gradient(#ffe0a0, #c9923e 35%, #80521a 60%, #070d0c 62% 78%, #80521a 80%);
	}
	/* The tape, with the holes that the sprockets pull it by */
	ol {
		margin: -0.4rem 0.8rem 0;
		padding: 1.2rem 1.7rem 0.6rem;
		color: #1a2321;
		background:
			radial-gradient(circle, #0d1716 0 0.2rem, transparent 0.23rem) 0 0 / 1.5rem 1.2rem repeat-y,
			radial-gradient(circle, #0d1716 0 0.2rem, transparent 0.23rem) 100% 0 / 1.5rem 1.2rem repeat-y,
			linear-gradient(rgb(13 23 22 / 0.35), transparent 1.4rem),
			#f4f1e6;
		clip-path: polygon(0 0, 100% 0, 100% 100%, 92% calc(100% - 0.5rem), 84% 100%, 76% calc(100% - 0.5rem), 68% 100%, 60% calc(100% - 0.5rem), 52% 100%, 44% calc(100% - 0.5rem), 36% 100%, 28% calc(100% - 0.5rem), 20% 100%, 12% calc(100% - 0.5rem), 0 100%);
	}
	li {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.4rem 1.2rem;
		padding-block: 0.9rem;
	}
	li + li {
		border-top: 2px dashed #a9ada0;
	}
	.stamp {
		flex: none;
		width: 6.2rem;
		padding: 0.2rem 0 0.3rem;
		font-weight: 900;
		text-align: center;
		color: #17594d;
		border: 3px solid currentColor;
		border-radius: 0.35rem;
		transform: rotate(-3deg);
	}
	.saved .stamp {
		color: #7a4a06;
	}
	.failed .stamp {
		color: #fff;
		background: #a52a14;
		border-color: #a52a14;
		transform: rotate(4deg);
	}
	.entry {
		flex: 1 1 16rem;
		min-width: min(100%, 9rem);
		line-height: 1.4;
	}
	.fuel {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.1rem 0.9rem;
		margin-top: 0.35rem;
		font-size: 0.9em;
		font-weight: 700;
	}
	.fuel span {
		flex: none;
		min-width: min(100%, 14.6em);
		max-width: 100%;
	}
	.fuel i {
		flex: 1 1 6rem;
		height: 0.55rem;
		border-radius: 0.3rem;
		background: linear-gradient(90deg, #b9552e, #a52a14) no-repeat 0 0 / var(--fill) 100% #d3d1c0;
		transition: background-size 0.5s;
	}
	.small {
		font-size: 0.95em;
	}
	@media (prefers-reduced-motion: reduce) {
		.shell.loose,
		.grate,
		.frantic .needle path,
		.relief.on b,
		.shut .jet b {
			animation: none;
		}
		.wheel,
		.needle {
			transition: none;
		}
		.relief.on b:first-child,
		.shut .jet b:first-child {
			opacity: 0.8;
			transform: translateX(calc(var(--way, 0) * 3.6rem)) scale(1.3);
		}
	}
</style>
