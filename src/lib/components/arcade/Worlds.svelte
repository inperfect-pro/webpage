<script lang="ts">
	import { groups, techs, type GroupId } from '#lib/data/content.ts';
	import { icons } from '#lib/data/icons.ts';
	import { cactus, cloud, coin, fish, tile, torch, tree } from '#lib/themes/arcade-pixels.ts';
	import Sprite from './Sprite.svelte';

	/** Five worlds, one per group. Technologies float in them as blocks, and every block holds a coin. */
	const worlds: Record<GroupId, { name: string; ground: string; deco: string }> = {
		agents: {
			name: 'grass',
			ground: tile(['kkkkkkkkkkkkkkkk', 'gggggggggggggggg', 'gggggggggggggggg', 'gGggggGggggGgggg', 'GOOGGOOOGGOOOGGO', 'OOOOOOOOOOOOOOOO', 'OOtOOOOOOtOOOOOO', 'OOOOOOtOOOOOOtOO'], 5),
			deco: tile(tree, 5, { left: 18, right: 37 })
		},
		backend: {
			name: 'desert',
			ground: tile(['kkkkkkkkkkkkkkkk', 'eeeeeeeeeeeeeeee', 'eEeeeeeEeeeeEeee', 'EEEEEEEEEEEEEEEE', 'ttttttttkttttttt', 'EEEEEEEEkEEEEEEE', 'EEEEEEEEkEEEEEEE', 'tttttttttttttttt'], 5),
			deco: tile(cactus, 5, { left: 30, right: 41 })
		},
		data: {
			name: 'water',
			ground: tile(['......eee.......', '..eeeeeeeeee....', 'eeeeeeeeeeeeeeee', 'eEeeeeeEeeeeeEee', 'EEEEeeEEEEEeeEEE', 'EEEEEEEEEEEEEEEE', 'EEtEEEEEEEtEEEEE', 'EEEEEEtEEEEEEtEE'], 5),
			deco: tile(fish, 5, { left: 42, right: 46 })
		},
		interface: {
			name: 'sky',
			ground: tile(['....wwww........', '..wwwwwwww..www.', 'wwwwwwwwwwwwwwww', 'wwwwwwwwwwwwwwww', 'wwCCCwwwwwCCwwww', 'wwwwwwwCCwwwwwwC', 'CCCCCCCCCCCCCCCC', 'CCCCCCCCCCCCCCCC'], 5),
			deco: tile(cloud, 5, { left: 26, right: 58 })
		},
		platform: {
			name: 'castle',
			ground: tile(['kkkk....kkkk....', 'kWWk....kWWk....', 'kWWkkkkkkWWkkkkk', 'kWWWWWWWWWWWWWWW', 'kkkkkkkkkkkkkkkk', 'WWWkWWWWWWWkWWWW', 'WWWkWWWWWWWkWWWW', 'kkkkkkkkkkkkkkkk'], 5),
			deco: tile(torch, 5, { left: 34, right: 46 })
		}
	};

	const waves = tile(['CCCCCCCCCCCCCCCC', 'cCCccccccCCCcccc', '.cccc...ccccc...'], 5);

	/** How often each block was hit. A new number replays its bump and its coin. */
	const hits = $state<Record<string, number>>({});
	const total = $derived(Object.values(hits).reduce((a, b) => a + b, 0));
</script>

<p class="purse">
	<span class="coin"><Sprite rows={coin[0]} /></span>
	<span class="sr-only">Coins found:</span>
	{String(total % 1000).padStart(3, '0')}
</p>
{#each groups as group (group.id)}
	<div class="world {worlds[group.id].name}" style:--deco={worlds[group.id].deco} style:--waves={waves}>
		<div class="sign">
			<h3>{group.name}</h3>
			<p>{group.note}</p>
		</div>
		<ul>
			{#each techs.filter((t) => t.group === group.id) as tech (tech.id)}
				<li>
					<button type="button" onclick={() => (hits[tech.id] = (hits[tech.id] ?? 0) + 1)}>
						{#key hits[tech.id]}
							<span class={['block', { hit: hits[tech.id] }]}>
								<span class="coin pop"><Sprite rows={coin[0]} /></span>
								<svg viewBox="0 0 {icons[tech.id].size} {icons[tech.id].size}" aria-hidden="true"
									><path d={icons[tech.id].path} /></svg
								>
							</span>
						{/key}
						<span class="name">{tech.name}</span>
					</button>
				</li>
			{/each}
		</ul>
		<div class="ground" style:background-image={worlds[group.id].ground}></div>
	</div>
{/each}

<style>
	.purse {
		display: flex;
		align-items: center;
		gap: 0.7rem;
		padding: 0 var(--spacing-gutter) 1.6rem;
		font-family: var(--loud);
		color: var(--coin);
	}
	.purse .coin {
		width: 1.6rem;
	}
	.world {
		position: relative;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 1.5rem 4rem;
		padding: clamp(2rem, 4vw, 3.2rem) var(--spacing-gutter) 7.5rem;
		color: var(--ink);
		overflow: clip;
	}
	.grass {
		background: #5c94fc;
	}
	.desert {
		background: #ffd27a;
	}
	.water {
		color: #fff;
		background: #174a9c;
	}
	.sky {
		background: #a9d8ff;
	}
	.castle {
		color: #fff;
		background: #2a2140;
	}
	/* Scenery stands on the ground, behind the blocks. */
	.world::before {
		content: '';
		position: absolute;
		inset: auto 0 40px;
		height: 60px;
		background: var(--deco) 0 100% repeat-x;
	}
	.water::before {
		bottom: 64px;
	}
	/* The surface, seen from below. */
	.water::after {
		content: '';
		position: absolute;
		inset: 0 0 auto;
		height: 15px;
		background: var(--waves) repeat-x;
	}
	.ground {
		position: absolute;
		inset: auto 0 0;
		height: 40px;
	}
	.sign {
		flex: 1 1 17rem;
		min-width: 0;
	}
	h3 {
		font-family: var(--loud);
		font-size: clamp(1rem, 0.85rem + 0.6vw, 1.4rem);
		line-height: 1.5;
	}
	.sign p {
		margin-top: 0.8rem;
		max-width: 32em;
		line-height: 1.4;
	}
	ul {
		flex: 3 1 30rem;
		min-width: 0;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(7.2em, 1fr));
		gap: 1.4rem 0.15rem;
		font-size: 0.86em;
		padding-block: 1.4rem 0.6rem;
	}
	/* Hung at different heights. Moving them this way leaves the rows alone. */
	li:nth-child(3n + 2) {
		transform: translateY(-0.9rem);
	}
	li:nth-child(4n + 3) {
		transform: translateY(0.6rem);
	}
	button {
		display: grid;
		justify-items: center;
		align-content: start;
		gap: 0.7rem;
		width: 100%;
	}
	.block {
		position: relative;
		display: grid;
		place-items: center;
		width: 4.2rem;
		height: 4.2rem;
		margin-top: 4px;
		background: var(--coin);
		box-shadow:
			inset 4px 4px #fff0a8,
			inset -4px -4px #c98a00,
			var(--edge);
	}
	button:hover .block {
		background: #ffe07a;
	}
	button:active .block {
		transform: translateY(-4px);
	}
	.block svg:not(:global(.coin *)) {
		position: relative;
		width: 2.3rem;
		fill: var(--ink);
	}
	.name {
		line-height: 1.15;
		font-weight: 500;
	}
	.pop {
		position: absolute;
		left: calc(50% - 1rem);
		top: 0.5rem;
		width: 2rem;
		visibility: hidden;
	}
	.hit {
		animation: bump 0.24s steps(4);
	}
	.hit .pop {
		animation: pop 0.6s steps(9);
	}
	@keyframes bump {
		50% {
			transform: translateY(-12px);
		}
	}
	@keyframes pop {
		0% {
			visibility: visible;
			transform: none;
		}
		60% {
			transform: translateY(-4.6rem) scaleX(0.4);
		}
		100% {
			visibility: visible;
			transform: translateY(-3.4rem);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.hit,
		.hit .pop {
			animation: none;
		}
	}
</style>
