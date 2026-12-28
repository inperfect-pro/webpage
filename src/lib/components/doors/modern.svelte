<script module lang="ts">
	import type { DoorKind } from './door.ts';
	export const door: DoorKind = { opens: 'swing', glow: '#6f8cff' };
</script>

<script lang="ts">
	import type { DoorPart } from './door.ts';
	let { part }: { part: DoorPart } = $props();
	const bricks = Array.from({ length: 13 }, (_, i) => i);
</script>

{#if part === 'frame'}
	<svg viewBox="0 0 200 400" preserveAspectRatio="none">
		<path d="M0 400V20A20 20 0 0 1 20 0H180A20 20 0 0 1 200 20V400H172V28H28V400Z" fill="#fff" />
	</svg>

{:else if part === 'hole'}
	<svg viewBox="0 0 144 372" preserveAspectRatio="xMidYMax slice">
		<rect width="144" height="372" fill="#1a2f9c" />
		{#each [[72, 120, 44, '#ff5a4a'], [40, 220, 28, '#ffc93c'], [108, 236, 30, '#4fd09a']] as [x, y, r, c] (c)}
			<g transform="translate({x} {y})" stroke={c as string} stroke-width="4" stroke-linecap="round">
				{#each bricks.slice(1) as i (i)}
					<path d="M{(r as number) * 0.35} 0H{r}" transform="rotate({i * 30})" />
				{/each}
			</g>
		{/each}
		<rect y="320" width="144" height="52" fill="#dcebfa" />
	</svg>

{:else}
	<svg viewBox="0 0 144 372" preserveAspectRatio="none">
		<rect width="144" height="372" fill="#2743cf" />
		<circle cx="72" cy="96" r="34" fill="#ffc93c" />
		<path d="M0 214H144V262H0Z" fill="#ff5a4a" />
		<path d="M0 262H144V310H0Z" fill="#4fd09a" />
		<rect x="118" y="168" width="10" height="34" rx="5" fill="#fff" />
	</svg>
{/if}
