<script module lang="ts">
	import type { DoorKind } from './door.ts';
	export const door: DoorKind = { opens: 'slide', glow: '#e6e9e6' };
</script>

<script lang="ts">
	import type { DoorPart } from './door.ts';
	/** A shoji screen: paper on a thin dark lattice, in two halves that slide apart. */
	let { part }: { part: DoorPart } = $props();
	const rails = [66, 128, 190, 252];
</script>

{#if part === 'frame'}
	<svg viewBox="0 0 200 400" preserveAspectRatio="none">
		<path d="M0 400V0H200V400H172V28H28V400Z" fill="#cfd5d3" />
		<path d="M12 400V20H188V400H172V28H28V400Z" fill="#1f262c" />
		<path d="M0 4Q100 -3 200 4V20Q100 14 0 20Z" fill="#14181c" />
		<path d="M28 28H172V33H28Z" fill="#3a464f" />
		<path d="M17 60V210M21 150V330M182 70V260M179 240V380" stroke="#4b5862" stroke-width="1.5" />
	</svg>

{:else if part === 'hole'}
	<svg viewBox="0 0 144 372" preserveAspectRatio="xMidYMax slice">
		<defs>
			<linearGradient id="ink-far" x2="0" y2="1"><stop stop-color="#2b4a6f" stop-opacity="0.5" /><stop offset="1" stop-color="#2b4a6f" stop-opacity="0" /></linearGradient>
			<linearGradient id="ink-near" x2="0" y2="1"><stop stop-color="#14181c" stop-opacity="0.85" /><stop offset="1" stop-color="#14181c" stop-opacity="0" /></linearGradient>
		</defs>
		<rect width="144" height="372" fill="#e6e9e6" />
		<circle cx="50" cy="104" r="22" fill="#d5321f" />
		<path d="M0 232Q14 190 24 196T46 150Q54 134 62 158T84 206Q100 176 112 184T144 214V300H0Z" fill="url(#ink-far)" />
		<path d="M44 268Q62 238 72 190Q80 158 90 128Q97 112 103 134Q110 172 118 186T144 236V320H40Z" fill="url(#ink-near)" />
		<path d="M0 270Q20 246 36 262Q58 296 76 330H0Z" fill="url(#ink-near)" opacity="0.6" />
		<path d="M22 332Q52 344 88 328Q74 346 50 345T22 332Z" fill="#14181c" />
		<path d="M66 334L70 312L75 334ZM62 314L70 305L79 314Z" fill="#14181c" />
		<path d="M10 354Q50 350 92 355M60 364Q100 360 136 363" stroke="#2b4a6f" stroke-width="2" fill="none" opacity="0.5" />
		<path d="M144 60Q118 66 108 58T78 72Q96 70 108 68T144 78Z" fill="#14181c" />
		<path d="M66 74Q80 52 98 70ZM92 62Q106 42 122 60ZM104 80Q114 66 128 78Z" fill="#14181c" opacity="0.85" />
	</svg>

{:else}
	<svg viewBox="0 0 72 372" preserveAspectRatio="none">
		<rect width="72" height="372" fill="#f4f6f4" />
		<path d={part === 'left' ? 'M6 250Q30 200 60 6H66V310H6Z' : 'M6 6H40Q30 120 6 210Z'} fill="#14181c" opacity="0.05" />
		<!-- Leaves throw a faint shadow on the paper. -->
		<g fill="#2b4a6f" opacity="0.22" transform={part === 'left' ? undefined : 'translate(72 34) scale(-1 1)'}>
			<path d="M66 60Q40 66 18 96Q44 92 66 60ZM66 74Q50 92 44 126Q62 104 66 74ZM60 52Q36 48 10 60Q38 68 60 52Z" />
		</g>
		<path d="M6 314H66V366H6Z" fill="#2c363e" />
		<path d={part === 'left' ? 'M12 350Q30 332 44 344T66 340' : 'M6 340Q24 336 38 346T62 338'} stroke="#8d99a1" stroke-width="2" fill="none" />
		<path d="M26 6V310M46 6V310" stroke="#1f262c" stroke-width="2" />
		{#each rails as y (y)}<path d="M4 {y}H68" stroke="#1f262c" stroke-width="2" />{/each}
		<path d="M3 3H69V369H3Z" fill="none" stroke="#1f262c" stroke-width="6" />
		<path d="M3 312H69" stroke="#1f262c" stroke-width="5" />
		<ellipse cx={part === 'left' ? 64 : 8} cy="212" rx="3.6" ry="13" fill="#d5321f" />
	</svg>
{/if}
