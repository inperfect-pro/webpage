<script lang="ts">
	import type { FlavourId } from '#lib/data/content.ts';
	import * as medieval from './doors/medieval.svelte';
	import * as cyberpunk from './doors/cyberpunk.svelte';
	import * as modern from './doors/modern.svelte';
	import * as space from './doors/space.svelte';
	import * as arcade from './doors/arcade.svelte';
	import * as terminal from './doors/terminal.svelte';
	import * as noir from './doors/noir.svelte';
	import * as steampunk from './doors/steampunk.svelte';
	import * as deepsea from './doors/deepsea.svelte';
	import * as ink from './doors/ink.svelte';

	/** One door, its frame, and a glimpse of the world behind it. `doors/<id>.svelte` draws them. */
	let { id, open = false }: { id: FlavourId; open?: boolean } = $props();
	const all = { medieval, cyberpunk, modern, space, arcade, terminal, noir, steampunk, deepsea, ink };
	const { default: Art, door } = $derived(all[id]);
</script>

<span
	class={['door', { open }]}
	style:--glow={door.glow}
	style:--top={door.top ?? '7%'}
	style:--radius={door.radius ?? '0'}
	aria-hidden="true"
>
	<span class="light"></span>
	<span class="frame"><Art part="frame" /></span>
	<span class="hole"><Art part="hole" /></span>
	{#if door.opens === 'slide'}
		<span class="leaf left"><Art part="left" /></span>
		<span class="leaf right"><Art part="right" /></span>
	{:else}
		<span class="leaf {door.opens}"><Art part="leaf" /></span>
	{/if}
</span>

{#if id === 'medieval'}
	<span class="torch" aria-hidden="true"
		><svg viewBox="0 0 30 80"
			><path d="M11 40H19L17 80H13Z" fill="#5e3718" /><path d="M8 34H22L20 44H10Z" fill="#2b2a30" /><path
				class="flame"
				d="M15 2Q28 18 22 30Q19 36 15 36Q11 36 8 30Q3 18 15 2Z"
				fill="#f59a23"
			/><path class="flame" d="M15 14Q21 24 19 31Q15 36 11 31Q9 24 15 14Z" fill="#ffe08a" /></svg
		></span
	>
{/if}

<style>
	.door {
		position: relative;
		display: block;
		aspect-ratio: 1 / 2;
		perspective: 900px;
	}
	.door :global(svg),
	.torch svg {
		display: block;
		width: 100%;
		height: 100%;
	}
	.frame {
		position: absolute;
		inset: 0;
	}
	.hole,
	.leaf {
		position: absolute;
		left: 13.8%;
		width: 72.4%;
		top: var(--top);
		border-radius: var(--radius);
		bottom: 0;
		overflow: hidden;
	}
	.swing {
		transform-origin: left;
		transition: transform 0.9s cubic-bezier(0.5, 0, 0.2, 1);
	}
	.leaf.left {
		width: 36%;
	}
	.leaf.right {
		left: 50%;
		width: 36%;
	}
	.left > :global(svg),
	.right > :global(svg) {
		transition: transform 0.7s cubic-bezier(0.7, 0, 0.2, 1);
	}
	.lift > :global(svg) {
		transition: transform 0.9s cubic-bezier(0.6, 0, 0.2, 1);
	}
	/* The floor in front of each door catches the light of the world behind it. */
	.light {
		position: absolute;
		left: -22%;
		right: -22%;
		top: 100%;
		height: 26%;
		clip-path: polygon(25% 0, 75% 0, 100% 100%, 0 100%);
		background: linear-gradient(var(--glow), transparent);
		opacity: 0.22;
		transition: opacity 0.5s;
	}
	:global(a:is(:hover, :focus-visible)) .swing {
		transform: rotateY(-24deg);
	}
	:global(a:is(:hover, :focus-visible)) .left > :global(svg) {
		transform: translateX(-34%);
	}
	:global(a:is(:hover, :focus-visible)) .right > :global(svg) {
		transform: translateX(34%);
	}
	:global(a:is(:hover, :focus-visible)) .light {
		opacity: 0.45;
	}
	.open .swing.swing {
		transform: rotateY(-91deg);
	}
	.open .left.left > :global(svg) {
		transform: translateX(-101%);
	}
	.open .right.right > :global(svg) {
		transform: translateX(101%);
	}
	:global(a:is(:hover, :focus-visible)) .lift > :global(svg) {
		transform: translateY(-16%);
	}
	.open .lift.lift > :global(svg) {
		transform: translateY(-101%);
	}
	.open .light.light {
		opacity: 1;
	}
	.torch {
		position: absolute;
		left: -13%;
		top: 26%;
		width: 13%;
	}
	.flame {
		transform-origin: 50% 45%;
		transform-box: view-box;
		animation: flicker 0.9s infinite alternate ease-in-out;
	}
	.flame + .flame {
		animation-duration: 0.6s;
	}
	@keyframes flicker {
		0% {
			transform: scale(1) skewX(3deg);
		}
		40% {
			transform: scale(0.94, 1.08) skewX(-4deg);
		}
		100% {
			transform: scale(1.04, 0.92) skewX(5deg);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.flame {
			animation: none;
		}
	}
</style>
