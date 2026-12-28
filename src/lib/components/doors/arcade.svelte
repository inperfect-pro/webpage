<script module lang="ts">
	import type { DoorKind } from './door.ts';
	export const door: DoorKind = { opens: 'swing', glow: '#fcc419', top: '18%' };
</script>

<script lang="ts">
	import type { DoorPart } from './door.ts';
	let { part }: { part: DoorPart } = $props();

	/** Rows of pixels as one path. */
	const draw = (rows: string[], x: number, y: number, px: number) =>
		rows
			.flatMap((row, j) => [...row].map((c, i) => (c === '#' ? `M${x + i * px} ${y + j * px}h${px}v${px}h${-px}z` : '')))
			.join('');
	const play = draw(
		['###..#....##..#..#', '#..#.#...#..#.#..#', '###..#...####..##.', '#....#...#..#...#.', '#....###.#..#...#.'],
		37,
		22,
		7
	);
	const bulbs = Array.from({ length: 11 }, (_, i) => 14 + i * 16);
	const bricks = Array.from({ length: 5 }, (_, i) => i);
</script>

<!-- An arcade cabinet whose front is the door. The level goes on behind it. -->
{#if part === 'frame'}
	<svg viewBox="0 0 200 400" preserveAspectRatio="none" shape-rendering="crispEdges">
		<path d="M8 0H192V8H200V400H172V72H28V400H0V8H8Z" fill="#14121f" />
		<path d="M4 72H24V396H4ZM176 72H196V396H176Z" fill="#b5482a" />
		<path d="M4 72H10V396H4ZM176 72H182V396H176Z" fill="#e8835f" />
		<path d="M10 120H24V150H10ZM10 180H24V210H10ZM10 240H24V270H10ZM182 120H196V150H182ZM182 180H196V210H182ZM182 240H196V270H182Z" fill="#fcc419" />
		<path d="M8 8H192V66H8Z" fill="#2c3470" />
		<path d="M8 8H192V12H8ZM8 62H192V66H8Z" fill="#4a5fd0" />
		{#each bulbs as x, i (x)}<rect class={['bulb', { odd: i % 2 }]} {x} y="13" width="6" height="5" />{/each}
		<path d={play} fill="#14121f" transform="translate(3 3)" />
		<path d={play} fill="#fff" />
	</svg>

{:else if part === 'hole'}
	<svg viewBox="0 0 144 372" preserveAspectRatio="xMidYMax slice" shape-rendering="crispEdges">
		<rect width="144" height="372" fill="#5c94fc" />
		<path d="M20 110H60V118H20ZM28 102H52V110H28ZM84 150H124V158H84ZM96 142H116V150H96Z" fill="#fff" />
		<path d="M0 300V244H16V236H56V244H72V260H88V276H96V300Z" fill="#4a7fe6" />
		<path d="M64 300V276H72V264H88V256H128V264H144V300Z" fill="#2f9a4a" />
		<path d="M48 186H76V214H48Z" fill="#14121f" />
		<path d="M51 189H73V211H51Z" fill="#fcc419" />
		<path d="M59 193H65V201H59ZM59 204H65V208H59Z" fill="#14121f" />
		<path d="M92 192H104V212H92Z" fill="#14121f" />
		<path d="M95 195H101V209H95Z" fill="#fcc419" />
		<rect y="300" width="144" height="72" fill="#b5482a" />
		<path d="M0 300H144V303H0Z" fill="#14121f" />
		<path d="M0 303H144V315H132V320H120V315H96V320H84V315H60V320H48V315H24V320H12V315H0Z" fill="#3cb043" />
		{#each bricks as i (i)}<path
				d="M0 {330 + i * 14}H144M{12 + (i % 2) * 16} {330 + i * 14}V{344 + i * 14}M{56 + (i % 2) * 16} {330 + i * 14}V{344 +
					i * 14}M{100 + (i % 2) * 16} {330 + i * 14}V{344 + i * 14}"
				stroke="#7e2c17"
				stroke-width="3"
			/>{/each}
		<path d="M40 268H64V276H68V292H64V300H40V292H36V276H40Z" fill="#14121f" />
		<path d="M44 272H60V280H64V292H44Z" fill="#d92b62" />
	</svg>

{:else}
	<svg viewBox="0 0 144 372" preserveAspectRatio="none" shape-rendering="crispEdges">
		<rect width="144" height="372" fill="#2c3470" />
		<path d="M0 0H144V6H6V372H0Z" fill="#4a5fd0" />
		<!-- The screen -->
		<path d="M12 14H132V150H12Z" fill="#14121f" />
		<path d="M20 22H124V142H20Z" fill="#5c94fc" />
		<path d="M20 122H124V128H20Z" fill="#3cb043" />
		<path d="M20 128H124V142H20Z" fill="#b5482a" />
		<path d="M80 122V80H88V72H112V80H120V122H108V108H92V122Z" fill="#6b6779" />
		<path d="M88 80H96V88H88ZM104 80H112V88H104Z" fill="#fcc419" />
		<path d="M30 92H46V104H30Z" fill="#f4bd92" />
		<path d="M30 88H46V94H34V100H30ZM30 116H36V122H30ZM40 116H46V122H40Z" fill="#14121f" />
		<path d="M30 104H46V116H30Z" fill="#fff" />
		<path class="blink" d="M54 40H90V46H54ZM54 50H78V56H54Z" fill="#fff" />
		<!-- The controls -->
		<path d="M4 162H140V212H4Z" fill="#14121f" />
		<path d="M8 166H136V206H8Z" fill="#b5482a" />
		<path d="M8 166H136V170H8Z" fill="#e8835f" />
		<path d="M32 176H38V198H32Z" fill="#14121f" />
		<path d="M26 164H44V180H26Z" fill="#e03a3a" />
		<path d="M30 167H35V171H30Z" fill="#fff" />
		<path d="M66 184H82V196H66ZM90 178H106V190H90ZM112 186H128V198H112Z" fill="#14121f" />
		<path d="M66 180H82V192H66Z" fill="#fcc419" />
		<path d="M90 174H106V186H90Z" fill="#3cb043" />
		<path d="M112 182H128V194H112Z" fill="#53e0d4" />
		<!-- The coin door -->
		<path d="M28 230H116V340H28Z" fill="#14121f" />
		<path d="M32 234H112V336H32Z" fill="#6b6779" />
		<path d="M32 234H112V238H36V336H32Z" fill="#b7b3c4" />
		<path d="M44 250H66V284H44ZM78 250H100V284H78Z" fill="#14121f" />
		<path class="blink" d="M47 253H63V281H47ZM81 253H97V281H81Z" fill="#fcc419" />
		<path d="M53 258H57V276H53ZM87 258H91V276H87Z" fill="#14121f" />
		<path d="M52 300H92V322H52Z" fill="#14121f" />
		<!-- A handle, so it is a door after all -->
		<path d="M124 226H138V286H124Z" fill="#14121f" />
		<path d="M127 229H135V283H127Z" fill="#fcc419" />
		<path d="M127 229H130V283H127Z" fill="#fff0a8" />
	</svg>
{/if}

<style>
	svg {
		display: block;
		width: 100%;
		height: 100%;
	}
	.bulb {
		fill: #fcc419;
		animation: blink 1.2s steps(1) infinite;
	}
	.odd {
		animation-delay: -0.6s;
	}
	.blink {
		animation: blink 1.6s steps(1) infinite;
	}
	@keyframes blink {
		50% {
			opacity: 0.45;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.bulb,
		.blink {
			animation: none;
		}
	}
</style>
