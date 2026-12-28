<script lang="ts">
	import { groups, techs, type GroupId } from '#lib/data/content.ts';
	import { icons } from '#lib/data/icons.ts';
	import { paint } from '#lib/themes/space-orbits.ts';

	/**
	 * Every group is a constellation. Stars are placed in percent of its patch of
	 * sky, far enough apart that the names never touch, even on a narrow phone.
	 */
	const figures: Record<GroupId, { name: string; rows: number; stars: [number, number][]; lines: [number, number][] }> = {
		agents: {
			name: 'The Navigator',
			rows: 5,
			stars: [[20, 8], [70, 12], [44, 29], [84, 33], [17, 47], [60, 51], [36, 69], [83, 70], [17, 88], [60, 90]],
			lines: [[0, 2], [1, 2], [1, 3], [2, 4], [2, 5], [3, 5], [5, 6], [5, 7], [6, 8], [6, 9]]
		},
		backend: {
			name: 'The Engine',
			rows: 4,
			stars: [[50, 9], [20, 33], [80, 36], [50, 57], [18, 83], [82, 86]],
			lines: [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [3, 5]]
		},
		data: {
			name: 'The Long River',
			rows: 4,
			stars: [[18, 9], [55, 20], [84, 40], [47, 53], [17, 72], [62, 86]],
			lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5]]
		},
		frontend: {
			name: 'The Porthole',
			rows: 4.6,
			stars: [[34, 8], [74, 15], [84, 41], [74, 67], [58, 91], [24, 82], [16, 57], [18, 32]],
			lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 0]]
		},
		platform: {
			name: 'The Ground Crew',
			rows: 5,
			stars: [[50, 8], [20, 25], [80, 27], [50, 44], [19, 62], [80, 63], [42, 82], [81, 91]],
			lines: [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [3, 5], [4, 6], [5, 7]]
		}
	};
	const sky = groups.map((g) => ({ ...g, ...figures[g.id], group: g.name, techs: techs.filter((t) => t.group === g.id) }));
	const radii = [150, 300, 450, 600, 750, 900];
	const spokes = Array.from({ length: 12 }, (_, i) => i * 30);
</script>

<div class="chart">
	<svg class="grid" viewBox="-800 -500 1600 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
		{#each radii as r (r)}<circle {r} />{/each}
		{#each spokes as a (a)}<path d="M150 0H1100" transform="rotate({a})" />{/each}
		<ellipse rx="820" ry="330" transform="rotate(-14)" class="ecliptic" />
	</svg>
	{#each sky as c (c.id)}
		<article style:--c={paint[c.id]} style:--n={c.techs.length} style:--rows={c.rows}>
			<div class="note">
				<h3>{c.name}</h3>
				<p><strong>{c.group}.</strong> {c.note}</p>
			</div>
			<div class="patch">
				<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
					{#each c.lines as [a, b] (`${a}-${b}`)}
						<path d="M{c.stars[a][0]} {c.stars[a][1]}L{c.stars[b][0]} {c.stars[b][1]}" />
					{/each}
				</svg>
				<ul>
					{#each c.techs as tech, i (tech.id)}
						<li style:left="{c.stars[i][0]}%" style:top="{c.stars[i][1]}%" style:--i={i}>
							<svg class="star" viewBox="-50 -50 100 100" aria-hidden="true">
								<path class="spikes" d="M0 -50Q13 -13 50 0Q13 13 0 50Q-13 13 -50 0Q-13 -13 0 -50Z" />
								<circle r="28" />
								<svg x="-18" y="-18" width="36" height="36" viewBox="0 0 {icons[tech.id].size} {icons[tech.id].size}"
									><path class="icon" d={icons[tech.id].path} /></svg
								>
							</svg>
							<span>{tech.name}</span>
						</li>
					{/each}
				</ul>
			</div>
		</article>
	{/each}
</div>

<style>
	/* One sheet of chart paper, with a printed scale around its edge. */
	.chart {
		--edge: clamp(0.6rem, 1.2vw, 1rem);
		position: relative;
		display: flex;
		flex-wrap: wrap;
		gap: 3.5rem clamp(1rem, 3vw, 3rem);
		margin-top: clamp(2rem, 4vw, 3rem);
		padding: clamp(2.2rem, 4.5vw, 4.5rem) clamp(1.3rem, 4vw, 4rem);
		border: 2px solid var(--cream);
		outline: 2px solid var(--cream);
		outline-offset: var(--edge);
		isolation: isolate;
		overflow: clip;
	}
	.grid {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		z-index: -1;
		fill: none;
		stroke: #2f7d83;
		stroke-width: 1.2;
	}
	.grid * {
		vector-effect: non-scaling-stroke;
	}
	.ecliptic {
		stroke: #6fb3ae;
		stroke-width: 2;
		stroke-dasharray: 3 12;
		stroke-linecap: round;
	}
	article {
		/* Bigger constellations take a bigger share of the row. */
		flex: calc(var(--n) + 4) 1 min(100%, 11rem + var(--n) * 0.85rem);
		min-width: 0;
		display: flex;
		flex-wrap: wrap;
		align-content: flex-start;
		gap: 1.4rem 3rem;
	}
	/* The note stands above its constellation, or beside it when one has a row to itself. */
	.note {
		flex: 1 1 min(100%, 16rem);
		align-self: flex-start;
		padding-left: 1rem;
		border-left: 4px solid var(--c);
		max-width: 32rem;
		background: #0f434c;
	}
	h3 {
		color: var(--c);
	}
	.note p {
		margin-top: 0.35rem;
		font-size: 1.03rem;
		line-height: 1.42;
	}
	.patch {
		position: relative;
		height: calc(var(--rows) * 7rem);
		flex: 3 1 min(100%, 28rem);
		max-width: 60rem;
	}
	.patch > svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}
	.patch > svg path {
		fill: none;
		stroke: var(--c);
		stroke-width: 2;
		stroke-dasharray: 1 7;
		stroke-linecap: round;
		vector-effect: non-scaling-stroke;
	}
	li {
		position: absolute;
		display: grid;
		justify-items: center;
		width: 6.4rem;
		margin: -2.3rem 0 0 -3.2rem;
		text-align: center;
	}
	.star {
		width: 4.6rem;
		height: 4.6rem;
	}
	.star circle,
	.spikes {
		fill: var(--c);
	}
	.star circle {
		stroke: #0f434c;
		stroke-width: 4;
	}
	.icon {
		fill: var(--navy);
	}
	.spikes {
		animation: twinkle 5s calc(var(--i) * -1.7s) ease-in-out infinite alternate;
	}
	@keyframes twinkle {
		from {
			transform: scale(0.86);
		}
		to {
			transform: scale(1) rotate(8deg);
		}
	}
	li span {
		margin-top: -0.35rem;
		padding-inline: 0.25rem;
		font-size: 1rem;
		font-weight: 600;
		line-height: 1.12;
		background: #0f434c;
	}
	@media (prefers-reduced-motion: reduce) {
		.spikes {
			animation: none;
		}
	}
</style>
