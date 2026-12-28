<script lang="ts">
	import { onMount } from 'svelte';
	import { groups, techs } from '#lib/data/content.ts';
	import { icons } from '#lib/data/icons.ts';
	import { flaws, stone } from './seal.ts';

	const sheets = groups.map((group, g) => ({
		...group,
		seals: techs.filter((t) => t.group === group.id).map((tech, i) => ({ ...tech, icon: icons[tech.id], seed: g * 20 + i }))
	}));

	/** A sheet of seal impressions. Each group is stamped as it comes into view. */
	let sheet: HTMLElement;
	let ready = $state(false);
	let stamped = $state<Record<string, boolean>>({});
	const tilt = (i: number) => (((i * 37) % 11) - 5) * 0.75;

	onMount(() => {
		ready = true;
		const seen = new IntersectionObserver(
			(entries) => {
				for (const e of entries)
					if (e.isIntersecting) {
						stamped[(e.target as HTMLElement).dataset.group!] = true;
						seen.unobserve(e.target);
					}
			},
			{ rootMargin: '0px 0px -18% 0px' }
		);
		sheet.querySelectorAll('[data-group]').forEach((el) => seen.observe(el));
		return () => seen.disconnect();
	});
</script>

<div class={['sheet', { ready }]} bind:this={sheet}>
	{#each sheets as group (group.id)}
		<article data-group={group.id} class={{ stamped: stamped[group.id] }}>
			<div class="about">
				<h3>{group.name}</h3>
				<p>{group.note}</p>
			</div>
			<ul>
				{#each group.seals as { id, name, icon, seed }, i (id)}
					<li style:--i={i} style:translate="0 {((seed * 53) % 5) * 0.22}rem" style:--tilt="{tilt(seed)}deg">
						<svg viewBox="0 0 100 100" aria-hidden="true">
							<path d={stone(seed)} fill="#d5321f" />
							<path d={stone(seed + 300)} fill="none" stroke="#eef1ef" stroke-width="2.6" transform="translate(8.5 8.5) scale(0.83)" />
							<svg x="25" y="25" width="50" height="50" viewBox="0 0 {icon.size} {icon.size}"><path d={icon.path} fill="#fff" /></svg>
							{#each flaws(seed) as f, n (n)}<circle cx={f.x} cy={f.y} r={f.r} fill="#e6e9e6" />{/each}
						</svg>
						<span>{name}</span>
					</li>
				{/each}
			</ul>
		</article>
	{/each}
</div>

<style>
	.sheet {
		display: grid;
		gap: clamp(3.5rem, 8vw, 7rem);
	}
	/* The words stand beside their seals when there is room, on alternating sides. */
	article {
		display: flex;
		flex-wrap: wrap;
		gap: 1.75rem clamp(2rem, 6vw, 6rem);
	}
	article:nth-child(even) {
		flex-direction: row-reverse;
	}
	.about {
		flex: 1 1 17rem;
	}
	.about p {
		max-width: 26em;
		margin-top: 0.7rem;
	}
	ul {
		flex: 2.3 1 26rem;
		min-width: min(100%, 15rem);
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 7.4rem), 1fr));
		gap: 1.6rem 1rem;
		align-content: start;
	}
	li {
		text-align: center;
		line-height: 1.25;
		font-weight: 700;
	}
	li > svg {
		display: block;
		width: 5.4rem;
		margin: 0 auto 0.5rem;
		transform: rotate(var(--tilt));
	}
	span {
		display: block;
	}
	/* Without scripts every seal is simply there. */
	.ready li {
		opacity: 0;
	}
	.ready .stamped li {
		opacity: 1;
		transition: opacity 0.12s calc(var(--i) * 0.11s + 0.12s);
	}
	.ready .stamped li > svg {
		animation: press 0.42s calc(var(--i) * 0.11s) cubic-bezier(0.3, 0, 0.3, 1) backwards;
	}
	@keyframes press {
		0% {
			transform: rotate(calc(var(--tilt) + 5deg)) scale(1.45);
		}
		55% {
			transform: rotate(var(--tilt)) scale(0.95);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.ready li {
			opacity: 1;
		}
		.ready .stamped li > svg {
			animation: none;
		}
	}
</style>
