<script module lang="ts">
	import type { DoorKind } from './door.ts';
	export const door: DoorKind = { opens: 'swing', glow: '#f2f2f2' };
</script>

<script lang="ts">
	import type { DoorPart } from './door.ts';
	let { part }: { part: DoorPart } = $props();
	const slats = Array.from({ length: 7 }, (_, i) => i);
	const ribs = Array.from({ length: 13 }, (_, i) => i);
</script>

{#if part === 'frame'}
	<svg viewBox="0 0 200 400" preserveAspectRatio="none">
		<path d="M0 0H200V400H172V28H28V400H0Z" fill="#1b1b1b" />
		<path d="M8 400V9H192V400M20 400V20H180V400" fill="none" stroke="#6a6a6a" stroke-width="2" />
		<path d="M28 400V28H172V400" fill="none" stroke="#050505" stroke-width="3" />
		<path d="M0 384H28V400H0ZM172 384H200V400H172Z" fill="#3a3a3a" />
	</svg>

{:else if part === 'hole'}
	<svg viewBox="0 0 144 372" preserveAspectRatio="xMidYMax slice">
		<rect width="144" height="372" fill="#141414" />
		<path d="M16 40H128V262H16Z" fill="#a9a9a9" />
		<path d="M16 262V150H34V128H56V170H70V104H92V160H106V136H128V262Z" fill="#4a4a4a" />
		<path
			d="M40 140H46V148H40ZM40 156H46V164H40ZM76 118H81V126H76ZM76 150H81V158H76ZM112 150H118V158H112ZM22 170H28V178H22Z"
			fill="#f4f4f4"
		/>
		{#each slats as i (i)}<path d="M16 {40 + i * 8}H128V{45 + i * 8}H16Z" fill="#141414" />{/each}
		<path d="M69 40H75V262H69ZM10 262H134V268H10Z" fill="#0a0a0a" />
		<path d="M0 372L30 290H114L144 372Z" fill="#8c8c8c" opacity="0.45" />
		<!-- The man himself, with the string in his hand -->
		<path
			d="M40 372L54 268Q50 226 68 216L76 206Q66 200 67 188L56 186Q60 180 70 179L74 160Q86 152 98 160L102 178Q112 178 116 184L106 190Q107 202 98 208L104 216Q122 226 118 268L130 372Z"
			fill="#050505"
		/>
		<path d="M70 178H102" stroke="#8c8c8c" stroke-width="4" />
		<path d="M58 230L38 256L16 246" fill="none" stroke="#050505" stroke-width="12" stroke-linejoin="round" />
		<path d="M0 226Q8 244 14 245Q40 330 84 372" fill="none" stroke="#c8102e" stroke-width="3" />
	</svg>

{:else}
	<svg viewBox="0 0 144 372" preserveAspectRatio="none">
		<rect width="144" height="372" fill="#343434" />
		<path d="M5 0Q9 190 4 372M140 0Q135 170 140 372M24 238V372M118 238V372" fill="none" stroke="#262626" stroke-width="3" />
		<rect x="16" y="18" width="112" height="206" fill="#0c0c0c" />
		<rect x="20" y="22" width="104" height="198" fill="#dedede" />
		<path d="M20 22H124V100Q72 60 20 130Z" fill="#fff" />
		<!-- Somebody is standing on the other side -->
		<path
			d="M40 220Q42 182 62 174L66 166Q58 158 59 146L42 142Q50 136 62 134L66 116Q78 108 90 116L94 134Q106 136 114 142L97 146Q98 158 90 166L94 174Q114 182 116 220Z"
			fill="#6f6f6f"
		/>
		{#each ribs as i (i)}<path d="M{24 + i * 8} 22V220" stroke="#fff" stroke-width="2" opacity="0.28" />{/each}
		<g font-family="'League Gothic', 'Arial Narrow', sans-serif" text-anchor="middle" fill="#0b0b0b">
			<text x="72" y="58" font-size="34" textLength="44" lengthAdjust="spacingAndGlyphs">Jaro</text>
			<text x="72" y="86" font-size="22" textLength="84" lengthAdjust="spacingAndGlyphs">Private agents</text>
		</g>
		<path d="M34 64H110" stroke="#0b0b0b" stroke-width="2" />
		<path d="M20 252H124V350H20Z" fill="#292929" />
		<path d="M20 350V252H124" fill="none" stroke="#0c0c0c" stroke-width="4" />
		<path d="M124 252V350H20" fill="none" stroke="#5a5a5a" stroke-width="2" />
		<circle cx="131" cy="238" r="8" fill="#0c0c0c" />
		<circle cx="130" cy="236" r="6.5" fill="#c9c9c9" />
		<circle cx="128" cy="234" r="2" fill="#fff" />
	</svg>
{/if}
