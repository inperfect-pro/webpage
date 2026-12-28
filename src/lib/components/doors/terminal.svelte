<script module lang="ts">
	import type { DoorKind } from './door.ts';
	export const door: DoorKind = { opens: 'swing', glow: '#4dff88' };
</script>

<script lang="ts">
	import type { DoorPart } from './door.ts';
	let { part }: { part: DoorPart } = $props();
	/** Columns of falling code: x, top, how many characters. */
	const rain = [
		[10, 20, 9],
		[28, 70, 7],
		[46, 8, 12],
		[64, 96, 6],
		[82, 30, 10],
		[100, 64, 8],
		[118, 14, 11],
		[134, 84, 6]
	];
</script>

{#if part === 'frame'}
	<!-- A steel server room frame with cables running up one side. -->
	<svg viewBox="0 0 200 400" preserveAspectRatio="none">
		<path d="M0 0H200V400H172V28H28V400H0Z" fill="#26332c" />
		<path d="M0 0H200V6H6V400H0Z" fill="#3c5146" />
		<path d="M28 400V28H172V400" fill="none" stroke="#0a120d" stroke-width="4" />
		<path d="M10 400V40Q10 16 34 16H60M18 400V44Q18 22 38 22H60" fill="none" stroke="#0a120d" stroke-width="4" />
		<path d="M14 400V42Q14 19 36 19H60" fill="none" stroke="#4dff88" stroke-width="2" />
		<rect x="60" y="8" width="80" height="16" fill="#0a120d" />
		<g fill="#4dff88">
			{#each [68, 80, 92, 104, 116, 128] as x, i (x)}<rect class="led" style:--i={i} {x} y="13" width="6" height="6" />{/each}
		</g>
		<g fill="#0a120d">{#each [60, 160, 260, 360] as y (y)}<circle cx="187" cy={y} r="4" />{/each}</g>
	</svg>

{:else if part === 'hole'}
	<svg viewBox="0 0 144 372" preserveAspectRatio="xMidYMax slice">
		<rect width="144" height="372" fill="#050d08" />
		{#each rain as [x, top, n] (x)}
			{#each Array(n) as _, i (i)}
				<path
					d={(x + i) % 3 ? 'M0 0H8V3H3V6H8V9H0V6H5V3H0Z' : 'M0 0H3V9H0ZM5 0H8V4H5ZM5 6H8V9H5Z'}
					transform="translate({x - 4} {top + i * 14})"
					fill={i === n - 1 ? '#e6fff0' : '#4dff88'}
					opacity={i === n - 1 ? 1 : 0.2 + (i / n) * 0.7}
				/>
			{/each}
		{/each}
		<rect y="216" width="144" height="156" fill="#050d08" />
		<path d="M0 216H144" stroke="#4dff88" stroke-width="3" />
		<path d="M20 250L42 270L20 290" fill="none" stroke="#4dff88" stroke-width="9" />
		<rect class="cursor" x="54" y="250" width="22" height="42" fill="#e6fff0" />
	</svg>

{:else}
	<!-- The door itself: steel, vents, and an old monitor set into it. -->
	<svg viewBox="0 0 144 372" preserveAspectRatio="none">
		<rect width="144" height="372" fill="#4b6357" />
		<path d="M0 0H144V372H138V6H0Z" fill="#33463c" />
		<path d="M0 0H5V372H0Z" fill="#6b8779" />
		<path d="M14 30H130V152H14Z" fill="#1a2620" />
		<path d="M24 46Q24 40 30 40H114Q120 40 120 46V130Q120 136 114 136H30Q24 136 24 130Z" fill="#06120b" />
		<path d="M36 60L54 76L36 92" fill="none" stroke="#4dff88" stroke-width="7" />
		<rect class="cursor" x="62" y="60" width="17" height="33" fill="#4dff88" />
		<path d="M36 108H92M36 120H74" stroke="#2c9c55" stroke-width="5" stroke-dasharray="12 4 20 4" />
		<path d="M24 172H100M24 184H100M24 196H100M24 208H100M24 220H100" stroke="#1a2620" stroke-width="5" />
		<rect x="110" y="166" width="22" height="46" fill="#1a2620" />
		<rect class="led" x="115" y="171" width="12" height="6" fill="#4dff88" />
		<path d="M115 184H127M115 192H127M115 200H127" stroke="#8fb3a1" stroke-width="4" stroke-dasharray="3 1.5" />
		<path d="M112 228H132V236H122V262H112Z" fill="#c9dcd1" />
		<path d="M14 288H130V354H14Z" fill="#3a4f44" />
		<path d="M14 288L30 288L14 306ZM46 288H66L14 346V326ZM82 288H102L43 354H23ZM118 288H130V294L76 354H57ZM130 314V336L114 354H94Z" fill="#4dff88" opacity=".75" />
	</svg>
{/if}

<style>
	svg {
		display: block;
		width: 100%;
		height: 100%;
	}
	.cursor {
		animation: blink 1.1s steps(1) infinite;
	}
	.led {
		animation: blink 2.6s calc(var(--i, 0) * -0.37s) steps(1) infinite;
	}
	@keyframes blink {
		50% {
			opacity: 0.12;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.cursor,
		.led {
			animation: none;
		}
	}
</style>
