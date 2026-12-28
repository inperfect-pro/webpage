<script lang="ts">
	import type { FlavourId } from '#lib/data/content.ts';

	/** One door, its frame, and a glimpse of the world behind it. */
	let { id, open = false }: { id: FlavourId; open?: boolean } = $props();
	const bricks = Array.from({ length: 13 }, (_, i) => i);
</script>

<span class={['door', id, { open }]} aria-hidden="true">
	<span class="light"></span>
	<span class="frame">
		{#if id === 'medieval'}
			<svg viewBox="0 0 200 400" preserveAspectRatio="none">
				<path d="M0 400V100A100 100 0 0 1 200 100V400H172V104A72 72 0 0 0 28 104V400Z" fill="#6d6a72" />
				{#each bricks as i (i)}
					<path
						d="M28 104L0 100"
						stroke="#3a3740"
						stroke-width="3"
						transform="rotate({i * 15} 100 {102})"
						opacity={i > 0 && i < 12 ? 1 : 0}
					/>
				{/each}
				{#each [150, 200, 250, 300, 350] as y (y)}
					<path d="M0 {y}H28M172 {y + 14}H200" stroke="#3a3740" stroke-width="3" />
				{/each}
				<path d="M84 4L100 0L116 4L112 36H88Z" fill="#9a95a0" stroke="#3a3740" stroke-width="3" />
			</svg>
		{:else if id === 'cyberpunk'}
			<svg viewBox="0 0 200 400" preserveAspectRatio="none">
				<path d="M0 24L24 0H200V376L176 400H0Z M28 60V400H172V60L156 44H44Z" fill="#24183d" fill-rule="evenodd" />
				<path class="tube" d="M4 396V26L26 4H196V374L174 396" fill="none" stroke="#ff2a6d" stroke-width="3.5" />
				<path class="tube two" d="M28 400V60L44 44H156L172 60V400" fill="none" stroke="#19e3ff" stroke-width="3" />
				<path d="M60 14H140V32H60Z" fill="#fcee0a" />
				<path d="M66 14L78 32M82 14L94 32M98 14L110 32M114 14L126 32M130 14L142 32" stroke="#160a2b" stroke-width="7" />
			</svg>
		{:else}
			<svg viewBox="0 0 200 400" preserveAspectRatio="none">
				<path d="M0 400V20A20 20 0 0 1 20 0H180A20 20 0 0 1 200 20V400H172V28H28V400Z" fill="#fff" />
			</svg>
		{/if}
	</span>
	<span class="hole">
		{#if id === 'medieval'}
			<svg viewBox="0 0 144 372" preserveAspectRatio="xMidYMax slice">
				<rect width="144" height="372" fill="#f3c66b" />
				<circle cx="98" cy="150" r="26" fill="#fff1c4" />
				<path d="M0 230L40 170L70 210L110 160L144 220V372H0Z" fill="#7b8f8a" />
				<path d="M46 250V176H54V168H60V176H66V150L78 128L90 150V176H96V168H102V176H110V250Z" fill="#3e4a52" />
				<path d="M78 128V112L92 118L78 122" fill="#b3261e" stroke="#3e4a52" stroke-width="2" />
				<path d="M0 262Q50 230 144 256V372H0Z" fill="#4c7a3d" />
				<path d="M60 372Q90 320 70 252L78 252Q118 320 110 372Z" fill="#d9b878" />
			</svg>
		{:else if id === 'cyberpunk'}
			<svg viewBox="0 0 144 372" preserveAspectRatio="xMidYMax slice">
				<rect width="144" height="372" fill="#4a0f6b" />
				<rect y="150" width="144" height="130" fill="#ff2a6d" />
				<circle cx="72" cy="200" r="44" fill="#fcee0a" />
				<path d="M0 372V170H26V130H44V200H60V96H84V210H98V150H124V186H144V372Z" fill="#160a2b" />
				<g fill="#19e3ff"
					>{#each [140, 160, 180, 220, 240, 260] as y (y)}<rect x="31" {y} width="8" height="6" /><rect
							x="66"
							y={y - 20}
							width="12"
							height="5"
						/><rect x="104" y={y + 22} width="14" height="4" />{/each}</g
				>
				<path d="M72 290L10 372H134Z" fill="#ff2a6d" opacity=".55" />
			</svg>
		{:else}
			<svg viewBox="0 0 144 372" preserveAspectRatio="xMidYMax slice">
				<rect width="144" height="372" fill="#1a2f9c" />
				{#each [[72, 120, 44, '#ff5a4a'], [40, 220, 28, '#ffc93c'], [108, 236, 30, '#4fd09a']] as [x, y, r, c] (c)}
					<g transform="translate({x} {y})" stroke={c as string} stroke-width="4" stroke-linecap="round">
						{#each bricks.slice(1) as i (i)}
							<path d="M{(r as number) * 0.35} 0H{r}" transform="rotate({i * 30})" />
						{/each}
					</g>
				{/each}
				<rect y="320" width="144" height="52" fill="#dcebfa" />
			</svg>
		{/if}
	</span>
	{#if id === 'cyberpunk'}
		<span class="leaf left"
			><svg viewBox="0 0 72 372" preserveAspectRatio="none">
				<rect width="72" height="372" fill="#38285a" />
				<path d="M8 40H64V150L44 170V230L64 250V350H8Z" fill="#2a1c47" stroke="#5b4690" stroke-width="2" />
				<path class="tube two" d="M16 60V120M16 270V330" stroke="#19e3ff" stroke-width="4" />
				<path d="M70 0V372" stroke="#160a2b" stroke-width="4" />
			</svg></span
		>
		<span class="leaf right"
			><svg viewBox="0 0 72 372" preserveAspectRatio="none">
				<rect width="72" height="372" fill="#38285a" />
				<path d="M64 40H8V150L28 170V230L8 250V350H64Z" fill="#2a1c47" stroke="#5b4690" stroke-width="2" />
				<rect x="34" y="182" width="22" height="36" fill="#160a2b" />
				<rect class="tube" x="38" y="187" width="14" height="6" fill="#ff2a6d" />
				<path d="M38 200H52M38 206H52M38 212H52" stroke="#fcee0a" stroke-width="3" stroke-dasharray="3 2.5" />
				<path d="M2 0V372" stroke="#160a2b" stroke-width="4" />
			</svg></span
		>
	{:else if id === 'medieval'}
		<span class="leaf swing"
			><svg viewBox="0 0 144 372" preserveAspectRatio="none">
				<rect width="144" height="372" fill="#7a4a24" />
				<path d="M24 0V372M48 0V372M72 0V372M96 0V372M120 0V372" stroke="#4c2b12" stroke-width="3" />
				<path
					d="M12 90V140M36 200V260M60 60V96M84 280V330M108 150V210M132 240V300"
					stroke="#5e3718"
					stroke-width="2"
				/>
				{#each [96, 280] as y (y)}
					<path d="M0 {y - 9}H112L134 {y}L112 {y + 9}H0Z" fill="#2b2a30" />
					{#each [12, 40, 68, 96] as x (x)}<circle cx={x} cy={y} r="3.5" fill="#8b8894" />{/each}
				{/each}
				<circle cx="122" cy="196" r="12" fill="none" stroke="#2b2a30" stroke-width="5" />
				<circle cx="122" cy="184" r="5" fill="#8b8894" />
			</svg></span
		>
	{:else}
		<span class="leaf swing"
			><svg viewBox="0 0 144 372" preserveAspectRatio="none">
				<rect width="144" height="372" fill="#2743cf" />
				<circle cx="72" cy="96" r="34" fill="#ffc93c" />
				<path d="M0 214H144V262H0Z" fill="#ff5a4a" />
				<path d="M0 262H144V310H0Z" fill="#4fd09a" />
				<rect x="118" y="168" width="10" height="34" rx="5" fill="#fff" />
			</svg></span
		>
	{/if}
</span>

{#if id === 'medieval'}
	<span class="torch" aria-hidden="true"
		><svg viewBox="0 0 30 80"
			><path d="M11 40H19L17 80H13Z" fill="#5e3718" /><path d="M8 34H22L20 44H10Z" fill="#2b2a30" /><path
				class="flame"
				d="M15 2Q28 18 22 30Q19 36 15 36Q11 36 8 30Q3 18 15 2Z"
				fill="#f59a23"
			/><path class="flame" d="M15 14Q21 24 19 31Q15 36 11 31Q9 24 15 14Z" fill="#ffe08a" /></svg
		></span
	>
{/if}

<style>
	.door {
		position: relative;
		display: block;
		aspect-ratio: 1 / 2;
		perspective: 900px;
	}
	svg {
		display: block;
		width: 100%;
		height: 100%;
	}
	.frame {
		position: absolute;
		inset: 0;
	}
	.hole,
	.leaf {
		position: absolute;
		left: 13.8%;
		width: 72.4%;
		top: 7%;
		bottom: 0;
		overflow: hidden;
	}
	.cyberpunk .hole,
	.cyberpunk .leaf {
		top: 11%;
	}
	.medieval .hole,
	.medieval .leaf {
		border-radius: 50% 50% 0 0 / 19.4% 19.4% 0 0;
	}
	.swing {
		transform-origin: left;
		transition: transform 0.9s cubic-bezier(0.5, 0, 0.2, 1);
	}
	.leaf.left {
		width: 36%;
	}
	.leaf.right {
		left: 50%;
		width: 36%;
	}
	.left svg,
	.right svg {
		transition: transform 0.7s cubic-bezier(0.7, 0, 0.2, 1);
	}
	/* The floor in front of each door catches the light of the world behind it. */
	.light {
		position: absolute;
		left: -22%;
		right: -22%;
		top: 100%;
		height: 26%;
		clip-path: polygon(25% 0, 75% 0, 100% 100%, 0 100%);
		background: linear-gradient(var(--glow), transparent);
		opacity: 0.22;
		transition: opacity 0.5s;
	}
	.medieval {
		--glow: #f3c66b;
	}
	.cyberpunk {
		--glow: #ff2a6d;
	}
	.modern {
		--glow: #6f8cff;
	}
	:global(a:is(:hover, :focus-visible)) .swing {
		transform: rotateY(-24deg);
	}
	:global(a:is(:hover, :focus-visible)) .left svg {
		transform: translateX(-34%);
	}
	:global(a:is(:hover, :focus-visible)) .right svg {
		transform: translateX(34%);
	}
	:global(a:is(:hover, :focus-visible)) .light {
		opacity: 0.45;
	}
	.open .swing.swing {
		transform: rotateY(-91deg);
	}
	.open .left.left svg {
		transform: translateX(-101%);
	}
	.open .right.right svg {
		transform: translateX(101%);
	}
	.open .light.light {
		opacity: 1;
	}
	.torch {
		position: absolute;
		left: -13%;
		top: 26%;
		width: 13%;
	}
	.flame {
		transform-origin: 50% 45%;
		transform-box: view-box;
		animation: flicker 0.9s infinite alternate ease-in-out;
	}
	.flame + .flame {
		animation-duration: 0.6s;
	}
	.tube {
		animation: buzz 5s infinite steps(1);
	}
	.tube.two {
		animation-delay: -2.3s;
	}
	@keyframes flicker {
		0% {
			transform: scale(1) skewX(3deg);
		}
		40% {
			transform: scale(0.94, 1.08) skewX(-4deg);
		}
		100% {
			transform: scale(1.04, 0.92) skewX(5deg);
		}
	}
	@keyframes buzz {
		0%,
		92%,
		96% {
			opacity: 1;
		}
		94%,
		98% {
			opacity: 0.35;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.flame,
		.tube {
			animation: none;
		}
	}
</style>
