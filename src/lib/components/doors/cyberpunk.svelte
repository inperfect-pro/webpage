<script module lang="ts">
	import type { DoorKind } from './door.ts';
	export const door: DoorKind = { opens: 'slide', glow: '#ff2a6d', top: '11%' };
</script>

<script lang="ts">
	import type { DoorPart } from './door.ts';
	let { part }: { part: DoorPart } = $props();
</script>

{#if part === 'frame'}
	<svg viewBox="0 0 200 400" preserveAspectRatio="none">
		<path d="M0 24L24 0H200V376L176 400H0Z M28 60V400H172V60L156 44H44Z" fill="#24183d" fill-rule="evenodd" />
		<path class="tube" d="M4 396V26L26 4H196V374L174 396" fill="none" stroke="#ff2a6d" stroke-width="3.5" />
		<path class="tube two" d="M28 400V60L44 44H156L172 60V400" fill="none" stroke="#19e3ff" stroke-width="3" />
		<path d="M60 14H140V32H60Z" fill="#fcee0a" />
		<path d="M66 14L78 32M82 14L94 32M98 14L110 32M114 14L126 32M130 14L142 32" stroke="#160a2b" stroke-width="7" />
	</svg>

{:else if part === 'hole'}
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

{:else if part === 'left'}
	<svg viewBox="0 0 72 372" preserveAspectRatio="none">
		<rect width="72" height="372" fill="#38285a" />
		<path d="M8 40H64V150L44 170V230L64 250V350H8Z" fill="#2a1c47" stroke="#5b4690" stroke-width="2" />
		<path class="tube two" d="M16 60V120M16 270V330" stroke="#19e3ff" stroke-width="4" />
		<path d="M70 0V372" stroke="#160a2b" stroke-width="4" />
	</svg>
{:else}
	<svg viewBox="0 0 72 372" preserveAspectRatio="none">
		<rect width="72" height="372" fill="#38285a" />
		<path d="M64 40H8V150L28 170V230L8 250V350H64Z" fill="#2a1c47" stroke="#5b4690" stroke-width="2" />
		<rect x="34" y="182" width="22" height="36" fill="#160a2b" />
		<rect class="tube" x="38" y="187" width="14" height="6" fill="#ff2a6d" />
		<path d="M38 200H52M38 206H52M38 212H52" stroke="#fcee0a" stroke-width="3" stroke-dasharray="3 2.5" />
		<path d="M2 0V372" stroke="#160a2b" stroke-width="4" />
	</svg>
{/if}

<style>
	svg {
		display: block;
		width: 100%;
		height: 100%;
	}
	.tube {
		animation: buzz 5s infinite steps(1);
	}
	.tube.two {
		animation-delay: -2.3s;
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
		.tube {
			animation: none;
		}
	}
</style>
