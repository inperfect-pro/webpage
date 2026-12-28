<script lang="ts">
	import { groups, techs } from '#lib/data/content.ts';
	import { icons } from '#lib/data/icons.ts';

	/** Five line-ups against the height chart. Everybody holds up their name. */
	const charge: Record<string, string> = {
		agents: 'The talkers',
		backend: 'The old crew',
		data: 'The witnesses',
		interface: 'The pretty faces',
		platform: 'The lookouts'
	};
	const hats = [
		// A fedora, a bowler, a flat cap and a trilby
		'M14 40Q12 33 28 32L33 8Q38 -2 52 4Q60 8 68 4Q82 -2 87 8L92 32Q108 33 106 40Q84 48 60 48Q36 48 14 40Z',
		'M20 38Q18 32 30 32Q28 2 60 2Q92 2 90 32Q102 32 100 38Q82 45 60 45Q38 45 20 38Z',
		'M22 40Q14 16 52 9Q92 4 98 30Q99 36 92 38Q60 32 22 40Z',
		'M22 41Q18 36 32 33L38 10Q48 2 60 8Q72 2 82 10L88 30Q100 27 101 33Q86 46 60 47Q38 47 22 41Z'
	];
	const tall = [0, 1.1, 0.35, 1.5, 0.7, 0.15, 1.25, 0.5];
	let wall: HTMLElement;

	function aim(e: PointerEvent) {
		const box = wall.getBoundingClientRect();
		wall.style.setProperty('--x', `${e.clientX - box.left}px`);
		wall.style.setProperty('--y', `${e.clientY - box.top}px`);
	}
</script>

<div class="wall" bind:this={wall} onpointermove={aim} role="presentation">
	{#each groups as group, g (group.id)}
		<article>
			<header>
				<h3>{charge[group.id]}</h3>
				<p><strong>{group.name}.</strong> {group.note}</p>
			</header>
			<ul>
				{#each techs.filter((t) => t.group === group.id) as tech, i (tech.id)}
					<li>
						<span class="suspect" style:--short="{tall[(i + g * 3) % tall.length]}rem">
							<svg viewBox="0 0 120 190" aria-hidden="true">
								<path
									d="M46 84H74V98Q104 102 111 122Q118 142 119 200H1Q2 142 9 122Q16 102 46 98Z"
									fill="#0d0d0d"
								/>
								<path d="M46 96L60 122L74 96L82 100L64 150H56L38 100Z" fill="#3c3c3c" />
								<path d="M57 118H63L66 150H54Z" fill="#0d0d0d" />
								<ellipse cx="60" cy="60" rx="29" ry="33" fill="#f4f4f4" />
								<path d="M31 56Q31 38 40 32H80Q89 38 89 56Q60 44 31 56Z" fill="#000" opacity="0.28" />
								<path d={hats[(i + g) % hats.length]} fill="#0d0d0d" />
								<path d="M31 31Q60 39 89 31" fill="none" stroke="#6b6b6b" stroke-width="4" />
								<g transform="translate(43 52) scale({34 / icons[tech.id].size})"
									><path d={icons[tech.id].path} fill="#0d0d0d" /></g
								>
							</svg>
							<span class="placard">{tech.name}</span>
						</span>
					</li>
				{/each}
			</ul>
		</article>
	{/each}
</div>

<style>
	.wall {
		position: relative;
		margin-top: clamp(1.5rem, 3vw, 2.5rem);
	}
	/* The torch: a little darker everywhere it isn't pointing */
	.wall::after {
		content: '';
		position: absolute;
		inset: 0 calc(-1 * var(--spacing-gutter));
		pointer-events: none;
		background: radial-gradient(
			circle clamp(16rem, 34vw, 30rem) at calc(var(--x, 50%) + var(--spacing-gutter)) var(--y, 14rem),
			transparent 45%,
			rgb(0 0 0 / 0.3)
		);
		mask-image: linear-gradient(transparent, #000 9rem);
	}
	article {
		padding-block: 1.6rem 0;
	}
	header {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0.2rem 1.6rem;
		padding-bottom: 1.1rem;
	}
	h3 {
		font-family: 'League Gothic', sans-serif;
		font-size: clamp(2.2rem, 1.7rem + 1.8vw, 3.4rem);
		line-height: 1;
	}
	header p {
		flex: 1 1 20rem;
		max-width: 48em;
		line-height: 1.35;
	}
	/* The chart is painted behind every row, however many rows there are. */
	ul {
		--tall: 15rem;
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		margin-inline: calc(-1 * var(--spacing-gutter));
		padding-inline: max(3.4rem, var(--spacing-gutter));
		background:
			url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='54' height='240' font-family='Courier New,monospace' font-weight='700' font-size='17' fill='%23111'%3E%3Ctext x='8' y='32'%3E190%3C/text%3E%3Ctext x='8' y='80'%3E180%3C/text%3E%3Ctext x='8' y='128'%3E170%3C/text%3E%3Ctext x='8' y='176'%3E160%3C/text%3E%3C/svg%3E")
				0 0 / 3.375rem var(--tall) repeat-y,
			linear-gradient(transparent calc(100% - 0.55rem), #1d1d1d 0) 0 0 / 100% var(--tall),
			linear-gradient(transparent 2.25rem, #111 0 2.45rem, transparent 0) 0 0 / 100% 3rem,
			linear-gradient(#cfcfcf, #a8a8a8) 0 0 / 100% var(--tall);
	}
	li {
		display: flex;
		align-items: flex-end;
		flex: 1 1 7.4rem;
		max-width: 11.5rem;
		height: 15rem;
		padding: 0 0.35rem 0.55rem;
		overflow: hidden;
	}
	.suspect {
		position: relative;
		display: block;
		width: min(100%, 8.6rem);
		margin-inline: auto;
		transform: translateY(var(--short));
		transition: transform 0.35s;
	}
	.suspect:hover {
		transform: translateY(0) scale(1.05);
	}
	svg {
		display: block;
		width: 100%;
		height: 13.4rem;
	}
	.placard {
		position: absolute;
		inset: auto 0 2rem;
		display: grid;
		place-items: center;
		height: 3.45rem;
		padding: 0 0.3rem;
		font-family: 'League Gothic', sans-serif;
		font-size: 1.45rem;
		line-height: 1;
		text-align: center;
		text-wrap: balance;
		color: #0b0b0b;
		background: #fff;
		border: 3px solid #0b0b0b;
		outline: 1px solid #8d8d8d;
	}
</style>
