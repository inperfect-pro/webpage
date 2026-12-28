<script lang="ts">
	import { record } from '#lib/data/content.ts';
	import { circle, driven, gearOutline, windows } from '#lib/themes/steampunk-gears.ts';

	/** Builder's plates, as bolted to a finished engine. Each carries a small line drawing of a mechanism. */
	const big = gearOutline(20, 4) + circle(6) + windows(5, 11, 30, 3);
	const small = gearOutline(10, 4) + circle(5);
	const sun = gearOutline(12, 3) + circle(5);
	const planet = gearOutline(12, 3) + circle(4);
	const deg = (rad: number) => (rad * 180) / Math.PI;
	const meshed = deg(driven(0, 20, 10, 0));
	const orbit = [0, 120, 240];
	const ratchet = Array.from({ length: 12 }, (_, i) => {
		const at = (a: number, r: number) => `${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`;
		const a = (i / 12) * Math.PI * 2;
		return `${i ? 'L' : 'M'}${at(a, 36)}L${at(a + 0.08, 27)}`;
	}).join('');
	const genevaSlots = [45, 135, 225, 315];
	const bolts = [0, 1, 2, 3];
</script>

<ol>
	{#each record as job, i (job.place)}
		<li>
			{#each bolts as b (b)}<i class="bolt" aria-hidden="true"></i>{/each}
			<p class="years">{job.years}</p>
			<svg viewBox="0 0 180 90" aria-hidden="true">
				{#if i === 0}
					<!-- Two gears in mesh -->
					<g transform="translate(62 45)"><path class="spin" d={big} /></g>
					<g transform="translate(122 45) rotate({meshed})"><path class="spin back twice" d={small} /></g>
				{:else if i === 1}
					<!-- A Geneva drive: turns in exact, separate steps -->
					<g transform="translate(66 45)">
						<circle r="34" />
						<circle r="5" />
						{#each genevaSlots as a (a)}<path d="M34 -3.5H14V3.5H34" transform="rotate({a})" />{/each}
					</g>
					<g transform="translate(118 45)"><g class="spin"><circle r="20" /><circle r="4" /><path d="M0 0L-24 -12" /><circle cx="-24" cy="-12" r="3.5" /></g></g>
				{:else if i === 2}
					<!-- Three planets round one sun -->
					<g transform="translate(90 45)">
						<circle r="42" />
						<path class="spin" d={sun} transform="scale(0.72)" />
						<g class="spin slow">
							{#each orbit as a (a)}<g transform="rotate({a}) translate(26.5 0) rotate(15) scale(0.72)"><path d={planet} /></g>{/each}
							<path d="M26.5 0L-13.2 22.9L-13.2 -22.9Z" stroke-dasharray="3 3" />
						</g>
					</g>
				{:else if i === 3}
					<!-- A belt from a large pulley to a small one -->
					<circle cx="52" cy="45" r="32" /><circle cx="52" cy="45" r="28" /><circle cx="140" cy="45" r="14" /><circle cx="140" cy="45" r="10" />
					<path class="belt" d="M46 11L137 28.5A17 17 0 0 1 137 61.5L46 79A34.6 34.6 0 0 1 46 11Z" />
					<g transform="translate(52 45)"><path class="spin" d="M0 -28V28M-28 0H28" /></g>
					<g transform="translate(140 45)"><path class="spin twice" d="M0 -10V10M-10 0H10" /></g>
				{:else if i === 4}
					<!-- A pantograph, which copies a signature -->
					<path d="M22 78L60 14L98 78M41 46L79 46M60 14L136 78M79 46L60 78" />
					{#each [[22, 78], [60, 14], [98, 78], [41, 46], [79, 46], [60, 78]] as [x, y] (`${x} ${y}`)}<circle cx={x} cy={y} r="3.4" />{/each}
					<path d="M112 74Q120 52 126 66T140 62T152 70T170 58" />
				{:else}
					<!-- A ratchet and its pawl, which never slips back -->
					<g transform="translate(76 48)"><g class="spin slow"><path d="{ratchet}Z" /><circle r="16" /><circle r="4.5" /></g></g>
					<path d="M106 26L142 14A5 5 0 1 1 145 23L110 33Z" /><circle cx="144" cy="18" r="2" /><path d="M150 26V62M144 32H156M144 40H156M144 48H156M144 56H156" />
				{/if}
			</svg>
			<h3>{job.place}</h3>
			<p class="role">{job.role}</p>
			<p>{job.text}</p>
		</li>
	{/each}
</ol>

<style>
	ol {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 21rem), 1fr));
		gap: clamp(1.2rem, 2.2vw, 2rem);
		margin-top: 2.5rem;
	}
	/* Cast plates: a raised rim, a painted ground, and a bolt in each corner */
	li {
		--ground: #1d4a44;
		--rim: #4d8b80;
		--shade: #0f2a27;
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 2rem clamp(1.6rem, 3vw, 2.4rem) 2.3rem;
		text-align: center;
		color: var(--cream);
		background: var(--ground);
		border-radius: 1.6rem;
		box-shadow:
			inset 0 0 0 6px var(--ground),
			inset 0 0 0 9px var(--rim),
			inset 0 0 0 11px var(--shade),
			inset 0 2px 0 6px var(--rim),
			0 4px 0 var(--shade),
			0 12px 22px rgb(13 23 22 / 0.35);
	}
	li:nth-child(3n + 2) {
		--ground: #6d2a13;
		--rim: #c96a42;
		--shade: #3a1508;
	}
	li:nth-child(3n) {
		--ground: #17211f;
		--rim: #73827e;
		--shade: #070d0c;
	}
	.bolt {
		position: absolute;
		width: 1.15rem;
		height: 1.15rem;
		border-radius: 50%;
		background:
			linear-gradient(35deg, transparent 44%, #3d2608 45% 55%, transparent 56%),
			radial-gradient(circle at 35% 30%, #ffe0a0, #c9923e 55%, #80521a);
		box-shadow: 0 1px 2px #070d0c;
	}
	.bolt:nth-of-type(1) {
		top: 1.1rem;
		left: 1.1rem;
	}
	.bolt:nth-of-type(2) {
		top: 1.1rem;
		right: 1.1rem;
	}
	.bolt:nth-of-type(3) {
		bottom: 1.1rem;
		left: 1.1rem;
	}
	.bolt:nth-of-type(4) {
		right: 1.1rem;
		bottom: 1.1rem;
	}
	.years {
		font-weight: 800;
		color: #f3cf85;
	}
	svg {
		width: min(100%, 13rem);
		margin-block: 0.8rem 0.9rem;
		fill: none;
		stroke: #f3cf85;
		stroke-width: 1.4;
		stroke-linejoin: round;
	}
	h3 {
		line-height: 1.1;
	}
	.role {
		margin-block: 0.3rem 0.7rem;
		font-weight: 700;
	}
	li > p:last-child {
		line-height: 1.45;
	}
	/* The drawings run while a plate is pointed at. */
	.spin {
		animation: turn 8s linear infinite paused;
	}
	.twice {
		animation-duration: 4s;
	}
	.slow {
		animation-duration: 20s;
	}
	.back {
		animation-direction: reverse;
	}
	li:hover .spin {
		animation-play-state: running;
	}
	@keyframes turn {
		to {
			rotate: 360deg;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.spin {
			animation: none;
		}
	}
</style>
