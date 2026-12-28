<script lang="ts">
	import Stack from '#lib/components/Stack.svelte';
	import { groups, techs } from '#lib/data/content.ts';
	import { icons } from '#lib/data/icons.ts';

	/** A cyberdeck. Every key is a technology, and the screen above says what was pressed. */
	let picked = $state.raw(techs[0]);
	const keys = groups.flatMap((g) => techs.filter((t) => t.group === g.id).map((tech) => ({ tech, color: g.color })));
	const group = $derived(groups.find((g) => g.id === picked.group)!);
</script>

<div class="deck">
	<div class="screen" style:--c={group.color}>
		<svg viewBox="0 0 {icons[picked.id].size} {icons[picked.id].size}" aria-hidden="true"
			><path d={icons[picked.id].path} /></svg
		>
		<div aria-live="polite">
			<h3><Stack options={techs.map((t) => t.name)} value={picked.name} /></h3>
			<Stack options={groups.map((g) => `${g.name}. ${g.note}`)} value="{group.name}. {group.note}" />
		</div>
	</div>
	<div class="keys">
		{#each keys as { tech, color }, i (tech.id)}
			<button
				type="button"
				style:--c={color}
				style:--i={i}
				aria-pressed={picked === tech}
				onpointerenter={(e) => e.pointerType === 'mouse' && (picked = tech)}
				onclick={() => (picked = tech)}
			>
				<svg viewBox="0 0 {icons[tech.id].size} {icons[tech.id].size}" aria-hidden="true"
					><path d={icons[tech.id].path} /></svg
				>
				<span>{tech.id === 'mcp' ? 'MCP' : tech.name}</span>
			</button>
		{/each}
	</div>
</div>

<style>
	.deck {
		margin-top: clamp(2rem, 4vw, 3.5rem);
		padding: clamp(0.8rem, 2.2vw, 2rem);
		background: linear-gradient(#4a3a70, #2c2048);
		clip-path: polygon(2rem 0, calc(100% - 2rem) 0, 100% 2rem, 100% 100%, 0 100%, 0 2rem);
	}
	.screen {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 1rem 2rem;
		padding: clamp(1.2rem, 3vw, 2.5rem);
		color: var(--c);
		background: repeating-linear-gradient(transparent 0 3px, rgb(0 0 0 / 0.3) 3px 4px), #0f0620;
		box-shadow: inset 0 0 0 3px #160a2b;
		transition: color 0.2s;
	}
	.screen > svg {
		width: clamp(4rem, 12vw, 8rem);
		fill: currentColor;
		filter: drop-shadow(0 0 1rem currentColor);
	}
	.screen > div {
		flex: 1 1 18rem;
		min-width: min(100%, 13rem);
	}
	h3 {
		font-family: 'Tektur', sans-serif;
		font-size: clamp(1.4rem, 1rem + 2.6vw, 3rem);
		font-weight: 800;
		line-height: 1.1;
		margin-bottom: 0.4rem;
	}
	.keys {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(clamp(4.7rem, 8.6vw, 7.4rem), 1fr));
		gap: clamp(0.4rem, 0.8vw, 0.7rem);
		margin-top: clamp(0.8rem, 2vw, 1.6rem);
	}
	button {
		display: grid;
		justify-items: center;
		align-content: center;
		gap: 0.45rem;
		min-height: 5.3rem;
		padding: 0.6rem 0.25rem;
		font-size: 0.86rem;
		font-weight: 600;
		line-height: 1.1;
		color: #fff;
		background: #1d1136;
		border-radius: 0.4rem;
		box-shadow:
			inset 0 0 0 1px #6a55a0,
			0 6px 0 #0f0620,
			0 7px 1.1rem -0.1rem var(--c);
		transition:
			transform 0.08s,
			box-shadow 0.08s,
			background-color 0.15s;
	}
	button svg {
		width: 1.9rem;
		height: 1.9rem;
		fill: var(--c);
		/* A wave of light keeps running over the keys. */
		animation: wave 5s calc(var(--i) * -0.13s) infinite;
	}
	button:hover,
	button[aria-pressed='true'] {
		transform: translateY(5px);
		color: #0f0620;
		background: var(--c);
		box-shadow:
			0 1px 0 #0f0620,
			0 0 1.6rem var(--c);
	}
	button:hover svg,
	button[aria-pressed='true'] svg {
		fill: #0f0620;
		animation: none;
	}
	@keyframes wave {
		0%,
		84%,
		100% {
			filter: none;
		}
		92% {
			filter: brightness(1.7) drop-shadow(0 0 0.7rem var(--c));
		}
	}
	@media (prefers-reduced-motion: reduce) {
		button svg {
			animation: none;
		}
	}
</style>
