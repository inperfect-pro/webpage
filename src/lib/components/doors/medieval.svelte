<script module lang="ts">
	import type { DoorKind } from './door.ts';
	export const door: DoorKind = { opens: 'swing', glow: '#f3c66b', top: '7%', radius: '50% 50% 0 0 / 19.4% 19.4% 0 0' };
</script>

<script lang="ts">
	import type { DoorPart } from './door.ts';
	let { part }: { part: DoorPart } = $props();
	const bricks = Array.from({ length: 13 }, (_, i) => i);
</script>

{#if part === 'frame'}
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

{:else if part === 'hole'}
	<svg viewBox="0 0 144 372" preserveAspectRatio="xMidYMax slice">
		<rect width="144" height="372" fill="#f3c66b" />
		<circle cx="98" cy="150" r="26" fill="#fff1c4" />
		<path d="M0 230L40 170L70 210L110 160L144 220V372H0Z" fill="#7b8f8a" />
		<path d="M46 250V176H54V168H60V176H66V150L78 128L90 150V176H96V168H102V176H110V250Z" fill="#3e4a52" />
		<path d="M78 128V112L92 118L78 122" fill="#b3261e" stroke="#3e4a52" stroke-width="2" />
		<path d="M0 262Q50 230 144 256V372H0Z" fill="#4c7a3d" />
		<path d="M60 372Q90 320 70 252L78 252Q118 320 110 372Z" fill="#d9b878" />
	</svg>

{:else}
	<svg viewBox="0 0 144 372" preserveAspectRatio="none">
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
	</svg>
{/if}
