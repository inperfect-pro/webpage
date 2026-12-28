<script module lang="ts">
	import type { DoorKind } from './door.ts';
	export const door: DoorKind = { opens: 'swing', glow: '#ff9a4a', top: '7%', radius: '16% 16% 0 0 / 6.2% 6.2% 0 0' };
</script>

<script lang="ts">
	import { circle, driven, gearOutline, windows } from '#lib/themes/steampunk-gears.ts';
	import type { DoorPart } from './door.ts';
	let { part }: { part: DoorPart } = $props();

	// All three share a tooth size, so they mesh.
	const big = gearOutline(24, 5) + circle(9) + windows(6, 17, 47, 4);
	const mid = gearOutline(14, 5) + circle(8);
	const small = gearOutline(10, 5) + circle(6);
	const deg = (rad: number) => (rad * 180) / Math.PI;
	const up = -1.05;
	const down = 1.3;
	const spokes = [0, 60, 120, 180, 240, 300];
	const sides = Array.from({ length: 13 }, (_, i) => 44 + i * 28);
</script>

{#if part === 'frame'}
	<svg viewBox="0 0 200 400" preserveAspectRatio="none">
		<path d="M0 400V30A30 30 0 0 1 30 0H170A30 30 0 0 1 200 30V400H172V51A23 23 0 0 0 149 28H51A23 23 0 0 0 28 51V400Z" fill="#80521a" />
		<path d="M4 400V32A28 28 0 0 1 32 4H168A28 28 0 0 1 196 32V400H177V49A26 26 0 0 0 151 23H49A26 26 0 0 0 23 49V400Z" fill="#c9923e" />
		<path d="M6 400V33A27 27 0 0 1 33 6H168" fill="none" stroke="#ffe0a0" stroke-width="2" />
		{#each sides as y (y)}
			{#each [13.5, 186.5] as x (x)}
				<circle cx={x} cy={y + 1} r="4.6" fill="#5c390f" /><circle cx={x} cy={y} r="3.8" fill="#ffe0a0" />
			{/each}
		{/each}
		{#each [40, 64, 136, 160] as x (x)}
			<circle cx={x} cy="15" r="4.6" fill="#5c390f" /><circle cx={x} cy="14" r="3.8" fill="#ffe0a0" />
		{/each}
		<!-- A pressure gauge over the lintel -->
		<circle cx="100" cy="17" r="17" fill="#0d1716" />
		<circle cx="100" cy="17" r="13" fill="#f5ead0" />
		<path d="M91 24A11 11 0 0 1 100 8" fill="none" stroke="#1d4a44" stroke-width="2.5" />
		<path d="M100 8A11 11 0 0 1 109 24" fill="none" stroke="#b9552e" stroke-width="2.5" />
		<path d="M100 17L107 11" stroke="#0d1716" stroke-width="2.4" />
	</svg>

{:else if part === 'hole'}
	<svg viewBox="0 0 144 372" preserveAspectRatio="xMidYMax slice">
		<rect width="144" height="372" fill="#3a1508" />
		<ellipse cx="72" cy="300" rx="150" ry="230" fill="#8f2f12" />
		<ellipse cx="72" cy="320" rx="100" ry="150" fill="#e0672a" />
		<ellipse cx="72" cy="332" rx="58" ry="88" fill="#ffc45e" />
		<g transform="translate(62 170)"><path d={big} fill="#c9923e" stroke="#2c0f05" stroke-width="2" fill-rule="evenodd" /></g>
		<g transform="translate({62 + Math.cos(up) * 95} {170 + Math.sin(up) * 95}) rotate({deg(driven(0, 24, 14, up))})"
			><path d={mid} fill="#b9552e" stroke="#2c0f05" stroke-width="2" fill-rule="evenodd" /></g
		>
		<g transform="translate({62 + Math.cos(down) * 85} {170 + Math.sin(down) * 85}) rotate({deg(driven(0, 24, 10, down))})"
			><path d={small} fill="#84989a" stroke="#2c0f05" stroke-width="2" fill-rule="evenodd" /></g
		>
		<!-- The furnace -->
		<path d="M22 372V330A50 50 0 0 1 122 330V372Z" fill="#0d1716" />
		<path d="M34 372V332A38 38 0 0 1 110 332V372Z" fill="#ffd071" />
		<path d="M50 372Q46 344 62 326Q64 340 72 344Q74 322 88 312Q86 334 96 346Q102 358 96 372Z" fill="#ee7a2c" />
		<path d="M44 300V372M58 294V372M72 292V372M86 294V372M100 300V372" stroke="#0d1716" stroke-width="4" />
	</svg>

{:else}
	<svg viewBox="0 0 144 372" preserveAspectRatio="none">
		<rect width="144" height="372" fill="#80521a" />
		<rect x="3" y="3" width="138" height="366" rx="20" fill="#c9923e" />
		<rect x="17" y="17" width="110" height="338" rx="12" fill="#0d1716" />
		<rect x="20" y="20" width="104" height="332" rx="10" fill="#1d4a44" />
		<path d="M20 30A10 10 0 0 1 30 20H52L20 150Z" fill="#2f6a61" />
		{#each sides.slice(0, 12) as y (y)}
			{#each [10, 134] as x (x)}<circle cx={x} cy={y - 14} r="3.4" fill="#ffe0a0" stroke="#5c390f" stroke-width="1.5" />{/each}
		{/each}
		{#each [36, 60, 84, 108] as x (x)}
			{#each [10, 362] as y (y)}<circle cx={x} cy={y} r="3.4" fill="#ffe0a0" stroke="#5c390f" stroke-width="1.5" />{/each}
		{/each}
		<!-- A porthole with the fire showing through -->
		<circle cx="72" cy="72" r="33" fill="#0d1716" /><circle cx="72" cy="72" r="30" fill="#c9923e" />
		<circle cx="72" cy="72" r="21" fill="#0d1716" /><circle cx="72" cy="72" r="18" fill="#ee7a2c" />
		<path d="M54 74A18 18 0 0 0 90 74Q80 66 72 74T54 74Z" fill="#ffd071" />
		{#each spokes as a (a)}<circle cx="72" cy="46.5" r="2.6" transform="rotate({a} 72 72)" fill="#ffe0a0" />{/each}
		<!-- Bolts of the lock, and the wheel that draws them -->
		{#each [188, 236] as y (y)}<path d="M17 {y}H127" stroke="#0d1716" stroke-width="13" /><path d="M17 {y}H127" stroke="#84989a" stroke-width="8" />{/each}
		<g transform="translate(72 212)" fill="none">
			<circle r="43" stroke="#0d1716" stroke-width="16" />
			{#each spokes as a (a)}<path d="M0 0V-54" transform="rotate({a})" stroke="#0d1716" stroke-width="12" stroke-linecap="round" />{/each}
			{#each spokes as a (a)}<path d="M0 0V-54" transform="rotate({a})" stroke="#c9923e" stroke-width="7" stroke-linecap="round" />{/each}
			<circle r="43" stroke="#b9552e" stroke-width="10" /><path d="M-39 -20A44 44 0 0 1 10 -43" stroke="#f2a37c" stroke-width="3" />
			<circle r="13" fill="#c9923e" stroke="#0d1716" stroke-width="3" /><circle r="5" fill="#0d1716" />
		</g>
		<g fill="#c9923e" stroke="#0d1716" stroke-width="2"><rect x="38" y="290" width="68" height="34" rx="4" /></g>
		<path d="M48 301H96M48 312H84" stroke="#0d1716" stroke-width="4" />
	</svg>
{/if}
