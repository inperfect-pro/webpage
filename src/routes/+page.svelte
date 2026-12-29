<script lang="ts">
	import { goto } from '$app/navigation';
	import Door from '#lib/components/Door.svelte';
	import Scene from '#lib/components/Scene.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import Sweep from '#lib/components/Sweep.svelte';
	import { flavours, profile, type FlavourId } from '#lib/data/content.ts';
	import { Vortex } from '#lib/themes/vortex.ts';

	const inside: Record<FlavourId, string> = {
		medieval: '#f3c66b',
		cyberpunk: '#ff2a6d',
		modern: '#1a2f9c',
		space: '#0b1026',
		arcade: '#5c94fc',
		terminal: '#04140b',
		noir: '#e8e8e6',
		steampunk: '#c78a3a',
		deepsea: '#0e7c93',
		ink: '#e6e9e6'
	};

	let entering = $state<FlavourId | 'void' | null>(null);
	let origin = $state('50% 50%');

	/** Opens the door and walks through it before the page changes. */
	function enter(event: MouseEvent, id: FlavourId | 'void') {
		if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		event.preventDefault();
		if (entering) return;
		const door = (event.currentTarget as HTMLElement).querySelector('.door')!.getBoundingClientRect();
		const scene = (event.currentTarget as HTMLElement).closest('.scene')!.getBoundingClientRect();
		origin = `${door.left + door.width / 2 - scene.left}px ${door.top + door.height * 0.55 - scene.top}px`;
		entering = id;
		setTimeout(() => goto(`/${id}`), 1250);
	}
</script>

<Seo path="/" color="#0c0a12" />

<div class="hall">
	<main id="main" tabindex="-1" class={['scene', { entering: entering && entering !== 'void', swallowed: entering === 'void' }]} style:transform-origin={origin}>
		<div class="words">
			<h1>Choose your flavour</h1>
			<p class="text-lead">
				I’m {profile.name}, a principal engineer. Ten doors, one story. Sweep along
				and pick the world you want to hear it in.
			</p>
		</div>
		<div class="row">
			<Sweep label="Doors" wheel>
				<ul>
					{#each flavours as flavour (flavour.id)}
						<li>
							<a href="/{flavour.id}" onclick={(e) => enter(e, flavour.id)}>
								<Door id={flavour.id} open={entering === flavour.id} />
								<span class="name {flavour.id}">{flavour.name}</span>
								<span class="text">{flavour.text}</span>
							</a>
						</li>
					{/each}
					<!-- Nothing on the page says what this one is. Only a screen reader is told that it's there. -->
					<li>
						<a class="void" href="/void" aria-label="A dark vortex, with no sign on it" onclick={(e) => enter(e, 'void')}>
							<span class="door"><span class="pull"><Scene stage={Vortex} /></span></span>
						</a>
					</li>
				</ul>
			</Sweep>
		</div>
	</main>
	{#if entering}<div class="veil" style:background-color={entering === 'void' ? '#000' : inside[entering]}></div>{/if}
</div>

<style>
	:global(body:has(.hall)) {
		background: #0c0a12;
	}
	.hall {
		min-height: 100svh;
		overflow: clip;
		color: #f4f1fa;
		background: linear-gradient(#0c0a12, #211c2e);
	}
	.scene {
		/* What the window leaves after the words, and never so wide that no second door peeks in. */
		--door: clamp(6rem, min(52vw, 22svh, 50svh - 13.8rem), 17rem);
		--gap: clamp(1rem, 3.4vw, 3rem);
		min-height: 100svh;
		display: flex;
		flex-direction: column;
		justify-content: space-evenly;
		gap: clamp(0.75rem, 2.5svh, 3rem);
		padding: clamp(1rem, 3.5svh, 4rem) 0 clamp(0.75rem, 2.5svh, 3rem);
		text-align: center;
	}
	.entering {
		transform: scale(5.5);
		transition: transform 0.95s 0.35s cubic-bezier(0.7, 0, 0.9, 0.6);
	}
	/* The whole hall goes down the hole, not just the visitor. */
	.swallowed {
		transform: rotate(-250deg) scale(0);
		transition: transform 1.2s cubic-bezier(0.7, 0, 0.84, 0);
	}
	.void {
		outline-offset: 0;
	}
	.void .door {
		position: relative;
		aspect-ratio: 1 / 2;
	}
	/* It reaches past its own place in the row. */
	.pull {
		position: absolute;
		inset: -0.5rem -1.1rem;
		transition: transform 0.9s cubic-bezier(0.3, 0, 0.2, 1);
	}
	.void:is(:hover, :focus-visible) .pull {
		transform: scale(1.12) rotate(-9deg);
	}
	h1 {
		font-size: clamp(2rem, min(6.6vw, 8svh), 5rem);
	}
	.words {
		padding-inline: var(--spacing-gutter);
	}
	.words p {
		max-width: 34em;
		margin: 0.5rem auto 0;
		line-height: 1.4;
	}
	/* The floor starts where the doors stand, wherever that turns out to be. */
	.row {
		position: relative;
		width: 100vw;
		max-width: 100%;
	}
	.row::before {
		content: '';
		position: absolute;
		top: calc(var(--door) * 2 + 1rem);
		left: 0;
		width: 100%;
		height: 100vh;
		background: linear-gradient(#0c0a12, #17131f);
	}
	.row > :global(.sweep) {
		position: relative;
	}
	ul {
		display: flex;
		gap: var(--gap);
		width: max-content;
		margin-inline: auto;
		padding: 1rem var(--spacing-gutter) 0.5rem;
		/* The light on the floor may be longer than the words on it. */
		overflow-y: clip;
	}
	li {
		width: calc(max(var(--door), 11.5rem) + 1.5rem);
		scroll-snap-align: center;
	}
	li > a {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
		outline-offset: 0.6rem;
	}
	a > :global(.door) {
		width: var(--door);
	}
	a > :global(.torch) {
		left: calc(50% - var(--door) * 0.66);
		top: calc(var(--door) * 0.5);
		width: calc(var(--door) * 0.13);
	}
	.name {
		position: relative;
		margin-top: 0.7rem;
		font-size: clamp(1.15rem, 3.4vw, 2.3rem);
		line-height: 1.15;
	}
	.name.medieval {
		font-family: 'Grenze Gotisch', serif;
		font-weight: 600;
		font-size: clamp(1.4rem, 4.2vw, 2.9rem);
		line-height: 0.92;
	}
	.name.cyberpunk {
		font-family: 'Tektur', sans-serif;
		font-weight: 700;
	}
	.name.modern {
		font-family: var(--font-display);
	}
	.name.space {
		font-family: 'Michroma', sans-serif;
		font-size: clamp(1rem, 2.6vw, 1.7rem);
		line-height: 1.5;
	}
	.name.arcade {
		font-family: 'Press Start 2P', monospace;
		font-size: clamp(0.85rem, 1.8vw, 1.15rem);
		line-height: 2;
	}
	.name.terminal {
		font-family: 'VT323', monospace;
		font-size: clamp(1.8rem, 4vw, 2.8rem);
		line-height: 0.95;
	}
	.name.noir {
		font-family: 'League Gothic', sans-serif;
		font-size: clamp(1.7rem, 4vw, 2.8rem);
		line-height: 0.95;
	}
	.name.steampunk {
		font-family: 'Besley', serif;
		font-weight: 900;
		font-size: clamp(1.15rem, 2.8vw, 1.9rem);
		line-height: 1.4;
	}
	.name.deepsea {
		font-family: 'Bellota', sans-serif;
		font-weight: 700;
	}
	.name.ink {
		font-family: 'Yuji Boku', serif;
	}
	.text {
		position: relative;
		margin-top: 0.4rem;
		max-width: 19em;
		font-size: clamp(0.9rem, 0.8rem + 0.4vw, 1.1rem);
		line-height: 1.35;
	}
	.veil {
		position: fixed;
		inset: 0;
		opacity: 0;
		animation: fill 0.5s 0.8s forwards;
	}
	@keyframes fill {
		to {
			opacity: 1;
		}
	}
</style>
