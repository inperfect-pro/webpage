<script lang="ts">
	import { onMount } from 'svelte';
	import Stack from '#lib/components/Stack.svelte';
	import { groups, techs, type GroupId } from '#lib/data/content.ts';
	import { icons } from '#lib/data/icons.ts';
	import { circle, gearOutline } from '#lib/themes/steampunk-gears.ts';

	/**
	 * A wall of cogs. In each row the cogs stand exactly one pitch circle apart, so
	 * they mesh, and neighbours turn in opposite directions.
	 */
	const TEETH = 18;
	const outline = gearOutline(TEETH, 100 / TEETH) + circle(31);
	const metal: Record<GroupId, { name: string; dark: string; mid: string; bright: string; across: number }> = {
		agents: { name: 'Copper train', dark: '#7a2f14', mid: '#cb6538', bright: '#f8b390', across: 5 },
		backend: { name: 'Brass train', dark: '#7c5118', mid: '#d09a45', bright: '#ffe2a6', across: 3 },
		data: { name: 'Verdigris train', dark: '#1f6155', mid: '#4fa591', bright: '#a9e6d5', across: 3 },
		interface: { name: 'Nickel train', dark: '#4c5a5b', mid: '#a3b3b3', bright: '#eef6f4', across: 4 },
		platform: { name: 'Blued steel train', dark: '#1f3f5c', mid: '#4f82ad', bright: '#a9d2f0', across: 7 }
	};

	/** Lets the one name that is longer than its plate break where its words meet. */
	const soft = (name: string) => name.replace('OpenT', 'Open\u00adT');

	let wall: HTMLElement;
	let still = $state(true);
	let stopped = $state(false);
	let cranked = $state<Partial<Record<GroupId, boolean>>>({});
	/** The train under the pointer, or with the focus in it. */
	let near = $state<GroupId | null>(null);

	onMount(() => {
		still = matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (still) return;
		const trains = groups.map((g) => ({
			id: g.id,
			speed: 0,
			turn: 0,
			cogs: [...wall.querySelectorAll<SVGElement>(`[data-train="${g.id}"] .cog`)]
		}));
		let frame = 0;
		let last = 0;
		const run = (now: number) => {
			frame = requestAnimationFrame(run);
			const dt = Math.min(0.04, (now - last) / 1000);
			last = now;
			for (const t of trains) {
				const wanted = stopped ? 0 : near === t.id || cranked[t.id] ? 95 : 14;
				t.speed += (wanted - t.speed) * (1 - Math.exp(-dt * 2.6));
				if (t.speed < 0.05) continue;
				t.turn = (t.turn + t.speed * dt) % 360;
				t.cogs.forEach((cog, i) => (cog.style.transform = `rotate(${i % 2 ? 180 / TEETH - t.turn : t.turn}deg)`));
			}
		};
		const seen = new IntersectionObserver(([e]) => {
			cancelAnimationFrame(frame);
			last = performance.now();
			if (e.isIntersecting) frame = requestAnimationFrame(run);
		});
		seen.observe(wall);
		return () => {
			cancelAnimationFrame(frame);
			seen.disconnect();
		};
	});
</script>

{#if !still}
	<button type="button" class="stop" onclick={() => (stopped = !stopped)}>
		<Stack options={['Stop the cogs', 'Start the cogs']} value={stopped ? 'Start the cogs' : 'Stop the cogs'} />
	</button>
{/if}
<div class="wall" bind:this={wall}>
	{#each groups as group (group.id)}
		<article
			data-train={group.id}
			style:--dark={metal[group.id].dark}
			style:--mid={metal[group.id].mid}
			style:--bright={metal[group.id].bright}
			style:--across={metal[group.id].across}
			onpointerenter={() => (near = group.id)}
			onpointerleave={() => (near = null)}
			onfocusin={() => (near = group.id)}
			onfocusout={() => (near = null)}
		>
			<div class="head">
				<div>
					<h3>{group.name}</h3>
					<p>{group.note}</p>
				</div>
				{#if !still}
					<button type="button" aria-pressed={!!cranked[group.id]} onclick={() => (cranked[group.id] = !cranked[group.id])}>
						<svg viewBox="-20 -20 40 40" aria-hidden="true"
							><path d="M0 0L11 -9" stroke-width="5" /><circle r="6" /><circle cx="11" cy="-9" r="5" /></svg
						><span class="sr-only">Run the {metal[group.id].name.toLowerCase()} fast</span>
					</button>
				{/if}
			</div>
			<ul>
				{#each techs.filter((t) => t.group === group.id) as tech, i (tech.id)}
					<li>
						<span class="mount" aria-hidden="true">
							<svg class="cog" viewBox="-56 -56 112 112" style:transform="rotate({i % 2 ? 180 / TEETH : 0}deg)">
								<path d={outline} fill="var(--mid)" stroke="#070d0c" stroke-width="1.4" fill-rule="evenodd" />
								<circle r="42.5" fill="none" stroke="var(--dark)" stroke-width="1.6" />
								{#each [0, 60, 120, 180, 240, 300] as a (a)}
									<circle cx="37" r="2.6" transform="rotate({a})" fill="var(--dark)" />
								{/each}
							</svg>
							<span class="hub"
								><svg viewBox="0 0 {icons[tech.id].size} {icons[tech.id].size}"><path d={icons[tech.id].path} /></svg
								></span
							>
						</span>
						<span class="plate">{soft(tech.name)}</span>
					</li>
				{/each}
			</ul>
		</article>
	{/each}
</div>

<style>
	.stop {
		margin-top: 1.2rem;
		padding: 0.5rem 1.2rem 0.6rem;
		font-weight: 700;
		color: var(--cream);
		border: 2px solid var(--brass-flat);
		border-radius: 0.4rem;
	}
	.stop:hover {
		background: #275b53;
	}
	.wall {
		--d: clamp(7.5rem, 9.4vw, 9rem);
		display: flex;
		flex-wrap: wrap;
		gap: clamp(1rem, 1.6vw, 1.5rem);
		margin-top: 1.8rem;
	}
	article {
		flex: var(--across) 1 calc(var(--across) * var(--d) + 2.4rem);
		min-width: 0;
		padding: 1.4rem 1.2rem 1.5rem;
		background: #0f2a27;
		border-radius: 0.6rem;
		box-shadow:
			inset 0 0 0 2px #070d0c,
			inset 0 0 0 5px var(--dark);
	}
	.head {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 1rem;
	}
	h3 {
		color: var(--bright);
	}
	p {
		max-width: 44em;
		margin-top: 0.3rem;
		line-height: 1.4;
	}
	.head button {
		flex: none;
		width: 3rem;
		height: 3rem;
		border-radius: 50%;
		background: var(--mid);
		box-shadow:
			0 0 0 2px #070d0c,
			0 0 0 5px var(--dark);
	}
	.head button svg {
		fill: #070d0c;
		stroke: #070d0c;
		transition: transform 0.5s;
	}
	.head button[aria-pressed='true'] {
		background: var(--bright);
	}
	.head button[aria-pressed='true'] svg {
		transform: rotate(180deg);
	}
	ul {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		row-gap: 1.4rem;
		max-width: calc(var(--across) * var(--d) + 1px);
		margin: 1.5rem auto 0;
	}
	li {
		display: flex;
		flex-direction: column;
		align-items: center;
		width: var(--d);
	}
	.mount {
		position: relative;
		width: 100%;
		aspect-ratio: 1;
	}
	/* The view box is a little larger than the pitch circle, so the teeth reach the neighbour's. */
	.cog {
		position: absolute;
		inset: -6%;
		width: 112%;
		will-change: transform;
	}
	.hub {
		position: absolute;
		inset: 19.5%;
		display: grid;
		place-items: center;
		border-radius: 50%;
		background: radial-gradient(circle at 35% 28%, #fffaf0, #f5ead0 55%, #dccfae);
		box-shadow:
			0 0 0 3px #070d0c,
			0 0 0 5px var(--bright);
	}
	.hub svg {
		width: 58%;
		fill: #0d1716;
	}
	.plate {
		position: relative;
		z-index: 1;
		display: grid;
		place-items: center;
		width: calc(100% - 0.7rem);
		min-height: 2.9rem;
		margin-top: 0.75rem;
		padding: 0.2rem 0.25rem 0.3rem;
		font-size: clamp(0.88rem, 0.82rem + 0.2vw, 1rem);
		font-weight: 700;
		line-height: 1.15;
		text-align: center;
		color: #0d1716;
		background: var(--mid);
		border-radius: 0.25rem;
		box-shadow: inset 0 1.5px 0 var(--bright);
	}
	[data-train='agents'] .plate,
	[data-train='platform'] .plate {
		background: var(--bright);
	}
	@media (prefers-reduced-motion: reduce) {
		.cog {
			will-change: auto;
		}
	}
</style>
