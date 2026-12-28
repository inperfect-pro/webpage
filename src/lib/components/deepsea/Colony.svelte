<script lang="ts">
	import { groups, techs, type GroupId } from '#lib/data/content.ts';
	import { icons } from '#lib/data/icons.ts';
	import { glowOf } from '#lib/themes/deepsea-creatures.ts';

	/** Five kinds of creature, one for each group. They light up when the torch comes near. */
	let colony: HTMLElement;
	let queued = 0;

	function shine(e: PointerEvent) {
		cancelAnimationFrame(queued);
		queued = requestAnimationFrame(() => {
			for (const li of colony.querySelectorAll<HTMLElement>('li')) {
				const r = li.getBoundingClientRect();
				const far = Math.hypot(e.clientX - r.x - r.width / 2, e.clientY - r.y - r.height / 2);
				li.style.setProperty('--lit', Math.max(0, 1 - far / 300).toFixed(2));
			}
		});
	}
	function dim() {
		cancelAnimationFrame(queued);
		for (const li of colony.querySelectorAll<HTMLElement>('li')) li.style.setProperty('--lit', '0');
	}
</script>

{#snippet creature(kind: GroupId)}
	{#if kind === 'agents'}
		<!-- Jellyfish -->
		<path class="thin" d="M24 62Q16 82 26 98T22 122M38 66Q32 86 42 104T38 128M62 66Q70 86 60 104T64 128M76 62Q86 82 74 98T80 122" />
		<path class="body" d="M10 60C6 -6 94 -6 90 60Q83 70 77 61Q70 72 63 62Q57 73 50 62Q43 73 37 62Q30 72 23 61Q17 70 10 60Z" />
	{:else if kind === 'backend'}
		<!-- Sea urchin -->
		<path
			class="thin"
			d="M50 2V20M74 7L66 22M92 22L79 32M100 44L84 44M96 68L80 60M82 86L70 74M62 96L58 82M38 96L42 82M18 86L30 74M4 68L20 60M0 44L16 44M8 22L21 32M26 7L34 22"
		/>
		<circle class="body" cx="50" cy="46" r="37" />
		<path class="thin" d="M50 83V100M38 81Q34 94 40 108M62 81Q66 94 60 108" />
	{:else if kind === 'data'}
		<!-- Squid -->
		<path class="thin" d="M34 78Q28 98 36 112T30 128M44 80Q40 100 46 120M56 80Q60 100 54 120M66 78Q72 98 64 112T70 128" />
		<path class="body" d="M50 0Q66 8 72 24Q90 24 96 40Q88 46 82 48Q82 70 70 80Q50 90 30 80Q18 70 18 48Q12 46 4 40Q10 24 28 24Q34 8 50 0Z" />
	{:else if kind === 'interface'}
		<!-- Starfish -->
		<path
			class="body"
			d="M50 -2Q58 -2 64 20Q68 28 78 28Q102 26 102 35Q102 42 84 54Q77 60 80 70Q88 94 80 98Q74 101 58 86Q50 80 42 86Q26 101 20 98Q12 94 20 70Q23 60 16 54Q-2 42 -2 35Q-2 26 22 28Q32 28 36 20Q42 -2 50 -2Z"
		/>
	{:else}
		<!-- Lantern fish -->
		<path class="thin" d="M40 12Q38 -8 20 -4" />
		<circle class="lamp" cx="17" cy="-3" r="5" />
		<path class="body" d="M6 50C10 14 62 0 82 38L102 20Q96 46 102 74L82 58C62 94 10 86 6 50Z" />
		<path class="thin" d="M34 80L30 94L46 84M54 80L58 92L66 74" />
	{/if}
{/snippet}

<!-- The torch only makes the lights brighter. Everything can be read without it. -->
<div class="colony" bind:this={colony} onpointermove={shine} onpointerleave={dim} role="presentation">
	{#each groups as group (group.id)}
		<div class="swarm" style:--c={glowOf[group.id]}>
			<div class="note">
				<h3>{group.name}</h3>
				<p>{group.note}</p>
			</div>
			<ul>
				{#each techs.filter((t) => t.group === group.id) as tech, i (tech.id)}
					<li style:--i={i}>
						<svg viewBox="-4 -10 108 140" aria-hidden="true">
							{@render creature(group.id)}
							<svg x="32" y="27" width="36" height="36" viewBox="0 0 {icons[tech.id].size} {icons[tech.id].size}"
								><path class="icon" d={icons[tech.id].path} /></svg
							>
						</svg>
						<span>{tech.name}</span>
					</li>
				{/each}
			</ul>
		</div>
	{/each}
</div>

<style>
	.colony {
		display: grid;
		gap: clamp(2.5rem, 6vw, 4.5rem);
		margin-top: clamp(1.5rem, 4vw, 3rem);
	}
	.swarm {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 1.2rem clamp(1.5rem, 4vw, 4rem);
	}
	/* Swarms gather on one side and then the other. */
	.swarm:nth-child(even) {
		flex-direction: row-reverse;
	}
	.note {
		flex: 1 1 15rem;
		max-width: 24rem;
	}
	h3 {
		font-size: clamp(1.6rem, 1.3rem + 1vw, 2.2rem);
		line-height: 1.1;
		color: var(--c);
	}
	.note p {
		margin-top: 0.5rem;
	}
	ul {
		flex: 3 1 24rem;
		min-width: min(100%, 14rem);
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.6rem clamp(0.3rem, 1.6vw, 1.5rem);
		padding-bottom: 2.2rem;
	}
	li {
		--lit: 0;
		display: grid;
		justify-items: center;
		align-content: start;
		width: clamp(6rem, 9vw, 8rem);
		font-weight: 700;
		line-height: 1.12;
		text-align: center;
		translate: 0 0;
		animation: float 7s calc(var(--i) * -1.7s) ease-in-out infinite alternate;
	}
	/* Uneven depths, so that nothing lines up like a table. */
	li:nth-child(3n + 2) {
		margin-top: 2.1rem;
	}
	li:nth-child(5n + 3) {
		margin-top: 0.9rem;
	}
	li:nth-child(4n) {
		margin-top: 1.5rem;
	}
	li > svg {
		width: calc(100% - 1.4rem);
		overflow: visible;
		filter: brightness(calc(0.92 + var(--lit) * 0.4));
		scale: calc(1 + var(--lit) * 0.09);
		background: radial-gradient(closest-side, color-mix(in srgb, var(--c) calc(20% + var(--lit) * 38%), transparent), transparent);
		transition: scale 0.25s;
	}
	li > span {
		margin-top: -0.35rem;
		text-shadow: 0 0 6px #030f24, 0 0 6px #030f24;
	}
	.body {
		fill: color-mix(in srgb, var(--c) calc(24% + var(--lit) * 30%), #06182f);
		stroke: var(--c);
		stroke-width: 2.5;
		stroke-linejoin: round;
	}
	.thin {
		fill: none;
		stroke: var(--c);
		stroke-width: 2.5;
		stroke-linecap: round;
		opacity: 0.7;
	}
	.lamp {
		fill: #fff;
	}
	.icon {
		fill: #fff;
	}
	@keyframes float {
		from {
			transform: translate(-3px, -7px) rotate(-1.5deg);
		}
		to {
			transform: translate(3px, 7px) rotate(1.5deg);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		li {
			animation: none;
		}
	}
</style>
