<script module lang="ts">
	import type { DoorKind } from './door.ts';
	export const door: DoorKind = { opens: 'swing', glow: '#6ff5d6', top: '7%', radius: '40% 40% 9% 9% / 15.5% 15.5% 3.5% 3.5%' };
</script>

<script lang="ts">
	import type { DoorPart } from './door.ts';
	let { part }: { part: DoorPart } = $props();
	const id = $props.id();
</script>

{#if part === 'frame'}
	<!-- The yellow hull around the hatch, with a rubber seal and rivets -->
	<svg viewBox="0 0 200 400" preserveAspectRatio="none">
		<path d="M0 400V96Q0 4 86 4H114Q200 4 200 96V400H172V85.700A57.600 57.600 0 0 0 114.400 28H85.600A57.600 57.600 0 0 0 28 85.700V400Z" fill="#ffc21a" />
		<path d="M0 400V96Q0 4 86 4L88 12Q12 14 10 98V400Z" fill="#ffe08a" />
		<path d="M200 400V96Q200 4 114 4L112 12Q188 14 190 98V400Z" fill="#c98a12" />
		<path d="M25 400V85.700A60.600 60.600 0 0 1 85.600 25H114.400A60.600 60.600 0 0 1 175 85.700V400" fill="none" stroke="#3b2a08" stroke-width="7" />
		<g fill="#7a5200">
			{#each [120, 165, 210, 255, 300, 345, 388] as y (y)}<circle cx="15" cy={y} r="3.500" /><circle cx="185" cy={y} r="3.500" />{/each}
			<circle cx="21" cy="68" r="3.500" /><circle cx="47" cy="31" r="3.500" /><circle cx="100" cy="14" r="3.500" /><circle cx="153" cy="31" r="3.500" /><circle cx="179" cy="68" r="3.500" />
		</g>
	</svg>
{:else if part === 'hole'}
	<svg viewBox="0 0 144 372" preserveAspectRatio="xMidYMax slice">
		<defs>
			<linearGradient id="{id}-w" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stop-color="#12a0b0" /><stop offset="0.4" stop-color="#0a4a78" /><stop offset="1" stop-color="#020814" />
			</linearGradient>
		</defs>
		<rect width="144" height="372" fill="url(#{id}-w)" />
		<path d="M30 0H56L36 220H-10ZM84 0H102L150 200H112Z" fill="#d6fff4" opacity="0.18" />
		<g fill="#ffd166">
			<path d="M34 98Q48 86 62 97L72 90V108L62 101Q48 112 34 98Z" /><path d="M74 124Q86 114 98 123L107 117V133L98 127Q86 136 74 124Z" />
			<path d="M28 136Q38 128 48 135L56 130V143L48 138Q38 146 28 136Z" />
		</g>
		<g fill="none" stroke="#ff8fd0" stroke-width="2.500" stroke-linecap="round"><path d="M72 230Q66 252 76 268M84 232V276M96 230Q104 250 94 268" /></g>
		<path d="M60 230C56 184 112 184 108 230Q100 238 92 230Q84 240 76 230Q68 238 60 230Z" fill="#ff8fd0" />
		<g fill="#6ff5d6"><circle cx="24" cy="210" r="2.500" /><circle cx="122" cy="176" r="2" /><circle cx="34" cy="292" r="3" /><circle cx="118" cy="304" r="2.500" /></g>
		<path d="M0 340Q40 316 82 336T144 326V372H0Z" fill="#143a4a" />
		<path d="M22 340Q16 318 24 302M34 342Q40 322 32 310" fill="none" stroke="#6ff5d6" stroke-width="5" stroke-linecap="round" />
	</svg>
{:else}
	<!-- The hatch itself: steel, a porthole and the wheel that seals it -->
	<svg viewBox="0 0 144 372" preserveAspectRatio="none">
		<defs>
			<linearGradient id="{id}-s" x1="0" y1="0" x2="1" y2="0">
				<stop offset="0" stop-color="#7fa3ad" /><stop offset="0.3" stop-color="#5a808d" /><stop offset="1" stop-color="#365965" />
			</linearGradient>
			<clipPath id="{id}-c"><circle cx="72" cy="94" r="38" /></clipPath>
		</defs>
		<rect width="144" height="372" fill="url(#{id}-s)" />
		<path d="M10 356V68Q10 10 66 10H78Q134 10 134 68V356Q134 362 128 362H16Q10 362 10 356Z" fill="none" stroke="#24424d" stroke-width="4" />
		<g clip-path="url(#{id}-c)">
			<rect x="30" y="52" width="84" height="84" fill="#0f8a9d" />
			<path d="M30 98Q50 88 72 98T114 96V136H30Z" fill="#0a4a78" />
			<path d="M52 90Q68 74 84 88L96 80V102L84 94Q68 108 52 90Z" fill="#ffd166" /><circle cx="62" cy="88" r="2.500" fill="#03203c" />
			<g fill="none" stroke="#d6fff4" stroke-width="2"><circle cx="46" cy="76" r="4" /><circle cx="52" cy="65" r="2.500" /></g>
		</g>
		<circle cx="72" cy="94" r="42" fill="none" stroke="#c98a12" stroke-width="10" /><circle cx="72" cy="94" r="46.500" fill="none" stroke="#ffe08a" stroke-width="2" />
		{#each [0, 1, 2, 3, 4, 5, 6, 7] as k (k)}<circle cx="72" cy="52" r="2.600" fill="#5e3f00" transform="rotate({k * 45} 72 94)" />{/each}
		<path d="M50 78Q58 64 74 62" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity="0.7" />
		<circle cx="72" cy="234" r="50" fill="#2f505c" />
		<g fill="none" stroke="#8f1f24" stroke-width="11" stroke-linecap="round"><circle cx="72" cy="237" r="40" /></g>
		<g fill="none" stroke="#e2413c" stroke-linecap="round">
			<circle cx="72" cy="234" r="40" stroke-width="10" />
			<path d="M72 194V274M37.400 214L106.600 254M37.400 254L106.600 214" stroke-width="7" />
		</g>
		<circle cx="72" cy="234" r="11" fill="#ffc21a" stroke="#7a5200" stroke-width="3" />
		{#each [168, 316] as y (y)}<path d="M0 {y - 9}H24Q32 {y} 24 {y + 9}H0Z" fill="#24424d" /><circle cx="11" cy={y} r="3.500" fill="#a8c4cc" />{/each}
		<path d="M110 {330}H144M110 {150}H144" stroke="#24424d" stroke-width="9" />
	</svg>
{/if}
