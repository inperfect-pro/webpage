<script module lang="ts">
	import type { DoorKind } from './door.ts';
	export const door: DoorKind = { opens: 'lift', glow: '#3fb8af', top: '7%', radius: '34.7% 34.7% 0 0 / 13.4% 13.4% 0 0' };
</script>

<script lang="ts">
	import type { DoorPart } from './door.ts';
	let { part }: { part: DoorPart } = $props();
	const stars = [[20, 40], [52, 24], [104, 38], [128, 76], [34, 92], [88, 70], [66, 128], [18, 150], [122, 150], [44, 190]];
	const spokes = [0, 60, 120];
</script>

{#if part === 'frame'}
	<!-- A bulkhead: bolted plate, a hazard band around the opening, and a lamp on top. -->
	<svg viewBox="0 0 200 400" preserveAspectRatio="none">
		<path d="M0 400V62A62 62 0 0 1 62 0H138A62 62 0 0 1 200 62V400H172V78A50 50 0 0 0 122 28H78A50 50 0 0 0 28 78V400Z" fill="#d9d1ba" />
		<path d="M4 400V62A58 58 0 0 1 62 4H138A58 58 0 0 1 196 62V400" fill="none" stroke="#8d8770" stroke-width="2.5" />
		<path d="M23 400V78A55 55 0 0 1 78 23H122A55 55 0 0 1 177 78V400" fill="none" stroke="#f2b134" stroke-width="10" />
		<path
			d="M23 400V78A55 55 0 0 1 78 23H122A55 55 0 0 1 177 78V400"
			fill="none"
			stroke="#0b1026"
			stroke-width="10"
			stroke-dasharray="10 12"
		/>
		{#each [100, 160, 220, 280, 340, 385] as y (y)}<circle cx="11" cy={y} r="3" fill="#8d8770" /><circle
				cx="189"
				cy={y}
				r="3"
				fill="#8d8770"
			/>{/each}
		<rect x="84" y="3" width="32" height="11" rx="5.5" fill="#ff6b2c" />
	</svg>

{:else if part === 'hole'}
	<svg viewBox="0 0 144 372" preserveAspectRatio="xMidYMax slice">
		<rect width="144" height="372" fill="#0b1026" />
		{#each stars as [x, y], i (i)}<circle cx={x} cy={y} r={i % 3 ? 1.6 : 2.6} fill="#f4efe2" />{/each}
		<ellipse cx="96" cy="118" rx="36" ry="8" fill="none" stroke="#a89f85" stroke-width="3" transform="rotate(-18 96 118)" />
		<circle cx="96" cy="118" r="22" fill="#f2b134" />
		<path d="M74 118A22 22 0 0 0 111 134Q90 134 78 108A22 22 0 0 0 74 118Z" fill="#c98a12" />
		<path d="M60 118A36 8 0 0 0 132 118" fill="none" stroke="#f4efe2" stroke-width="3" transform="rotate(-18 96 118)" />
		<path d="M50 214L58 196L66 214V240H50Z" fill="#f4efe2" /><path d="M50 228L42 244H50ZM66 228L74 244H66Z" fill="#ff6b2c" />
		<circle cx="58" cy="216" r="4" fill="#3fb8af" /><path d="M52 241H64L58 262Z" fill="#f2b134" />
		<circle cx="72" cy="470" r="180" fill="#3fb8af" />
		<path d="M-10 336Q40 306 92 318Q70 338 40 340Q20 346 -10 372Z" fill="#2b8f88" />
		<path d="M84 346Q120 330 160 344V362Q120 352 84 346Z" fill="#f4efe2" />
	</svg>

{:else}
	<svg viewBox="0 0 144 372" preserveAspectRatio="none">
		<rect width="144" height="372" fill="#f4efe2" />
		<path d="M10 372V54A44 44 0 0 1 54 10H90A44 44 0 0 1 134 54V372" fill="none" stroke="#b8b098" stroke-width="3" />
		<path d="M0 268H144V292H0Z" fill="#ff6b2c" /><path d="M0 298H144V304H0Z" fill="#ff6b2c" />
		<!-- Porthole -->
		<circle cx="72" cy="88" r="42" fill="#b8b098" />
		<circle cx="72" cy="88" r="31" fill="#0b1026" />
		<path d="M44 100A31 31 0 0 0 100 100Q72 84 44 100Z" fill="#3fb8af" />
		<circle cx="60" cy="74" r="2" fill="#f4efe2" /><circle cx="84" cy="70" r="2.6" fill="#f2b134" />
		{#each [0, 45, 90, 135, 180, 225, 270, 315] as a (a)}<circle cx="72" cy="51.5" r="2.6" fill="#6f6a57" transform="rotate({a} 72 88)" />{/each}
		<!-- The wheel that locks it -->
		{#each spokes as a (a)}<path d="M72 170V238" stroke="#0b1026" stroke-width="6" transform="rotate({a} 72 204)" />{/each}
		<circle cx="72" cy="204" r="33" fill="none" stroke="#0b1026" stroke-width="8" />
		<circle cx="72" cy="204" r="9" fill="#f2b134" stroke="#0b1026" stroke-width="4" />
		<path d="M0 330H18M126 330H144M0 160H14M130 160H144" stroke="#6f6a57" stroke-width="10" />
	</svg>
{/if}
