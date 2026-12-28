<script lang="ts">
	import { record } from '#lib/data/content.ts';

	/** A sounding line that drifts as it sinks. Each job is a find, and its years are the depth mark. */
</script>

{#snippet find(i: number)}
	<svg viewBox="0 0 200 150" aria-hidden="true">
		<ellipse cx="100" cy="138" rx="92" ry="11" fill="#0d2c40" />
		{#if i === 0}
			<!-- A signal buoy, for the support agent -->
			<path d="M100 88V8" stroke="#ff8fd0" stroke-width="3" stroke-dasharray="4 5" />
			<g transform="rotate(-12 100 100)">
				<path d="M60 128Q56 92 78 84V62H122V84Q144 92 140 128Q100 142 60 128Z" fill="#a63a5e" stroke="#ffb7dd" stroke-width="3" />
				<path d="M57 112Q100 126 143 112L142 98Q100 112 60 98Z" fill="#ffe9f4" />
				<path d="M84 62V46Q100 30 116 46V62Z" fill="#ffd166" stroke="#ffe9b0" stroke-width="3" />
			</g>
			<path d="M58 40Q50 50 58 62M44 32Q32 50 44 70M142 32Q154 46 146 62M156 22Q174 44 162 70" fill="none" stroke="#ffd166" stroke-width="3" stroke-linecap="round" />
		{:else if i === 1}
			<!-- Loose coins and an open strongbox -->
			<path d="M42 82L52 40Q100 20 152 44L158 84Z" fill="#274b63" stroke="#8fd0ff" stroke-width="3" />
			<path d="M62 78Q70 56 84 66Q96 48 110 62Q126 50 138 78Z" fill="#ffd166" />
			<rect x="38" y="78" width="124" height="56" rx="5" fill="#1b3a52" stroke="#8fd0ff" stroke-width="3" />
			<circle cx="100" cy="106" r="15" fill="#0b2236" stroke="#ffd166" stroke-width="4" />
			<path d="M100 91V121M85 106H115" stroke="#ffd166" stroke-width="3" />
			<g fill="#ffc21a" stroke="#7a5200" stroke-width="2">
				<ellipse cx="24" cy="132" rx="13" ry="6" /><ellipse cx="34" cy="124" rx="13" ry="6" /><ellipse cx="178" cy="131" rx="13" ry="6" />
			</g>
		{:else if i === 2}
			<!-- A shopping trolley the sea has kept -->
			<g fill="none" stroke="#ffd166" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" transform="rotate(-9 100 90)">
				<path d="M26 32H46L66 104H146" />
				<path d="M50 46H164L148 90H62Z" fill="#3a2f1a" />
				<path d="M56 61H158M60 76H153M82 47L86 89M108 47V89M134 47L128 89" stroke-width="2.500" />
				<circle cx="76" cy="120" r="8" /><circle cx="138" cy="120" r="8" />
			</g>
			<path d="M150 136Q142 112 152 92M160 136Q168 116 160 100M40 138Q34 122 42 108" fill="none" stroke="#6ff5d6" stroke-width="4" stroke-linecap="round" />
		{:else if i === 3}
			<!-- Parcels that went down with the freight -->
			<g stroke="#ffe0a8" stroke-width="3" stroke-linejoin="round">
				<path d="M26 82L92 72L100 130L34 140Z" fill="#9a5a24" />
				<path d="M104 88H170V138H104Z" fill="#b36d2e" />
				<path d="M70 28L128 20L136 72L78 80Z" fill="#c98744" />
			</g>
			<path d="M56 78L64 135M137 88V138M96 24L104 76" stroke="#ff8f5a" stroke-width="8" />
			<path d="M150 88Q152 70 164 70Q176 72 172 88M156 72L152 60M168 71L172 60" fill="#e0567a" stroke="#ffb7c8" stroke-width="3" />
		{:else if i === 4}
			<!-- A signed letter in a bottle -->
			<g transform="rotate(-14 100 92)">
				<path d="M30 70H112Q128 70 136 82H172V104H136Q128 116 112 116H30Q20 116 20 106V80Q20 70 30 70Z" fill="#1c5b60" stroke="#6ff5d6" stroke-width="3.500" />
				<rect x="172" y="80" width="14" height="26" rx="3" fill="#b3824a" />
				<path d="M34 78H108Q114 93 108 108H34Q40 93 34 78Z" fill="#fff3d2" />
				<path d="M46 96Q54 82 58 92T72 90T86 94T98 88" fill="none" stroke="#24508c" stroke-width="3" stroke-linecap="round" />
				<path d="M32 76H98" stroke="#fff" stroke-width="3" opacity="0.6" />
			</g>
		{:else}
			<!-- The oldest wreck -->
			<path d="M84 74L74 6M128 84L140 26" stroke="#8a6a4a" stroke-width="6" stroke-linecap="round" />
			<path d="M54 26L96 14M78 34Q108 32 112 62L84 68Z" fill="#33506a" stroke="#8fb4cf" stroke-width="3" stroke-linejoin="round" />
			<path d="M10 74L34 80L160 100L188 84Q184 122 158 138H44Q18 118 10 74Z" fill="#4d3a2c" stroke="#c9a27a" stroke-width="3" stroke-linejoin="round" />
			<path d="M20 92L172 116M30 112L162 130" stroke="#2c1f17" stroke-width="3" />
			<path d="M92 104L112 100L124 114L108 128L94 122Z" fill="#06131f" />
			<g fill="#ffd166"><circle cx="48" cy="102" r="5" /><circle cx="68" cy="106" r="5" /><circle cx="144" cy="118" r="5" /></g>
		{/if}
	</svg>
{/snippet}

<ol>
	{#each record as job, i (job.place)}
		<li style:--i={i}>
			<svg class="rope" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
				<path d="M0 0C0 55 100 45 100 100" vector-effect="non-scaling-stroke" />
			</svg>
			<p class="mark">{job.years}</p>
			<div class="find">
				{@render find(i)}
				<div class="tag">
					<h3>{job.place}</h3>
					<p><strong>{job.role}.</strong> {job.text}</p>
				</div>
			</div>
		</li>
	{/each}
</ol>

<style>
	ol {
		--drift: clamp(0.2rem, 3.4cqi, 4.2rem);
		--row: clamp(2.6rem, 6vw, 4.5rem);
		display: grid;
		gap: var(--row);
		margin-top: clamp(2rem, 5vw, 3.5rem);
		padding-left: 0.6rem;
	}
	/* Every find lies a little further along than the one above. */
	li {
		position: relative;
		margin-left: calc(var(--i) * var(--drift));
		padding-left: clamp(1.2rem, 4cqi, 3rem);
	}
	.rope {
		position: absolute;
		left: 0;
		top: 1.05rem;
		width: var(--drift);
		height: calc(100% + var(--row));
		overflow: visible;
		fill: none;
		stroke: #ffd166;
		stroke-width: 3;
		stroke-dasharray: 10 5;
	}
	li:last-child .rope {
		height: calc(100% - 1rem);
	}
	.mark {
		position: relative;
		display: inline-block;
		font-family: 'Bellota', cursive;
		font-size: clamp(1.3rem, 1.1rem + 0.8vw, 1.8rem);
		font-weight: 700;
		line-height: 1.15;
		color: #ffd166;
	}
	/* The knot in the rope, and the tick that reads off the depth. */
	.mark::before,
	.mark::after {
		content: '';
		position: absolute;
	}
	.mark::before {
		left: calc(-1 * clamp(1.2rem, 4cqi, 3rem) - 0.45rem);
		top: 0.55rem;
		width: 0.95rem;
		height: 0.95rem;
		border-radius: 50%;
		background: #ffd166;
	}
	.mark::after {
		left: calc(-1 * clamp(1.2rem, 4cqi, 3rem));
		top: 0.95rem;
		width: calc(clamp(1.2rem, 4cqi, 3rem) - 0.45rem);
		height: 2px;
		background: #ffd166;
	}
	.find {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.6rem clamp(1rem, 3cqi, 2.4rem);
		margin-top: 0.4rem;
	}
	.find > svg {
		flex: 0 1 clamp(9.5rem, 22cqi, 15rem);
		min-width: 8.5rem;
		overflow: visible;
	}
	.tag {
		flex: 1 1 19rem;
		max-width: 36rem;
		min-width: min(100%, 12rem);
	}
	h3 {
		font-size: clamp(1.5rem, 1.3rem + 0.9vw, 2.1rem);
		line-height: 1.1;
	}
	.tag p {
		margin-top: 0.35rem;
	}
</style>
